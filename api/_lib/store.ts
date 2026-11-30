import { REDIS_KEYS, type DurableStoreEnvConfig } from './config.ts';
import type {
  CodingStatsCacheRecord,
  CommitSnapshotResult,
  CooldownRecord,
  CooldownWriteSpec,
  DurableStore,
  LeaseAcquireResult,
} from './types.ts';

export type FetchLike = typeof fetch;

const ACQUIRE_LEASE_LUA = `
local setOk = redis.call("set", KEYS[1], ARGV[1], "EX", tonumber(ARGV[2]), "NX")
if not setOk then
  return {0, 0}
end
local epoch = redis.call("incr", KEYS[2])
return {1, epoch}
`;

const RENEW_LEASE_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("expire", KEYS[1], tonumber(ARGV[2]))
end
return 0
`;

const COMMIT_SNAPSHOT_LUA = `
if redis.call("get", KEYS[1]) ~= ARGV[1] then
  return -1
end
local curEpoch = tonumber(redis.call("get", KEYS[3]) or "0") or 0
local newEpoch = tonumber(ARGV[3])
if not newEpoch or newEpoch <= curEpoch then
  return -2
end
redis.call("set", KEYS[2], ARGV[2])
redis.call("set", KEYS[3], ARGV[3])
if ARGV[4] ~= "" and tonumber(ARGV[5]) and tonumber(ARGV[5]) > 0 then
  redis.call("set", KEYS[4], ARGV[4], "EX", tonumber(ARGV[5]))
end
redis.call("del", KEYS[1])
return 1
`;

const RELEASE_LEASE_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
end
return 0
`;

interface UpstashResponse {
  result?: unknown;
  error?: string;
}

/**
 * Durable shared store backed by Upstash Redis / Vercel KV REST API via native fetch.
 */
export class UpstashRestStore implements DurableStore {
  private readonly restUrl: string;
  private readonly restToken: string;
  private readonly fetchImpl: FetchLike;

  constructor(config: DurableStoreEnvConfig, fetchImpl: FetchLike = fetch) {
    this.restUrl = config.restUrl;
    this.restToken = config.restToken;
    this.fetchImpl = fetchImpl;
  }

  private async exec(command: (string | number)[]): Promise<unknown> {
    const response = await this.fetchImpl(this.restUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(4_000),
    });

    if (!response.ok) {
      throw new Error(`Upstash REST request failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as UpstashResponse;
    if (payload.error) {
      throw new Error(`Upstash command error: ${payload.error}`);
    }

    return payload.result;
  }

  async getSnapshot(): Promise<CodingStatsCacheRecord | null> {
    const raw = await this.exec(['GET', REDIS_KEYS.snapshot]);
    if (typeof raw !== 'string' || raw.length === 0) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<CodingStatsCacheRecord>;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.syncedAtIso !== 'string' ||
        typeof parsed.fenceEpoch !== 'number' ||
        !parsed.data
      ) {
        return null;
      }
      return parsed as CodingStatsCacheRecord;
    } catch {
      return null;
    }
  }

  async acquireLease(token: string, ttlSeconds: number): Promise<LeaseAcquireResult> {
    const result = await this.exec([
      'EVAL',
      ACQUIRE_LEASE_LUA,
      2,
      REDIS_KEYS.lock,
      REDIS_KEYS.epoch,
      token,
      ttlSeconds,
    ]);

    if (!Array.isArray(result) || result.length < 2) {
      return { acquired: false };
    }

    const acquiredFlag = Number(result[0]);
    const epoch = Number(result[1]);
    if (acquiredFlag === 1 && Number.isFinite(epoch) && epoch > 0) {
      return { acquired: true, token, epoch };
    }

    return { acquired: false };
  }

  async renewLease(token: string, ttlSeconds: number): Promise<boolean> {
    const result = await this.exec([
      'EVAL',
      RENEW_LEASE_LUA,
      1,
      REDIS_KEYS.lock,
      token,
      ttlSeconds,
    ]);
    return Number(result) === 1;
  }

  async commitSnapshotWithLease(
    token: string,
    record: CodingStatsCacheRecord,
    cooldown?: CooldownWriteSpec
  ): Promise<CommitSnapshotResult> {
    const result = await this.exec([
      'EVAL',
      COMMIT_SNAPSHOT_LUA,
      4,
      REDIS_KEYS.lock,
      REDIS_KEYS.snapshot,
      REDIS_KEYS.snapshotEpoch,
      REDIS_KEYS.cooldown,
      token,
      JSON.stringify(record),
      record.fenceEpoch,
      cooldown?.nextRefreshAvailableAtIso ?? '',
      cooldown?.ttlSeconds ?? 0,
    ]);

    const code = Number(result);
    if (code === 1) {
      return { committed: true };
    }
    if (code === -2) {
      return { committed: false, reason: 'stale-epoch' };
    }
    return { committed: false, reason: 'lease-lost' };
  }

  async releaseLease(token: string): Promise<boolean> {
    const result = await this.exec(['EVAL', RELEASE_LEASE_LUA, 1, REDIS_KEYS.lock, token]);
    return Number(result) === 1;
  }

  async getCooldown(): Promise<CooldownRecord | null> {
    const raw = await this.exec(['GET', REDIS_KEYS.cooldown]);
    if (typeof raw !== 'string' || raw.length === 0) {
      return null;
    }
    return { nextRefreshAvailableAtIso: raw };
  }

  async setCooldown(nextRefreshAvailableAtIso: string, ttlSeconds: number): Promise<void> {
    await this.exec(['SET', REDIS_KEYS.cooldown, nextRefreshAvailableAtIso, 'EX', ttlSeconds]);
  }
}
