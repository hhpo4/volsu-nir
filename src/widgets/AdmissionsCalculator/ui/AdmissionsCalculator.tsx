"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  achievementPoints,
  directionMinimum,
  entryMinimum,
  setAdmissionScore,
  setAdmissionTrack,
  shortSubjectNames,
  subjectNames,
  useAdmissionState,
} from "@/entities/admissions";
import type {
  AdmissionDirection,
  AdmissionRules,
  Subject,
} from "@/entities/admissions";
import { ANCHORS, ROUTES } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { Achievements } from "./Achievements";
import styles from "./Calculator.module.css";

const subjects = Object.keys(subjectNames) as Subject[];
const shortNames: Partial<Record<Subject, string>> = {
  ...shortSubjectNames,
  soc: "Общество",
};
const compactNames: Partial<Record<Subject, string>> = {
  math: "Матем.",
  inf: "Информ.",
  bio: "Биол.",
  soc: "Общ-во",
  lit: "Литер.",
  geo: "Геогр.",
  lang: "Ин. язык",
};
const subjectHint = "Нажми на предмет и впиши балл.";
const invalidMessage = "Впиши целое число от 0 до 100.";
// Переход к направлениям из калькулятора ЕГЭ — явный выбор способа «по ЕГЭ»,
// иначе Навигатор откроет сохранённые ранее внутренние экзамены.
const chooseEge = () => setAdmissionTrack("ege");

function alignSubjectNote(cell: HTMLElement) {
  const note = cell.querySelector<HTMLElement>("span[id]");
  if (!note) return;
  note.style.setProperty("--note-shift", "0px");
  if (!note.getClientRects().length) return;
  const bounds = note.getBoundingClientRect();
  const shift = Math.max(
    16 - bounds.left,
    Math.min(0, window.innerWidth - 16 - bounds.right),
  );
  note.style.setProperty("--note-shift", `${shift}px`);
}

type CalculatorProps = {
  rules: AdmissionRules;
  onScoresChange?: () => void;
  scoreHint?: string;
  /** Конкретное направление — для точной проверки его минимальных порогов. */
  direction?: AdmissionDirection;
  /** Только предметы конкретного направления; по умолчанию все предметы ЕГЭ. */
  subjects?: readonly Subject[];
  /** Итог под полями ввода, например сравнение с проходным направления. */
  result?: ReactNode;
};
/**
 * Своя лицевая сторона вместо ввода баллов ЕГЭ (например, для внутренних экзаменов).
 * Достижения на обороте остаются общими: они учитываются при любом способе поступления.
 */
type CalculatorFace = { content: ReactNode; name: string };
type MobileSummary = "full" | "scores";

export function AdmissionsCalculator({
  rules,
  href = `${ROUTES.navigator}${ANCHORS.results}`,
  compactOnMobile = false,
  mobileSummary = "full",
  onScoresChange,
  scoreHint,
  direction,
  subjects: visibleSubjects,
  result,
  face,
}: CalculatorProps & {
  href?: string | null;
  compactOnMobile?: boolean;
  mobileSummary?: MobileSummary;
  face?: CalculatorFace;
}) {
  const editorProps = { rules, href, onScoresChange, scoreHint, direction, subjects: visibleSubjects, result, face };
  if (!compactOnMobile) return <InlineCalculator {...editorProps} />;

  return (
    <>
      <div className={styles.desktopEditor}>
        <InlineCalculator {...editorProps} />
      </div>
      <MobileCalculator {...editorProps} summary={mobileSummary} />
    </>
  );
}

function MobileCalculator({
  rules,
  href,
  onScoresChange,
  direction,
  subjects: visibleSubjects,
  result,
  face,
  summary,
}: CalculatorProps & { href: string | null; face?: CalculatorFace; summary: MobileSummary }) {
  const state = useAdmissionState();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  const titleId = useId();
  const scoreEntries = (visibleSubjects ?? subjects).filter(
    (subject) => state.scores[subject] !== undefined,
  );
  const bonus = Math.min(achievementPoints(state, rules), rules.achievementsCap);
  const hasScores = scoreEntries.length > 0;
  const fullSummary = summary === "full";
  // Сводка помещается в одну строку и на 320 px: три предмета целиком, иначе два и «+N».
  const visibleScores =
    fullSummary && scoreEntries.length > 3 ? scoreEntries.slice(0, 2) : scoreEntries;
  const showBonus = fullSummary || bonus > 0;

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 640px)");
    const closeOnDesktop = () => {
      if (!mobile.matches) dialog.current?.close();
    };
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className={styles.mobileEditor}>
      <div className={fullSummary ? styles.scoreSummary : `${styles.scoreSummary} ${styles.scoreSummaryCompact}`}>
        <h2>{face ? "Достижения" : fullSummary ? "Баллы ЕГЭ и достижения" : "Твои баллы ЕГЭ"}</h2>
        {(face || hasScores || showBonus) && (
          <div className={styles.scoreSummaryStats}>
            {face ? (
              <p className={styles.scoreSummaryBonus}>
                Добавят к сумме экзаменов <b>+{bonus}</b>
              </p>
            ) : (
              <>
                {!hasScores && fullSummary && (
                  <p className={styles.scoreSummaryEmpty}>Баллы ЕГЭ пока не введены</p>
                )}
                {hasScores && (
                  <ul className={styles.scoreSummaryScores}>
                    {visibleScores.map((subject) => {
                      const name = shortNames[subject] ?? subjectNames[subject];
                      return (
                        <li key={subject} aria-label={`${subjectNames[subject]} ${state.scores[subject]}`}>
                          {compactNames[subject] ?? name} <b>{state.scores[subject]}</b>
                        </li>
                      );
                    })}
                    {scoreEntries.length > visibleScores.length && (
                      <li
                        className={styles.scoreSummaryMore}
                        aria-label={`и ещё ${scoreEntries.length - visibleScores.length}`}
                      >
                        +{scoreEntries.length - visibleScores.length}
                      </li>
                    )}
                  </ul>
                )}
                {showBonus && (
                  <p className={styles.scoreSummaryBonus}>
                    Достижения <b>+{bonus}</b>
                  </p>
                )}
              </>
            )}
          </div>
        )}
        {!face && hasScores && result}
        <div className={styles.scoreSummaryActions}>
          <Button
            ref={trigger}
            aria-haspopup="dialog"
            onClick={() => {
              dialog.current?.showModal();
              setEditing(true);
            }}
          >
            {face ? "Условия и достижения" : hasScores ? "Изменить баллы" : "Ввести баллы"}
          </Button>
          {!face && href && (
            <ButtonLink variant="secondary" href={href} onNavigate={chooseEge}>
              Направления <ArrowRight />
            </ButtonLink>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        className={styles.editorDialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setEditing(false);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className={styles.editorModalBody}>
          <div className={styles.editorBar}>
            <h2 id={titleId}>{face ? "Условия и достижения" : "Баллы ЕГЭ и достижения"}</h2>
            <button type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          {editing && (
            <InlineCalculator
              rules={rules}
              href={href}
              inDialog
              onResults={() => dialog.current?.close()}
              onScoresChange={onScoresChange}
              direction={direction}
              subjects={visibleSubjects}
              face={face}
            />
          )}
        </div>
      </dialog>
    </div>
  );
}

function InlineCalculator({
  rules,
  href,
  inDialog = false,
  onResults,
  onScoresChange,
  scoreHint,
  direction,
  subjects: visibleSubjects = subjects,
  result,
  face,
}: CalculatorProps & {
  href: string | null;
  inDialog?: boolean;
  onResults?: () => void;
  face?: CalculatorFace;
}) {
  const state = useAdmissionState();
  const EditorHeading = inDialog ? "h3" : "h2";
  const resultsAction = href ? (
    <ButtonLink
      className={styles.go}
      href={href}
      onNavigate={() => {
        if (!face) chooseEge();
        onResults?.();
      }}
    >
      Направления <ArrowRight />
    </ButtonLink>
  ) : onResults && (
    <Button className={styles.go} onClick={onResults}>Готово</Button>
  );
  const [showAchievements, setShowAchievements] = useState(false);
  const [changedStep, setChangedStep] = useState(false);
  const [draft, setDraft] = useState<Partial<Record<Subject, string>>>({});
  const [step, setStep] = useState<Subject>();
  const panel = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const inputRefs = useRef<Partial<Record<Subject, HTMLInputElement | null>>>(
    {},
  );
  const pressedSubject = useRef<{ subject: Subject; active: boolean } | null>(
    null,
  );
  const id = useId();
  const points = achievementPoints(state, rules);
  const bonus = Math.min(points, rules.achievementsCap);
  const valid = (value: string) => !value || /^\d{1,3}$/.test(value);
  const enteredValue = (subject: Subject) =>
    draft[subject] ?? String(state.scores[subject] ?? "");
  const subjectMin = (subject: Subject) =>
    direction ? directionMinimum(subject, direction, rules) : rules.minimums[subject];
  const subjectEntryMin = (subject: Subject) =>
    direction ? directionMinimum(subject, direction, rules) : entryMinimum(subject, rules);
  const hasInvalid = Object.values(draft).some((value) => !valid(value ?? ""));
  const warnings = visibleSubjects.filter((subject) => {
    const value = enteredValue(subject);
    return value !== "" && Number(value) < subjectMin(subject);
  });
  const warning = step && warnings.includes(step) ? step : warnings[0];
  const minimumNote = (subject: Subject, value: string) => {
    const name = shortNames[subject] ?? subjectNames[subject];
    const minimum = subjectEntryMin(subject);
    if (Number(value) < minimum) return `${name}: ниже минимума (от ${minimum}).`;
    return `${name}: от ${subjectMin(subject)}, по отдельным направлениям — от ${minimum}.`;
  };
  const warningText = warning ? minimumNote(warning, enteredValue(warning)) : "";
  const warningRejected = warning && Number(enteredValue(warning)) < subjectEntryMin(warning);

  const clearDraft = (subject: Subject) =>
    setDraft((current) => {
      const next = { ...current };
      delete next[subject];
      return next;
    });
  const switchStep = (next: boolean) => {
    setChangedStep(true);
    setShowAchievements(next);
    if (inDialog) {
      if (stack.current) stack.current.scrollTop = 0;
      return;
    }
    window.requestAnimationFrame(() => {
      const element = panel.current;
      if (
        element &&
        element.getBoundingClientRect().top <
          (document.querySelector("header")?.offsetHeight ?? 0) + 16
      ) {
        element.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      }
      const control = (next ? back : forward).current;
      const focusTarget = control?.getClientRects().length
        ? control
        : element?.querySelector<HTMLElement>(`.${next ? styles.achPop : styles.calcHead} .${styles.editorHeading}`);
      focusTarget?.focus({ preventScroll: true });
    });
  };

  return (
    <div
      className={`${styles.scope} ${inDialog ? styles.editorMode : ""}`}
      data-calculator
      data-editor-view={inDialog ? (showAchievements ? "achievements" : "scores") : undefined}
    >
      {inDialog && (
        <div
          className={styles.editorTabs}
          role="tablist"
          aria-label="Раздел калькулятора"
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "End" || (event.key !== "Home" && !showAchievements);
            switchStep(next);
            event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next ? 1 : 0]?.focus();
          }}
        >
          <button
            type="button"
            role="tab"
            id={`${id}-scores-tab`}
            aria-controls={`${id}-scores-panel`}
            aria-selected={!showAchievements}
            tabIndex={showAchievements ? -1 : 0}
            onClick={() => switchStep(false)}
          >{face?.name ?? "ЕГЭ"}</button>
          <button
            type="button"
            role="tab"
            id={`${id}-achievements-tab`}
            aria-controls={`${id}-achievements-panel`}
            aria-selected={showAchievements}
            tabIndex={showAchievements ? 0 : -1}
            onClick={() => switchStep(true)}
          >Достижения</button>
        </div>
      )}
      <div
        ref={stack}
        className={`${styles.calcStack} ${showAchievements ? styles.achActive : ""}`}
      >
        <div
          ref={panel}
          className={`${styles.calc2} ${styles.tilt} ${showAchievements ? styles.showAch : ""}`}
        >
          <div
            className={styles.calcFace}
            inert={showAchievements}
            role={inDialog ? "tabpanel" : undefined}
            id={inDialog ? `${id}-scores-panel` : undefined}
            aria-labelledby={inDialog ? `${id}-scores-tab` : undefined}
            tabIndex={inDialog && !showAchievements ? 0 : undefined}
          >
            {face ? (
              face.content
            ) : (
              <>
            <div className={styles.calcHead}>
              <EditorHeading className={styles.editorHeading} tabIndex={-1}>Твои баллы ЕГЭ</EditorHeading>
              <p className={styles.sub2}>{scoreHint ?? subjectHint}</p>
            </div>
            <div className={styles.calcBody}>
              <div className={styles.sgrid}>
                {visibleSubjects.map((subject) => {
                  const value = enteredValue(subject);
                  const invalid = !valid(value);
                  const below = value !== "" && Number(value) < subjectMin(subject);
                  const rejected = below && Number(value) < subjectEntryMin(subject);
                  const active = value !== "" || step === subject;
                  const name = subjectNames[subject];
                  const noteId = `${id}-${subject}`;
                  return (
                    <div
                      key={subject}
                      data-k={subject}
                      onMouseEnter={(event) =>
                        alignSubjectNote(event.currentTarget)
                      }
                      onFocus={(event) => alignSubjectNote(event.currentTarget)}
                      className={[
                        styles.sc,
                        active && styles.on,
                        below && !rejected && styles.warn,
                        (invalid || rejected) && styles.bad,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        aria-label={name}
                        onPointerDown={() => {
                          pressedSubject.current = { subject, active };
                        }}
                        onClick={(event) => {
                          const previous = pressedSubject.current;
                          pressedSubject.current = null;
                          if (
                            event.detail && previous?.subject === subject
                              ? previous.active
                              : active
                          ) {
                            clearDraft(subject);
                            setStep(undefined);
                            setAdmissionScore(subject, undefined);
                            onScoresChange?.();
                          } else {
                            setStep(subject);
                            window.requestAnimationFrame(() =>
                              inputRefs.current[subject]?.focus(),
                            );
                          }
                        }}
                      >
                        <span className={compactNames[subject] ? styles.subjectCaption : undefined}>
                          {shortNames[subject] ?? name}
                        </span>
                        {compactNames[subject] && (
                          <span className={styles.compactSubject}>{compactNames[subject]}</span>
                        )}
                      </button>
                      <input
                        ref={(element) => {
                          inputRefs.current[subject] = element;
                        }}
                        aria-label={`Балл: ${name}`}
                        aria-describedby={noteId}
                        inputMode="numeric"
                        maxLength={3}
                        placeholder="100"
                        aria-invalid={invalid || rejected}
                        value={value}
                        onFocus={() => setStep(subject)}
                        onChange={(event) => {
                          const input = event.currentTarget.value.trim();
                          const next =
                            /^\d+$/.test(input) && Number(input) > 100
                              ? "100"
                              : input;
                          setDraft((current) => ({
                            ...current,
                            [subject]: next,
                          }));
                          setAdmissionScore(
                            subject,
                            next && valid(next) ? Number(next) : undefined,
                          );
                          onScoresChange?.();
                          const cell = event.currentTarget.parentElement;
                          if (cell)
                            window.requestAnimationFrame(() =>
                              alignSubjectNote(cell),
                            );
                        }}
                        onBlur={() => {
                          setStep((current) =>
                            current === subject ? undefined : current,
                          );
                          if (!invalid && !rejected) clearDraft(subject);
                        }}
                      />
                      <span
                        className={styles.scNote}
                        id={noteId}
                        hidden={!invalid && !below}
                      >
                        {invalid
                          ? invalidMessage
                          : minimumNote(subject, value)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                className={styles.calcErr}
                aria-live="polite"
                data-invalid={hasInvalid || warningRejected || undefined}
                data-warning={warnings.length > 0 || undefined}
              >
                {hasInvalid ? invalidMessage : warningText}
                {!hasInvalid && !warningText && (
                  <span className={styles.mobileScoreHint}>{subjectHint}</span>
                )}
                {!hasInvalid &&
                  warnings.length > 1 &&
                  ` · ещё ${warnings.length - 1}`}
              </div>
              {result}
            </div>
              </>
            )}
            <div className={styles.calcFoot}>
              <Button
                variant="secondary"
                ref={forward}
                className={styles.next}
                onClick={() => switchStep(true)}
              >
                Достижения
                <ArrowRight />
              </Button>
              {resultsAction}
            </div>
          </div>
          <section
            className={`${styles.achPop} ${showAchievements ? styles.open : ""}`}
            role={inDialog ? "tabpanel" : undefined}
            id={inDialog ? `${id}-achievements-panel` : undefined}
            aria-labelledby={inDialog ? `${id}-achievements-tab` : undefined}
            aria-label={inDialog ? undefined : "Индивидуальные достижения"}
            tabIndex={inDialog && showAchievements ? 0 : undefined}
            hidden={!showAchievements}
            inert={!showAchievements}
            onKeyDown={(event) => {
              if (
                !inDialog &&
                event.key === "Escape" &&
                !event.currentTarget.querySelector(":popover-open")
              )
                switchStep(false);
            }}
          >
            <div>
              <div className={styles.top}>
                <EditorHeading className={styles.editorHeading} tabIndex={-1}>Достижения</EditorHeading>
                <span
                  className={styles.tot}
                  aria-live="polite"
                  aria-label={`Выбрано ${points}, максимум ${rules.achievementsCap} баллов`}
                >
                  {inDialog ? `${points} / ${rules.achievementsCap}` : points > 0 && `${points}/${rules.achievementsCap}`}
                </span>
              </div>
              {!inDialog && (
                <p
                  className={points > rules.achievementsCap ? styles.achCapNote : styles.achMobileTotal}
                  aria-live="polite"
                >
                  Учтено <strong>{bonus} из {rules.achievementsCap} баллов</strong>
                </p>
              )}
            </div>
            <Achievements rules={rules.achievements} state={state} />
            <div className={styles.calcFoot}>
              <Button
                variant="secondary"
                ref={back}
                className={styles.back}
                onClick={() => switchStep(false)}
              >
                <ArrowRight /> {face?.name ?? "Баллы"}
              </Button>
              {resultsAction}
            </div>
          </section>
        </div>
        <button
          type="button"
          className={styles.achShelf}
          onClick={() => switchStep(!showAchievements)}
        >
          <span className={styles.desktopShelfLabel}>
            {showAchievements
              ? face?.name ?? "Баллы ЕГЭ"
              : changedStep
                ? "Достижения"
                : "Следом — достижения"}
          </span>
          <span className={styles.mobileShelfLabel}>
            {showAchievements ? face?.name ?? "Баллы ЕГЭ" : "Достижения"}
          </span>
          {!showAchievements && bonus > 0 && (
            <b className={styles.achChip}>+{bonus}</b>
          )}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
