"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import type { AdmissionsData, Scores } from "@/entities/admissions";
import { applyPrefilledScores, hasCompleteScores, useAdmissionState } from "@/entities/admissions";
import { EXTERNAL_LINKS, ROUTES, SECTION_IDS } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { AdmissionResults } from "@/widgets/AdmissionResults";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import { SpecialCategories } from "@/widgets/SpecialCategories";
import styles from "./NavigatorPage.module.css";

export type NavigatorMode = "ege" | "by-diploma" | "special";

const CRUMB_LABELS: Record<NavigatorMode, string> = {
  ege: "ЕГЭ-калькулятор",
  "by-diploma": "После колледжа или вуза",
  special: "Особые категории",
};

export function NavigatorPage({
  mode,
  data,
  prefilledScores,
}: {
  mode: NavigatorMode;
  data: AdmissionsData;
  prefilledScores?: Scores;
}) {
  const admissionState = useAdmissionState();
  const enteredCount = Object.keys(admissionState.scores).length;
  const hasCompleteSet = data.directions.some((direction) =>
    hasCompleteScores(direction, admissionState.scores),
  );
  const scoreHint = hasCompleteSet
    ? undefined
    : enteredCount > 0
      ? "Добавь баллы по остальным предметам для расчёта."
      : "Оценка появится после ввода баллов.";

  useEffect(() => {
    if (prefilledScores) applyPrefilledScores(prefilledScores);
  }, [prefilledScores]);

  function handleScoresEdited() {
    const url = new URL(window.location.href);
    let changed = false;
    if (url.searchParams.get("view") === "all") {
      url.searchParams.delete("view");
      changed = true;
    }
    if (url.searchParams.has("scores")) {
      url.searchParams.delete("scores");
      changed = true;
    }
    if (changed) window.history.replaceState(null, "", url);
  }

  return (
    <>
      <div className={styles.scope}>
        <section className={`${styles.sHero} ${campusBackdrop.frame}`} data-mode={mode}>
          <div className={`container ${styles.heroGrid}`}>
            <div className={`${styles.txt} ${campusBackdrop.mobilePhoto}`}>
              <Breadcrumbs
                parents={[{ href: ROUTES.home, label: "Поступить в ВолГУ" }]}
                current={CRUMB_LABELS[mode]}
              />
              {mode === "ege" && (
                <>
                  <h1>
                    ЕГЭ-<HeadingAccent variant="marker">калькулятор</HeadingAccent>
                  </h1>
                  <p className={styles.sub}>
                    Впиши баллы ЕГЭ — покажем направления бакалавриата и специалитета
                    ВолГУ и оценим шансы на бюджет.
                  </p>
                  <nav className={styles.altPaths} aria-label="Другие способы поступления">
                    <Link href={ROUTES.byDiploma}>
                      После колледжа или вуза <ArrowRight />
                    </Link>
                    <Link href={ROUTES.special}>
                      Особые категории <ArrowRight />
                    </Link>
                  </nav>
                </>
              )}
              {mode === "by-diploma" && (
                <>
                  <h1>
                    После <HeadingAccent variant="marker">колледжа или вуза</HeadingAccent>
                  </h1>
                  <p className={styles.sub}>
                    Внутренние вступительные экзамены ВолГУ на бакалавриат и специалитет
                    в 2026 году.
                  </p>
                  <nav className={styles.altPaths} aria-label="Другие способы поступления">
                    <Link href={ROUTES.navigator}>
                      ЕГЭ-калькулятор <ArrowRight />
                    </Link>
                    <Link href={ROUTES.special}>
                      Особые категории <ArrowRight />
                    </Link>
                  </nav>
                </>
              )}
              {mode === "special" && (
                <>
                  <h1>
                    Особые <HeadingAccent variant="marker">категории</HeadingAccent>
                  </h1>
                  <p className={styles.sub}>
                    Некоторым категориям поступающих на бакалавриат и специалитет можно
                    сдавать внутренние экзамены в ВолГУ вместо ЕГЭ.
                  </p>
                  <nav className={styles.altPaths} aria-label="Другие способы поступления">
                    <Link href={ROUTES.navigator}>
                      ЕГЭ-калькулятор <ArrowRight />
                    </Link>
                    <Link href={ROUTES.byDiploma}>
                      После колледжа или вуза <ArrowRight />
                    </Link>
                  </nav>
                </>
              )}
            </div>

            <div className={styles.entry}>
              {mode === "ege" && (
                <div className={styles.calcSlot} data-calc>
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    compactOnMobile
                    mobileSummary="scores"
                    onScoresChange={handleScoresEdited}
                    scoreHint={scoreHint}
                  />
                </div>
              )}
              {mode === "by-diploma" && (
                <div className={styles.infoCard}>
                  <h2>Внутренние экзамены ВолГУ</h2>
                  <p>
                    <b>После колледжа</b> — если специальность диплома соответствует
                    выбранному направлению по перечню ВолГУ (Приложение № 7 к правилам
                    приёма).
                  </p>
                  <p>
                    <b>После вуза</b> — при наличии законченного высшего образования.
                  </p>
                  <a href={EXTERNAL_LINKS.admissionRules2026}>
                    Правила приёма 2026 и перечень соответствия СПО <ArrowRight />
                  </a>
                </div>
              )}
              {mode === "special" && (
                <div className={styles.infoCard}>
                  <h2>Условия поступления</h2>
                  <p>
                    Если ты относишься к одной из категорий ниже, можно сдавать
                    вступительные испытания в ВолГУ вместо ЕГЭ. Сроки и перечень
                    подтверждающих документов — в правилах приёма.
                  </p>
                  <a href={EXTERNAL_LINKS.admissionRules2026}>
                    Правила приёма 2026 <ArrowRight />
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        <section
          className={`${styles.sect} ${styles.results}`}
          id={SECTION_IDS.results}
        >
          <div className="container">
            {mode !== "special" ? (
              <Suspense fallback={null}>
                <AdmissionResults
                  data={data}
                  state={mode === "ege" ? admissionState : undefined}
                  hasCompleteSet={hasCompleteSet}
                  hasPartialScores={mode === "ege" && enteredCount > 0 && !hasCompleteSet}
                />
              </Suspense>
            ) : (
              <div>
                <SpecialCategories />
                <div className={styles.specialCatalog}>
                  <Suspense fallback={null}>
                    <AdmissionResults
                      data={data}
                      hasCompleteSet={false}
                    />
                  </Suspense>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      <AdmissionsContacts scope="university" />
    </>
  );
}
