import { Button } from '../ui';
import type { ProjectItem } from '../../types/content';
import styles from './FeaturedProject.module.css';

export interface FeaturedProjectProps {
  project: ProjectItem;
  indexLabel?: string;
}

/**
 * Full-width asymmetric editorial showcase for a flagship project.
 */
export function FeaturedProject({ project, indexLabel = '01' }: FeaturedProjectProps) {
  return (
    <article className={styles.card} aria-labelledby={`project-${project.id}-title`}>
      <div className={styles.metaBar}>
        <div className={styles.metaLeft}>
          <span className={styles.index}>{indexLabel} / FEATURED</span>
          {project.event ? <span className={styles.event}>{project.event}</span> : null}
        </div>
        {project.recognition ? (
          <p className={styles.recognition}>
            <span className={styles.recognitionDot} aria-hidden="true" />
            <span>{project.recognition}</span>
          </p>
        ) : null}
      </div>

      <div className={styles.body}>
        <div className={styles.narrativeCol}>
          <header className={styles.titleBlock}>
            <h3 id={`project-${project.id}-title`} className={styles.title}>
              {project.name}
            </h3>
            <p className={styles.tagline}>{project.tagline}</p>
          </header>

          <dl className={styles.briefList}>
            <div className={styles.briefRow}>
              <dt className={styles.briefLabel}>Problem</dt>
              <dd className={styles.briefValue}>{project.problem}</dd>
            </div>
            <div className={styles.briefRow}>
              <dt className={styles.briefLabel}>What it does</dt>
              <dd className={styles.briefValue}>{project.description}</dd>
            </div>
            <div className={styles.briefRow}>
              <dt className={styles.briefLabel}>My contribution</dt>
              <dd className={styles.briefValue}>{project.contribution}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.specCol}>
          {project.highlights && project.highlights.length > 0 ? (
            <div className={styles.specBlock}>
              <h4 className={styles.specLabel}>Verified Architecture</h4>
              <ul className={styles.highlights}>
                {project.highlights.map((item) => (
                  <li key={item} className={styles.highlightItem}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={styles.specBlock}>
            <h4 className={styles.specLabel}>Stack</h4>
            <ul className={styles.techList} aria-label={`${project.name} technologies`}>
              {project.technologies.map((tech) => (
                <li key={tech} className={styles.techTag}>
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.footerBar}>
            {project.team ? <span className={styles.team}>{project.team}</span> : null}

            <div className={styles.actions}>
              {project.liveUrl ? (
                <Button href={project.liveUrl} variant="primary" external>
                  Live Demo
                </Button>
              ) : null}
              {project.repositoryUrl ? (
                <Button href={project.repositoryUrl} variant="secondary" external>
                  Repository
                </Button>
              ) : project.repositoryNote ? (
                <span className={styles.repoNote}>{project.repositoryNote}</span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
