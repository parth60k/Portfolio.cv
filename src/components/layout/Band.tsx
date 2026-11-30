import type { ReactNode } from 'react';
import styles from './Band.module.css';

export type BandSurface = 'ink' | 'panel' | 'paper' | 'paperMuted';
export type BandDensity = 'default' | 'compact' | 'flush';

export interface BandProps {
  children: ReactNode;
  id?: string;
  surface?: BandSurface;
  density?: BandDensity;
  isFirst?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
}

/**
 * Full-width editorial chapter surface enforcing token contrast and vertical rhythm.
 */
export function Band({
  children,
  id,
  surface = 'ink',
  density = 'default',
  isFirst = false,
  ariaLabel,
  ariaLabelledBy,
  className,
}: BandProps) {
  const classes = [
    styles.band,
    styles[surface],
    density === 'compact' ? styles.compact : '',
    density === 'flush' ? styles.flush : '',
    isFirst ? styles.bandFirst : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      id={id}
      className={classes}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      {children}
    </section>
  );
}
