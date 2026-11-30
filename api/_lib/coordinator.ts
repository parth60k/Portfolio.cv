import { createBaselineApiResponse } from '../../src/data/coding.ts';
import type { CodingStatsApiResponse } from '../../src/types/codingStats.ts';
import { createCodeforcesAdapter } from './adapters/codeforces.ts';
import { createCodolioAdapter } from './adapters/codolio.ts';
import type { CodingPlatformAdapter } from './adapters/types.ts';
import {
  CACHE_TTL_MS,
  LEASE_RENEWAL_INTERVAL_MS,
  LEASE_TTL_SECONDS,
  MANUAL_REFRESH_COOLDOWN_MS,
  MAX_REFRESH_DURATION_MS,
  readServerConfig,
} from './config.ts';
import { normalizeCodingStats } from './normalize.ts';
import { UpstashRestStore } from './store.ts';
import type {
  CodeforcesNormalizedPayload,
  CodingStatsCacheRecord,
  CodingStatsCoordinator,
  CodolioNormalizedPayload,
  CoordinatorHttpResponse,
  CooldownRecord,
  DurableStore,
} from './types.ts';

export interface CoordinatorDependencies {
  store: DurableStore | null;
  codeforcesAdapter: CodingPlatformAdapter<CodeforcesNormalizedPayload>;
  codolioAdapter: CodingPlatformAdapter<CodolioNormalizedPayload>;
  codeforcesHandle: string;
  codolioHandle: string;
  cronSecret?: string;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  createLeaseToken?: () => string;
  cacheTtlMs?: number;
  cooldownMs?: number;
  leaseTtlSeconds?: number;
  leaseRenewalIntervalMs?: number;
  maxRefreshDurationMs?: number;
  contentionPollAttempts?: number;
  contentionPollDelayMs?: number;
}

type RefreshOutcome =
  | {
      kind: 'committed';
      record: CodingStatsCacheRecord;
      cooldown: CooldownRecord | null;
    }
  | {
      kind: 'contended';
      snapshot: CodingStatsCacheRecord | null;
      cooldown: CooldownRecord | null;
      isFresh: boolean;
      staleReason?: string;
    }
  | {
      kind: 'failed';
      snapshot: CodingStatsCacheRecord | null;
      cooldown: CooldownRecord | null;
      staleReason: string;
      storeError: boolean;
    };

type SafeRead<T> = { ok: true; value: T } | { ok: false; error: string };

const PUBLIC_GET_CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=1800';
const PUBLIC_NO_STORE_CACHE_CONTROL = 'no-store';
const textEncoder = new TextEncoder();

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function constantTimeEqual(a: string, b: string): boolean {
  const left = textEncoder.encode(a);
  const right = textEncoder.encode(b);
  const maxLength = Math.max(left.length, right.length);
  let diff = left.length ^ right.length;
  for (let i = 0; i < maxLength; i += 1) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

function createResponse(
  status: number,
  body: unknown,
  cacheControl = PUBLIC_NO_STORE_CACHE_CONTROL
): CoordinatorHttpResponse {
  return {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    },
    body,
  };
}

function computeCooldownMeta(
  cooldown: CooldownRecord | null,
  nowMs: number
): { cooldownRemainingSeconds: number; nextRefreshAvailableAt?: string } {
  if (!cooldown) {
    return { cooldownRemainingSeconds: 0 };
  }
  const targetMs = Date.parse(cooldown.nextRefreshAvailableAtIso);
  if (!Number.isFinite(targetMs) || targetMs <= nowMs) {
    return { cooldownRemainingSeconds: 0 };
  }
  return {
    cooldownRemainingSeconds: Math.ceil((targetMs - nowMs) / 1000),
    nextRefreshAvailableAt: cooldown.nextRefreshAvailableAtIso,
  };
}

function isFreshSnapshot(record: CodingStatsCacheRecord | null, nowMs: number, ttlMs: number): boolean {
  if (!record) {
    return false;
  }
  const syncedMs = Date.parse(record.syncedAtIso);
  return Number.isFinite(syncedMs) && nowMs - syncedMs < ttlMs;
}

export function createCodingStatsCoordinator(
  deps: CoordinatorDependencies
): CodingStatsCoordinator {
  const now = deps.now ?? (() => Date.now());
  const sleep = deps.sleep ?? defaultSleep;
  const createLeaseToken = deps.createLeaseToken ?? (() => crypto.randomUUID());
  const cacheTtlMs = deps.cacheTtlMs ?? CACHE_TTL_MS;
  const cooldownMs = deps.cooldownMs ?? MANUAL_REFRESH_COOLDOWN_MS;
  const cooldownSeconds = Math.ceil(cooldownMs / 1000);
  const leaseTtlSeconds = deps.leaseTtlSeconds ?? LEASE_TTL_SECONDS;
  const leaseRenewalIntervalMs = deps.leaseRenewalIntervalMs ?? LEASE_RENEWAL_INTERVAL_MS;
  const maxRefreshDurationMs = deps.maxRefreshDurationMs ?? MAX_REFRESH_DURATION_MS;
  const contentionPollAttempts = deps.contentionPollAttempts ?? 2;
  const contentionPollDelayMs = deps.contentionPollDelayMs ?? 250;

  let inFlightRefresh: Promise<RefreshOutcome> | null = null;
  let lastKnownSnapshot: CodingStatsCacheRecord | null = null;

  const safeGetSnapshot = async (store: DurableStore): Promise<SafeRead<CodingStatsCacheRecord | null>> => {
    try {
      const value = await store.getSnapshot();
      if (value) {
        lastKnownSnapshot = value;
      }
      return { ok: true, value };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Durable snapshot read failed.',
      };
    }
  };

  const safeGetCooldown = async (store: DurableStore): Promise<SafeRead<CooldownRecord | null>> => {
    try {
      const value = await store.getCooldown();
      return { ok: true, value };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Durable cooldown read failed.',
      };
    }
  };

  const safeReleaseLease = async (store: DurableStore, token: string): Promise<void> => {
    try {
      await store.releaseLease(token);
    } catch {
      // Best-effort cleanup; lease TTL bounds hold duration if Redis is unreachable.
    }
  };

  const buildSnapshotResponse = (
    snapshot: CodingStatsCacheRecord | null,
    options: {
      isStale: boolean;
      staleReason?: string;
      cacheSource: CodingStatsApiResponse['meta']['cacheSource'];
      cooldown: CooldownRecord | null;
      cacheControl: string;
    }
  ): CoordinatorHttpResponse => {
    const nowMs = now();
    const cooldownMeta = computeCooldownMeta(options.cooldown, nowMs);

    if (!snapshot) {
      const fallback = createBaselineApiResponse(
        options.staleReason ?? 'Serving verified fallback baseline.',
        deps.store !== null
      );
      fallback.meta.cooldownRemainingSeconds = cooldownMeta.cooldownRemainingSeconds;
      fallback.meta.nextRefreshAvailableAt = cooldownMeta.nextRefreshAvailableAt;
      return createResponse(200, fallback, options.cacheControl);
    }

    const payload: CodingStatsApiResponse = {
      data: snapshot.data,
      meta: {
        lastSyncedAt: snapshot.syncedAtIso,
        isStale: options.isStale,
        staleReason: options.staleReason,
        cacheSource: options.cacheSource,
        cooldownRemainingSeconds: cooldownMeta.cooldownRemainingSeconds,
        nextRefreshAvailableAt: cooldownMeta.nextRefreshAvailableAt,
        durableStorageConfigured: true,
      },
    };

    return createResponse(200, payload, options.cacheControl);
  };

  const runSharedRefresh = async (
    existingSnapshot: CodingStatsCacheRecord | null
  ): Promise<RefreshOutcome> => {
    const store = deps.store;
    if (!store) {
      return {
        kind: 'failed',
        snapshot: null,
        cooldown: null,
        staleReason: 'Durable shared cache storage is not configured; visitor refreshes are disabled.',
        storeError: true,
      };
    }

    if (inFlightRefresh) {
      return inFlightRefresh;
    }

    const execute = async (): Promise<RefreshOutcome> => {
      const fallbackSnapshot = existingSnapshot ?? lastKnownSnapshot;
      const leaseToken = createLeaseToken();

      let lease;
      try {
        lease = await store.acquireLease(leaseToken, leaseTtlSeconds);
      } catch (error) {
        const snapRead = await safeGetSnapshot(store);
        const cooldownRead = await safeGetCooldown(store);
        const preserved = (snapRead.ok ? snapRead.value : null) ?? fallbackSnapshot;
        return {
          kind: 'failed',
          snapshot: preserved,
          cooldown: cooldownRead.ok ? cooldownRead.value : null,
          staleReason:
            error instanceof Error
              ? `Durable lock unavailable (${error.message}); serving cached baseline.`
              : 'Durable lock unavailable; serving cached baseline.',
          storeError: true,
        };
      }

      if (!lease.acquired) {
        const beforeEpoch = fallbackSnapshot?.fenceEpoch ?? 0;
        let latest = fallbackSnapshot;

        for (let attempt = 0; attempt < contentionPollAttempts; attempt += 1) {
          await sleep(contentionPollDelayMs);
          const candidateRead = await safeGetSnapshot(store);
          if (candidateRead.ok && candidateRead.value) {
            latest = candidateRead.value;
            if (candidateRead.value.fenceEpoch > beforeEpoch) {
              break;
            }
          }
        }

        const cooldownRead = await safeGetCooldown(store);
        const freshAfterWait = isFreshSnapshot(latest, now(), cacheTtlMs);

        return {
          kind: 'contended',
          snapshot: latest,
          cooldown: cooldownRead.ok ? cooldownRead.value : null,
          isFresh: freshAfterWait,
          staleReason: freshAfterWait
            ? undefined
            : 'Another instance is currently syncing; serving existing cached snapshot.',
        };
      }

      const refreshController = new AbortController();
      let renewalInFlight = false;
      let stopped = false;

      const budgetTimer = setTimeout(() => {
        if (!stopped) {
          refreshController.abort(new Error(`Refresh exceeded ${maxRefreshDurationMs}ms budget`));
        }
      }, maxRefreshDurationMs);

      const renewalTimer =
        leaseRenewalIntervalMs > 0
          ? setInterval(() => {
              if (stopped || renewalInFlight || refreshController.signal.aborted) {
                return;
              }
              renewalInFlight = true;
              store
                .renewLease(lease.token, leaseTtlSeconds)
                .then((renewed) => {
                  if (!renewed && !stopped) {
                    refreshController.abort(new Error('Refresh lease expired or ownership lost'));
                  }
                })
                .catch(() => {
                  if (!stopped) {
                    refreshController.abort(new Error('Failed to renew refresh lease'));
                  }
                })
                .finally(() => {
                  renewalInFlight = false;
                });
            }, leaseRenewalIntervalMs)
          : undefined;

      try {
        const startIso = new Date(now()).toISOString();
        const [cfResult, codolioResult] = await Promise.all([
          deps.codeforcesAdapter.fetchStats({
            handle: deps.codeforcesHandle,
            nowIso: startIso,
            signal: refreshController.signal,
          }),
          deps.codolioAdapter.fetchStats({
            handle: deps.codolioHandle,
            nowIso: startIso,
            signal: refreshController.signal,
          }),
        ]);

        if (
          !cfResult.ok ||
          !cfResult.payload ||
          !codolioResult.ok ||
          !codolioResult.payload ||
          refreshController.signal.aborted
        ) {
          await safeReleaseLease(store, lease.token);
          const snapRead = await safeGetSnapshot(store);
          const cooldownRead = await safeGetCooldown(store);
          const preserved = (snapRead.ok ? snapRead.value : null) ?? fallbackSnapshot;
          const reason =
            refreshController.signal.aborted && refreshController.signal.reason instanceof Error
              ? refreshController.signal.reason.message
              : cfResult.error ?? codolioResult.error ?? 'Upstream coding stats sync failed.';

          return {
            kind: 'failed',
            snapshot: preserved,
            cooldown: cooldownRead.ok ? cooldownRead.value : null,
            staleReason: reason,
            storeError: false,
          };
        }

        const commitNowMs = now();
        const committedIso = new Date(commitNowMs).toISOString();
        const normalized = normalizeCodingStats({
          codeforces: cfResult.payload,
          codolio: codolioResult.payload,
          syncedAtIso: committedIso,
        });

        const record: CodingStatsCacheRecord = {
          data: normalized,
          syncedAtIso: committedIso,
          fenceEpoch: lease.epoch,
        };

        const nextRefreshIso = new Date(commitNowMs + cooldownMs).toISOString();
        let commitResult;
        try {
          commitResult = await store.commitSnapshotWithLease(lease.token, record, {
            nextRefreshAvailableAtIso: nextRefreshIso,
            ttlSeconds: cooldownSeconds,
          });
        } catch (error) {
          await safeReleaseLease(store, lease.token);
          const snapRead = await safeGetSnapshot(store);
          const cooldownRead = await safeGetCooldown(store);
          return {
            kind: 'failed',
            snapshot: (snapRead.ok ? snapRead.value : null) ?? fallbackSnapshot,
            cooldown: cooldownRead.ok ? cooldownRead.value : null,
            staleReason:
              error instanceof Error
                ? `Durable commit failed (${error.message}); preserving cached snapshot.`
                : 'Durable commit failed; preserving cached snapshot.',
            storeError: true,
          };
        }

        if (!commitResult.committed) {
          await safeReleaseLease(store, lease.token);
          const snapRead = await safeGetSnapshot(store);
          const cooldownRead = await safeGetCooldown(store);
          const winningSnapshot = (snapRead.ok ? snapRead.value : null) ?? fallbackSnapshot;
          const fresh = isFreshSnapshot(winningSnapshot, now(), cacheTtlMs);

          return {
            kind: 'contended',
            snapshot: winningSnapshot,
            cooldown: cooldownRead.ok ? cooldownRead.value : null,
            isFresh: fresh,
            staleReason:
              commitResult.reason === 'stale-epoch'
                ? 'Sync superseded by a newer snapshot commit.'
                : 'Refresh lease expired before snapshot commit.',
          };
        }

        lastKnownSnapshot = record;

        try {
          await store.setCooldown(nextRefreshIso, cooldownSeconds);
        } catch {
          // Non-fatal: snapshot commit succeeded (and Upstash Lua already updated cooldown atomically).
        }

        return {
          kind: 'committed',
          record,
          cooldown: { nextRefreshAvailableAtIso: nextRefreshIso },
        };
      } catch (error) {
        await safeReleaseLease(store, lease.token);
        const snapRead = await safeGetSnapshot(store);
        const cooldownRead = await safeGetCooldown(store);
        return {
          kind: 'failed',
          snapshot: (snapRead.ok ? snapRead.value : null) ?? fallbackSnapshot,
          cooldown: cooldownRead.ok ? cooldownRead.value : null,
          staleReason: error instanceof Error ? error.message : 'Unexpected refresh failure.',
          storeError: false,
        };
      } finally {
        stopped = true;
        clearTimeout(budgetTimer);
        if (renewalTimer !== undefined) {
          clearInterval(renewalTimer);
        }
      }
    };

    inFlightRefresh = execute().finally(() => {
      inFlightRefresh = null;
    });

    return inFlightRefresh;
  };

  const formatOutcomeForEndpoint = (
    outcome: RefreshOutcome,
    policy: { freshCacheControl: string; staleCacheControl: string }
  ): CoordinatorHttpResponse => {
    if (outcome.kind === 'committed') {
      return buildSnapshotResponse(outcome.record, {
        isStale: false,
        cacheSource: 'live-fetch',
        cooldown: outcome.cooldown,
        cacheControl: policy.freshCacheControl,
      });
    }

    if (outcome.kind === 'contended') {
      return buildSnapshotResponse(outcome.snapshot, {
        isStale: !outcome.isFresh,
        staleReason: outcome.isFresh ? undefined : outcome.staleReason,
        cacheSource: outcome.snapshot ? 'durable-cache' : 'fallback-baseline',
        cooldown: outcome.cooldown,
        cacheControl: outcome.isFresh ? policy.freshCacheControl : policy.staleCacheControl,
      });
    }

    return buildSnapshotResponse(outcome.snapshot, {
      isStale: true,
      staleReason: outcome.staleReason,
      cacheSource: outcome.snapshot ? 'durable-cache' : 'fallback-baseline',
      cooldown: outcome.cooldown,
      cacheControl: policy.staleCacheControl,
    });
  };

  return {
    async handleGetStats(): Promise<CoordinatorHttpResponse> {
      if (!deps.store) {
        return createResponse(
          200,
          createBaselineApiResponse(
            'Durable shared cache storage is not configured; live visitor refresh is disabled.',
            false
          ),
          'public, s-maxage=60, stale-while-revalidate=300'
        );
      }

      const [snapRead, cooldownRead] = await Promise.all([
        safeGetSnapshot(deps.store),
        safeGetCooldown(deps.store),
      ]);

      const cooldown = cooldownRead.ok ? cooldownRead.value : null;

      if (!snapRead.ok) {
        return buildSnapshotResponse(lastKnownSnapshot, {
          isStale: true,
          staleReason: `Durable cache storage temporarily unavailable (${snapRead.error}); serving fallback snapshot.`,
          cacheSource: lastKnownSnapshot ? 'durable-cache' : 'fallback-baseline',
          cooldown,
          cacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
        });
      }

      if (isFreshSnapshot(snapRead.value, now(), cacheTtlMs)) {
        return buildSnapshotResponse(snapRead.value, {
          isStale: false,
          cacheSource: 'durable-cache',
          cooldown,
          cacheControl: PUBLIC_GET_CACHE_CONTROL,
        });
      }

      const outcome = await runSharedRefresh(snapRead.value);
      return formatOutcomeForEndpoint(outcome, {
        freshCacheControl: PUBLIC_GET_CACHE_CONTROL,
        staleCacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
      });
    },

    async handleManualRefresh(): Promise<CoordinatorHttpResponse> {
      if (!deps.store) {
        return createResponse(
          200,
          createBaselineApiResponse(
            'Durable shared cache storage is not configured; manual refresh is disabled.',
            false
          ),
          PUBLIC_NO_STORE_CACHE_CONTROL
        );
      }

      const [snapRead, cooldownRead] = await Promise.all([
        safeGetSnapshot(deps.store),
        safeGetCooldown(deps.store),
      ]);

      if (!snapRead.ok || !cooldownRead.ok) {
        const preserved = (snapRead.ok ? snapRead.value : null) ?? lastKnownSnapshot;
        const reason = !snapRead.ok
          ? snapRead.error
          : cooldownRead.ok
            ? ''
            : cooldownRead.error;
        return buildSnapshotResponse(preserved, {
          isStale: true,
          staleReason: `Durable cache store temporarily unavailable (${reason}); manual refresh skipped.`,
          cacheSource: preserved ? 'durable-cache' : 'fallback-baseline',
          cooldown: cooldownRead.ok ? cooldownRead.value : null,
          cacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
        });
      }

      const nowMs = now();
      const cooldownMeta = computeCooldownMeta(cooldownRead.value, nowMs);

      if (cooldownMeta.cooldownRemainingSeconds > 0) {
        const isFresh = isFreshSnapshot(snapRead.value, nowMs, cacheTtlMs);
        return buildSnapshotResponse(snapRead.value, {
          isStale: !isFresh,
          staleReason: snapRead.value
            ? isFresh
              ? undefined
              : 'Refresh cooldown is active; serving last cached snapshot.'
            : 'Refresh cooldown is active; serving verified fallback baseline.',
          cacheSource: snapRead.value ? 'durable-cache' : 'fallback-baseline',
          cooldown: cooldownRead.value,
          cacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
        });
      }

      const outcome = await runSharedRefresh(snapRead.value);
      return formatOutcomeForEndpoint(outcome, {
        freshCacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
        staleCacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
      });
    },

    async handleCronSync(authorizationHeader?: string): Promise<CoordinatorHttpResponse> {
      const expected = deps.cronSecret;
      if (!expected || !constantTimeEqual(authorizationHeader ?? '', `Bearer ${expected}`)) {
        return createResponse(
          401,
          { error: 'Unauthorized cron sync request.' },
          PUBLIC_NO_STORE_CACHE_CONTROL
        );
      }

      if (!deps.store) {
        return createResponse(
          503,
          {
            error: 'Durable shared storage is not configured; cannot persist cron sync.',
          },
          PUBLIC_NO_STORE_CACHE_CONTROL
        );
      }

      const snapRead = await safeGetSnapshot(deps.store);
      if (!snapRead.ok) {
        return createResponse(
          503,
          {
            error: 'Durable cache storage unavailable during cron sync.',
            detail: snapRead.error,
          },
          PUBLIC_NO_STORE_CACHE_CONTROL
        );
      }

      const outcome = await runSharedRefresh(snapRead.value);
      if (outcome.kind === 'failed') {
        return createResponse(
          503,
          {
            error: outcome.staleReason,
            code: outcome.storeError ? 'DURABLE_STORE_ERROR' : 'UPSTREAM_SYNC_FAILED',
            preservedLastSyncedAt: outcome.snapshot?.syncedAtIso ?? null,
          },
          PUBLIC_NO_STORE_CACHE_CONTROL
        );
      }

      return formatOutcomeForEndpoint(outcome, {
        freshCacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
        staleCacheControl: PUBLIC_NO_STORE_CACHE_CONTROL,
      });
    },
  };
}

let cachedDefaultCoordinator: CodingStatsCoordinator | null = null;

export function getDefaultCoordinator(): CodingStatsCoordinator {
  if (cachedDefaultCoordinator) {
    return cachedDefaultCoordinator;
  }

  const config = readServerConfig();
  const store = config.durableStore ? new UpstashRestStore(config.durableStore) : null;

  cachedDefaultCoordinator = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: createCodeforcesAdapter(),
    codolioAdapter: createCodolioAdapter({
      totalSolvedOverall: config.codolioSnapshotTotal,
      asOf: config.codolioSnapshotAsOf,
    }),
    codeforcesHandle: config.codeforcesHandle,
    codolioHandle: config.codolioHandle,
    cronSecret: config.cronSecret,
  });

  return cachedDefaultCoordinator;
}
