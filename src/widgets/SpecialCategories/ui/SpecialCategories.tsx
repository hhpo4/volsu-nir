import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import styles from "./SpecialCategories.module.css";

const CATEGORIES = [
  {
    title: "Люди с инвалидностью",
    description: "Могут сдавать вступительные испытания в ВолГУ.",
  },
  {
    title: "Льготные категории",
    description: "Поступающие по ч. 5.1 ст. 71 закона «Об образовании».",
  },
  {
    title: "Отдельная квота",
    description: "Поступающие в пределах отдельной квоты.",
  },
  {
    title: "Иностранные граждане",
    description: "По предметам, по которым нет ЕГЭ за последние 4 года.",
  },
  {
    title: "Аттестат иностранной школы",
    description: "Граждане России, окончившие школу за рубежом.",
  },
  {
    title: "Граждане Беларуси",
    description: "Засчитываются результаты ЦТ и ЦЭ.",
  },
  {
    title: "Участники СВО и их дети",
    description: "И другие категории, предусмотренные законодательством РФ.",
    wide: true,
  },
] as const;

export function SpecialCategories() {
  return (
    <div>
      <SectionLabel>особые категории</SectionLabel>
      <SectionHeading size="compact">
        <HeadingAccent variant="marker">Экзамены</HeadingAccent> ВолГУ вместо ЕГЭ
      </SectionHeading>
      <div className={styles.feats}>
        {CATEGORIES.map((category) => (
          <div
            key={category.title}
            className={"wide" in category && category.wide ? styles.featWide : undefined}
          >
            <h3>{category.title}</h3>
            <span>{category.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
