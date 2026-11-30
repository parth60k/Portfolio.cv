import { Band, Container } from '../components/layout';
import { Reveal, SectionLabel } from '../components/ui';
import type { AboutSectionContent } from '../types/content';
import styles from './AboutSection.module.css';

export interface AboutSectionProps {
  about: AboutSectionContent;
}

/**
 * Editorial introduction and engineering focus chapter on warm paper surface.
 */
export function AboutSection({ about }: AboutSectionProps) {
  return (
    <Band id="about" surface="paper" ariaLabelledBy="about-heading">
      <Container size="wide">
        <Reveal>
          <div className={styles.header}>
            <SectionLabel index="01" label="About" as="p" paperTone />
            <h2 id="about-heading" className={styles.lead}>
              {about.leadPrefix}
              <em className={styles.leadEmphasis}>{about.leadEmphasis}</em>
            </h2>
          </div>
        </Reveal>

        <div className={styles.grid}>
          <Reveal delay={0.05} className={styles.sidebarColumn}>
            <dl className={styles.factsList}>
              {about.facts.map((fact) => (
                <div key={fact.label} className={styles.factRow}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className={styles.narrativeColumn}>
            <Reveal delay={0.1}>
              <div className={styles.prose}>
                {about.paragraphs.map((paragraph) => (
                  <p key={paragraph} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <ul className={styles.focusGrid} aria-label="Core engineering focus areas">
                {about.focusAreas.map((area) => (
                  <li key={area.index} className={styles.focusItem}>
                    <span className={styles.focusIndex}>{area.index}</span>
                    <h3 className={styles.focusTitle}>{area.title}</h3>
                    <p className={styles.focusDesc}>{area.description}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </Container>
    </Band>
  );
}
