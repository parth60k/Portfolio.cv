import type { CodingStatsApiResponse, NormalizedCodingStats } from '../types/codingStats.ts';

export const CODING_PROFILES = {
  codeforces: {
    handle: 'parth_mane6',
    profileUrl: 'https://codeforces.com/profile/parth_mane6',
    baselineRating: 1090,
  },
  codolio: {
    handle: 'static_2007',
    profileUrl: 'https://codolio.com/profile/static_2007',
    snapshotTotalSolved: 202,
    snapshotAsOf: '2026-11-30',
  },
} as const;

export function createBaselineCodingStats(
  asOfIso = `${CODING_PROFILES.codolio.snapshotAsOf}T00:00:00.000Z`
): NormalizedCodingStats {
  return {
    totalSolvedOverall: CODING_PROFILES.codolio.snapshotTotalSolved,
    totalSolvedSource: {
      platform: 'codolio',
      syncMode: 'verified-snapshot',
      asOf: CODING_PROFILES.codolio.snapshotAsOf,
      note: 'Codolio verified cross-platform snapshot (on-demand sync with 15-minute profile cooldown; no public developer API).',
    },
    codeforces: {
      handle: CODING_PROFILES.codeforces.handle,
      profileUrl: CODING_PROFILES.codeforces.profileUrl,
      syncMode: 'fallback-baseline',
      currentRating: CODING_PROFILES.codeforces.baselineRating,
      maxRating: CODING_PROFILES.codeforces.baselineRating,
      rank: 'newbie',
      maxRank: 'newbie',
      uniqueSolvedCount: 135,
      isSolvedCountPartial: false,
      ratedContestsCount: 5,
      ratingHistory: [],
      recentAccepted: [],
      lastSyncedAt: asOfIso,
    },
    platforms: [
      {
        platform: 'codeforces',
        label: 'Codeforces',
        handle: CODING_PROFILES.codeforces.handle,
        profileUrl: CODING_PROFILES.codeforces.profileUrl,
        syncMode: 'fallback-baseline',
        solvedCount: 135,
        rating: CODING_PROFILES.codeforces.baselineRating,
        maxRating: CODING_PROFILES.codeforces.baselineRating,
        rank: 'newbie',
        lastSyncedAt: asOfIso,
        note: 'Verified fallback baseline shown when cached or live API stats are unavailable.',
      },
      {
        platform: 'codolio',
        label: 'Codolio',
        handle: CODING_PROFILES.codolio.handle,
        profileUrl: CODING_PROFILES.codolio.profileUrl,
        syncMode: 'verified-snapshot',
        solvedCount: CODING_PROFILES.codolio.snapshotTotalSolved,
        lastSyncedAt: CODING_PROFILES.codolio.snapshotAsOf,
        note: 'Verified snapshot total; live updates depend on on-demand profile sync rather than a public API.',
      },
    ],
  };
}

export function createBaselineApiResponse(
  staleReason: string,
  durableStorageConfigured = false
): CodingStatsApiResponse {
  const baseline = createBaselineCodingStats();
  return {
    data: baseline,
    meta: {
      lastSyncedAt: `${CODING_PROFILES.codolio.snapshotAsOf}T00:00:00.000Z`,
      isStale: true,
      staleReason,
      cacheSource: 'fallback-baseline',
      cooldownRemainingSeconds: 0,
      durableStorageConfigured,
    },
  };
}
