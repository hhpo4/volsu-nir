"use client";

import Link from "next/link";
import type {
  AdmissionDirection,
  AdmissionState,
  AdmissionsData,
  Subject,
} from "@/entities/admissions";
import {
  admissionScore,
  contractExamSets,
  directionMinimum,
  internalExamNames,
  meetsMinimum,
  passingScore,
  subjectNames,
} from "@/entities/admissions";
import { InstituteMark } from "@/entities/area";
import { pluralRu } from "@/shared/lib";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import styles from "./AdmissionResults.module.css";

const calculatorSubjects: Partial<Record<Subject, string>> = {
  rus: "Русский",
  lang: "Иностранный",
};

export type ScoreTone = "ok" | "edge" | "low";

export function getScoreStatus(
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
  examSet = direction,
}: {
  direction: AdmissionDirection;
  state?: AdmissionState;
  data: AdmissionsData;
  examSet?: Pick<AdmissionDirection, "req" | "choice">;
}) {
  const { req, choice } = examSet;
  const bestChoice = state && choice
    .filter((subject) => meetsMinimum(subject, direction, data, state.scores))
    .sort((a, b) => (state.scores[b] ?? 0) - (state.scores[a] ?? 0))[0];

  return (
    <div className={styles.subjectSet}>
      {[...req, ...choice].map((subject) => {
        const required = req.includes(subject) || (!state && choice.length === 1);
        const active = Boolean(
          state &&
            (required
              ? meetsMinimum(subject, direction, data, state.scores)
              : subject === bestChoice),
        );
        const minimum = state ? undefined : directionMinimum(subject, direction, data);
        const fullName = state ? subjectNames[subject] : internalExamNames[subject];
        const visibleName = calculatorSubjects[subject] ?? subjectNames[subject];
        const role = required ? "обязательный" : "на выбор";
        const description = `${fullName}, ${role}`;

        if (!state) {
          const minimumText = minimum === undefined ? "" : `, минимум ${minimum} баллов`;
          const popoverText = `${fullName} — внутренний экзамен ВолГУ, ${role}${minimumText}.`;

          return (
            <span key={subject} className={styles.subjectTooltip}>
              <InfoPopover
                text={popoverText}
                label={`${description}${minimumText}`}
                triggerContent={
                  <span className={`${styles.subjectBadge} ${styles.internalBadge}`}>
                    <span className={styles.subjectName}>{visibleName}</span>
                    {required && <span aria-hidden="true">*</span>}
                    {minimum !== undefined && <b className={styles.examMinimum}>{minimum}</b>}
                  </span>
                }
              />
            </span>
          );
        }

        return (
          <span
            key={subject}
            className={`${styles.subjectBadge} ${active ? styles.active : ""}`}
            aria-label={description}
          >
            {visibleName}
            {required && <span aria-hidden="true">*</span>}
          </span>
        );
      })}
    </div>
  );
}

function InternalExamSets({
  direction,
  data,
}: {
  direction: AdmissionDirection;
  data: AdmissionsData;
}) {
  const contractExams = contractExamSets[direction.slug];

  if (!contractExams) return <SubjectBadges direction={direction} data={data} />;

  return (
    <div className={styles.examSets}>
      <b className={styles.examContest}>Многопрофильный конкурс</b>
      <SubjectBadges direction={direction} data={data} />
      <details className={styles.contractExams}>
        <summary>Отдельный конкурс по договору</summary>
        <SubjectBadges direction={direction} data={data} examSet={contractExams} />
      </details>
    </div>
  );
}

export function ProgramCard({
  direction,
  state,
  data,
  grouped = false,
  showEstimate = false,
  showInstitute = true,
  heading: Title,
}: {
  direction: AdmissionDirection;
  state?: AdmissionState;
  data: AdmissionsData;
  grouped?: boolean;
  showEstimate?: boolean;
  showInstitute?: boolean;
  heading: "h4" | "h5" | "h6";
}) {
  const showPassing = Boolean(state) && !grouped;
  const pass = showPassing ? passingScore(direction, data) : null;
  const status = showPassing && state && showEstimate ? getScoreStatus(direction, state, data) : null;

  return (
    <article className={styles.dcard} data-tone={status?.tone}>
      {!grouped && showInstitute && direction.inst && (
        <InstituteMark id={direction.inst} interactive className={styles.cardInstitute} />
      )}
      <Title className={styles.cardTitle}>
        {direction.href ? (
          <Link className={styles.cardLink} href={direction.href}>
            {direction.name}
          </Link>
        ) : (
          direction.name
        )}
      </Title>
      {direction.href && <ArrowRight />}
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
      {!state && !grouped && <InternalExamSets direction={direction} data={data} />}
      {showPassing && state && <SubjectBadges direction={direction} state={state} data={data} />}
    </article>
  );
}
