export type CodingPlatformId =
  | 'codolio'
  | 'codeforces'
  | 'leetcode'
  | 'codechef'
  | 'github';

export type PlatformSyncMode =
  | 'live-api'
  | 'verified-snapshot'
  | 'fallback-baseline'
  | 'unavailable';

export interface PlatformBreakdownItem {
  platform: CodingPlatformId;
  label: string;
  handle: string;
  profileUrl: string;
  syncMode: PlatformSyncMode;
  solvedCount?: number;
  isSolvedCountPartial?: boolean;
  rating?: number;
  maxRating?: number;
  rank?: string;
  lastSyncedAt?: string;
  note?: string;
}

export interface RatingPoint {
  contestId: number;
  contestName: string;
  rank: number;
  oldRating: number;
  newRating: number;
  delta: number;
  timestampIso: string;
}

export interface RecentAcceptedProblem {
  /** Immutable structural key (never derived from mutable display name). */
  id: string;
  contestId?: number;
  problemsetName?: string;
  index: string;
  name: string;
  rating?: number;
  tags: string[];
  language: string;
  solvedAtIso: string;
  problemUrl: string;
  platform: CodingPlatformId;
}

export interface NormalizedCodingStats {
  totalSolvedOverall: number;
  totalSolvedSource: {
    platform: CodingPlatformId;
    syncMode: PlatformSyncMode;
    asOf: string;
    note: string;
  };
  codeforces: {
    handle: string;
    profileUrl: string;
    syncMode: PlatformSyncMode;
    currentRating: number;
    maxRating: number;
    rank?: string;
    maxRank?: string;
    uniqueSolvedCount: number;
    acceptedSubmissionsCount?: number;
    excludedSubmissionsCount?: number;
    isSolvedCountPartial: boolean;
    submissionsScannedCount?: number;
    solvedCountNote?: string;
    ratedContestsCount: number;
    ratingHistory: RatingPoint[];
    recentAccepted: RecentAcceptedProblem[];
    lastSyncedAt?: string;
  };
  platforms: PlatformBreakdownItem[];
}

export interface CodingStatsCacheRecord {
  data: NormalizedCodingStats;
  syncedAtIso: string;
  fenceEpoch: number;
}

export interface CodingStatsApiResponse {
  data: NormalizedCodingStats;
  meta: {
    lastSyncedAt: string;
    isStale: boolean;
    staleReason?: string;
    cacheSource: 'durable-cache' | 'live-fetch' | 'fallback-baseline';
    cooldownRemainingSeconds: number;
    nextRefreshAvailableAt?: string;
    durableStorageConfigured: boolean;
  };
}
