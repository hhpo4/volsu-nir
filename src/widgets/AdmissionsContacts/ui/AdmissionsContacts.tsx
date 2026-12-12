import {
  admissionsChannels,
  getAdmissionContacts,
  type AdmissionContactScope,
} from "@/entities/admissions";
import { SECTION_IDS } from "@/shared/config";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import styles from "./AdmissionsContacts.module.css";

type Props = {
  scope: AdmissionContactScope;
  spacedRows?: boolean;
  /** Цвет секции непосредственно над контактами для бесшовного старта градиента в футер */
  topSurface?: "white" | "page" | "whiteOnMobile";
};

type IconName =
  | "vk"
  | (typeof admissionsChannels)[keyof typeof admissionsChannels]["icon"];

function ContactIcon({ name }: { name: IconName }) {
  return (
    <span className={styles.icon} aria-hidden="true">
      <span
        className={styles.glyph}
        style={{ maskImage: `url(/icons/admissions/${name}.svg)` }}
      />
    </span>
  );
}

export function AdmissionsContacts({
  scope,
  spacedRows = false,
  topSurface = "white",
}: Props) {
  const { community, communityUrl, description } = getAdmissionContacts(scope);

  return (
    <section
      id={SECTION_IDS.contacts}
      data-top-surface={topSurface}
      className={styles.section}
      tabIndex={-1}
      aria-labelledby="admissions-contacts-title"
    >
      <div className="container">
        <div className={styles.panel}>
          <div>
            <h2 id="admissions-contacts-title" className={styles.title}>
              Есть вопрос? <HeadingAccent>Пиши</HeadingAccent> нам
            </h2>
            <p className={styles.description}>{description}</p>
          </div>
          <ul className={spacedRows ? `${styles.channels} ${styles.spacedRows}` : styles.channels}>
            <li>
              <a className={styles.channel} href={communityUrl}>
                <ContactIcon name="vk" />
                <span>
                  <strong>{community}</strong>
                  <small>ВКонтакте</small>
                </span>
              </a>
            </li>
            {Object.values(admissionsChannels).map(
              ({ href, icon, label, value }) => (
                <li key={href}>
                  <a className={styles.channel} href={href}>
                    <ContactIcon name={icon} />
                    <span>
                      <strong>{value}</strong>
                      <small>{label}</small>
                    </span>
                  </a>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
