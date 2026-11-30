import type { CodolioNormalizedPayload } from '../types.ts';
import type { AdapterFetchContext, AdapterResult, CodingPlatformAdapter } from './types.ts';

export interface CodolioAdapterOptions {
  totalSolvedOverall: number;
  asOf: string;
}

/**
 * Verified snapshot adapter for Codolio (no official public API exists; never scrapes).
 */
export function createCodolioAdapter(
  options: CodolioAdapterOptions
): CodingPlatformAdapter<CodolioNormalizedPayload> {
  return {
    id: 'codolio',
    label: 'Codolio',
    supportsAutomatedLiveSync: false,

    async fetchStats(ctx: AdapterFetchContext): Promise<AdapterResult<CodolioNormalizedPayload>> {
      return {
        platform: 'codolio',
        syncMode: 'verified-snapshot',
        fetchedAtIso: ctx.nowIso,
        ok: true,
        payload: {
          handle: ctx.handle,
          profileUrl: `https://codolio.com/profile/${encodeURIComponent(ctx.handle)}`,
          totalSolvedOverall: options.totalSolvedOverall,
          asOf: options.asOf,
          note: 'Verified Codolio aggregate snapshot (on-demand profile sync; no official public API).',
        },
      };
    },
  };
}
