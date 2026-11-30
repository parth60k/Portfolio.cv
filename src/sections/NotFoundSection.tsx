import { Container } from '../components/layout';
import { Button, SectionLabel } from '../components/ui';
import { profile } from '../data/profile';
import styles from './NotFoundSection.module.css';

/**
 * Editorial 404 page matching the portfolio's dark ink typography and hairline grid.
 */
export function NotFoundSection() {
  const currentYear = new Date().getFullYear();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Container size="wide" className={styles.headerInner}>
          <a href="/" className={styles.brand}>
            <span>{profile.name}</span>
            <span className={styles.brandMeta}>Pune · IN</span>
          </a>
          <a href="/" className={styles.backLink}>
            <span>Portfolio Home</span>
            <span aria-hidden="true">↗</span>
          </a>
        </Container>
      </header>

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Container size="wide" className={styles.contentWrap}>
          <div className={styles.topMeta}>
            <SectionLabel index="404" label="Page Not Found" as="p" />
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              className={styles.mark}
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1" />
              <path d="M14 1V27M1 14H27" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>

          <h1 className={styles.heading}>
            Nothing lives at <em className={styles.emphasis}>this address.</em>
          </h1>

          <p className={styles.copy}>
            The route may have moved or the URL may contain a typo. Return to the main portfolio to
            view selected work, experience, and contact details.
          </p>

          <div className={styles.actions}>
            <Button href="/" variant="primary">
              Return Home
            </Button>
            {profile.email ? (
              <Button href={`mailto:${profile.email}`} variant="secondary">
                Email {profile.name}
              </Button>
            ) : null}
          </div>
        </Container>
      </main>

      <footer className={styles.footer}>
        <Container size="wide" className={styles.footerInner}>
          <span>
            © {currentYear} {profile.name}
          </span>
          <span>{profile.domain}</span>
        </Container>
      </footer>
    </div>
  );
}
