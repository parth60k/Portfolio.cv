import styles from './SectionLabel.module.css';

export interface SectionLabelProps {
  index?: string;
  label: string;
  as?: 'p' | 'h2' | 'h3';
  id?: string;
  paperTone?: boolean;
  className?: string;
}

/**
 * Monospace editorial index + label marker (e.g. "00 / PARTH MANE").
 */
export function SectionLabel({
  index,
  label,
  as: Component = 'h2',
  id,
  paperTone = false,
  className,
}: SectionLabelProps) {
  const classes = [styles.row, paperTone ? styles.paperTone : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <Component id={id} className={classes}>
      {index ? (
        <>
          <span className={styles.index}>{index}</span>
          <span className={styles.divider} aria-hidden="true" />
        </>
      ) : null}
      <span className={styles.label}>{label}</span>
    </Component>
  );
}
