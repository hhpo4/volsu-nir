import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { AdmissionDirection, AdmissionsData } from "@/entities/admissions";
import { sortShowcaseDirections } from "@/entities/admissions";
import type { Area } from "@/entities/area";
import { InstituteBand, InstituteMark } from "@/entities/area";
import type { Direction } from "@/entities/direction";
import { ROUTES } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import { CohortSwitch, DirectionsShowcase } from "@/widgets/DirectionsShowcase";
import { DirectionAdmission } from "./DirectionAdmission";
import styles from "./DirectionPage.module.css";
import { ProfessionTabs } from "./ProfessionTabs";

type Props = {
  direction: Direction;
  admission?: AdmissionDirection;
  area?: Pick<Area, "slug" | "name">;
  data: AdmissionsData;
};

/** Детальная страница направления по эталону media.html; без контента страницы — краткая карточка. */
export function DirectionPage({ direction, admission, area, data }: Props) {
  const page = direction.page;
  if (!page || !admission) return <DirectionSummary direction={direction} />;

  const others = sortShowcaseDirections(
    data.directions.filter((item) => item.inst === admission.inst && item.slug !== admission.slug),
  );
  const instituteId = admission.inst;

  return (
    <div>
      {/* Один корневой элемент: с несколькими Next 16 при переходе прокручивает к последнему (тур, контакты). */}
    <div className={styles.scope}>
      <section className={`${styles.hero} ${campusBackdrop.frame}`} aria-labelledby="direction-title">
        <div className={`container ${styles.heroGrid}`}>
          <div className={`${styles.heroText} ${campusBackdrop.mobilePhoto}`}>
            <Breadcrumbs
              parents={[
                { href: ROUTES.home, label: "Поступить в ВолГУ" },
                ...(area ? [{ href: ROUTES.area(area.slug), label: area.name }] : []),
              ]}
              current={direction.name}
            />
            <h1 id="direction-title" className={styles.title}>
              {page.titleLead} <HeadingAccent variant="marker">{page.titleAccent}</HeadingAccent>
            </h1>
            <p className={styles.sub}>{page.description}</p>
            <dl className={styles.facts}>
              {instituteId && (
                <div>
                  <dt>Институт</dt>
                  <dd>
                    <InstituteMark id={instituteId} interactive className={styles.heroInst} />
                  </dd>
                </div>
              )}
              <div>
                <dt>Уровень</dt>
                <dd>{direction.degree}</dd>
              </div>
              <div>
                <dt>Форма</dt>
                <dd>{direction.studyForm}</dd>
              </div>
              <div>
                <dt>Срок</dt>
                <dd>{direction.duration}</dd>
              </div>
            </dl>
            <CohortSwitch />
          </div>
          <div className={styles.stage}>
            <div className={`${styles.photo} ${styles.stagePhoto}`}>
              <Image
                src={page.photo.src}
                alt={page.photo.alt}
                fill
                priority
                sizes="(max-width: 980px) 92vw, 560px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.sect} ${styles.white}`} id="admit" aria-labelledby="direction-admit">
        <div className="container">
          <SectionLabel>шаг первый</SectionLabel>
          <SectionHeading id="direction-admit">
            Сколько нужно <HeadingAccent variant="marker">набрать</HeadingAccent>
          </SectionHeading>
          <DirectionAdmission admission={admission} data={data} page={page} />
        </div>
      </section>

      <section
        className={`${styles.sect} ${styles.learnSect}`}
        aria-labelledby="direction-learn"
        style={{ "--learn-bg": `url("${page.featurePhoto.src}")` } as CSSProperties}
      >
        <div className="container">
          <SectionLabel>шаг второй</SectionLabel>
          <SectionHeading id="direction-learn">
            Чему здесь <HeadingAccent variant="marker">учат</HeadingAccent>
          </SectionHeading>
          <div className={styles.learn}>
            {page.features.map((feature, index) => (
              <div className={styles.feat} key={feature.title}>
                <span className={styles.featNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{feature.title.replace("Фундаментальная", "Фундамен\u00adтальная")}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
            <div className={`${styles.photo} ${styles.learnPhoto}`}>
              <Image
                src={page.featurePhoto.src}
                alt={page.featurePhoto.alt}
                fill
                sizes="(max-width: 980px) 100vw, 420px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.sect} ${styles.white}`} aria-labelledby="direction-profs">
        <div className="container">
          <SectionLabel>шаг третий</SectionLabel>
          <ProfessionTabs
            professions={page.professions}
            heading={
              <SectionHeading id="direction-profs">
                <HeadingAccent variant="marker">Профессии</HeadingAccent> выпускников
              </SectionHeading>
            }
          />
          {area && (
            <p className={styles.more}>
              <Link className={styles.moreLink} href={`${ROUTES.area(area.slug)}#profs`}>
                Другие профессии сферы «{area.name}» <ArrowRight />
              </Link>
            </p>
          )}
        </div>
      </section>
    </div>

      {others.length > 0 && (
        <section
          className={`${styles.scope} ${styles.sect} ${styles.white} ${styles.joinWhite}`}
          aria-labelledby="direction-others"
        >
          <InstituteBand
            institutes={instituteId ? [instituteId] : []}
            showCornerMarks={false}
            hideLeadTick
            className={styles.othersBand}
            header={
              <>
                <SectionLabel>посмотри ещё</SectionLabel>
                <SectionHeading id="direction-others">
                  Другие направления{" "}
                  <span className={styles.headingTail}>
                    {instituteId}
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
            <DirectionsShowcase directions={others} data={data} />
            {area && (
              <p className={styles.more}>
                <Link className={styles.moreLink} href={ROUTES.area(area.slug)}>
                  Все направления сферы «{area.name}» <ArrowRight />
                </Link>
              </p>
            )}
          </InstituteBand>
        </section>
      )}

      <AdmissionsContacts scope={instituteId === "ИМИТ" ? "imit" : "university"} />
    </div>
  );
}

function DirectionSummary({ direction }: { direction: Direction }) {
  return (
    <section className={`container ${styles.summary}`} aria-labelledby="direction-title">
      <h1 id="direction-title">{direction.name}</h1>
      <p>{direction.profile}</p>
      <p>
        <a href={direction.source.url}>
          Страница направления на сайте ВолГУ <span aria-hidden="true">↗</span>
        </a>
      </p>
    </section>
  );
}
