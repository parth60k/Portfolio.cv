import { CODING_PROFILES } from '../../src/data/coding.ts';

export const CACHE_TTL_MS = 15 * 60 * 1000;
export const MANUAL_REFRESH_COOLDOWN_MS = 300 * 1000;
export const MANUAL_REFRESH_COOLDOWN_SECONDS = 300;

export const LEASE_TTL_SECONDS = 15;
export const LEASE_RENEWAL_INTERVAL_MS = 5_000;
export const MAX_REFRESH_DURATION_MS = 45_000;
export const REQUEST_TIMEOUT_MS = 4_000;

export const CODEFORCES_PACE_MS = 2_100;
export const CF_STATUS_PAGE_SIZE = 1_000;
export const CF_MAX_STATUS_PAGES = 5;
export const RECENT_ACCEPTED_LIMIT = 8;

export const REDIS_KEYS = {
  snapshot: 'coding_stats:snapshot',
  snapshotEpoch: 'coding_stats:snapshot_epoch',
  lock: 'coding_stats:lock',
  epoch: 'coding_stats:epoch',
  cooldown: 'coding_stats:cooldown',
} as const;

export interface DurableStoreEnvConfig {
  restUrl: string;
  restToken: string;
}

export interface ServerConfig {
  codeforcesHandle: string;
  codeforcesProfileUrl: string;
  codolioHandle: string;
  codolioProfileUrl: string;
  codolioSnapshotTotal: number;
  codolioSnapshotAsOf: string;
  cronSecret?: string;
  durableStore: DurableStoreEnvConfig | null;
}

export function readServerConfig(
  env: Record<string, string | undefined> = process.env
): ServerConfig {
  const restUrl = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const restToken = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  const codeforcesHandle = env.CODEFORCES_HANDLE || CODING_PROFILES.codeforces.handle;
  const codolioHandle = env.CODOLIO_HANDLE || CODING_PROFILES.codolio.handle;

  return {
    codeforcesHandle,
    codeforcesProfileUrl: `https://codeforces.com/profile/${encodeURIComponent(codeforcesHandle)}`,
    codolioHandle,
    codolioProfileUrl: `https://codolio.com/profile/${encodeURIComponent(codolioHandle)}`,
    codolioSnapshotTotal: CODING_PROFILES.codolio.snapshotTotalSolved,
    codolioSnapshotAsOf: CODING_PROFILES.codolio.snapshotAsOf,
    cronSecret: env.CRON_SECRET,
    durableStore:
      restUrl && restToken
        ? {
            restUrl: restUrl.replace(/\/+$/, ''),
            restToken,
          }
        : null,
  };
}
