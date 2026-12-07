import type { AdmissionsData } from "@/entities/admissions";
import type { Area } from "@/entities/area";
import { InstituteMark } from "@/entities/area";
import { ROUTES } from "@/shared/config";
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
import styles from "./AreaPage.module.css";

export function AreaPage({ area, data }: { area: Area; data: AdmissionsData }) {
  const page = area.page!;
  const areaDirections = data.directions
    .filter((direction) => direction.area === area.name)
    .sort((a, b) => (a.href ? 0 : 1) - (b.href ? 0 : 1) || a.name.localeCompare(b.name, "ru"));
  const hasMultipleInstitutes = area.institutes.length > 1;
  const third = Math.ceil(page.professions.length / 3);
  const rows = [
    page.professions.slice(0, third),
    page.professions.slice(third, third * 2),
    page.professions.slice(third * 2),
  ].filter((row) => row.length > 0);

  return (
    <>
      <div className={styles.scope}>
        <section
          className={`${styles.aHero} ${campusBackdrop.frame}`}
          aria-labelledby="area-title"
        >
          <div className={`container ${styles.heroGrid}`}>
            <div className={campusBackdrop.mobilePhoto}>
              <Breadcrumbs
                parents={[
                  { href: ROUTES.home, label: "Поступить в ВолГУ" },
                  { href: ROUTES.catalog, label: "Направления" },
                ]}
                current={area.name}
              />
              <h1 id="area-title">
                {area.name
                  .replace("Естественно", "Естественно\u00ad")
                  .replace("Социогумани", "Социогумани\u00ad")}{" "}
                в&nbsp;<HeadingAccent variant="marker">ВолГУ</HeadingAccent>
              </h1>
              <p className={styles.sub}>{page.description}</p>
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

        <section className={`${styles.sect} ${styles.white}`} aria-labelledby="area-directions">
          <div className="container">
            <SectionLabel>направления</SectionLabel>
            <DirectionsShowcase
              directions={areaDirections}
              data={data}
              showInstitute={hasMultipleInstitutes}
              headerLeft={
                <div className={styles.headingRow}>
                  <SectionHeading id="area-directions">
                    Где <HeadingAccent variant="marker">учат</HeadingAccent>
                  </SectionHeading>
                  <span className={styles.headingInfo}>
                    <InfoPopover
                      label="Пояснение проходного балла"
                      text="Проходной — балл последнего зачисленного на бюджет. Где известно среднее за 3 года, показываем его, иначе проходной 2025 года. Звёздочкой (*) отмечены обязательные предметы, из остальных засчитывается один с лучшим баллом."
                    />
                  </span>
                </div>
              }
              headerRight={
                <div className={styles.instituteLinks}>
                  {area.institutes.map((id) => (
                    <InstituteMark key={id} id={id} interactive />
                  ))}
                </div>
              }
            />
          </div>
        </section>

        {rows.length > 0 && (
          <section className={styles.sect} id="profs" aria-labelledby="area-profs">
            <div className="container">
              <SectionLabel>профессии</SectionLabel>
              <div className={styles.headingRow}>
                <SectionHeading id="area-profs">
                  Кем работают <HeadingAccent variant="marker">выпускники</HeadingAccent>
                </SectionHeading>
                <span className={styles.headingInfo}>
                  <InfoPopover
                    label="Пояснение списка профессий"
                    text="Список общий для шести направлений: они дают одну техническую базу, и выпускники работают на одних и тех же должностях."
                  />
                </span>
              </div>
              <div className={styles.marqueeWrap} aria-label="Список профессий выпускников">
                {rows.map((row, rowIndex) => (
                  <div className={styles.marqueeRow} key={rowIndex}>
                    <div
                      className={`${styles.marqueeTrack} ${rowIndex === 1 ? styles.marqueeReverse : ""} ${styles[`rowTone${rowIndex}`]}`}
                    >
                      {row.map((profession) => (
                        <span key={`a-${profession}`} className={styles.profChip}>
                          {profession}
                        </span>
                      ))}
                      {row.map((profession) => (
                        <span key={`b-${profession}`} className={styles.profChip} aria-hidden="true">
                          {profession}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
      <CampusTour />
      <AdmissionsContacts scope="university" />
    </>
  );
}
