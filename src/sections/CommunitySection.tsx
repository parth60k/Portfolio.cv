import { Band, Container } from '../components/layout';
import { Reveal, SectionLabel } from '../components/ui';
import type { LeadershipItem } from '../types/content';
import styles from './CommunitySection.module.css';

export interface CommunitySectionProps {
  items: LeadershipItem[];
}

function formatTimeframe(item: LeadershipItem): string | null {
  if (item.startDate && item.endDate) {
    return `${item.startDate} — ${item.endDate}`;
  }
  return item.year ?? null;
}

/**
 * Curated community leadership roles and developer ecosystem programs on warm editorial paper.
 */
export function CommunitySection({ items }: CommunitySectionProps) {
  const leadershipRoles = items.filter((item) => item.kind === 'leadership');
  const programItems = items.filter((item) => item.kind === 'program');

  if (items.length === 0) {
    return null;
  }

  return (
    <Band id="community" surface="paperMuted" ariaLabelledBy="community-heading">
      <Container size="wide">
        <div className={styles.layout}>
          <Reveal className={styles.introCol}>
            <div className={styles.introInner}>
              <SectionLabel index="04" label="Community & Leadership" as="p" paperTone />
              <h2 id="community-heading" className={styles.heading}>
                Developer circles &amp; <em className={styles.headingEmphasis}>programs.</em>
              </h2>
              <p className={styles.introCopy}>
                Community management and campus leadership roles alongside developer ecosystem and
                open-source contributor participation.
              </p>
            </div>
          </Reveal>

          <div className={styles.ledgerCol}>
            {leadershipRoles.length > 0 ? (
              <Reveal delay={0.05}>
                <div className={styles.group}>
                  <h3 className={styles.groupLabel}>Community Leadership</h3>
                  <ul className={styles.leadershipList}>
                    {leadershipRoles.map((item) => {
                      const timeframe = formatTimeframe(item);
                      return (
                        <li key={item.id} className={styles.leadershipRow}>
                          <div className={styles.orgBlock}>
                            <p className={styles.orgName}>{item.organization}</p>
                            {item.location ? (
                              <span className={styles.location}>{item.location}</span>
                            ) : null}
                          </div>
                          <p className={styles.role}>{item.role}</p>
                          {timeframe ? <span className={styles.timeframe}>{timeframe}</span> : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            ) : null}

            {programItems.length > 0 ? (
              <Reveal delay={0.11}>
                <div className={styles.group}>
                  <h3 className={styles.groupLabel}>Developer Programs</h3>
                  <ul className={styles.programGrid}>
                    {programItems.map((item) => {
                      const timeframe = formatTimeframe(item);
                      return (
                        <li key={item.id} className={styles.programCard}>
                          <div className={styles.programTop}>
                            <span className={styles.programTag}>Program</span>
                            {timeframe ? (
                              <span className={styles.timeframe}>{timeframe}</span>
                            ) : null}
                          </div>
                          <p className={styles.orgName}>{item.organization}</p>
                          <p className={styles.programRole}>{item.role}</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            ) : null}
          </div>
        </div>
      </Container>
    </Band>
  );
}
