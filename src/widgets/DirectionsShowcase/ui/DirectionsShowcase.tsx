"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type {
  AdmissionDirection,
  AdmissionState,
  AdmissionTrack,
  AdmissionsData,
  Subject,
} from "@/entities/admissions";
import {
  admissionScore,
  hasCompleteScores,
  internalExamNames,
  meetsMinimum,
  passingScore,
  setAdmissionTrack,
  subjectNames,
  useAdmissionState,
} from "@/entities/admissions";
import { InstituteMark } from "@/entities/area";
import { EXTERNAL_LINKS, ROUTES } from "@/shared/config";
import { pluralRu } from "@/shared/lib";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import styles from "./DirectionsShowcase.module.css";

const shortSubjects: Partial<Record<Subject, string>> = {
  rus: "Русский",
  lang: "Иностранный",
};

type ScoreTone = "ok" | "edge" | "low";

function getScoreStatus(
  direction: AdmissionDirection,
  state: AdmissionState,
  data: AdmissionsData,
): { tone: ScoreTone; text: string } | null {
  const score = admissionScore(direction, state, data);
  const pass = passingScore(direction, data);
  if (score == null || pass == null) return null;
  const difference = score - pass;
  const tone: ScoreTone = difference >= 0 ? "ok" : difference >= -10 ? "edge" : "low";
  const abs = Math.abs(difference);
  const unit = pluralRu(abs, ["балл", "балла", "баллов"]);
  const text = {
    ok: `Запас ${difference} ${unit}`,
    edge: `На грани: не хватает ${abs} ${unit}`,
    low: `Не хватает ${abs} ${unit}`,
  }[tone];
  return { tone, text };
}

function SubjectBadges({
  direction,
  state,
  data,
  internal = false,
}: {
  direction: AdmissionDirection;
  state?: AdmissionState;
  data: AdmissionsData;
  internal?: boolean;
}) {
  const bestChoice = state && direction.choice
    .filter((subject) => meetsMinimum(subject, direction, data, state.scores))
    .sort((a, b) => (state.scores[b] ?? 0) - (state.scores[a] ?? 0))[0];

  return (
    <div className={styles.subjectSet}>
      {[...direction.req, ...direction.choice].map((subject) => {
        const required = direction.req.includes(subject);
        const visibleName = shortSubjects[subject] ?? subjectNames[subject];
        const role = required ? "обязательный" : "на выбор";
        const passed = Boolean(state && meetsMinimum(subject, direction, data, state.scores));
        const active = Boolean(state && (required ? passed : subject === bestChoice));

        return (
          <span
            key={subject}
            className={`${styles.subjectBadge} ${active ? styles.active : ""}`}
            aria-label={`${internal ? internalExamNames[subject] : subjectNames[subject]}, ${role}`}
          >
            {visibleName}
            {required && <span aria-hidden="true">*</span>}
          </span>
        );
      })}
    </div>
  );
}

function DirectionCard({
  direction,
  data,
  state,
  showEstimate = false,
  grouped = false,
  showInstitute = false,
  internal = false,
}: {
  direction: AdmissionDirection;
  data: AdmissionsData;
  state?: AdmissionState;
  showEstimate?: boolean;
  grouped?: boolean;
  showInstitute?: boolean;
  internal?: boolean;
}) {
  // Проходной балл посчитан по ЕГЭ, поэтому для экзаменов ВолГУ его не показываем,
  // как и в каталоге внутренних экзаменов.
  const showPassing = !grouped && !internal;
  const pass = showPassing ? passingScore(direction, data) : null;
  const status = !grouped && state && showEstimate ? getScoreStatus(direction, state, data) : null;
  const href = direction.href ?? ROUTES.direction(direction.slug);

  return (
    <article className={styles.card} data-tone={status?.tone}>
      {!grouped && showInstitute && direction.inst && (
        <InstituteMark id={direction.inst} interactive className={styles.cardInstitute} />
      )}
      <h3 className={styles.cardTitle}>
        <Link className={styles.cardLink} href={href}>
          {direction.name}
        </Link>
      </h3>
      <ArrowRight />
      <div className={styles.cardMetrics}>
        <div className={styles.cardFacts}>
          {showPassing && (
            <div>
              <span>Проходной</span>
              {pass != null ? (
                <b>{pass}</b>
              ) : (
                <span className={styles.factMuted}>нет данных</span>
              )}
            </div>
          )}
          <div>
            <span>{grouped ? "В том числе мест" : "Бюджетных мест"}</span>
            {direction.budget != null ? (
              <b>{direction.budget}</b>
            ) : (
              <span className={styles.factMuted}>уточняется</span>
            )}
          </div>
        </div>
        {status && (
          <span className={`${styles.status} ${styles[status.tone]}`}>{status.text}</span>
        )}
      </div>
      {!grouped && (
        <SubjectBadges direction={direction} state={state} data={data} internal={internal} />
      )}
    </article>
  );
}

const COHORT_OPTIONS = [
  { value: "ege", label: "По ЕГЭ" },
  { value: "internal", label: "Внутренние экзамены" },
] as const satisfies readonly { value: AdmissionTrack; label: string }[];

export function CohortSwitch({ onChange }: { onChange?: (track: AdmissionTrack) => void }) {
  const { track = "ege" } = useAdmissionState();

  return (
    <div className={styles.cohortSwitch}>
      <SegmentedControl<AdmissionTrack>
        label="Как поступаешь"
        value={track}
        onChange={(next) => {
          setAdmissionTrack(next);
          onChange?.(next);
        }}
        size="md"
        options={COHORT_OPTIONS}
      />
    </div>
  );
}

/** Лицевая сторона калькулятора для внутренних экзаменов; на обороте — те же достижения. */
export function InternalExamsInfo() {
  return (
    <div className={styles.examsFace}>
      <h2>Внутренние экзамены</h2>
      <p>
        Вместо ЕГЭ сдаёшь вступительные экзамены в ВолГУ. Какие предметы нужны, видно на карточках
        направлений. Индивидуальные достижения добавляют баллы так же, как при ЕГЭ.
      </p>
      <ul>
        <li>
          <b>После колледжа</b> — если специальность диплома соответствует направлению
        </li>
        <li>
          <b>После вуза</b> — если уже есть высшее образование
        </li>
        <li>
          <b>Особые категории</b> — люди с инвалидностью, иностранные граждане, участники СВО
          и другие
        </li>
      </ul>
      <div className={styles.examsLinks}>
        <Link href={ROUTES.special}>
          Все особые категории <ArrowRight />
        </Link>
        <a href={EXTERNAL_LINKS.admissionRules2026} className={styles.examsExternal}>
          Правила приёма 2026 <ArrowRight />
        </a>
      </div>
    </div>
  );
}

/** Правая часть верхнего блока: калькулятор ЕГЭ или калькулятор внутренних экзаменов. */
export function HeroEntry({
  calculator,
  internalCalculator,
}: {
  calculator: ReactNode;
  internalCalculator: ReactNode;
}) {
  const { track = "ege" } = useAdmissionState();
  return <>{track === "internal" ? internalCalculator : calculator}</>;
}

export function DirectionsShowcase({
  directions,
  data,
  showInstitute = false,
  headerLeft,
  headerRight,
}: {
  directions: AdmissionDirection[];
  data: AdmissionsData;
  showInstitute?: boolean;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
}) {
  const admissionState = useAdmissionState();
  const internal = admissionState.track === "internal";
  const enteredCount = Object.keys(admissionState.scores).length;
  const hasComplete = directions.some((direction) =>
    hasCompleteScores(direction, admissionState.scores),
  );
  const activeState = !internal && enteredCount > 0 ? admissionState : undefined;

  const standalone = directions.filter((direction) => !direction.group);
  const contestIds = [
    ...new Set(
      directions
        .map((direction) => direction.group)
        .filter((group): group is string => Boolean(group)),
    ),
  ];

  return (
    <div className={styles.wrapper}>
      {(headerLeft || headerRight) && (
        <div className={styles.sectionHeader}>
          {headerLeft}
          {headerRight && <div className={styles.headerActions}>{headerRight}</div>}
        </div>
      )}

      <div className={styles.showcase}>
        {standalone.length > 0 && (
          <div className={styles.grid}>
            {standalone.map((direction) => (
              <DirectionCard
                key={direction.slug}
                direction={direction}
                data={data}
                state={activeState}
                showEstimate={hasComplete}
                showInstitute={showInstitute}
                internal={internal}
              />
            ))}
          </div>
        )}

        {contestIds.map((groupId) => {
          const groupedDirections = directions.filter((direction) => direction.group === groupId);
          const [first] = groupedDirections;
          const group = data.groups[groupId];
          if (!first) return null;
          const groupStatus =
            activeState && hasComplete ? getScoreStatus(first, activeState, data) : null;

          return (
            <div className={styles.contest} key={groupId} data-tone={groupStatus?.tone}>
              <div className={styles.contestHeader}>
                <div className={styles.contestLead}>
                  <h3 className={styles.contestTitle}>Общий конкурс</h3>
                  {showInstitute && first.inst && (
                    <InstituteMark id={first.inst} interactive className={styles.cardInstitute} />
                  )}
                  {group && (
                    <div className={styles.contestSummary}>
                      {!internal && (
                        <span>
                          Проходной <b>{group.avg}</b>
                        </span>
                      )}
                      <span>
                        Всего бюджетных мест <b>{group.budget}</b>
                      </span>
                    </div>
                  )}
                  {groupStatus && (
                    <span className={`${styles.status} ${styles[groupStatus.tone]}`}>
                      {groupStatus.text}
                    </span>
                  )}
                </div>
                <SubjectBadges
                  direction={first}
                  state={activeState}
                  data={data}
                  internal={internal}
                />
              </div>

              <div className={styles.contestGrid}>
                {groupedDirections.map((direction) => (
                  <DirectionCard
                    key={direction.slug}
                    direction={direction}
                    data={data}
                    grouped
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
