import { useCallback, useEffect, useRef, useState } from 'react';
import { createBaselineApiResponse } from '../data/coding';
import { fetchCodingStats, refreshCodingStats } from '../lib/codingStatsClient';
import type { CodingStatsApiResponse } from '../types/codingStats';

export interface RefreshFeedback {
  kind: 'success' | 'cooldown' | 'error';
  message: string;
}

export interface UseCodingStatsState {
  response: CodingStatsApiResponse;
  hasBackendResponse: boolean;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  cooldownRemaining: number;
  loadError: string | null;
  refreshFeedback: RefreshFeedback | null;
  triggerRefresh: () => Promise<void>;
}

const INITIAL_BASELINE_RESPONSE = createBaselineApiResponse(
  'Loading live coding statistics…',
  false
);

// Coalesce initial GET across React StrictMode mount/unmount cycles so page load fires one request.
let activeSubscribers = 0;
let sharedInitialFetch: {
  promise: Promise<CodingStatsApiResponse>;
  controller: AbortController;
} | null = null;

function acquireInitialFetch(): Promise<CodingStatsApiResponse> {
  if (sharedInitialFetch && !sharedInitialFetch.controller.signal.aborted) {
    return sharedInitialFetch.promise;
  }

  const controller = new AbortController();
  const promise = fetchCodingStats(controller.signal).finally(() => {
    if (sharedInitialFetch?.controller === controller) {
      sharedInitialFetch = null;
    }
  });

  sharedInitialFetch = { promise, controller };
  return promise;
}

/**
 * Manages initial stats retrieval, StrictMode request deduplication,
 * manual cooldown-gated refreshes, and graceful fallback preservation.
 */
export function useCodingStats(): UseCodingStatsState {
  const [response, setResponse] = useState<CodingStatsApiResponse>(INITIAL_BASELINE_RESPONSE);
  const [hasBackendResponse, setHasBackendResponse] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshFeedback, setRefreshFeedback] = useState<RefreshFeedback | null>(null);

  const isMountedRef = useRef(true);
  const refreshAbortRef = useRef<AbortController | null>(null);
  const refreshingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    activeSubscribers += 1;
    let isCurrentEffect = true;

    acquireInitialFetch()
      .then((apiResponse) => {
        if (!isMountedRef.current || !isCurrentEffect) {
          return;
        }
        setResponse(apiResponse);
        setHasBackendResponse(true);
        setCooldownRemaining(Math.max(0, apiResponse.meta.cooldownRemainingSeconds));
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!isMountedRef.current || !isCurrentEffect) {
          return;
        }
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setLoadError(
          'Live stats API unavailable; displaying verified baseline constants.'
        );
      })
      .finally(() => {
        if (isMountedRef.current && isCurrentEffect) {
          setIsInitialLoading(false);
        }
      });

    return () => {
      isCurrentEffect = false;
      isMountedRef.current = false;
      activeSubscribers = Math.max(0, activeSubscribers - 1);

      queueMicrotask(() => {
        if (activeSubscribers === 0 && sharedInitialFetch) {
          sharedInitialFetch.controller.abort();
          sharedInitialFetch = null;
        }
      });

      refreshAbortRef.current?.abort();
      refreshAbortRef.current = null;
    };
  }, []);

  const isCoolingDown = cooldownRemaining > 0;

  useEffect(() => {
    if (!isCoolingDown) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCooldownRemaining((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  const triggerRefresh = useCallback(async () => {
    if (refreshingRef.current || cooldownRemaining > 0) {
      return;
    }

    refreshingRef.current = true;
    setIsRefreshing(true);
    setRefreshFeedback(null);

    refreshAbortRef.current?.abort();
    const controller = new AbortController();
    refreshAbortRef.current = controller;

    try {
      const apiResponse = await refreshCodingStats(controller.signal);
      if (!isMountedRef.current) {
        return;
      }

      setResponse(apiResponse);
      setHasBackendResponse(true);
      setLoadError(null);
      setCooldownRemaining(Math.max(0, apiResponse.meta.cooldownRemainingSeconds));

      if (!apiResponse.meta.durableStorageConfigured) {
        setRefreshFeedback({
          kind: 'error',
          message:
            apiResponse.meta.staleReason ??
            'Manual refresh is unavailable without durable shared cache storage.',
        });
      } else if (apiResponse.meta.isStale) {
        setRefreshFeedback({
          kind: 'error',
          message:
            apiResponse.meta.staleReason ??
            'Upstream refresh failed; preserved cached statistics.',
        });
      } else if (apiResponse.meta.cacheSource === 'live-fetch') {
        setRefreshFeedback({
          kind: 'success',
          message: 'Statistics refreshed from official Codeforces endpoints.',
        });
      } else {
        setRefreshFeedback({
          kind: 'cooldown',
          message:
            apiResponse.meta.cooldownRemainingSeconds > 0
              ? 'Server cooldown active; showing cached statistics.'
              : 'Showing shared cached statistics.',
        });
      }
    } catch (error: unknown) {
      if (!isMountedRef.current) {
        return;
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      setRefreshFeedback({
        kind: 'error',
        message: 'Refresh request failed; existing statistics preserved.',
      });
    } finally {
      refreshingRef.current = false;
      if (isMountedRef.current) {
        setIsRefreshing(false);
      }
    }
  }, [cooldownRemaining]);

  return {
    response,
    hasBackendResponse,
    isInitialLoading,
    isRefreshing,
    cooldownRemaining,
    loadError,
    refreshFeedback,
    triggerRefresh,
  };
}
