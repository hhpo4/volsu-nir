"use client";

import { useRouter } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type { AdmissionsData, AdmissionTrack, Scores } from "@/entities/admissions";
import {
  applyPrefilledScores,
  hasCompleteScores,
  setAdmissionTrack,
  useAdmissionState,
} from "@/entities/admissions";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs";
import campusBackdrop from "@/shared/ui/CampusBackdrop/CampusBackdrop.module.css";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { AdmissionResults } from "@/widgets/AdmissionResults";
import { AdmissionsCalculator } from "@/widgets/AdmissionsCalculator";
import { AdmissionsContacts } from "@/widgets/AdmissionsContacts";
import { CohortSwitch, DirectionsShowcase, InternalExamsInfo } from "@/widgets/DirectionsShowcase";
import { SpecialCategories } from "@/widgets/SpecialCategories";
import styles from "./NavigatorPage.module.css";

export type NavigatorMode = AdmissionTrack;

const TRACK_ROUTES: Record<NavigatorMode, string> = {
  ege: ROUTES.navigator,
  internal: ROUTES.byDiploma,
};

function trackUrl(track: NavigatorMode, preserveHash = false) {
  const group = new URLSearchParams(window.location.search).get("group");
  const base = group ? `${TRACK_ROUTES[track]}?group=${encodeURIComponent(group)}` : TRACK_ROUTES[track];
  return preserveHash && window.location.hash ? `${base}${window.location.hash}` : base;
}

export function NavigatorPage({
  mode,
  data,
  prefilledScores,
  explicitEge = false,
}: {
  mode: NavigatorMode;
  data: AdmissionsData;
  prefilledScores?: Scores;
  explicitEge?: boolean;
}) {
  const router = useRouter();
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

  // Способ поступления общий для сайта. Страница внутренних экзаменов, явный вход в ЕГЭ-калькулятор
  // и ссылка с баллами выбирают его явно; общий вход каталога открывает ранее выбранный способ.
  const storedTrack = admissionState.track;
  const entryChecked = useRef(false);
  useEffect(() => {
    if (mode === "internal" || prefilledScores || explicitEge) setAdmissionTrack(mode);
    if (explicitEge) {
      const url = new URL(window.location.href);
      if (url.searchParams.get("track") === "ege") {
        url.searchParams.delete("track");
        window.history.replaceState(null, "", url);
      }
    }
  }, [mode, prefilledScores, explicitEge]);

  useEffect(() => {
    // track появляется после чтения localStorage; решаем один раз при входе.
    if (entryChecked.current || storedTrack === undefined) return;
    entryChecked.current = true;
    if (mode === "ege" && !prefilledScores && !explicitEge && storedTrack === "internal") {
      router.replace(trackUrl("internal", true));
    }
  }, [mode, prefilledScores, explicitEge, storedTrack, router]);

  useEffect(() => {
    if (prefilledScores) applyPrefilledScores(prefilledScores);
  }, [prefilledScores]);

  function handleTrackChange(next: NavigatorMode) {
    if (next !== mode) router.push(trackUrl(next));
  }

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
    <div>
      {/* Один корневой элемент: с несколькими Next 16 при переходе прокручивает к последнему (тур, контакты). */}
      <div className={styles.scope}>
        <section className={`${styles.sHero} ${campusBackdrop.frame}`} data-mode={mode}>
          <div className={`container ${styles.heroGrid}`}>
            <div className={`${styles.txt} ${campusBackdrop.mobilePhoto}`}>
              <Breadcrumbs
                parents={[{ href: ROUTES.home, label: "Поступить в ВолГУ" }]}
                current="Направления"
              />
              {mode === "ege" && (
                <>
                  <h1>
                    Направления <HeadingAccent variant="marker">по ЕГЭ</HeadingAccent>
                  </h1>
                  <p className={styles.sub}>
                    Впиши баллы ЕГЭ — покажем направления бакалавриата и специалитета
                    ВолГУ и оценим шансы на бюджет.
                  </p>
                </>
              )}
              {mode === "internal" && (
                <>
                  <h1>
                    Внутренние <HeadingAccent variant="marker">экзамены</HeadingAccent>
                  </h1>
                  <p className={styles.sub}>
                    Направления бакалавриата и специалитета для тех, кто сдаёт внутренние
                    экзамены ВолГУ вместо ЕГЭ.
                  </p>
                </>
              )}
              <CohortSwitch onChange={handleTrackChange} />
            </div>

            <div className={styles.entry}>
                {mode === "ege" && (
                  <div className={styles.calcSlot} data-calc>
                    <AdmissionsCalculator
                      rules={data}
                      href={null}
                      compactOnMobile
                      mobileSummary="full"
                      onScoresChange={handleScoresEdited}
                      scoreHint={scoreHint}
                    />
                  </div>
                )}
                {mode === "internal" && (
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    compactOnMobile
                    face={{
                      name: "Условия",
                      content: <InternalExamsInfo title="Условия поступления" />,
                    }}
                  />
                )}
            </div>
          </div>
        </section>

        <section
          className={`${styles.sect} ${styles.results}`}
          id={SECTION_IDS.results}
        >
          <div className="container">
            {/* Кто может сдавать внутренние экзамены — до каталога, как и в карточке наверху. */}
            {mode === "internal" && (
              <div className={styles.specialCatalog} id={SECTION_IDS.special}>
                <SpecialCategories />
              </div>
            )}
            <Suspense fallback={null}>
              <AdmissionResults
                data={data}
                state={mode === "ege" ? admissionState : undefined}
                hasCompleteSet={hasCompleteSet}
                hasPartialScores={mode === "ege" && enteredCount > 0 && !hasCompleteSet}
                renderDirections={(props) => (
                  <DirectionsShowcase {...props} data={data} collapsible />
                )}
              />
            </Suspense>
          </div>
        </section>
      </div>
      <AdmissionsContacts scope="university" />
    </div>
  );
}
