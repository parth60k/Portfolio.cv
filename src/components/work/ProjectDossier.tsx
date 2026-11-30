import { Button } from '../ui';
import type { ProjectItem } from '../../types/content';
import styles from './ProjectDossier.module.css';

export interface ProjectDossierProps {
  project: ProjectItem;
  indexLabel: string;
  tone?: 'panel' | 'ruled';
}

/**
 * Editorial project dossier supporting subtle tonal variation across companion builds.
 */
export function ProjectDossier({
  project,
  indexLabel,
  tone = 'panel',
}: ProjectDossierProps) {
  const articleClass = [
    styles.dossier,
    tone === 'panel' ? styles.panelTone : styles.ruledTone,
  ].join(' ');

  return (
    <article className={articleClass} aria-labelledby={`project-${project.id}-title`}>
      <div className={styles.topMeta}>
        <span className={styles.index}>{indexLabel}</span>
        {project.event ? <span className={styles.event}>{project.event}</span> : null}
      </div>

      <header className={styles.titleBlock}>
        <h3 id={`project-${project.id}-title`} className={styles.title}>
          {project.name}
        </h3>
        <p className={styles.tagline}>{project.tagline}</p>
      </header>

      <dl className={styles.details}>
        <div className={styles.detailItem}>
          <dt className={styles.detailLabel}>Problem</dt>
          <dd className={styles.detailText}>{project.problem}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt className={styles.detailLabel}>What it does</dt>
          <dd className={styles.detailText}>{project.description}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt className={styles.detailLabel}>My contribution</dt>
          <dd className={styles.detailText}>{project.contribution}</dd>
        </div>
      </dl>

      {project.caveat ? (
        <p className={styles.caveat} role="note">
          {project.caveat}
        </p>
      ) : null}

      <div className={styles.bottom}>
        <ul className={styles.techList} aria-label={`${project.name} technologies`}>
          {project.technologies.map((tech) => (
            <li key={tech} className={styles.techTag}>
              {tech}
            </li>
          ))}
        </ul>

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
    </article>
  );
}
