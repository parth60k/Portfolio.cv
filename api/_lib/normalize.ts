import type { NormalizedCodingStats, PlatformBreakdownItem } from '../../src/types/codingStats.ts';
import type { CodeforcesNormalizedPayload, CodolioNormalizedPayload } from './types.ts';

export function normalizeCodingStats(params: {
  codeforces: CodeforcesNormalizedPayload;
  codolio: CodolioNormalizedPayload;
  syncedAtIso: string;
}): NormalizedCodingStats {
  const { codeforces, codolio, syncedAtIso } = params;

  const platforms: PlatformBreakdownItem[] = [
    {
      platform: 'codeforces',
      label: 'Codeforces',
      handle: codeforces.handle,
      profileUrl: codeforces.profileUrl,
      syncMode: 'live-api',
      solvedCount: codeforces.uniqueSolvedCount,
      isSolvedCountPartial: codeforces.isSolvedCountPartial,
      rating: codeforces.currentRating,
      maxRating: codeforces.maxRating,
      rank: codeforces.rank,
      lastSyncedAt: syncedAtIso,
      note:
        codeforces.solvedCountNote ??
        'Live metrics synced via the official Codeforces REST API.',
    },
    {
      platform: 'codolio',
      label: 'Codolio',
      handle: codolio.handle,
      profileUrl: codolio.profileUrl,
      syncMode: 'verified-snapshot',
      solvedCount: codolio.totalSolvedOverall,
      lastSyncedAt: codolio.asOf,
      note: codolio.note,
    },
  ];

  return {
    totalSolvedOverall: codolio.totalSolvedOverall,
    totalSolvedSource: {
      platform: 'codolio',
      syncMode: 'verified-snapshot',
      asOf: codolio.asOf,
      note: codolio.note,
    },
    codeforces: {
      handle: codeforces.handle,
      profileUrl: codeforces.profileUrl,
      syncMode: 'live-api',
      currentRating: codeforces.currentRating,
      maxRating: codeforces.maxRating,
      rank: codeforces.rank,
      maxRank: codeforces.maxRank,
      uniqueSolvedCount: codeforces.uniqueSolvedCount,
      acceptedSubmissionsCount: codeforces.acceptedSubmissionsCount,
      excludedSubmissionsCount:
        codeforces.excludedSubmissionsCount > 0 ? codeforces.excludedSubmissionsCount : undefined,
      isSolvedCountPartial: codeforces.isSolvedCountPartial,
      submissionsScannedCount: codeforces.submissionsScannedCount,
      solvedCountNote: codeforces.solvedCountNote,
      ratedContestsCount: codeforces.ratedContestsCount,
      ratingHistory: codeforces.ratingHistory,
      recentAccepted: codeforces.recentAccepted,
      lastSyncedAt: syncedAtIso,
    },
    platforms,
  };
}
