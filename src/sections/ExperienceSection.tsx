import { Band, Container } from '../components/layout';
import { Reveal, SectionLabel } from '../components/ui';
import type { ExperienceItem } from '../types/content';
import styles from './ExperienceSection.module.css';

export interface ExperienceSectionProps {
  items: ExperienceItem[];
}

/**
 * Editorial internship experience log distinguishing individual outcomes from team scope.
 */
export function ExperienceSection({ items }: ExperienceSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <Band id="experience" surface="paper" ariaLabelledBy="experience-heading">
      <Container size="wide">
        <Reveal>
          <div className={styles.header}>
            <SectionLabel index="03" label="Experience" as="p" paperTone />
            <h2 id="experience-heading" className={styles.heading}>
              Internships &amp; <em className={styles.headingEmphasis}>execution.</em>
            </h2>
          </div>
        </Reveal>

        <ol className={styles.list}>
          {items.map((item, idx) => (
            <li key={item.id} className={styles.item}>
              <Reveal delay={idx * 0.06}>
                <article className={styles.row} aria-labelledby={`exp-${item.id}-role`}>
                  <div className={styles.metaCol}>
                    <span className={styles.entryIndex}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className={styles.organization}>{item.organization}</h3>
                    <p className={styles.period}>
                      {item.startDate} — {item.endDate}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                    {item.technologies && item.technologies.length > 0 ? (
                      <ul
                        className={styles.techList}
                        aria-label={`${item.organization} tools and stack`}
                      >
                        {item.technologies.map((tech) => (
                          <li key={tech} className={styles.techTag}>
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div className={styles.detailCol}>
                    <p id={`exp-${item.id}-role`} className={styles.role}>
                      {item.role}
                    </p>

                    {item.summary ? <p className={styles.summary}>{item.summary}</p> : null}

                    <ul className={styles.responsibilities}>
                      {item.responsibilities.map((point) => (
                        <li key={point} className={styles.responsibilityItem}>
                          {point}
                        </li>
                      ))}
                    </ul>

                    {item.outcome ? (
                      <div className={styles.outcomeBox}>
                        <span className={styles.outcomeLabel}>Concrete Outcome</span>
                        <p className={styles.outcomeText}>{item.outcome}</p>
                      </div>
                    ) : null}

                    {item.collaborativeNote ? (
                      <p className={styles.collabNote}>{item.collaborativeNote}</p>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Band>
  );
}
