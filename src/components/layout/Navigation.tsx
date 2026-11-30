import { useEffect, useId, useRef, useState } from 'react';
import { Container } from './Container';
import styles from './Navigation.module.css';

export interface NavItem {
  label: string;
  href: string;
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Community', href: '#community' },
  { label: 'Coding', href: '#coding' },
  { label: 'Contact', href: '#contact' },
];

export interface NavigationProps {
  items?: NavItem[];
}

/**
 * Sticky top navigation bar with keyboard-accessible mobile drawer.
 */
export function Navigation({ items = DEFAULT_NAV_ITEMS }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const drawerId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsOpen(false);
          return;
        }

        if (event.key === 'Tab' && drawerRef.current) {
          const focusable = Array.from(
            drawerRef.current.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          );
          if (focusable.length === 0) return;

          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;

          if (event.shiftKey && (active === first || !drawerRef.current.contains(active))) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && (active === last || !drawerRef.current.contains(active))) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      const desktopQuery = window.matchMedia('(min-width: 48rem)');
      const handleViewportChange = (event: MediaQueryListEvent) => {
        if (event.matches) {
          setIsOpen(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      if (typeof desktopQuery.addEventListener === 'function') {
        desktopQuery.addEventListener('change', handleViewportChange);
      }

      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', handleKeyDown);
        if (typeof desktopQuery.removeEventListener === 'function') {
          desktopQuery.removeEventListener('change', handleViewportChange);
        }
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      toggleButtonRef.current?.focus();
    }

    return undefined;
  }, [isOpen]);

  return (
    <>
      <header className={styles.header}>
        <Container size="wide" className={styles.inner}>
        <a href="#top" className={styles.brand}>
          <span>Parth Mane</span>
          <span className={styles.brandMeta}>Pune · IN</span>
        </a>

        <nav className={styles.desktopNav} aria-label="Primary">
          <ul className={styles.navList}>
            {items.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={styles.navLink}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={toggleButtonRef}
          type="button"
          className={styles.menuButton}
          aria-expanded={isOpen}
          aria-controls={drawerId}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span>Menu</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 5H13.5M2.5 11H13.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </Container>

      </header>

      {isOpen ? (
        <>
          <div
            className={styles.backdrop}
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />
          <div
            ref={drawerRef}
            id={drawerId}
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div>
              <div className={styles.drawerHeader}>
                <span className={styles.drawerTitle}>Navigation</span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className={styles.menuButton}
                  aria-label="Close navigation menu"
                  onClick={() => setIsOpen(false)}
                >
                  <span>Close</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 3L11 11M11 3L3 11"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="square"
                    />
                  </svg>
                </button>
              </div>

              <nav aria-label="Mobile primary">
                <ul className={styles.drawerList}>
                  {items.map((item, idx) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className={styles.drawerLink}
                        onClick={() => setIsOpen(false)}
                      >
                        <span>{item.label}</span>
                        <span className={styles.drawerIndex}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <p className={styles.drawerFooter}>parthmane.cv · Engineering Archive</p>
          </div>
        </>
      ) : null}
    </>
  );
}
