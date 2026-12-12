import type { AdmissionsData } from "@/entities/admissions";
import { sortShowcaseDirections } from "@/entities/admissions";
import type { Area } from "@/entities/area";
import { InstituteMark } from "@/entities/area";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { hyphenateAreaName } from "@/shared/lib";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import {
  CohortSwitch,
  DirectionsShowcase,
  HeroEntry,
  InternalExamsInfo,
} from "@/widgets/DirectionsShowcase";
import { InternalSpecialCategories } from "@/widgets/SpecialCategories";
import styles from "./AreaPage.module.css";

export function AreaPage({ area, data }: { area: Area; data: AdmissionsData }) {
  const page = area.page!;
  const areaDirections = sortShowcaseDirections(
    data.directions.filter((direction) => direction.area === area.name),
  );
  const hasMultipleInstitutes = area.institutes.length > 1;
  // Уникальные профессии всех направлений сферы — из одного источника (direction.professions),
  // раскладываем на 3 бегущие строки.
  const allProfessions = [
    ...new Set(areaDirections.flatMap((direction) => direction.professions ?? [])),
  ];
  const rows: string[][] = [[], [], []];
  allProfessions.forEach((profession, index) => {
    rows[index % 3]!.push(profession);
  });
  const marqueeRows = rows.filter((row) => row.length > 0);

  return (
    <div>
      {/* Один корневой элемент: с несколькими Next 16 при переходе прокручивает к последнему (тур, контакты). */}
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
                {hyphenateAreaName(area.name)} в&nbsp;<HeadingAccent variant="marker">ВолГУ</HeadingAccent>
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
                    mobileSummary="full"
                  />
                }
                internalCalculator={
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    compactOnMobile
                    face={{
                      name: "Условия",
                      content: <InternalExamsInfo specialHref={`#${SECTION_IDS.special}`} />,
                    }}
                  />
                }
              />
            </div>
          </div>
        </section>

        <section className={`${styles.sect} ${styles.white}`} aria-labelledby="area-directions">
          <div className="container">
            <InternalSpecialCategories className={styles.specialCatalog} />
            <SectionLabel>направления</SectionLabel>
            <DirectionsShowcase
              directions={areaDirections}
              data={data}
              showInstitute={hasMultipleInstitutes}
              collapsible={areaDirections.length > 6}
              initialRows={2}
              headerLeft={
                <SectionHeading id="area-directions">
                  Где{" "}
                  <span className={styles.headingTail}>
                    <HeadingAccent variant="marker">учат</HeadingAccent>
                    <span className={styles.headingInfo}>
                      <InfoPopover
                        label="Пояснение проходного балла"
                        text="Проходной — балл последнего зачисленного на бюджет. Где известно среднее за 3 года, показываем его, иначе проходной 2025 года. Звёздочкой (*) отмечены обязательные предметы, из остальных засчитывается один с лучшим баллом."
                      />
                    </span>
                  </span>
                </SectionHeading>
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

        {marqueeRows.length > 0 && (
          <section className={styles.sect} id="profs" aria-labelledby="area-profs">
            <div className="container">
              <SectionLabel>профессии</SectionLabel>
              <SectionHeading id="area-profs">
                Кем работают <HeadingAccent variant="marker">выпускники</HeadingAccent>
              </SectionHeading>
              <div className={styles.marqueeWrap} aria-label="Список профессий выпускников">
                {marqueeRows.map((row, rowIndex) => (
                  <div className={styles.marqueeRow} key={rowIndex}>
                    <div
                      className={[
                        styles.marqueeTrack,
                        rowIndex === 1 && styles.marqueeReverse,
                        styles[`rowTone${rowIndex}`],
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {row.map((profession) => (
                        <span key={`a-${profession}`} className={styles.profChip}>
                          {profession}
                        </span>
                      ))}
                      {row.map((profession) => (
                        <span
                          key={`b-${profession}`}
                          className={styles.profChip}
                          aria-hidden="true"
                        >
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
      <AdmissionsContacts
        scope="university"
        topSurface={marqueeRows.length > 0 ? "page" : "white"}
      />
    </div>
  );
}
