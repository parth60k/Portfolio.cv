import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { Band, Container, PageShell } from '../components/layout';
import { Marquee, Reveal, SectionLabel } from '../components/ui';
import { experience } from '../data/experience';
import { leadership } from '../data/leadership';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { AboutSection } from '../sections/AboutSection';
import { CodingSection } from '../sections/CodingSection';
import { CommunitySection } from '../sections/CommunitySection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { HeroSection } from '../sections/HeroSection';
import { SelectedWorkSection } from '../sections/SelectedWorkSection';
import styles from './App.module.css';

const DISCIPLINE_STRIP = [
  'Backend Systems',
  'REST API Design',
  'Full-Stack Applications',
  'PostgreSQL & SQLite',
  'TypeScript & React',
  'Applied AI Integrations',
];

const UPCOMING_CHAPTERS = [
  {
    id: 'contact',
    index: '06',
    title: 'Contact',
    phaseNote: 'Skills, Education & Contact scheduled for Phase 5.',
  },
];

/**
 * Phase 4 Milestone 2 application composition:
 * 1. HeroSection + 2. Marquee threshold
 * 3. About (#about) -> 4. Selected Work (#work) -> 5. Experience (#experience)
 * 6. Community (#community) -> 7. Coding (#coding) -> 8. Contact (#contact anchor).
 */
export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <PageShell>
          <HeroSection profile={profile} />

          <Marquee items={DISCIPLINE_STRIP} ariaLabel="Core technical disciplines" />

          <AboutSection about={profile.about} />

          <SelectedWorkSection projects={projects} />

          <ExperienceSection items={experience} />

          <CommunitySection items={leadership} />

          <CodingSection />

          <Band surface="ink" density="compact" ariaLabelledBy="chapter-threshold-label">
            <Container size="wide">
              <Reveal>
                <div className={styles.thresholdHeader}>
                  <SectionLabel
                    id="chapter-threshold-label"
                    index="06"
                    label="Upcoming Chapter"
                  />
                  <p className={styles.thresholdTitle}>
                    Skills, Education &amp; Contact are scheduled for the next milestone.
                  </p>
                </div>
              </Reveal>

              <div className={styles.anchorGrid}>
                {UPCOMING_CHAPTERS.map((chapter) => (
                  <div key={chapter.id} id={chapter.id} className={styles.anchorCard}>
                    <h3 className={styles.anchorLabel}>
                      {chapter.index} / {chapter.title}
                    </h3>
                    <p className={styles.anchorCopy}>{chapter.phaseNote}</p>
                  </div>
                ))}
              </div>
            </Container>
          </Band>
        </PageShell>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
