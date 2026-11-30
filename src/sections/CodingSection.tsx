import { ProblemList, RatingChart } from '../components/coding';
import { Band, Container } from '../components/layout';
import { Reveal, SectionLabel } from '../components/ui';
import { useCodingStats } from '../hooks/useCodingStats';
import type { PlatformSyncMode } from '../types/codingStats';
import styles from './CodingSection.module.css';

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatSyncTimestamp(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function formatSnapshotDate(value: string): string {
  const normalized = value.includes('T') ? value : `${value}T00:00:00.000Z`;
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return value;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(ms));
}

function getSyncModeLabel(mode: PlatformSyncMode): string {
  switch (mode) {
    case 'live-api':
      return 'Live API';
    case 'verified-snapshot':
      return 'Verified Snapshot';
    case 'fallback-baseline':
      return 'Fallback Baseline';
    case 'unavailable':
      return 'Unavailable';
  }
}

/**
 * Compact editorial Coding & Competitive Programming chapter backed by cached Codeforces API data
 * and verified Codolio snapshot totals.
 */
export function CodingSection() {
  const {
    response,
    hasBackendResponse,
    isInitialLoading,
    isRefreshing,
    cooldownRemaining,
    loadError,
    refreshFeedback,
    triggerRefresh,
  } = useCodingStats();

  const { data, meta } = response;
  const cf = data.codeforces;
  const codolioPlatform = data.platforms.find((p) => p.platform === 'codolio');
  const codolioProfileUrl =
    codolioPlatform?.profileUrl ?? 'https://codolio.com/profile/static_2007';

  const statusTag = (() => {
    if (isInitialLoading) return 'CHECKING API';
    if (loadError) return 'BASELINE (API UNREACHABLE)';
    if (!meta.durableStorageConfigured && meta.cacheSource === 'fallback-baseline') {
      return 'FALLBACK (NO SHARED CACHE)';
    }
    if (meta.isStale && meta.cacheSource === 'fallback-baseline') return 'FALLBACK BASELINE';
    if (meta.isStale) return 'STALE CACHE';
    if (meta.cacheSource === 'live-fetch') return 'LIVE API SYNC';
    return 'SHARED CACHE';
  })();

  const statusToneClass =
    !isInitialLoading && !loadError && !meta.isStale ? styles.statusDotLive : styles.statusDotMuted;

  const isRefreshDisabled =
    isInitialLoading ||
    isRefreshing ||
    cooldownRemaining > 0 ||
    (hasBackendResponse && !meta.durableStorageConfigured);

  const refreshButtonLabel = (() => {
    if (isRefreshing) return 'Refreshing…';
    if (cooldownRemaining > 0) return `Cooldown · ${formatCountdown(cooldownRemaining)}`;
    if (hasBackendResponse && !meta.durableStorageConfigured) return 'Refresh Unavailable';
    return 'Refresh';
  })();

  const noticeText = (() => {
    if (refreshFeedback) return refreshFeedback.message;
    if (isInitialLoading) {
      return 'Checking /api/coding-stats while displaying verified baseline.';
    }
    if (loadError) return loadError;
    if (meta.isStale && meta.staleReason) return meta.staleReason;
    if (!meta.durableStorageConfigured) {
      return 'Shared cache unconfigured; visitor refreshes disabled.';
    }
    return null;
  })();

  return (
    <Band id="coding" surface="panel" density="compact" ariaLabelledBy="coding-heading">
      <Container size="wide">
        <Reveal>
          <header className={styles.header}>
            <div className={styles.headerLead}>
              <SectionLabel index="05" label="Coding & Problem Solving" as="p" />
              <h2 id="coding-heading" className={styles.heading}>
                Beyond the build. <em className={styles.headingEmphasis}>Into the problem.</em>
              </h2>
            </div>

            <div className={styles.controlBox}>
              <div className={styles.statusRow}>
                <span className={styles.statusPill}>
                  <span className={statusToneClass} aria-hidden="true" />
                  <span>{statusTag}</span>
                </span>
                <span className={styles.syncTimestamp}>
                  <time dateTime={meta.lastSyncedAt}>{formatSyncTimestamp(meta.lastSyncedAt)}</time>
                </span>
              </div>

              <div className={styles.controlActions}>
                <button
                  type="button"
                  className={styles.refreshControl}
                  disabled={isRefreshDisabled}
                  aria-disabled={isRefreshDisabled}
                  onClick={() => {
                    void triggerRefresh();
                  }}
                >
                  {refreshButtonLabel}
                </button>
                <a
                  href={cf.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.profileTextLink}
                  aria-label={`Codeforces profile (${cf.handle})`}
                >
                  <span>cf/{cf.handle}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </header>
        </Reveal>

        {noticeText ? (
          <p className={styles.notice} role="status" aria-live="polite">
            {noticeText}
          </p>
        ) : null}

        <div className={styles.grid}>
          <Reveal delay={0.04} className={styles.primaryCol}>
            <section className={styles.codeforcesPanel} aria-label="Codeforces statistics">
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Codeforces</h3>
                <span className={styles.modeTag}>{getSyncModeLabel(cf.syncMode)}</span>
              </div>

              <dl className={styles.metricsLedger}>
                <div className={styles.metricCell}>
                  <dt className={styles.metricLabel}>Rating</dt>
                  <dd className={`${styles.metricValueHero} tabular-nums`}>{cf.currentRating}</dd>
                  {cf.rank ? <dd className={styles.metricSub}>{cf.rank}</dd> : null}
                </div>

                <div className={styles.metricCell}>
                  <dt className={styles.metricLabel}>Peak</dt>
                  <dd className={`${styles.metricValue} tabular-nums`}>{cf.maxRating}</dd>
                  {cf.maxRank ? <dd className={styles.metricSub}>{cf.maxRank}</dd> : null}
                </div>

                <div className={styles.metricCell}>
                  <dt className={styles.metricLabel}>Contests</dt>
                  <dd className={`${styles.metricValue} tabular-nums`}>{cf.ratedContestsCount}</dd>
                  <dd className={styles.metricSub}>Rated</dd>
                </div>

                <div className={styles.metricCell}>
                  <dt className={styles.metricLabel}>
                    {cf.isSolvedCountPartial ? 'Window' : 'Solved'}
                  </dt>
                  <dd className={`${styles.metricValue} tabular-nums`}>{cf.uniqueSolvedCount}</dd>
                  <dd className={styles.metricSub}>
                    {cf.isSolvedCountPartial ? (
                      <span className={styles.partialBadge}>Partial</span>
                    ) : (
                      'Unique IDs'
                    )}
                  </dd>
                </div>
              </dl>

              {cf.solvedCountNote ? (
                <p className={styles.disclosureBox} role="note">
                  {cf.solvedCountNote}
                </p>
              ) : null}

              <RatingChart
                history={cf.ratingHistory}
                currentRating={cf.currentRating}
                maxRating={cf.maxRating}
              />
            </section>
          </Reveal>

          <Reveal delay={0.08} className={styles.sideCol}>
            <aside className={styles.codolioPanel} aria-label="Codolio snapshot and recent solves">
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Codolio</h3>
                <span className={styles.snapshotBadge}>Snapshot</span>
              </div>

              <div className={styles.codolioMetricBlock}>
                <span className={`${styles.codolioTotal} tabular-nums`}>
                  {data.totalSolvedOverall}
                </span>
                <div className={styles.codolioDetail}>
                  <span className={styles.codolioLabel}>Verified Total</span>
                  <span className={styles.codolioDate}>
                    As of{' '}
                    <time dateTime={data.totalSolvedSource.asOf}>
                      {formatSnapshotDate(data.totalSolvedSource.asOf)}
                    </time>
                  </span>
                </div>
                <a
                  href={codolioProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.codolioProfileLink}
                  aria-label={`Codolio profile (${codolioPlatform?.handle ?? 'static_2007'})`}
                >
                  <span>{codolioPlatform?.handle ?? 'static_2007'}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <p className={styles.codolioNote}>{data.totalSolvedSource.note}</p>

              <ProblemList problems={cf.recentAccepted} />
            </aside>
          </Reveal>
        </div>
      </Container>
    </Band>
  );
}
