import { Container } from './Container';
import styles from './Footer.module.css';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const FOOTER_LINKS: FooterLink[] = [
  { label: 'GitHub', href: 'https://github.com/parth60k', external: true },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/parth-mane-b28287367', external: true },
  { label: 'Codolio', href: 'https://codolio.com/profile/static_2007', external: true },
  { label: 'Codeforces', href: 'https://codeforces.com/profile/parth_mane6', external: true },
  { label: 'Email', href: 'mailto:parthmane140@gmail.com', external: false },
];

/**
 * Editorial footer colophon with verified external links and back-to-top anchor.
 */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <Container size="wide" className={styles.inner}>
        <div className={styles.topRow}>
          <div className={styles.identity}>
            <span className={styles.name}>Parth Mane</span>
            <span className={styles.meta}>Pune, India · parth.zya.me</span>
          </div>

          <nav aria-label="Footer profile links">
            <ul className={styles.links}>
              {FOOTER_LINKS.map((item) => (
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
          <span>© 2026 Parth Mane</span>
          <a href="#top" className={styles.link}>
            Back to top ↑
          </a>
        </div>
      </Container>
    </footer>
  );
}
