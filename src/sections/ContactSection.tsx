import { Band, Container } from '../components/layout';
import { Button, Reveal, SectionLabel } from '../components/ui';
import type { ProfileData } from '../types/content';
import styles from './ContactSection.module.css';

export interface ContactSectionProps {
  profile: ProfileData;
}

const CONTACT_SOCIAL_LABELS = new Set(['GitHub', 'LinkedIn']);

/**
 * Editorial closing chapter on warm museum paper transitioning directly into the dark footer.
 */
export function ContactSection({ profile }: ContactSectionProps) {
  const email = profile.email ?? 'parthmane140@gmail.com';
  const mailtoHref = `mailto:${email}`;
  const channels = profile.socials.filter((item) => CONTACT_SOCIAL_LABELS.has(item.label));

  return (
    <Band id="contact" surface="paper" ariaLabelledBy="contact-heading" className={styles.section}>
      <Container size="wide">
        <Reveal>
          <div className={styles.topBlock}>
            <SectionLabel index="06" label="Contact" as="p" paperTone />
            <h2 id="contact-heading" className={styles.heading}>
              Have something <em className={styles.emphasis}>worth building?</em>
            </h2>
            <p className={styles.lead}>
              Open to conversations around backend systems, full-stack web software, and thoughtful
              engineering collaborations.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className={styles.lowerGrid}>
            <div className={styles.emailBlock}>
              <span className={styles.blockLabel}>Direct Correspondence</span>
              <a href={mailtoHref} className={styles.emailAddress}>
                {email}
              </a>
              <div className={styles.ctaRow}>
                <Button href={mailtoHref} variant="primary" className={styles.primaryCta}>
                  Send Email
                </Button>
                <span className={styles.locationNote}>Based in {profile.location}</span>
              </div>
            </div>

            <div className={styles.channelsBlock}>
              <span className={styles.blockLabel}>Elsewhere</span>
              <ul className={styles.channelList}>
                {channels.map((item) => (
                  <li key={item.label} className={styles.channelItem}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.channelLink}
                    >
                      <span>{item.label}</span>
                      <span className={styles.channelArrow} aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </Band>
  );
}
