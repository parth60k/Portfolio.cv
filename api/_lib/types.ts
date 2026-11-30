import type {
  CodingStatsCacheRecord,
  NormalizedCodingStats,
  RatingPoint,
  RecentAcceptedProblem,
} from '../../src/types/codingStats.ts';

export interface CodeforcesUserInfoRaw {
  handle?: unknown;
  rating?: unknown;
  maxRating?: unknown;
  rank?: unknown;
  maxRank?: unknown;
}

export interface CodeforcesRatingChangeRaw {
  contestId?: unknown;
  contestName?: unknown;
  rank?: unknown;
  ratingUpdateTimeSeconds?: unknown;
  oldRating?: unknown;
  newRating?: unknown;
}

export interface CodeforcesProblemRaw {
  contestId?: unknown;
  problemsetName?: unknown;
  index?: unknown;
  name?: unknown;
  rating?: unknown;
  tags?: unknown;
}

export interface CodeforcesSubmissionRaw {
  id?: unknown;
  contestId?: unknown;
  creationTimeSeconds?: unknown;
  verdict?: unknown;
  programmingLanguage?: unknown;
  problem?: CodeforcesProblemRaw;
}

export interface CodeforcesNormalizedPayload {
  handle: string;
  profileUrl: string;
  currentRating: number;
  maxRating: number;
  rank?: string;
  maxRank?: string;
  uniqueSolvedCount: number;
  acceptedSubmissionsCount: number;
  excludedSubmissionsCount: number;
  isSolvedCountPartial: boolean;
  submissionsScannedCount: number;
  solvedCountNote?: string;
  ratedContestsCount: number;
  ratingHistory: RatingPoint[];
  recentAccepted: RecentAcceptedProblem[];
}

export interface CodolioNormalizedPayload {
  handle: string;
  profileUrl: string;
  totalSolvedOverall: number;
  asOf: string;
  note: string;
}

export type LeaseAcquireResult =
  | { acquired: true; token: string; epoch: number }
  | { acquired: false };

export type CommitSnapshotResult =
  | { committed: true }
  | { committed: false; reason: 'lease-lost' | 'stale-epoch' };

export interface CooldownRecord {
  nextRefreshAvailableAtIso: string;
}

export interface CooldownWriteSpec {
  nextRefreshAvailableAtIso: string;
  ttlSeconds: number;
}

export interface DurableStore {
  getSnapshot(): Promise<CodingStatsCacheRecord | null>;
  acquireLease(token: string, ttlSeconds: number): Promise<LeaseAcquireResult>;
  renewLease(token: string, ttlSeconds: number): Promise<boolean>;
  commitSnapshotWithLease(
    token: string,
    record: CodingStatsCacheRecord,
    cooldown?: CooldownWriteSpec
  ): Promise<CommitSnapshotResult>;
  releaseLease(token: string): Promise<boolean>;
  getCooldown(): Promise<CooldownRecord | null>;
  setCooldown(nextRefreshAvailableAtIso: string, ttlSeconds: number): Promise<void>;
}

export type CoordinatorHttpResponse = {
  status: number;
  headers: Record<string, string>;
  body: unknown;
};

export interface CodingStatsCoordinator {
  handleGetStats(): Promise<CoordinatorHttpResponse>;
  handleManualRefresh(): Promise<CoordinatorHttpResponse>;
  handleCronSync(authorizationHeader?: string): Promise<CoordinatorHttpResponse>;
}

export type { CodingStatsCacheRecord, NormalizedCodingStats };
