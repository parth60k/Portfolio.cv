import type { CodingStatsApiResponse } from '../types/codingStats';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

export function isValidCodingStatsResponse(payload: unknown): payload is CodingStatsApiResponse {
  if (!isObject(payload) || !isObject(payload.data) || !isObject(payload.meta)) {
    return false;
  }

  const { data, meta } = payload;
  if (!isObject(data.codeforces) || !isObject(data.totalSolvedSource) || !Array.isArray(data.platforms)) {
    return false;
  }

  const cf = data.codeforces;
  return (
    typeof data.totalSolvedOverall === 'number' &&
    typeof cf.handle === 'string' &&
    typeof cf.currentRating === 'number' &&
    typeof cf.maxRating === 'number' &&
    typeof cf.uniqueSolvedCount === 'number' &&
    typeof cf.ratedContestsCount === 'number' &&
    typeof cf.isSolvedCountPartial === 'boolean' &&
    Array.isArray(cf.ratingHistory) &&
    Array.isArray(cf.recentAccepted) &&
    typeof meta.lastSyncedAt === 'string' &&
    typeof meta.isStale === 'boolean' &&
    typeof meta.cacheSource === 'string' &&
    typeof meta.cooldownRemainingSeconds === 'number' &&
    typeof meta.durableStorageConfigured === 'boolean'
  );
}

async function requestCodingEndpoint(
  url: string,
  method: 'GET' | 'POST',
  signal?: AbortSignal
): Promise<CodingStatsApiResponse> {
  const response = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Coding stats endpoint returned HTTP ${response.status}.`);
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('Coding stats endpoint did not return JSON.');
  }

  const json: unknown = await response.json();
  if (!isValidCodingStatsResponse(json)) {
    throw new Error('Coding stats response failed schema validation.');
  }

  return json;
}

export function fetchCodingStats(signal?: AbortSignal): Promise<CodingStatsApiResponse> {
  return requestCodingEndpoint('/api/coding-stats', 'GET', signal);
}

export function refreshCodingStats(signal?: AbortSignal): Promise<CodingStatsApiResponse> {
  return requestCodingEndpoint('/api/coding-stats/refresh', 'POST', signal);
}
