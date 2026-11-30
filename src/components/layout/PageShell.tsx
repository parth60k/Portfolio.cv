import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Navigation, type NavItem } from './Navigation';
import styles from './PageShell.module.css';

export interface PageShellProps {
  children: ReactNode;
  navItems?: NavItem[];
}

/**
 * Top-level semantic page frame providing skip link, navigation, main landmark, and footer.
 */
export function PageShell({ children, navItems }: PageShellProps) {
  return (
    <div id="top" className={styles.shell}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navigation items={navItems} />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        {children}
      </main>

      <Footer />
    </div>
  );
}
