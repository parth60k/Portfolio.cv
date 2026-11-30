import type { RecentAcceptedProblem } from '../../types/codingStats';
import styles from './ProblemList.module.css';

export interface ProblemListProps {
  problems: RecentAcceptedProblem[];
}

function formatProblemDate(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

function formatProblemCode(problem: RecentAcceptedProblem): string {
  if (typeof problem.contestId === 'number') {
    return `${problem.contestId}${problem.index}`;
  }
  return problem.index;
}

/**
 * Compact hairline ledger of recent Codeforces accepted problems.
 */
export function ProblemList({ problems }: ProblemListProps) {
  const visible = problems.slice(0, 5);

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.heading}>Recent Accepted Problems</h3>

      {visible.length === 0 ? (
        <p className={styles.empty}>
          Recent accepted problems appear when cached or live Codeforces submission history is loaded.
        </p>
      ) : (
        <ul className={styles.list}>
          {visible.map((problem) => (
            <li key={problem.id} className={styles.row}>
              <div className={styles.main}>
                <span className={`${styles.code} tabular-nums`}>
                  {formatProblemCode(problem)}
                </span>
                <a
                  href={problem.problemUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.titleLink}
                >
                  <span>{problem.name}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className={styles.meta}>
                {typeof problem.rating === 'number' ? (
                  <span className={`${styles.rating} tabular-nums`}>*{problem.rating}</span>
                ) : null}
                <span className={styles.language}>{problem.language}</span>
                <time dateTime={problem.solvedAtIso} className={styles.date}>
                  {formatProblemDate(problem.solvedAtIso)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
