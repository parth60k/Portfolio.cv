import { useMemo, useState } from 'react';
import { m } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { RatingPoint } from '../../types/codingStats';
import styles from './RatingChart.module.css';

export interface RatingChartProps {
  history: RatingPoint[];
  currentRating: number;
  maxRating: number;
}

interface SanitizedPoint extends RatingPoint {
  timeMs: number;
  isPeak: boolean;
  isCurrent: boolean;
}

const SVG_WIDTH = 640;
const SVG_HEIGHT = 220;
const PAD_LEFT = 46;
const PAD_RIGHT = 20;
const PAD_TOP = 20;
const PAD_BOTTOM = 28;
const PLOT_W = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

function formatShortDate(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return 'Unknown date';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
}

function sanitizeHistory(raw: RatingPoint[]): SanitizedPoint[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const valid = raw
    .filter(
      (pt): pt is RatingPoint =>
        Boolean(pt) &&
        typeof pt.contestId === 'number' &&
        Number.isFinite(pt.contestId) &&
        typeof pt.contestName === 'string' &&
        typeof pt.rank === 'number' &&
        Number.isFinite(pt.rank) &&
        typeof pt.oldRating === 'number' &&
        Number.isFinite(pt.oldRating) &&
        typeof pt.newRating === 'number' &&
        Number.isFinite(pt.newRating) &&
        typeof pt.timestampIso === 'string' &&
        Number.isFinite(Date.parse(pt.timestampIso))
    )
    .map((pt) => ({
      ...pt,
      delta: typeof pt.delta === 'number' && Number.isFinite(pt.delta) ? pt.delta : pt.newRating - pt.oldRating,
      timeMs: Date.parse(pt.timestampIso),
      isPeak: false,
      isCurrent: false,
    }))
    .sort((a, b) => a.timeMs - b.timeMs);

  if (valid.length === 0) {
    return [];
  }

  let peakValue = -Infinity;
  for (const pt of valid) {
    if (pt.newRating > peakValue) {
      peakValue = pt.newRating;
    }
  }

  return valid.map((pt, idx) => ({
    ...pt,
    isPeak: pt.newRating === peakValue,
    isCurrent: idx === valid.length - 1,
  }));
}

/**
 * Restrained custom SVG contest rating chart distinguishing current vs peak rating
 * with accessible contest inspection controls and table fallback.
 */
export function RatingChart({ history, currentRating, maxRating }: RatingChartProps) {
  const prefersReducedMotion = useReducedMotion();
  const points = useMemo(() => sanitizeHistory(history), [history]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className={styles.emptyBox} role="region" aria-label="Rating progression chart">
        <div className={styles.emptyHeader}>
          <span className={styles.chartTitle}>Rating Progression</span>
          <span className={styles.chartMeta}>0 rated contests in snapshot</span>
        </div>
        <p className={styles.emptyText}>
          Contest rating progression is unavailable in this snapshot. Run a live sync or open the
          Codeforces profile directly to view rated contest history.
        </p>
      </div>
    );
  }

  const activeIdx =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < points.length
      ? selectedIndex
      : points.length - 1;
  const activePoint = points[activeIdx];

  const allValues = points.flatMap((pt) => [pt.newRating, pt.oldRating]);
  allValues.push(currentRating, maxRating);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const span = Math.max(rawMax - rawMin, 120);
  const yMin = Math.max(0, Math.floor((rawMin - span * 0.14) / 50) * 50);
  const yMax = Math.ceil((rawMax + span * 0.14) / 50) * 50;
  const yMid = Math.round((yMin + yMax) / 2);

  const mapX = (index: number): number => {
    if (points.length === 1) {
      return PAD_LEFT + PLOT_W / 2;
    }
    return PAD_LEFT + (index / (points.length - 1)) * PLOT_W;
  };

  const mapY = (rating: number): number => {
    const ratio = (rating - yMin) / Math.max(1, yMax - yMin);
    return PAD_TOP + PLOT_H - ratio * PLOT_H;
  };

  const pathData = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(idx).toFixed(1)} ${mapY(pt.newRating).toFixed(1)}`)
    .join(' ');

  const peakY = mapY(maxRating);
  const peakDiffersFromCurrent = maxRating > currentRating;

  return (
    <figure className={styles.figure}>
      <div className={styles.topBar}>
        <div>
          <h3 className={styles.chartTitle}>Codeforces Rating Progression</h3>
          <p className={styles.chartSub}>
            Chronological across {points.length} rated contest{points.length === 1 ? '' : 's'} ·
            Current {currentRating} / Peak {maxRating}
          </p>
        </div>

        <div className={styles.legend} aria-hidden="true">
          <span className={styles.legendItem}>
            <span className={styles.legendCurrent} />
            <span>Current</span>
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendPeak} />
            <span>Peak</span>
          </span>
        </div>
      </div>

      <div className={styles.svgFrame}>
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className={styles.svg}
          role="img"
          aria-labelledby="rating-chart-title rating-chart-desc"
        >
          <title id="rating-chart-title">
            Codeforces rating progression across {points.length} rated contests
          </title>
          <desc id="rating-chart-desc">
            {`Chronological rating history from ${points[0].newRating} (${formatShortDate(points[0].timestampIso)}) to current rating ${currentRating}, with peak rating ${maxRating}.`}
          </desc>

          {[yMax, yMid, yMin].map((tick) => {
            const y = mapY(tick);
            return (
              <g key={tick}>
                <line
                  x1={PAD_LEFT}
                  y1={y}
                  x2={SVG_WIDTH - PAD_RIGHT}
                  y2={y}
                  className={styles.gridLine}
                />
                <text x={PAD_LEFT - 8} y={y + 4} textAnchor="end" className={styles.axisLabel}>
                  {tick}
                </text>
              </g>
            );
          })}

          {peakDiffersFromCurrent ? (
            <line
              x1={PAD_LEFT}
              y1={peakY}
              x2={SVG_WIDTH - PAD_RIGHT}
              y2={peakY}
              className={styles.peakLine}
            />
          ) : null}

          {points.length === 1 ? (
            <line
              x1={PAD_LEFT}
              y1={mapY(points[0].oldRating)}
              x2={mapX(0)}
              y2={mapY(points[0].newRating)}
              className={styles.linePath}
            />
          ) : prefersReducedMotion ? (
            <path d={pathData} className={styles.linePath} />
          ) : (
            <m.path
              d={pathData}
              className={styles.linePath}
              initial={{ pathLength: 0, opacity: 0.4 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {points.map((pt, idx) => {
            const cx = mapX(idx);
            const cy = mapY(pt.newRating);
            const isSelected = idx === activeIdx;
            return (
              <g key={pt.contestId}>
                {isSelected ? (
                  <line
                    x1={cx}
                    y1={PAD_TOP}
                    x2={cx}
                    y2={PAD_TOP + PLOT_H}
                    className={styles.cursorLine}
                  />
                ) : null}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5.5 : pt.isPeak || pt.isCurrent ? 4.5 : 3.25}
                  className={
                    pt.isCurrent
                      ? styles.dotCurrent
                      : pt.isPeak
                        ? styles.dotPeak
                        : styles.dotStandard
                  }
                />
              </g>
            );
          })}

          <text x={PAD_LEFT} y={SVG_HEIGHT - 6} textAnchor="start" className={styles.axisLabel}>
            {formatShortDate(points[0].timestampIso)}
          </text>
          {points.length > 1 ? (
            <text
              x={SVG_WIDTH - PAD_RIGHT}
              y={SVG_HEIGHT - 6}
              textAnchor="end"
              className={styles.axisLabel}
            >
              {formatShortDate(points[points.length - 1].timestampIso)}
            </text>
          ) : null}
        </svg>
      </div>

      <figcaption className={styles.inspector}>
        <div className={styles.contestPills} role="group" aria-label="Inspect rated contest">
          {points.map((pt, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={pt.contestId}
                type="button"
                aria-pressed={selected}
                className={selected ? styles.pillActive : styles.pill}
                onClick={() => setSelectedIndex(idx)}
              >
                <span className="tabular-nums">#{idx + 1}</span>
                <span className="tabular-nums">{pt.newRating}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.activeDetail}>
          <div className={styles.detailLeft}>
            <span className={styles.contestName}>{activePoint.contestName}</span>
            <span className={styles.contestDate}>
              {formatShortDate(activePoint.timestampIso)} · Rank{' '}
              <span className="tabular-nums">#{activePoint.rank}</span>
            </span>
          </div>

          <div className={styles.detailRight}>
            <span className={`${styles.ratingShift} tabular-nums`}>
              {activePoint.oldRating} → {activePoint.newRating}
            </span>
            <span
              className={`${
                activePoint.delta >= 0 ? styles.deltaPositive : styles.deltaNegative
              } tabular-nums`}
            >
              {activePoint.delta >= 0 ? `+${activePoint.delta}` : activePoint.delta}
            </span>
          </div>
        </div>
      </figcaption>

      <div className="sr-only">
        <table>
          <caption>Chronological Codeforces contest rating history</caption>
          <thead>
            <tr>
              <th>Contest</th>
              <th>Date</th>
              <th>Rank</th>
              <th>Old Rating</th>
              <th>New Rating</th>
              <th>Delta</th>
            </tr>
          </thead>
          <tbody>
            {points.map((pt) => (
              <tr key={pt.contestId}>
                <td>{pt.contestName}</td>
                <td>{formatShortDate(pt.timestampIso)}</td>
                <td>{pt.rank}</td>
                <td>{pt.oldRating}</td>
                <td>{pt.newRating}</td>
                <td>{pt.delta >= 0 ? `+${pt.delta}` : pt.delta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
