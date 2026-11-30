import {
  CF_MAX_STATUS_PAGES,
  CF_STATUS_PAGE_SIZE,
  CODEFORCES_PACE_MS,
  RECENT_ACCEPTED_LIMIT,
  REQUEST_TIMEOUT_MS,
} from '../config.ts';
import type {
  CodeforcesNormalizedPayload,
  CodeforcesProblemRaw,
  CodeforcesRatingChangeRaw,
  CodeforcesSubmissionRaw,
  CodeforcesUserInfoRaw,
} from '../types.ts';
import type { RatingPoint, RecentAcceptedProblem } from '../../../src/types/codingStats.ts';
import type { AdapterFetchContext, AdapterResult, CodingPlatformAdapter } from './types.ts';

export interface CodeforcesAdapterOptions {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  paceMs?: number;
  requestTimeoutMs?: number;
  pageSize?: number;
  maxStatusPages?: number;
  recentLimit?: number;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  if (signal?.aborted) {
    return Promise.reject(new Error('Aborted during Codeforces request pacing'));
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Aborted during Codeforces request pacing'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function buildCombinedSignal(parent: AbortSignal | undefined, timeoutMs: number): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error(`Codeforces request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

  const onParentAbort = () => {
    controller.abort(parent?.reason ?? new Error('Parent refresh aborted'));
  };

  if (parent) {
    if (parent.aborted) {
      onParentAbort();
    } else {
      parent.addEventListener('abort', onParentAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      parent?.removeEventListener('abort', onParentAbort);
    },
  };
}

/**
 * Computes a deterministic structural key for a Codeforces problem strictly from
 * immutable problem identifiers (`contestId + index` or `problemsetName + index`).
 * Submissions missing stable problem identifiers return null and are excluded.
 */
export function buildCanonicalProblemKey(problem: CodeforcesProblemRaw): string | null {
  if (typeof problem.index !== 'string' || problem.index.trim().length === 0) {
    return null;
  }
  const index = problem.index.trim();

  if (typeof problem.contestId === 'number' && Number.isFinite(problem.contestId)) {
    return `cf:${problem.contestId}:${index}`;
  }

  if (typeof problem.problemsetName === 'string' && problem.problemsetName.trim().length > 0) {
    return `ps:${problem.problemsetName.trim()}:${index}`;
  }

  return null;
}

function buildProblemUrl(problem: CodeforcesProblemRaw): string {
  const index = typeof problem.index === 'string' ? problem.index.trim() : '';
  if (typeof problem.contestId === 'number' && Number.isFinite(problem.contestId)) {
    return `https://codeforces.com/problemset/problem/${problem.contestId}/${encodeURIComponent(index)}`;
  }
  return 'https://codeforces.com/problemset';
}

export function createCodeforcesAdapter(
  options: CodeforcesAdapterOptions = {}
): CodingPlatformAdapter<CodeforcesNormalizedPayload> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const sleep = options.sleep ?? sleepWithAbort;
  const paceMs = options.paceMs ?? CODEFORCES_PACE_MS;
  const requestTimeoutMs = options.requestTimeoutMs ?? REQUEST_TIMEOUT_MS;
  const pageSize = options.pageSize ?? CF_STATUS_PAGE_SIZE;
  const maxStatusPages = options.maxStatusPages ?? CF_MAX_STATUS_PAGES;
  const recentLimit = options.recentLimit ?? RECENT_ACCEPTED_LIMIT;

  return {
    id: 'codeforces',
    label: 'Codeforces',
    supportsAutomatedLiveSync: true,

    async fetchStats(ctx: AdapterFetchContext): Promise<AdapterResult<CodeforcesNormalizedPayload>> {
      let requestsIssued = 0;

      const callEndpoint = async <T>(url: string): Promise<T> => {
        if (requestsIssued > 0) {
          await sleep(paceMs, ctx.signal);
        }
        if (ctx.signal?.aborted) {
          throw new Error('Refresh aborted before Codeforces API request');
        }
        requestsIssued += 1;

        const { signal, cleanup } = buildCombinedSignal(ctx.signal, requestTimeoutMs);
        try {
          const response = await fetchImpl(url, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal,
          });

          if (!response.ok) {
            throw new Error(`Codeforces HTTP ${response.status}`);
          }

          const json = (await response.json()) as {
            status?: unknown;
            comment?: unknown;
            result?: unknown;
          };

          if (!json || typeof json !== 'object' || json.status !== 'OK' || json.result === undefined) {
            const comment = typeof json?.comment === 'string' ? json.comment : 'Invalid API response';
            throw new Error(`Codeforces API error: ${comment}`);
          }

          return json.result as T;
        } finally {
          cleanup();
        }
      };

      try {
        const encodedHandle = encodeURIComponent(ctx.handle);

        // 1. User Info
        const userInfoArr = await callEndpoint<CodeforcesUserInfoRaw[]>(
          `https://codeforces.com/api/user.info?handles=${encodedHandle}`
        );
        if (!Array.isArray(userInfoArr) || userInfoArr.length === 0) {
          throw new Error('Codeforces user.info returned empty result');
        }
        const rawUser = userInfoArr[0];
        if (!rawUser || typeof rawUser.handle !== 'string') {
          throw new Error('Codeforces user.info missing handle');
        }

        const currentRating =
          typeof rawUser.rating === 'number' && Number.isFinite(rawUser.rating) ? rawUser.rating : 0;
        const maxRating =
          typeof rawUser.maxRating === 'number' && Number.isFinite(rawUser.maxRating)
            ? rawUser.maxRating
            : currentRating;
        const rank = typeof rawUser.rank === 'string' ? rawUser.rank : undefined;
        const maxRank = typeof rawUser.maxRank === 'string' ? rawUser.maxRank : undefined;

        // 2. Rating History (empty array valid for unrated handles)
        const ratingArr = await callEndpoint<CodeforcesRatingChangeRaw[]>(
          `https://codeforces.com/api/user.rating?handle=${encodedHandle}`
        );
        if (!Array.isArray(ratingArr)) {
          throw new Error('Codeforces user.rating result must be an array');
        }

        const ratingHistory: RatingPoint[] = ratingArr
          .map((entry): RatingPoint => {
            if (
              !entry ||
              typeof entry.contestId !== 'number' ||
              typeof entry.contestName !== 'string' ||
              typeof entry.rank !== 'number' ||
              typeof entry.ratingUpdateTimeSeconds !== 'number' ||
              typeof entry.oldRating !== 'number' ||
              typeof entry.newRating !== 'number'
            ) {
              throw new Error('Codeforces user.rating contains invalid entry');
            }
            return {
              contestId: entry.contestId,
              contestName: entry.contestName,
              rank: entry.rank,
              oldRating: entry.oldRating,
              newRating: entry.newRating,
              delta: entry.newRating - entry.oldRating,
              timestampIso: new Date(entry.ratingUpdateTimeSeconds * 1000).toISOString(),
            };
          })
          .sort((a, b) => a.timestampIso.localeCompare(b.timestampIso));

        // 3. Submissions with strict bounded pagination
        const uniqueSolvedKeys = new Set<string>();
        const latestAcceptedByProblem = new Map<string, RecentAcceptedProblem>();
        let acceptedSubmissionsCount = 0;
        let excludedSubmissionsCount = 0;
        let submissionsScannedCount = 0;
        let lastPageCount = 0;
        let pagesFetched = 0;

        for (let page = 0; page < maxStatusPages; page += 1) {
          const from = page * pageSize + 1;
          const pageRows = await callEndpoint<CodeforcesSubmissionRaw[]>(
            `https://codeforces.com/api/user.status?handle=${encodedHandle}&from=${from}&count=${pageSize}`
          );

          if (!Array.isArray(pageRows)) {
            throw new Error('Codeforces user.status result must be an array');
          }

          pagesFetched += 1;
          lastPageCount = pageRows.length;
          submissionsScannedCount += pageRows.length;

          for (const sub of pageRows) {
            if (!sub || typeof sub !== 'object' || !sub.problem || typeof sub.problem !== 'object') {
              throw new Error('Codeforces user.status contains malformed submission');
            }
            if (sub.verdict !== 'OK') {
              continue;
            }

            const canonicalKey = buildCanonicalProblemKey(sub.problem);
            if (!canonicalKey) {
              excludedSubmissionsCount += 1;
              continue;
            }

            acceptedSubmissionsCount += 1;
            uniqueSolvedKeys.add(canonicalKey);

            const creationSec =
              typeof sub.creationTimeSeconds === 'number' && Number.isFinite(sub.creationTimeSeconds)
                ? sub.creationTimeSeconds
                : 0;
            const solvedAtIso = new Date(creationSec * 1000).toISOString();

            const existingRecent = latestAcceptedByProblem.get(canonicalKey);
            if (!existingRecent || solvedAtIso > existingRecent.solvedAtIso) {
              latestAcceptedByProblem.set(canonicalKey, {
                id: canonicalKey,
                contestId:
                  typeof sub.problem.contestId === 'number' ? sub.problem.contestId : undefined,
                problemsetName:
                  typeof sub.problem.problemsetName === 'string'
                    ? sub.problem.problemsetName
                    : undefined,
                index: String(sub.problem.index),
                name:
                  typeof sub.problem.name === 'string' && sub.problem.name.length > 0
                    ? sub.problem.name
                    : `${String(sub.problem.index)}`,
                rating: typeof sub.problem.rating === 'number' ? sub.problem.rating : undefined,
                tags: Array.isArray(sub.problem.tags)
                  ? sub.problem.tags.filter((t): t is string => typeof t === 'string')
                  : [],
                language:
                  typeof sub.programmingLanguage === 'string'
                    ? sub.programmingLanguage
                    : 'Unknown',
                solvedAtIso,
                problemUrl: buildProblemUrl(sub.problem),
                platform: 'codeforces',
              });
            }
          }

          if (pageRows.length < pageSize) {
            break;
          }
        }

        const isSolvedCountPartial =
          pagesFetched === maxStatusPages && lastPageCount === pageSize;

        const recentAccepted = Array.from(latestAcceptedByProblem.values())
          .sort((a, b) => b.solvedAtIso.localeCompare(a.solvedAtIso))
          .slice(0, recentLimit);

        const notes: string[] = [];
        if (isSolvedCountPartial) {
          notes.push(
            `Partial count computed from the latest ${submissionsScannedCount.toLocaleString('en-US')} submissions (pagination limit reached).`
          );
        }
        if (excludedSubmissionsCount > 0) {
          notes.push(
            `Excluded ${excludedSubmissionsCount} accepted submission${excludedSubmissionsCount === 1 ? '' : 's'} missing a stable problem identifier.`
          );
        }

        return {
          platform: 'codeforces',
          syncMode: 'live-api',
          fetchedAtIso: ctx.nowIso,
          ok: true,
          payload: {
            handle: rawUser.handle,
            profileUrl: `https://codeforces.com/profile/${encodeURIComponent(rawUser.handle)}`,
            currentRating,
            maxRating,
            rank,
            maxRank,
            uniqueSolvedCount: uniqueSolvedKeys.size,
            acceptedSubmissionsCount,
            excludedSubmissionsCount,
            isSolvedCountPartial,
            submissionsScannedCount,
            solvedCountNote: notes.length > 0 ? notes.join(' ') : undefined,
            ratedContestsCount: ratingHistory.length,
            ratingHistory,
            recentAccepted,
          },
        };
      } catch (error) {
        return {
          platform: 'codeforces',
          syncMode: 'unavailable',
          fetchedAtIso: ctx.nowIso,
          ok: false,
          error: error instanceof Error ? error.message : 'Unknown Codeforces error',
        };
      }
    },
  };
}
