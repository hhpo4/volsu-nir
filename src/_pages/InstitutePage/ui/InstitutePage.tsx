import Image from "next/image";
import type { AdmissionsData } from "@/entities/admissions";
import { sortShowcaseDirections } from "@/entities/admissions";
import { InstituteBand } from "@/entities/area";
import { EXTERNAL_LINKS, ROUTES, SECTION_IDS } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { ExternalLinkIcon } from "@/shared/ui/ExternalLinkIcon";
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
import styles from "./InstitutePage.module.css";

type InstituteInfo = {
  id: string;
  slug: string;
  name: string;
  color: string;
  showFullName?: boolean;
};

const IMIT_WINS = [
  {
    title: "Финал «Цифрового прорыва»",
    text: "Студенты института дошли до финала всероссийского конкурса.",
    photo: { src: "/images/directions/ach1.jpg", alt: "Финалисты конкурса на сцене" },
    href: "https://volsu.ru/news_archive.php?ELEMENT_ID=32756",
  },
  {
    title: "Хакатон AUTUMN DSTU",
    text: "Победа в инженерном кейсе, 2019 год.",
    photo: { src: "/images/directions/ach2.jpg", alt: "Победители хакатона" },
    href: "https://volsu.ru/news_archive.php?ELEMENT_ID=32897",
  },
] as const;

export function InstitutePage({
  institute,
  data,
}: {
  institute: InstituteInfo;
  data: AdmissionsData;
}) {
  const directions = sortShowcaseDirections(
    data.directions.filter((direction) => direction.inst === institute.id),
  );

  const institutesCatalogHref = `${ROUTES.navigator}?view=all&group=institute#${SECTION_IDS.results}`;

  return (
    <div>
      {/* Один корневой элемент: с несколькими Next 16 при переходе прокручивает к последнему (контакты). */}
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
              <div className={styles.titleLine}>
                <h1 id="institute-title" className={styles.titleRow}>
                  <HeadingAccent variant="marker">
                    {institute.showFullName ? institute.name : institute.id}
                  </HeadingAccent>
                </h1>
                <a
                  href={EXTERNAL_LINKS.imitSite}
                  className={styles.siteIcon}
                  aria-label="Официальный сайт института на volsu.ru"
                  title="Официальный сайт института на volsu.ru"
                >
                  <ExternalLinkIcon />
                </a>
              </div>
              {!institute.showFullName && (
                <p className={styles.fullName}>{institute.name}</p>
              )}
              <p className={styles.sub}>
                6 направлений бакалавриата в ИТ и прикладной математике, лаборатория ИИ и анализа
                данных, студенческие проекты и хакатоны.
              </p>
              <div className={styles.heroSwitch}>
                <CohortSwitch />
              </div>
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

        <section className={`${styles.sect} ${styles.white}`} aria-labelledby="inst-directions">
          <InternalSpecialCategories className={`container ${styles.specialCatalog}`} />
          <InstituteBand
            institutes={[institute.id]}
            showCornerMarks={false}
            hideLeadTick
            className={styles.podBand}
            header={
              <>
                <SectionLabel>бакалавриат</SectionLabel>
                <SectionHeading id="inst-directions">
                  Направления{" "}
                  <span className={styles.headingTail}>
                    {institute.showFullName ? institute.name : institute.id}
                    <span className={styles.headingInfo}>
                      <InfoPopover
                        label="Пояснение проходного балла"
                        text="Проходной — балл последнего зачисленного на бюджет (среднее за 3 года или 2025 год). Звёздочкой (*) отмечены обязательные предметы, из остальных засчитывается один с лучшим баллом."
                      />
                    </span>
                  </span>
                </SectionHeading>
              </>
            }
          >
            <DirectionsShowcase directions={directions} data={data} />
          </InstituteBand>
        </section>

        <section className={`${styles.sect} ${styles.winsSect}`} aria-labelledby="inst-wins">
          <div className="container">
            <SectionLabel>жизнь {institute.id}</SectionLabel>
            <SectionHeading id="inst-wins">
              <HeadingAccent variant="marker">Победы</HeadingAccent> студентов
            </SectionHeading>
            <div className={styles.wins}>
              {IMIT_WINS.map((win) => (
                <article className={styles.win} key={win.title}>
                  <div className={styles.winPhoto}>
                    <Image
                      src={win.photo.src}
                      alt={win.photo.alt}
                      fill
                      sizes="(max-width: 980px) 100vw, 600px"
                    />
                  </div>
                  <div className={styles.winBody}>
                    {/* Вся карточка ведёт на новость: длинный текст обрезается, полный — по ссылке. */}
                    <h3>
                      <a className={styles.winLink} href={win.href}>
                        {win.title}
                      </a>
                    </h3>
                    <p>{win.text}</p>
                    <span className={styles.winMore} aria-hidden="true">
                      Читать новость <ArrowRight />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
      <AdmissionsContacts scope="imit" topSurface="whiteOnMobile" />
    </div>
  );
}
