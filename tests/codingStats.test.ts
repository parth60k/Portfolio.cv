import assert from 'node:assert/strict';
import test from 'node:test';
import { createBaselineCodingStats } from '../src/data/coding.ts';
import type { CodingStatsApiResponse } from '../src/types/codingStats.ts';
import {
  buildCanonicalProblemKey,
  createCodeforcesAdapter,
} from '../api/_lib/adapters/codeforces.ts';
import { createCodolioAdapter } from '../api/_lib/adapters/codolio.ts';
import {
  CF_MAX_STATUS_PAGES,
  CODEFORCES_PACE_MS,
  MANUAL_REFRESH_COOLDOWN_MS,
} from '../api/_lib/config.ts';
import { createCodingStatsCoordinator } from '../api/_lib/coordinator.ts';
import {
  handleJsonEndpoint,
  type VercelResponseLike,
} from '../api/_lib/http.ts';
import type {
  CodeforcesNormalizedPayload,
  CodingStatsCacheRecord,
  CommitSnapshotResult,
  CooldownRecord,
  CooldownWriteSpec,
  DurableStore,
  LeaseAcquireResult,
} from '../api/_lib/types.ts';

class FakeDurableStore implements DurableStore {
  private snapshot: CodingStatsCacheRecord | null = null;
  private snapshotEpoch = 0;
  private epochCounter = 0;
  private lock: { token: string; expiresAtMs: number } | null = null;
  private cooldown: { value: string; expiresAtMs: number } | null = null;
  public nowMs: number;
  public renewCalls = 0;
  public forceNextRenewFalse = false;
  public throwOn: Partial<
    Record<
      'getSnapshot' | 'getCooldown' | 'acquireLease' | 'commitSnapshotWithLease' | 'setCooldown',
      string
    >
  > = {};

  constructor(initialNowMs = Date.UTC(2026, 10, 30, 12, 0, 0)) {
    this.nowMs = initialNowMs;
  }

  seedSnapshot(record: CodingStatsCacheRecord): void {
    this.snapshot = record;
    this.snapshotEpoch = record.fenceEpoch;
    this.epochCounter = Math.max(this.epochCounter, record.fenceEpoch);
  }

  async getSnapshot(): Promise<CodingStatsCacheRecord | null> {
    if (this.throwOn.getSnapshot) {
      throw new Error(this.throwOn.getSnapshot);
    }
    return this.snapshot;
  }

  async acquireLease(token: string, ttlSeconds: number): Promise<LeaseAcquireResult> {
    if (this.throwOn.acquireLease) {
      throw new Error(this.throwOn.acquireLease);
    }
    if (this.lock && this.nowMs < this.lock.expiresAtMs) {
      return { acquired: false };
    }
    this.epochCounter += 1;
    this.lock = {
      token,
      expiresAtMs: this.nowMs + ttlSeconds * 1000,
    };
    return { acquired: true, token, epoch: this.epochCounter };
  }

  async renewLease(token: string, ttlSeconds: number): Promise<boolean> {
    this.renewCalls += 1;
    if (this.forceNextRenewFalse) {
      this.forceNextRenewFalse = false;
      this.lock = null;
      return false;
    }
    if (!this.lock || this.lock.token !== token || this.nowMs >= this.lock.expiresAtMs) {
      return false;
    }
    this.lock.expiresAtMs = this.nowMs + ttlSeconds * 1000;
    return true;
  }

  async commitSnapshotWithLease(
    token: string,
    record: CodingStatsCacheRecord,
    cooldown?: CooldownWriteSpec
  ): Promise<CommitSnapshotResult> {
    if (this.throwOn.commitSnapshotWithLease) {
      throw new Error(this.throwOn.commitSnapshotWithLease);
    }
    if (!this.lock || this.lock.token !== token || this.nowMs >= this.lock.expiresAtMs) {
      return { committed: false, reason: 'lease-lost' };
    }
    if (record.fenceEpoch <= this.snapshotEpoch) {
      return { committed: false, reason: 'stale-epoch' };
    }
    this.snapshot = record;
    this.snapshotEpoch = record.fenceEpoch;
    if (cooldown && cooldown.ttlSeconds > 0) {
      this.cooldown = {
        value: cooldown.nextRefreshAvailableAtIso,
        expiresAtMs: this.nowMs + cooldown.ttlSeconds * 1000,
      };
    }
    this.lock = null;
    return { committed: true };
  }

  async releaseLease(token: string): Promise<boolean> {
    if (this.lock && this.lock.token === token) {
      this.lock = null;
      return true;
    }
    return false;
  }

  async getCooldown(): Promise<CooldownRecord | null> {
    if (this.throwOn.getCooldown) {
      throw new Error(this.throwOn.getCooldown);
    }
    if (!this.cooldown || this.nowMs >= this.cooldown.expiresAtMs) {
      this.cooldown = null;
      return null;
    }
    return { nextRefreshAvailableAtIso: this.cooldown.value };
  }

  async setCooldown(nextRefreshAvailableAtIso: string, ttlSeconds: number): Promise<void> {
    if (this.throwOn.setCooldown) {
      throw new Error(this.throwOn.setCooldown);
    }
    this.cooldown = {
      value: nextRefreshAvailableAtIso,
      expiresAtMs: this.nowMs + ttlSeconds * 1000,
    };
  }
}

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function makeSampleCodeforcesPayload(
  overrides: Partial<CodeforcesNormalizedPayload> = {}
): CodeforcesNormalizedPayload {
  return {
    handle: 'parth_mane6',
    profileUrl: 'https://codeforces.com/profile/parth_mane6',
    currentRating: 1140,
    maxRating: 1140,
    rank: 'newbie',
    maxRank: 'newbie',
    uniqueSolvedCount: 140,
    acceptedSubmissionsCount: 142,
    excludedSubmissionsCount: 0,
    isSolvedCountPartial: false,
    submissionsScannedCount: 295,
    ratedContestsCount: 6,
    ratingHistory: [
      {
        contestId: 2001,
        contestName: 'Codeforces Round 969',
        rank: 4200,
        oldRating: 1090,
        newRating: 1140,
        delta: 50,
        timestampIso: '2026-11-28T17:00:00.000Z',
      },
    ],
    recentAccepted: [],
    ...overrides,
  };
}

function createMockVercelRes(): VercelResponseLike & { headers: Record<string, string>; bodyText: string } {
  const res = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    bodyText: '',
    setHeader(name: string, value: string) {
      this.headers[name] = value;
    },
    end(body = '') {
      this.bodyText = body;
    },
  };
  return res;
}

test('1. Successful Codeforces sync normalizes stats, enforces >=2.1s pacing, and preserves Codolio snapshot', async () => {
  const sleepCalls: number[] = [];
  const requestedUrls: string[] = [];

  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    requestedUrls.push(url);

    if (url.includes('user.info')) {
      return makeJsonResponse({
        status: 'OK',
        result: [{ handle: 'parth_mane6', rating: 1152, maxRating: 1152, rank: 'newbie', maxRank: 'newbie' }],
      });
    }
    if (url.includes('user.rating')) {
      return makeJsonResponse({
        status: 'OK',
        result: [
          {
            contestId: 100,
            contestName: 'Round 100',
            rank: 1500,
            ratingUpdateTimeSeconds: 1790000000,
            oldRating: 0,
            newRating: 722,
          },
          {
            contestId: 101,
            contestName: 'Round 101',
            rank: 1200,
            ratingUpdateTimeSeconds: 1795000000,
            oldRating: 722,
            newRating: 1152,
          },
        ],
      });
    }
    if (url.includes('user.status')) {
      return makeJsonResponse({
        status: 'OK',
        result: [
          {
            id: 1,
            contestId: 101,
            creationTimeSeconds: 1795000500,
            verdict: 'OK',
            programmingLanguage: 'C++20',
            problem: { contestId: 101, index: 'A', name: 'Watermelon', rating: 800, tags: ['math'] },
          },
        ],
      });
    }

    return makeJsonResponse({ status: 'FAILED' }, 404);
  };

  const cfAdapter = createCodeforcesAdapter({
    fetchImpl: mockFetch,
    sleep: async (ms) => {
      sleepCalls.push(ms);
    },
  });

  const store = new FakeDurableStore();
  const coordinator = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: cfAdapter,
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
  });

  const res = await coordinator.handleGetStats();
  assert.equal(res.status, 200);
  const body = res.body as CodingStatsApiResponse;
  assert.equal(body.meta.isStale, false);
  assert.equal(body.meta.cacheSource, 'live-fetch');
  assert.equal(body.data.codeforces.currentRating, 1152);
  assert.equal(body.data.codeforces.maxRating, 1152);
  assert.equal(body.data.codeforces.ratedContestsCount, 2);
  assert.equal(body.data.codeforces.uniqueSolvedCount, 1);
  assert.equal(body.data.codeforces.isSolvedCountPartial, false);
  assert.equal(body.data.totalSolvedOverall, 202);
  assert.equal(body.data.totalSolvedSource.syncMode, 'verified-snapshot');
  assert.equal(requestedUrls.length, 3);
  assert.equal(sleepCalls.length, 2);
  assert.ok(sleepCalls.every((ms) => ms >= CODEFORCES_PACE_MS));
});

test('2. Stable problem deduplication ignores name/submission.id and excludes submissions without stable identifiers', async () => {
  assert.equal(
    buildCanonicalProblemKey({ contestId: 2000, index: 'B', name: 'Old Name' }),
    'cf:2000:B'
  );
  assert.equal(
    buildCanonicalProblemKey({ problemsetName: 'acmsguru', index: '100', name: 'A+B' }),
    'ps:acmsguru:100'
  );
  assert.equal(
    buildCanonicalProblemKey({ index: 'C', name: 'Custom Problem Without ID' }),
    null
  );

  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    if (url.includes('user.info')) {
      return makeJsonResponse({
        status: 'OK',
        result: [{ handle: 'parth_mane6', rating: 1090, maxRating: 1090, rank: 'newbie', maxRank: 'newbie' }],
      });
    }
    if (url.includes('user.rating')) {
      return makeJsonResponse({ status: 'OK', result: [] });
    }
    return makeJsonResponse({
      status: 'OK',
      result: [
        {
          id: 1,
          contestId: 1990,
          creationTimeSeconds: 1790000100,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { contestId: 1990, index: 'A', name: 'Title Variant One' },
        },
        {
          id: 2,
          contestId: 1990,
          creationTimeSeconds: 1790000200,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { contestId: 1990, index: 'A', name: 'Title Variant Two' },
        },
        {
          id: 3,
          creationTimeSeconds: 1790000300,
          verdict: 'OK',
          programmingLanguage: 'Python 3',
          problem: { problemsetName: 'acmsguru', index: '101', name: 'Domino' },
        },
        {
          id: 4,
          creationTimeSeconds: 1790000400,
          verdict: 'OK',
          programmingLanguage: 'Python 3',
          problem: { problemsetName: 'acmsguru', index: '101', name: 'Domino Renamed' },
        },
        // Must be excluded even though submission.id and submission.contestId are present
        {
          id: 998,
          contestId: 5555,
          creationTimeSeconds: 1790000450,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { index: 'D', name: 'Unidentified Problem One' },
        },
        {
          id: 999,
          creationTimeSeconds: 1790000460,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { index: 'D', name: 'Unidentified Problem Duplicate' },
        },
        {
          id: 5,
          contestId: 1990,
          creationTimeSeconds: 1790000500,
          verdict: 'WRONG_ANSWER',
          programmingLanguage: 'C++20',
          problem: { contestId: 1990, index: 'C', name: 'Unsolved Problem' },
        },
      ],
    });
  };

  const cfAdapter = createCodeforcesAdapter({
    fetchImpl: mockFetch,
    sleep: async () => {},
  });

  const result = await cfAdapter.fetchStats({
    handle: 'parth_mane6',
    nowIso: '2026-11-30T12:00:00.000Z',
  });

  assert.equal(result.ok, true);
  assert.equal(result.payload?.uniqueSolvedCount, 2);
  assert.equal(result.payload?.acceptedSubmissionsCount, 4);
  assert.equal(result.payload?.excludedSubmissionsCount, 2);
  assert.match(result.payload?.solvedCountNote ?? '', /Excluded 2 accepted submissions missing a stable problem identifier/i);
  assert.equal(result.payload?.ratedContestsCount, 0);
  assert.deepEqual(result.payload?.ratingHistory, []);
});

test('3. Codeforces pagination stops at documented max page limit and marks solved count as partial', async () => {
  let statusCalls = 0;

  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    if (url.includes('user.info')) {
      return makeJsonResponse({
        status: 'OK',
        result: [{ handle: 'parth_mane6', rating: 1200, maxRating: 1200, rank: 'pupil', maxRank: 'pupil' }],
      });
    }
    if (url.includes('user.rating')) {
      return makeJsonResponse({ status: 'OK', result: [] });
    }
    statusCalls += 1;
    return makeJsonResponse({
      status: 'OK',
      result: [
        {
          id: statusCalls * 10 + 1,
          contestId: 2100 + statusCalls,
          creationTimeSeconds: 1790000000 + statusCalls,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { contestId: 2100 + statusCalls, index: 'A', name: `Prob ${statusCalls}-A` },
        },
        {
          id: statusCalls * 10 + 2,
          contestId: 2100 + statusCalls,
          creationTimeSeconds: 1790000000 + statusCalls,
          verdict: 'OK',
          programmingLanguage: 'C++20',
          problem: { contestId: 2100 + statusCalls, index: 'B', name: `Prob ${statusCalls}-B` },
        },
      ],
    });
  };

  const cfAdapter = createCodeforcesAdapter({
    fetchImpl: mockFetch,
    sleep: async () => {},
    pageSize: 2,
    maxStatusPages: CF_MAX_STATUS_PAGES,
  });

  const result = await cfAdapter.fetchStats({
    handle: 'parth_mane6',
    nowIso: '2026-11-30T12:00:00.000Z',
  });

  assert.equal(result.ok, true);
  assert.equal(statusCalls, CF_MAX_STATUS_PAGES);
  assert.equal(result.payload?.isSolvedCountPartial, true);
  assert.equal(result.payload?.submissionsScannedCount, CF_MAX_STATUS_PAGES * 2);
  assert.match(result.payload?.solvedCountNote ?? '', /Partial count/i);
});

test('4. Shared cooldown across instances blocks manual refresh after GET-triggered sync', async () => {
  const store = new FakeDurableStore();
  let upstreamCalls = 0;

  const makeAdapter = () => ({
    id: 'codeforces' as const,
    label: 'Codeforces',
    supportsAutomatedLiveSync: true,
    async fetchStats() {
      upstreamCalls += 1;
      return {
        platform: 'codeforces' as const,
        syncMode: 'live-api' as const,
        fetchedAtIso: new Date(store.nowMs).toISOString(),
        ok: true,
        payload: makeSampleCodeforcesPayload({ currentRating: 1110 + upstreamCalls }),
      };
    },
  });

  const instanceA = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: makeAdapter(),
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
  });

  const instanceB = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: makeAdapter(),
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
  });

  const firstGet = await instanceA.handleGetStats();
  assert.equal((firstGet.body as CodingStatsApiResponse).meta.cacheSource, 'live-fetch');
  assert.equal(upstreamCalls, 1);

  const secondGet = await instanceB.handleGetStats();
  assert.equal((secondGet.body as CodingStatsApiResponse).meta.cacheSource, 'durable-cache');
  assert.equal(upstreamCalls, 1);

  store.nowMs += 60_000;
  const blockedRefresh = await instanceB.handleManualRefresh();
  const blockedBody = blockedRefresh.body as CodingStatsApiResponse;
  assert.equal(upstreamCalls, 1);
  assert.equal(blockedBody.meta.cooldownRemainingSeconds, 240);
  assert.equal(blockedBody.data.codeforces.currentRating, 1111);

  store.nowMs += MANUAL_REFRESH_COOLDOWN_MS;
  const liveRefresh = await instanceB.handleManualRefresh();
  const liveBody = liveRefresh.body as CodingStatsApiResponse;
  assert.equal(upstreamCalls, 2);
  assert.equal(liveBody.meta.cacheSource, 'live-fetch');
  assert.equal(liveBody.data.codeforces.currentRating, 1112);
});

test('5. Concurrent refresh across two instances triggers only 1 upstream fetch via shared lease lock', async () => {
  const store = new FakeDurableStore();
  let upstreamCalls = 0;
  let releaseUpstreamFetch!: () => void;
  const upstreamGate = new Promise<void>((resolve) => {
    releaseUpstreamFetch = resolve;
  });

  const adapterFactory = () => ({
    id: 'codeforces' as const,
    label: 'Codeforces',
    supportsAutomatedLiveSync: true,
    async fetchStats() {
      upstreamCalls += 1;
      await upstreamGate;
      return {
        platform: 'codeforces' as const,
        syncMode: 'live-api' as const,
        fetchedAtIso: new Date(store.nowMs).toISOString(),
        ok: true,
        payload: makeSampleCodeforcesPayload({ uniqueSolvedCount: 150 }),
      };
    },
  });

  let tokenIndex = 0;
  const instanceA = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: adapterFactory(),
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    createLeaseToken: () => `token-${++tokenIndex}`,
    contentionPollAttempts: 2,
    contentionPollDelayMs: 5,
  });

  const instanceB = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: adapterFactory(),
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    createLeaseToken: () => `token-${++tokenIndex}`,
    contentionPollAttempts: 3,
    contentionPollDelayMs: 5,
  });

  const pendingA = instanceA.handleGetStats();
  await new Promise((r) => setTimeout(r, 1));
  const pendingB = instanceB.handleGetStats();

  releaseUpstreamFetch();
  const [resA, resB] = await Promise.all([pendingA, pendingB]);

  assert.equal(upstreamCalls, 1);
  assert.equal((resA.body as CodingStatsApiResponse).data.codeforces.uniqueSolvedCount, 150);
  assert.equal((resB.body as CodingStatsApiResponse).data.codeforces.uniqueSolvedCount, 150);
  assert.equal((resB.body as CodingStatsApiResponse).meta.cacheSource, 'durable-cache');
});

test('6. End-to-end two-coordinator stale-owner race rejects expired owner commit and preserves winning snapshot', async () => {
  const store = new FakeDurableStore();
  let unblockSlowOwnerA!: () => void;
  const slowGateA = new Promise<void>((resolve) => {
    unblockSlowOwnerA = resolve;
  });

  const coordA = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      async fetchStats() {
        await slowGateA;
        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: new Date(store.nowMs).toISOString(),
          ok: true,
          payload: makeSampleCodeforcesPayload({ currentRating: 1050, uniqueSolvedCount: 120 }),
        };
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    createLeaseToken: () => 'owner-a',
    leaseTtlSeconds: 15,
    leaseRenewalIntervalMs: 0, // simulate GC pause missing heartbeat before lease expires
  });

  const coordB = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      async fetchStats() {
        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: new Date(store.nowMs).toISOString(),
          ok: true,
          payload: makeSampleCodeforcesPayload({ currentRating: 1320, uniqueSolvedCount: 165 }),
        };
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    createLeaseToken: () => 'owner-b',
    leaseTtlSeconds: 15,
    leaseRenewalIntervalMs: 0,
  });

  // Coordinator A starts refresh (epoch 1) and hangs
  const pendingA = coordA.handleGetStats();
  await new Promise((r) => setTimeout(r, 5));

  // Lease A expires after 16s; Coordinator B acquires epoch 2 and commits fresher data
  store.nowMs += 16_000;
  const resB = await coordB.handleGetStats();
  const bodyB = resB.body as CodingStatsApiResponse;
  assert.equal(bodyB.data.codeforces.currentRating, 1320);
  assert.equal(bodyB.meta.cacheSource, 'live-fetch');

  // Coordinator A finally resolves its stale fetch and attempts commit -> rejected atomically
  unblockSlowOwnerA();
  const resA = await pendingA;
  const bodyA = resA.body as CodingStatsApiResponse;
  assert.equal(bodyA.data.codeforces.currentRating, 1320);
  assert.equal(bodyA.data.codeforces.uniqueSolvedCount, 165);
  assert.equal((await store.getSnapshot())?.data.codeforces.currentRating, 1320);
  assert.equal((await store.getSnapshot())?.fenceEpoch, 2);
});

test('7. Lease heartbeat loss aborts upstream fetch without corrupting stored cache', async () => {
  const store = new FakeDurableStore();
  const baseline = createBaselineCodingStats();
  store.seedSnapshot({
    data: { ...baseline, codeforces: { ...baseline.codeforces, currentRating: 1250 } },
    syncedAtIso: new Date(store.nowMs - 20 * 60_000).toISOString(),
    fenceEpoch: 2,
  });

  let sawAbortSignal = false;
  const coordinator = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      fetchStats(ctx) {
        return new Promise((resolve) => {
          store.forceNextRenewFalse = true;
          ctx.signal?.addEventListener(
            'abort',
            () => {
              sawAbortSignal = true;
              resolve({
                platform: 'codeforces',
                syncMode: 'unavailable',
                fetchedAtIso: ctx.nowIso,
                ok: false,
                error: 'Lease expired mid-refresh',
              });
            },
            { once: true }
          );
        });
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    leaseRenewalIntervalMs: 5,
    maxRefreshDurationMs: 1_000,
  });

  const res = await coordinator.handleGetStats();
  const body = res.body as CodingStatsApiResponse;
  assert.equal(sawAbortSignal, true);
  assert.equal(body.meta.isStale, true);
  assert.equal(body.data.codeforces.currentRating, 1250);
});

test('8. Cron sync bypasses manual cooldown, enforces CRON_SECRET, obeys shared lock, and returns 503 on failure', async () => {
  const store = new FakeDurableStore();
  let upstreamCalls = 0;
  let shouldFailUpstream = false;

  const coordinator = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      async fetchStats() {
        upstreamCalls += 1;
        if (shouldFailUpstream) {
          return {
            platform: 'codeforces',
            syncMode: 'unavailable',
            fetchedAtIso: new Date(store.nowMs).toISOString(),
            ok: false,
            error: 'Codeforces upstream offline',
          };
        }
        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: new Date(store.nowMs).toISOString(),
          ok: true,
          payload: makeSampleCodeforcesPayload({ currentRating: 1180 + upstreamCalls }),
        };
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    cronSecret: 'super-secret-token',
    now: () => store.nowMs,
  });

  const unauth = await coordinator.handleCronSync('Bearer wrong');
  assert.equal(unauth.status, 401);
  assert.equal(upstreamCalls, 0);

  await coordinator.handleManualRefresh();
  assert.equal(upstreamCalls, 1);

  const manualAgain = await coordinator.handleManualRefresh();
  assert.equal(upstreamCalls, 1);
  assert.ok((manualAgain.body as CodingStatsApiResponse).meta.cooldownRemainingSeconds > 0);

  const cronRes = await coordinator.handleCronSync('Bearer super-secret-token');
  assert.equal(cronRes.status, 200);
  assert.equal(cronRes.headers['Cache-Control'], 'no-store');
  assert.equal(upstreamCalls, 2);
  assert.equal((cronRes.body as CodingStatsApiResponse).data.codeforces.currentRating, 1182);

  // Upstream failure during cron returns controlled 503 JSON error while preserving snapshot
  shouldFailUpstream = true;
  const cronFail = await coordinator.handleCronSync('Bearer super-secret-token');
  assert.equal(cronFail.status, 503);
  assert.equal((cronFail.body as { code?: string }).code, 'UPSTREAM_SYNC_FAILED');
  assert.equal((await store.getSnapshot())?.data.codeforces.currentRating, 1182);
  shouldFailUpstream = false;

  await store.acquireLease('external-worker', 15);
  const cronContended = await coordinator.handleCronSync('Bearer super-secret-token');
  assert.equal(cronContended.status, 200);
  assert.equal(upstreamCalls, 3);
});

test('9. Missing durable storage blocks unrestricted visitor upstream refreshes', async () => {
  let upstreamCalls = 0;

  const coordinator = createCodingStatsCoordinator({
    store: null,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      async fetchStats() {
        upstreamCalls += 1;
        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: '2026-11-30T12:00:00.000Z',
          ok: true,
          payload: makeSampleCodeforcesPayload(),
        };
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    cronSecret: 'secret',
  });

  const getRes = await coordinator.handleGetStats();
  const refreshRes = await coordinator.handleManualRefresh();
  const cronRes = await coordinator.handleCronSync('Bearer secret');

  assert.equal(upstreamCalls, 0);
  assert.equal((getRes.body as CodingStatsApiResponse).meta.durableStorageConfigured, false);
  assert.equal((getRes.body as CodingStatsApiResponse).meta.cacheSource, 'fallback-baseline');
  assert.equal((getRes.body as CodingStatsApiResponse).meta.isStale, true);
  assert.equal((refreshRes.body as CodingStatsApiResponse).meta.cacheSource, 'fallback-baseline');
  assert.equal(cronRes.status, 503);
});

test('10. Upstream timeout, maxRefreshDuration budget, 503, and malformed upstream JSON preserve cached snapshot', async () => {
  const store = new FakeDurableStore();
  const baseline = createBaselineCodingStats();
  store.seedSnapshot({
    data: {
      ...baseline,
      codeforces: {
        ...baseline.codeforces,
        currentRating: 1120,
        uniqueSolvedCount: 136,
      },
    },
    syncedAtIso: new Date(store.nowMs - 20 * 60_000).toISOString(),
    fenceEpoch: 5,
  });

  // Case A: per-request timeout aborts hung fetch
  const cfTimeout = createCodeforcesAdapter({
    fetchImpl: (_input, init) =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason ?? new Error('Aborted'));
        });
      }),
    sleep: async () => {},
    requestTimeoutMs: 15,
  });

  const resTimeout = await createCodingStatsCoordinator({
    store,
    codeforcesAdapter: cfTimeout,
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
  }).handleGetStats();

  assert.equal((resTimeout.body as CodingStatsApiResponse).meta.isStale, true);
  assert.match((resTimeout.body as CodingStatsApiResponse).meta.staleReason ?? '', /timed out/i);
  assert.equal((resTimeout.body as CodingStatsApiResponse).data.codeforces.currentRating, 1120);

  // Case B: overall maxRefreshDurationMs aborts multi-step fetch cleanly
  const cfBudgetAbort = createCodeforcesAdapter({
    fetchImpl: async () =>
      makeJsonResponse({
        status: 'OK',
        result: [{ handle: 'parth_mane6', rating: 1300, maxRating: 1300 }],
      }),
    sleep: async (ms, sig) =>
      new Promise((resolve, reject) => {
        const t = setTimeout(resolve, ms);
        sig?.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new Error('Aborted due to refresh budget'));
        });
      }),
    paceMs: 200,
  });

  const resBudget = await createCodingStatsCoordinator({
    store,
    codeforcesAdapter: cfBudgetAbort,
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
    maxRefreshDurationMs: 25,
    leaseRenewalIntervalMs: 0,
  }).handleGetStats();

  assert.equal((resBudget.body as CodingStatsApiResponse).meta.isStale, true);
  assert.equal((resBudget.body as CodingStatsApiResponse).data.codeforces.currentRating, 1120);

  // Case C: malformed JSON body
  const cfMalformedJson = createCodeforcesAdapter({
    fetchImpl: async () => new Response('{not-valid-json', { status: 200 }),
    sleep: async () => {},
  });

  const resMalformed = await createCodingStatsCoordinator({
    store,
    codeforcesAdapter: cfMalformedJson,
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    now: () => store.nowMs,
  }).handleManualRefresh();

  assert.equal((resMalformed.body as CodingStatsApiResponse).meta.isStale, true);
  assert.equal((resMalformed.body as CodingStatsApiResponse).data.codeforces.currentRating, 1120);
  assert.equal((await store.getSnapshot())?.data.codeforces.currentRating, 1120);
});

test('11. DurableStore/Redis failures at every call site never throw unhandled errors and fail safely', async () => {
  const baseline = createBaselineCodingStats();
  const cachedRecord: CodingStatsCacheRecord = {
    data: { ...baseline, codeforces: { ...baseline.codeforces, currentRating: 1199, uniqueSolvedCount: 141 } },
    syncedAtIso: '2026-11-30T11:30:00.000Z',
    fenceEpoch: 4,
  };

  const makeCoord = (store: FakeDurableStore, cfRating = 1222) =>
    createCodingStatsCoordinator({
      store,
      codeforcesAdapter: {
        id: 'codeforces',
        label: 'Codeforces',
        supportsAutomatedLiveSync: true,
        async fetchStats() {
          return {
            platform: 'codeforces',
            syncMode: 'live-api',
            fetchedAtIso: new Date(store.nowMs).toISOString(),
            ok: true,
            payload: makeSampleCodeforcesPayload({ currentRating: cfRating }),
          };
        },
      },
      codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
      codeforcesHandle: 'parth_mane6',
      codolioHandle: 'static_2007',
      cronSecret: 'cron-secret',
      now: () => store.nowMs,
    });

  // A. Warm instance remembers lastKnownSnapshot when getSnapshot fails later
  {
    const store = new FakeDurableStore();
    store.seedSnapshot({
      ...cachedRecord,
      syncedAtIso: new Date(store.nowMs - 2 * 60_000).toISOString(),
    });
    const coord = makeCoord(store);
    await coord.handleGetStats(); // warms lastKnownSnapshot from fresh durable cache (1199)

    store.throwOn.getSnapshot = 'Redis READ ECONNRESET';
    const getErr = await coord.handleGetStats();
    const postErr = await coord.handleManualRefresh();
    const cronErr = await coord.handleCronSync('Bearer cron-secret');

    assert.equal(getErr.status, 200);
    assert.equal((getErr.body as CodingStatsApiResponse).meta.isStale, true);
    assert.equal((getErr.body as CodingStatsApiResponse).data.codeforces.currentRating, 1199);
    assert.equal(postErr.status, 200);
    assert.equal((postErr.body as CodingStatsApiResponse).data.codeforces.currentRating, 1199);
    assert.equal(cronErr.status, 503);
    assert.equal((cronErr.body as { error?: string }).error?.includes('unavailable'), true);
  }

  // B. getCooldown throws -> POST skips upstream refresh cleanly
  {
    const store = new FakeDurableStore();
    store.seedSnapshot(cachedRecord);
    store.throwOn.getCooldown = 'Redis cooldown timeout';
    const coord = makeCoord(store);
    const postCooldownErr = await coord.handleManualRefresh();
    assert.equal(postCooldownErr.status, 200);
    assert.equal((postCooldownErr.body as CodingStatsApiResponse).meta.isStale, true);
    assert.equal((postCooldownErr.body as CodingStatsApiResponse).data.codeforces.currentRating, 1199);
  }

  // C. acquireLease throws -> GET/POST preserve stale snapshot, Cron returns 503
  {
    const store = new FakeDurableStore();
    store.seedSnapshot(cachedRecord);
    store.throwOn.acquireLease = 'Redis SET NX failure';
    const coord = makeCoord(store);
    const getLockErr = await coord.handleGetStats();
    const postLockErr = await coord.handleManualRefresh();
    const cronLockErr = await coord.handleCronSync('Bearer cron-secret');

    assert.equal((getLockErr.body as CodingStatsApiResponse).meta.isStale, true);
    assert.equal((getLockErr.body as CodingStatsApiResponse).data.codeforces.currentRating, 1199);
    assert.equal((postLockErr.body as CodingStatsApiResponse).data.codeforces.currentRating, 1199);
    assert.equal(cronLockErr.status, 503);
    assert.equal((cronLockErr.body as { code?: string }).code, 'DURABLE_STORE_ERROR');
  }

  // D. commitSnapshotWithLease throws -> does not overwrite or mislabel as live-fetch
  {
    const store = new FakeDurableStore();
    store.seedSnapshot(cachedRecord);
    store.throwOn.commitSnapshotWithLease = 'Redis EVAL write error';
    const coord = makeCoord(store, 1444);
    const getCommitErr = await coord.handleGetStats();
    const cronCommitErr = await coord.handleCronSync('Bearer cron-secret');

    const body = getCommitErr.body as CodingStatsApiResponse;
    assert.equal(body.meta.isStale, true);
    assert.equal(body.meta.cacheSource, 'durable-cache');
    assert.equal(body.data.codeforces.currentRating, 1199);
    assert.equal(cronCommitErr.status, 503);
  }

  // E. setCooldown throws after commit succeeds -> snapshot preserved without unhandled crash
  {
    const store = new FakeDurableStore();
    store.seedSnapshot(cachedRecord);
    store.throwOn.setCooldown = 'Redis cooldown SET failure';
    const coord = makeCoord(store, 1260);
    const getSetCooldownErr = await coord.handleGetStats();
    const body = getSetCooldownErr.body as CodingStatsApiResponse;
    assert.equal(getSetCooldownErr.status, 200);
    assert.equal(body.meta.isStale, false);
    assert.equal(body.meta.cacheSource, 'live-fetch');
    assert.equal(body.data.codeforces.currentRating, 1260);
  }
});

test('12. HTTP handler 405 enforcement, 500 safety, cron auth, and GET/POST/cron Cache-Control separation', async () => {
  // 405 method enforcement and handler error boundary
  const badGetRes = createMockVercelRes();
  await handleJsonEndpoint(
    { method: 'POST', headers: {} },
    badGetRes,
    'GET',
    async () => ({ status: 200, headers: {}, body: {} })
  );
  assert.equal(badGetRes.statusCode, 405);
  assert.equal(badGetRes.headers.Allow, 'GET');

  const badPostRes = createMockVercelRes();
  await handleJsonEndpoint(
    { method: 'GET', headers: {} },
    badPostRes,
    'POST',
    async () => ({ status: 200, headers: {}, body: {} })
  );
  assert.equal(badPostRes.statusCode, 405);
  assert.equal(badPostRes.headers.Allow, 'POST');

  const crashRes = createMockVercelRes();
  await handleJsonEndpoint(
    { method: 'GET', headers: {} },
    crashRes,
    'GET',
    async () => {
      throw new Error('Unexpected runtime defect');
    }
  );
  assert.equal(crashRes.statusCode, 500);
  assert.equal(crashRes.headers['Cache-Control'], 'no-store');
  assert.deepEqual(JSON.parse(crashRes.bodyText), { error: 'Internal server error' });

  // Concurrent GET + POST + cron sharing inFlightRefresh receive independent Cache-Control headers
  const store = new FakeDurableStore();
  let releaseUpstream!: () => void;
  const gate = new Promise<void>((resolve) => {
    releaseUpstream = resolve;
  });

  const coordinator = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: {
      id: 'codeforces',
      label: 'Codeforces',
      supportsAutomatedLiveSync: true,
      async fetchStats() {
        await gate;
        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: new Date(store.nowMs).toISOString(),
          ok: true,
          payload: makeSampleCodeforcesPayload({ currentRating: 1210 }),
        };
      },
    },
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    cronSecret: 'cron-key',
    now: () => store.nowMs,
  });

  // Also check cron fails with 401 when CRON_SECRET is unset
  const noSecretCoord = createCodingStatsCoordinator({
    store,
    codeforcesAdapter: createCodeforcesAdapter({ fetchImpl: async () => new Response('') }),
    codolioAdapter: createCodolioAdapter({ totalSolvedOverall: 202, asOf: '2026-11-30' }),
    codeforcesHandle: 'parth_mane6',
    codolioHandle: 'static_2007',
    cronSecret: undefined,
  });
  assert.equal((await noSecretCoord.handleCronSync('Bearer anything')).status, 401);

  const pendingGet = coordinator.handleGetStats();
  await new Promise((r) => setTimeout(r, 1));
  const pendingPost = coordinator.handleManualRefresh();
  const pendingCron = coordinator.handleCronSync('Bearer cron-key');

  releaseUpstream();
  const [getRes, postRes, cronRes] = await Promise.all([pendingGet, pendingPost, pendingCron]);

  assert.equal(getRes.headers['Cache-Control'], 'public, s-maxage=300, stale-while-revalidate=1800');
  assert.equal(postRes.headers['Cache-Control'], 'no-store');
  assert.equal(cronRes.headers['Cache-Control'], 'no-store');
  assert.equal((getRes.body as CodingStatsApiResponse).data.codeforces.currentRating, 1210);
  assert.equal((postRes.body as CodingStatsApiResponse).data.codeforces.currentRating, 1210);
  assert.equal((cronRes.body as CodingStatsApiResponse).data.codeforces.currentRating, 1210);
});
