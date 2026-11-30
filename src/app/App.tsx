import { useEffect } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { PageShell } from '../components/layout';
import { Marquee } from '../components/ui';
import { experience } from '../data/experience';
import { leadership } from '../data/leadership';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { AboutSection } from '../sections/AboutSection';
import { CodingSection } from '../sections/CodingSection';
import { CommunitySection } from '../sections/CommunitySection';
import { ContactSection } from '../sections/ContactSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { HeroSection } from '../sections/HeroSection';
import { NotFoundSection } from '../sections/NotFoundSection';
import { SelectedWorkSection } from '../sections/SelectedWorkSection';

const DISCIPLINE_STRIP = [
  'Backend Systems',
  'REST API Design',
  'Full-Stack Applications',
  'PostgreSQL & SQLite',
  'TypeScript & React',
  'Applied AI Integrations',
];

function isHomePathname(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/' || normalized === '/index.html';
}

/**
 * Root portfolio application composition:
 * 1. HeroSection + 2. Marquee threshold
 * 3. About (#about) -> 4. Selected Work (#work) -> 5. Experience (#experience)
 * 6. Community (#community) -> 7. Coding (#coding) -> 8. Contact (#contact) -> Footer.
 */
export function App() {
  const isHomeRoute =
    typeof window === 'undefined' ? true : isHomePathname(window.location.pathname);

  useEffect(() => {
    if (!isHomeRoute) {
      document.title = `404 — Page Not Found | ${profile.name}`;
    }
  }, [isHomeRoute]);

  if (!isHomeRoute) {
    return (
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <NotFoundSection />
        </MotionConfig>
      </LazyMotion>
    );
  }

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

          <ContactSection profile={profile} />
        </PageShell>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
