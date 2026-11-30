import styles from './Marquee.module.css';

export interface MarqueeProps {
  items: string[];
  ariaLabel?: string;
}

function MarqueeTrack({ items, hidden = false }: { items: string[]; hidden?: boolean }) {
  return (
    <ul
      className={[styles.track, hidden ? styles.trackDuplicate : ''].filter(Boolean).join(' ')}
      aria-hidden={hidden || undefined}
    >
      {items.map((item) => (
        <li key={item} className={styles.item}>
          <span>{item}</span>
          <span className={styles.separator} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

/**
 * Editorial horizontal ticker dividing chapters; pauses on hover and stops under reduced motion.
 */
export function Marquee({ items, ariaLabel = 'Technical focus areas' }: MarqueeProps) {
  return (
    <div className={styles.marqueeBand} role="region" aria-label={ariaLabel}>
      <div className={styles.viewport}>
        <MarqueeTrack items={items} />
        <MarqueeTrack items={items} hidden />
        <MarqueeTrack items={items} hidden />
      </div>
    </div>
  );
}
