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
      <SectionLabel>внутренние экзамены</SectionLabel>
      <SectionHeading size="compact" className={styles.heading}>
        Особые <HeadingAccent variant="marker">категории</HeadingAccent>
      </SectionHeading>
      <p className={styles.lead}>
        Выпускники колледжей (по профилю) и вузов также сдают внутренние экзамены ВолГУ вместо ЕГЭ.
      </p>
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
            <span className={styles.itemLinkText}>Другие категории</span>
            <ExternalLinkIcon className={styles.externalIcon} />
          </a>
        </li>
      </ul>
    </div>
  );
}
