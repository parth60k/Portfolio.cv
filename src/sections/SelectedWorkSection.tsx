import { Band, Container } from '../components/layout';
import { Reveal, SectionLabel } from '../components/ui';
import { FeaturedProject, ProjectDossier } from '../components/work';
import type { ProjectItem } from '../types/content';
import styles from './SelectedWorkSection.module.css';

export interface SelectedWorkSectionProps {
  projects: ProjectItem[];
}

/**
 * Curated Selected Work showcase using asymmetric featured and companion editorial layouts.
 */
export function SelectedWorkSection({ projects }: SelectedWorkSectionProps) {
  const visibleProjects = projects.filter((project) => project.published);
  const featured = visibleProjects.find((project) => project.featured) ?? visibleProjects[0];
  const companions = visibleProjects.filter((project) => project.id !== featured?.id);

  if (visibleProjects.length === 0) {
    return null;
  }

  return (
    <Band id="work" surface="ink" ariaLabelledBy="work-heading">
      <Container size="wide">
        <Reveal>
          <div className={styles.header}>
            <SectionLabel index="02" label="Selected Work" as="p" />
            <div className={styles.headerRow}>
              <h2 id="work-heading" className={styles.heading}>
                Systems built for <em className={styles.headingEmphasis}>real constraints.</em>
              </h2>
              <p className={styles.subcopy}>
                Verified full-stack builds and hackathon prototypes with documented scope, stack,
                and individual contributions. Private repositories are kept unexposed.
              </p>
            </div>
          </div>
        </Reveal>

        <div className={styles.showcase}>
          {featured ? (
            <Reveal delay={0.05}>
              <FeaturedProject project={featured} indexLabel="01" />
            </Reveal>
          ) : null}

          {companions.length > 0 ? (
            <div className={styles.companionGrid}>
              {companions.map((project, index) => (
                <Reveal
                  key={project.id}
                  delay={0.08 + index * 0.06}
                  className={index === 0 ? styles.leftCol : styles.rightCol}
                >
                  <ProjectDossier
                    project={project}
                    indexLabel={String(index + 2).padStart(2, '0')}
                    tone={index % 2 === 0 ? 'panel' : 'ruled'}
                  />
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </Band>
  );
}
