"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { useState, useSyncExternalStore } from "react";
import type {
  AdmissionDirection,
  AdmissionState,
  AdmissionTrack,
  AdmissionsData,
} from "@/entities/admissions";
import {
  collapseDirections,
  directionMinimum,
  directionScoreChance,
  hasCompleteScores,
  internalExamNames,
  meetsMinimum,
  packShowcase,
  passingScore,
  setAdmissionTrack,
  shortSubjectNames,
  subjectNames,
  useAdmissionState,
} from "@/entities/admissions";
import { getInstitutePalette, InstituteMark } from "@/entities/area";
import { EXTERNAL_LINKS, ROUTES } from "@/shared/config";
import { pluralRu } from "@/shared/lib";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import styles from "./DirectionsShowcase.module.css";

export function SubjectBadges({
  direction,
  state,
  data,
  internal = false,
  showMinimum = false,
}: {
  direction: AdmissionDirection;
  state?: AdmissionState;
  data: AdmissionsData;
  internal?: boolean;
  showMinimum?: boolean;
}) {
  const bestChoice = state && direction.choice
    .filter((subject) => meetsMinimum(subject, direction, data, state.scores))
    .sort((a, b) => (state.scores[b] ?? 0) - (state.scores[a] ?? 0))[0];

  return (
    <div
      className={`${styles.subjectSet} ${showMinimum ? styles.subjectSetDetailed : ""}`}
      data-scored={state ? "true" : undefined}
    >
      {[...direction.req, ...direction.choice].map((subject) => {
        const required = direction.req.includes(subject);
        const visibleName = shortSubjectNames[subject] ?? subjectNames[subject];
        const role = required ? "обязательный" : "на выбор";
        const min = showMinimum ? directionMinimum(subject, direction, data) : null;
        const passed = Boolean(state && meetsMinimum(subject, direction, data, state.scores));
        const active = Boolean(state && (required ? passed : subject === bestChoice));

        return (
          <span
            key={subject}
            className={`${styles.subjectBadge} ${active ? styles.active : ""}`}
            aria-label={`${internal ? internalExamNames[subject] : subjectNames[subject]}, ${role}${min != null ? `, от ${min} баллов` : ""}`}
          >
            <span className={styles.badgeLabel}>
              {visibleName}
              {required && <span aria-hidden="true">*</span>}
            </span>
            {min != null && <small className={styles.badgeMin}>от {min}</small>}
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
  const status = !grouped && state && showEstimate ? directionScoreChance(direction, state, data) : null;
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
            <span>{grouped ? "Мест" : "Бюджетных мест"}</span>
            {direction.budget === 0 ? (
              <span className={styles.factMuted}>только платно</span>
            ) : direction.budget != null ? (
              <b>{direction.budget}</b>
            ) : (
              <span className={styles.factMuted}>уточняется</span>
            )}
          </div>
          {status && (
            <div
              className={styles.deltaFact}
              data-tone={status.tone}
              aria-label={status.ariaLabel}
            >
              <span aria-hidden="true">{status.label}</span>
              <b aria-hidden="true">{status.value}</b>
            </div>
          )}
        </div>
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

export function CohortSwitch({
  onChange,
}: {
  onChange?: (track: AdmissionTrack) => void;
}) {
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
export function InternalExamsInfo({
  title = "Внутренние экзамены",
  specialHref = ROUTES.special,
}: {
  title?: string;
  specialHref?: string;
}) {
  return (
    <div className={styles.examsFace}>
      <h2>{title}</h2>
      <p>Сдаёшь экзамены в ВолГУ вместо ЕГЭ. Достижения учитываются так же.</p>
      <ul>
        <li>После колледжа по профилю</li>
        <li>После вуза</li>
        <li>Особые категории</li>
      </ul>
      <div className={styles.examsLinks}>
        <Link href={specialHref}>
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
  if (track === "internal") return <>{internalCalculator}</>;
  return <div data-ege-only>{calculator}</div>;
}

const narrow = "(max-width: 1040px)";
const subscribeNarrow = (callback: () => void) => {
  const query = window.matchMedia(narrow);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

export function DirectionsShowcase({
  directions: allDirections,
  data,
  showInstitute = false,
  headerLeft,
  headerRight,
  collapsible = false,
  initialRows = 1,
  expanded: expandedProp,
  onExpandedChange,
}: {
  directions: AdmissionDirection[];
  data: AdmissionsData;
  showInstitute?: boolean;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  /** Показать первые ряды сетки и кнопку «Ещё N направлений» — одинаково в каталоге и на страницах. */
  collapsible?: boolean;
  /** Сколько рядов показать до кнопки «Ещё N направлений» (по умолчанию 1 в каталоге, 2 на сфере). */
  initialRows?: number;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const [expandedState, setExpandedState] = useState(false);
  const expanded = expandedProp ?? expandedState;
  const columns = useSyncExternalStore(
    subscribeNarrow,
    () => (window.matchMedia(narrow).matches ? 2 : 3),
    () => 3,
  );
  const collapsed = collapseDirections(allDirections, columns, initialRows);
  const canCollapse = collapsible && collapsed.hidden > 0;
  const directions = canCollapse && !expanded ? collapsed.visible : allDirections;
  const toggle = () => {
    setExpandedState(!expanded);
    onExpandedChange?.(!expanded);
  };
  const admissionState = useAdmissionState();
  const internal = admissionState.track === "internal";
  const enteredCount = Object.keys(admissionState.scores).length;
  const hasComplete = directions.some((direction) =>
    hasCompleteScores(direction, admissionState.scores),
  );
  const activeState = !internal && enteredCount > 0 ? admissionState : undefined;

  const items = packShowcase(directions, columns);

  return (
    <div className={styles.wrapper}>
      {(headerLeft || headerRight) && (
        <div className={styles.sectionHeader}>
          {headerLeft}
          {headerRight && <div className={styles.headerActions}>{headerRight}</div>}
        </div>
      )}

      {/* Порядок задаёт packShowcase: конкурс из двух направлений встаёт в ряд с одиночной
          карточкой, неполный ряд — в конце; карточки всегда шириной в одну колонку. */}
      <div className={styles.grid}>
        {items.map((item) => {
          if (item.kind === "single") {
            const direction = item.direction;
            return (
              <DirectionCard
                key={direction.slug}
                direction={direction}
                data={data}
                state={activeState}
                showEstimate={hasComplete}
                showInstitute={showInstitute}
                internal={internal}
              />
            );
          }
          const groupId = item.group;
          const groupedDirections = item.directions;
          const [first] = groupedDirections;
          const group = data.groups[groupId];
          if (!first) return null;
          const groupStatus =
            activeState && hasComplete ? directionScoreChance(first, activeState, data) : null;
          const contestPalette = showInstitute ? getInstitutePalette(first.inst) : undefined;
          const contestVars = contestPalette
            ? ({
                "--showcase-contest-bg": `color-mix(in oklab, ${contestPalette.contestBg} 72%, #ffffff)`,
                "--showcase-contest-shadow": `inset 0 0 0 1px ${contestPalette.contestRing}`,
              } as CSSProperties)
            : undefined;

          return (
            <div
              className={styles.contest}
              key={groupId}
              data-tone={groupStatus?.tone}
              data-size={Math.min(groupedDirections.length, 3)}
              data-span={item.span >= 3 ? 3 : item.span}
              style={contestVars}
            >
              <div className={styles.contestHeader}>
                <div className={styles.contestLead}>
                  <h3 className={styles.contestTitle}>Общий конкурс</h3>
                  {showInstitute && first.inst && (
                    <InstituteMark id={first.inst} interactive className={styles.cardInstitute} />
                  )}
                  {group && (
                    <div className={styles.contestSummary}>
                      {!internal && (
                        <div>
                          <span>Проходной</span>
                          {group.avg != null ? (
                            <b>{group.avg}</b>
                          ) : (
                            <span className={styles.factMuted}>нет данных</span>
                          )}
                        </div>
                      )}
                      <div>
                        <span>Всего бюджетных мест</span>
                        <b>{group.budget}</b>
                      </div>
                      {groupStatus && (
                        <div
                          className={styles.contestDelta}
                          data-tone={groupStatus.tone}
                          aria-label={groupStatus.ariaLabel}
                        >
                          <span aria-hidden="true">{groupStatus.label}</span>
                          <b aria-hidden="true">{groupStatus.value}</b>
                        </div>
                      )}
                    </div>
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
      {canCollapse && (
        <button type="button" className={styles.more} aria-expanded={expanded} onClick={toggle}>
          {expanded
            ? "Свернуть"
            : `Ещё ${collapsed.hidden} ${pluralRu(collapsed.hidden, ["направление", "направления", "направлений"])}`}
        </button>
      )}
    </div>
  );
}
