import { EXTERNAL_LINKS } from "@/shared/config";
import { ExternalLinkIcon } from "@/shared/ui/ExternalLinkIcon";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import styles from "./SpecialCategories.module.css";

const CATEGORIES = [
  "Инвалидность",
  "Льготные категории",
  "Отдельная квота",
  "Иностранные граждане",
  "Аттестат за рубежом",
  "Граждане Беларуси",
  "Участники СВО и их дети",
] as const;

export function SpecialCategories() {
  return (
    <div>
      <SectionLabel>особые категории</SectionLabel>
      <SectionHeading size="compact" className={styles.heading}>
        Кто сдаёт <HeadingAccent variant="marker">внутренние экзамены</HeadingAccent>
      </SectionHeading>
      <ul className={styles.list}>
        {CATEGORIES.map((title) => (
          <li key={title} className={styles.item}>
            <span>{title}</span>
          </li>
        ))}
        <li className={styles.itemLinkWrap}>
          <a
            className={styles.itemLink}
            href={EXTERNAL_LINKS.admissionRules2026}
            aria-label="Другие категории — в правилах приёма 2026"
          >
            <span>Другие категории</span>
            <ExternalLinkIcon className={styles.externalIcon} />
          </a>
        </li>
      </ul>
    </div>
  );
}
