import { useRef } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { Band, Container } from '../components/layout';
import { Button, Reveal, SectionLabel } from '../components/ui';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { ProfileData } from '../types/content';
import styles from './HeroSection.module.css';

export interface HeroSectionProps {
  profile: ProfileData;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Architectural hero establishing typographic hierarchy, verified identity,
 * primary/secondary actions, and clean transition into the next chapter.
 */
export function HeroSection({ profile }: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const markOffset = useTransform(scrollYProgress, [0, 1], [0, 24]);

  return (
    <Band
      surface="ink"
      isFirst
      density="flush"
      ariaLabelledBy="hero-heading"
      className={styles.hero}
    >
      <Container size="wide" className={styles.heroContainer}>
        <div ref={heroRef} className={styles.heroInner}>
          <Reveal mode="mount" delay={0.02} y={8}>
            <div className={styles.topRow}>
              <SectionLabel index="00" label={profile.name} as="p" />
              <span className={styles.location}>
                <span className={styles.locationMark} aria-hidden="true" />
                <span>{profile.location}</span>
              </span>
            </div>
          </Reveal>

          <div className={styles.stage}>
            <div className={styles.headlineColumn}>
              <h1 id="hero-heading" className={styles.headline}>
                {profile.headlineLines.map((line, index) => (
                  <span key={line} className={styles.lineMask}>
                    {prefersReducedMotion ? (
                      <span className={styles.lineInner}>{line}</span>
                    ) : (
                      <m.span
                        className={styles.lineInner}
                        initial={{ y: '108%' }}
                        animate={{ y: '0%' }}
                        transition={{
                          duration: 0.68,
                          delay: 0.08 + index * 0.09,
                          ease: EDITORIAL_EASE,
                        }}
                      >
                        {line}
                      </m.span>
                    )}
                  </span>
                ))}

                <span className={styles.lineMask}>
                  {prefersReducedMotion ? (
                    <em className={styles.headlineItalic}>{profile.headlineEmphasis}</em>
                  ) : (
                    <m.em
                      className={styles.headlineItalic}
                      initial={{ y: '108%' }}
                      animate={{ y: '0%' }}
                      transition={{
                        duration: 0.72,
                        delay: 0.08 + profile.headlineLines.length * 0.09,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      {profile.headlineEmphasis}
                    </m.em>
                  )}
                </span>
              </h1>
            </div>

            <aside className={styles.marginColumn} aria-hidden="true">
              <m.div
                className={styles.registrationMark}
                style={prefersReducedMotion ? undefined : { y: markOffset }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1" />
                  <path
                    d="M14 1V27M1 14H27"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </m.div>
              <span className={styles.marginCaption}>Backend · Full-Stack</span>
            </aside>
          </div>

          <Reveal mode="mount" delay={0.28} y={12}>
            <div className={styles.bottomGrid}>
              <div className={styles.summaryWrap}>
                <p className={styles.summary}>{profile.summary}</p>
              </div>

              <div className={styles.actionsColumn}>
                <div className={styles.ctaRow}>
                  <Button href="#work" variant="primary">
                    Selected Work
                  </Button>
                  <Button href="#contact" variant="secondary">
                    Contact
                  </Button>
                  <a href="#about" className={styles.exploreLink}>
                    <span>About</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>

                <div className={styles.socialRow}>
                  <span className={styles.socialLabel}>Profiles</span>
                  <ul className={styles.socialLinks} aria-label="External profiles">
                    {profile.socials.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.url}
                          className={styles.socialLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>{item.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </Band>
  );
}
