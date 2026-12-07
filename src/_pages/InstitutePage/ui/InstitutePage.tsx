import Link from "next/link";
import type { AdmissionsData } from "@/entities/admissions";
import { areaDirectory } from "@/entities/area";
import { EXTERNAL_LINKS, ROUTES, SECTION_IDS } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import { CampusTour } from "@/widgets/CampusTour";
import {
  CohortSwitch,
  DirectionsShowcase,
  HeroEntry,
  InternalExamsInfo,
} from "@/widgets/DirectionsShowcase";
import styles from "./InstitutePage.module.css";

type InstituteInfo = {
  id: string;
  slug: string;
  name: string;
  color: string;
  showFullName?: boolean;
};

const IMIT_DEPARTMENTS = [
  "Компьютерных наук и экспериментальной математики",
  "Математического анализа и теории функций",
  "Фундаментальной информатики и искусственного интеллекта",
  "Информационных систем и компьютерного моделирования",
] as const;

export function InstitutePage({
  institute,
  data,
}: {
  institute: InstituteInfo;
  data: AdmissionsData;
}) {
  const directions = data.directions
    .filter((direction) => direction.inst === institute.id)
    .sort((a, b) => (a.href ? 0 : 1) - (b.href ? 0 : 1) || a.name.localeCompare(b.name, "ru"));

  const relatedAreas = areaDirectory.filter((area) =>
    (area.institutes as readonly string[]).includes(institute.id),
  );
  const institutesCatalogHref = `${ROUTES.navigator}?view=all&group=institute#${SECTION_IDS.results}`;

  return (
    <>
      <div className={styles.scope}>
        <section
          className={`${styles.hero} ${campusBackdrop.frame}`}
          aria-labelledby="institute-title"
        >
          <div className={`container ${styles.heroGrid}`}>
            <div className={`${styles.txt} ${campusBackdrop.mobilePhoto}`}>
              <Breadcrumbs
                parents={[
                  { href: ROUTES.home, label: "Поступить в ВолГУ" },
                  { href: institutesCatalogHref, label: "Институты" },
                ]}
                current={institute.showFullName ? institute.name : institute.id}
              />
              <h1 id="institute-title" className={styles.titleRow}>
                <i
                  className={styles.colorMark}
                  aria-hidden="true"
                  style={{ backgroundColor: institute.color }}
                />
                <span>{institute.showFullName ? institute.name : institute.id}</span>
              </h1>
              {!institute.showFullName && (
                <p className={styles.fullName}>{institute.name}</p>
              )}
              <p className={styles.sub}>
                6 направлений бакалавриата в ИТ и прикладной математике, научно-исследовательская
                лаборатория искусственного интеллекта и анализа данных и два НОЦ.
              </p>
              <nav className={styles.altPaths} aria-label="Связанные разделы">
                {relatedAreas.map((area) => (
                  <Link key={area.slug} href={ROUTES.area(area.slug)}>
                    {area.name} в ВолГУ <ArrowRight />
                  </Link>
                ))}
                <a href={EXTERNAL_LINKS.imitSite} className={styles.externalLink}>
                  Раздел ИМИТ на volsu.ru <ArrowRight />
                </a>
              </nav>
              <CohortSwitch />
            </div>

            <div className={styles.heroEntry}>
              <HeroEntry
                calculator={
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    compactOnMobile
                    mobileSummary="scores"
                  />
                }
                internalCalculator={
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    face={{ name: "Экзамены", content: <InternalExamsInfo /> }}
                  />
                }
              />
            </div>
          </div>
        </section>

        <section className={`${styles.sect} ${styles.white}`} aria-labelledby="inst-directions">
          <div className="container">
            <SectionLabel>бакалавриат</SectionLabel>
            <DirectionsShowcase
              directions={directions}
              data={data}
              headerLeft={
                <div className={styles.headingRow}>
                  <SectionHeading id="inst-directions">
                    Направления <HeadingAccent variant="marker">{institute.id}</HeadingAccent>
                  </SectionHeading>
                  <span className={styles.headingInfo}>
                    <InfoPopover
                      label="Пояснение проходного балла"
                      text="Проходной — балл последнего зачисленного на бюджет (среднее за 3 года или 2025 год). Звёздочкой (*) отмечены обязательные предметы, из остальных засчитывается один с лучшим баллом."
                    />
                  </span>
                </div>
              }
            />
          </div>
        </section>

        <section className={styles.sect} aria-labelledby="inst-structure">
          <div className="container">
            <SectionLabel>институт</SectionLabel>
            <SectionHeading id="inst-structure">
              Выпускающие <HeadingAccent variant="marker">кафедры</HeadingAccent>
            </SectionHeading>
            <ul className={styles.departments}>
              {IMIT_DEPARTMENTS.map((department) => (
                <li key={department}>
                  <span>Кафедра</span>
                  {department}
                </li>
              ))}
            </ul>
            <p className={styles.labNote}>
              <b>НИЛ искусственного интеллекта и анализа данных</b> — научная работа и проекты
              студентов.
            </p>
          </div>
        </section>
      </div>
      <CampusTour />
      <AdmissionsContacts scope="imit" />
    </>
  );
}
