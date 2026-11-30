import type { CodingPlatformId, PlatformSyncMode } from '../../../src/types/codingStats.ts';

export interface AdapterFetchContext {
  handle: string;
  nowIso: string;
  signal?: AbortSignal;
}

export interface AdapterResult<TPayload> {
  platform: CodingPlatformId;
  syncMode: PlatformSyncMode;
  fetchedAtIso: string;
  ok: boolean;
  payload?: TPayload;
  error?: string;
}

export interface CodingPlatformAdapter<TPayload> {
  readonly id: CodingPlatformId;
  readonly label: string;
  readonly supportsAutomatedLiveSync: boolean;
  fetchStats(ctx: AdapterFetchContext): Promise<AdapterResult<TPayload>>;
}
