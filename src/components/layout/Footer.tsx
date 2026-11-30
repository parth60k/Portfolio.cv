import { profile } from '../../data/profile';
import { Container } from './Container';
import styles from './Footer.module.css';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

/**
 * Compact dark colophon integrated below the Contact section with dynamic year and top anchor.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const github = profile.socials.find((s) => s.label === 'GitHub');
  const linkedin = profile.socials.find((s) => s.label === 'LinkedIn');

  const links: FooterLink[] = [
    ...(github ? [{ label: github.label, href: github.url, external: true }] : []),
    ...(linkedin ? [{ label: linkedin.label, href: linkedin.url, external: true }] : []),
    ...(profile.email
      ? [{ label: 'Email', href: `mailto:${profile.email}`, external: false }]
      : []),
  ];

  return (
    <footer className={styles.footer}>
      <Container size="wide" className={styles.inner}>
        <div className={styles.topRow}>
          <div className={styles.identity}>
            <span className={styles.name}>{profile.name}</span>
            <span className={styles.meta}>{profile.location}</span>
          </div>

          <nav aria-label="Footer profile links">
            <ul className={styles.links}>
              {links.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={styles.link}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                  >
                    <span>{item.label}</span>
                    {item.external ? <span aria-hidden="true">↗</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={styles.bottomRow}>
          <span>
            © {currentYear} {profile.name}
          </span>
          <a href="#top" className={styles.link}>
            Back to top ↑
          </a>
        </div>
      </Container>
    </footer>
  );
}
