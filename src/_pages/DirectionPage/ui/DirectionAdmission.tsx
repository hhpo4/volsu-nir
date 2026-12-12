"use client";

import { useId } from "react";
import type { AdmissionDirection, AdmissionsData } from "@/entities/admissions";
import {
  directionMinimum,
  directionScoreChance,
  hasCompleteScores,
  internalExamNames,
  passingScore,
  useAdmissionState,
} from "@/entities/admissions";
import type { DirectionPageContent } from "@/entities/direction";
import { pluralRu } from "@/shared/lib";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { InternalExamsInfo, SubjectBadges } from "@/widgets/DirectionsShowcase";
import styles from "./DirectionPage.module.css";

type Props = {
  admission: AdmissionDirection;
  data: AdmissionsData;
  page: DirectionPageContent;
};

const rub = new Intl.NumberFormat("ru-RU");

function passInfo(page: DirectionPageContent) {
  const years = page.passHistory.map(({ year, score }) => `${score} в ${year}`).join(", ");
  return `Среднее за ${page.passHistory.length} года: ${years}. Проходной — балл последнего зачисленного на бюджет. Это ориентир, а не гарантия поступления.`;
}

function PassChart({
  history,
  average,
}: {
  history: DirectionPageContent["passHistory"];
  average: number | null;
}) {
  const gradientId = useId();
  const scores = history.map(({ score }) => score);
  const minScore = Math.min(...scores, average ?? Infinity);
  const maxScore = Math.max(...scores, average ?? -Infinity);
  const span = Math.max(8, maxScore - minScore);
  const toBottom = (value: number) =>
    Math.round((26 + ((value - minScore) / span) * 38) * 100) / 100;
  const count = history.length;
  const points = history.map(({ year, score }, index) => {
    const x =
      count > 1
        ? Math.round((((index + 0.5) / count) * 100) * 100) / 100
        : 50;
    const bottom = toBottom(score);
    return { year, score, x, bottom, y: Math.round((100 - bottom) * 100) / 100 };
  });

  const first = points[0];
  const last = points[points.length - 1];
  const curveNodes = first && last
    ? [{ x: 0, y: first.y }, ...points, { x: 100, y: last.y }]
    : [];
  const linePath = curveNodes.reduce((acc, node, idx) => {
    if (idx === 0) return `M ${node.x} ${node.y}`;
    const prev = curveNodes[idx - 1]!;
    const midX = Math.round(((prev.x + node.x) / 2) * 100) / 100;
    return `${acc} C ${midX} ${prev.y}, ${midX} ${node.y}, ${node.x} ${node.y}`;
  }, "");
  const areaPath = linePath ? `${linePath} L 100 100 L 0 100 Z` : "";

  const label = `Проходной по годам: ${history.map(({ year, score }) => `${score} в ${year}`).join(", ")} году${average != null ? `. Средний ориентир — ${average}` : ""}.`;

  return (
    <figure className={styles.chartCard} role="img" aria-label={label}>
      <div className={styles.chartHead}>
        <figcaption>Проходной по годам</figcaption>
        {average != null && (
          <span className={styles.chartAvgLabel} aria-hidden="true">
            средний <b>{average}</b>
          </span>
        )}
      </div>
      <div className={styles.chartCanvas} aria-hidden="true">
        <div className={styles.chartPlotSurface}>
          {points.map(({ year, x }) => (
            <span key={year} className={styles.chartGuide} style={{ left: `${x}%` }} />
          ))}
          {average != null && (
            <div className={styles.chartAvgLine} style={{ bottom: `${toBottom(average)}%` }} />
          )}
          {linePath && (
            <svg
              className={styles.chartSvg}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill={`url(#${gradientId})`} />
              <path
                d={linePath}
                fill="none"
                stroke="var(--color-brand)"
                strokeWidth="2.25"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
        </div>
        {points.map(({ year, score, x, bottom }, index) => {
          const latest = index === points.length - 1;
          return (
            <div
              key={year}
              className={`${styles.chartPoint} ${latest ? styles.chartPointLatest : ""}`}
              style={{ left: `${x}%`, bottom: `${bottom}%` }}
            >
              <b className={styles.chartPointVal}>{score}</b>
              <span className={styles.chartDot} />
            </div>
          );
        })}
      </div>
      <div
        className={styles.chartYearsRow}
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))` }}
      >
        {history.map(({ year }) => (
          <span key={year}>{year}</span>
        ))}
      </div>
    </figure>
  );
}

function ExamRequirements({ admission, data }: Omit<Props, "page">) {
  const state = useAdmissionState();
  const activeState = Object.keys(state.scores).length > 0 ? state : undefined;

  return (
    <div className={styles.examPanel}>
      <span className={styles.examCardTitle}>Предметы ЕГЭ</span>
      <SubjectBadges
        direction={admission}
        state={activeState}
        data={data}
        showMinimum
      />
    </div>
  );
}

function Verdict({ admission, data }: Omit<Props, "page">) {
  const state = useAdmissionState();
  const pass = passingScore(admission, data);
  const chance = directionScoreChance(admission, state, data);
  const complete = hasCompleteScores(admission, state.scores);

  if (!chance) {
    return (
      <div className={styles.verdict} aria-live="polite">
        <div className={styles.verdictMetric}>
          <span>Твои баллы</span>
          <b className={styles.verdictDash} aria-label="не введены">—</b>
        </div>
        {pass != null && (
          <div className={styles.verdictMetric}>
            <span>Проходной</span>
            <b>{pass}</b>
          </div>
        )}
        {complete && (
          <div className={`${styles.verdictMetric} ${styles.verdictDelta}`} data-tone="low">
            <span>Статус</span>
            <b className={styles.verdictWarnText}>Ниже минимума</b>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.verdict} data-tone={chance.tone} aria-live="polite">
      <div className={styles.verdictMetric}>
        <span>Твои баллы</span>
        <b>{chance.score}</b>
      </div>
      <div className={styles.verdictMetric}>
        <span>Проходной</span>
        <b>{chance.pass}</b>
      </div>
      <div
        className={`${styles.verdictMetric} ${styles.verdictDelta}`}
        data-tone={chance.tone}
        aria-label={chance.ariaLabel}
      >
        <span aria-hidden="true">{chance.label}</span>
        <b aria-hidden="true">{chance.value}</b>
      </div>
    </div>
  );
}

function InternalExams({ admission, data }: Omit<Props, "page">) {
  const exams = [
    ...admission.req.map((subject) => ({ subject, required: true })),
    ...admission.choice.map((subject) => ({ subject, required: false })),
  ];

  return (
    <div className={styles.internalExams}>
      <div className={styles.internalExamsHead}>
        <h3>Внутренние экзамены</h3>
        <InfoPopover
          label="Как засчитываются внутренние экзамены"
          text="Из предметов на выбор засчитывается один с лучшим баллом."
        />
      </div>
      <ul className={styles.internalExamList}>
        {exams.map(({ subject, required }) => (
          <li key={subject}>
            <span className={styles.internalExamName}>
              <b>{internalExamNames[subject]}</b>
              <small>{required ? "обязательный" : "на выбор"}</small>
            </span>
            <span className={styles.minimum}>от {directionMinimum(subject, admission, data)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Раздел «Сколько нужно набрать»: цифры приёма, история проходного и калькулятор под выбранный способ поступления. */
export function DirectionAdmission({ admission, data, page }: Props) {
  const { track = "ege" } = useAdmissionState();
  const internal = track === "internal";
  const pass = passingScore(admission, data);

  return (
    <>
      <div className={styles.numbers} data-internal={internal || undefined}>
        <div className={styles.numberBrand}>
          <b>{admission.budget ?? "—"}</b>
          <span>{pluralRu(admission.budget ?? 0, ["бюджетное место", "бюджетных места", "бюджетных мест"])}</span>
        </div>
        <div>
          <b>{page.paidPlaces}</b>
          <span>{pluralRu(page.paidPlaces, ["платное место", "платных места", "платных мест"])}</span>
        </div>
        {!internal && pass != null && (
          <div className={styles.numberAccent}>
            <b>{pass}</b>
            <span className={styles.numberLabel}>
              проходной <InfoPopover label="Как считается проходной" text={passInfo(page)} />
            </span>
          </div>
        )}
        <div>
          <b className={styles.money}>{rub.format(page.tuitionPerYear)} ₽</b>
          <span>стоимость в год</span>
        </div>
      </div>

      <div className={styles.admit} data-internal={internal || undefined}>
        <div className={styles.admitInfo}>
          {internal ? (
            <InternalExams admission={admission} data={data} />
          ) : (
            <>
              <ExamRequirements admission={admission} data={data} />
              <PassChart history={page.passHistory} average={pass} />
            </>
          )}
        </div>
        <div className={styles.admitCalc}>
          {internal ? (
            <AdmissionsCalculator
              rules={data}
              href={null}
              compactOnMobile
              face={{
                name: "Условия",
                content: <InternalExamsInfo title="Кто сдаёт вместо ЕГЭ" />,
              }}
            />
          ) : (
            <div data-ege-only>
              <AdmissionsCalculator
                rules={data}
                href={null}
                compactOnMobile
                direction={admission}
                subjects={[...admission.req, ...admission.choice]}
                scoreHint="Из предметов на выбор засчитаем лучший."
                result={<Verdict admission={admission} data={data} />}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
