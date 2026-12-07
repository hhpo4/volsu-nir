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
import { CohortSwitch, InternalExamsInfo } from "@/widgets/DirectionsShowcase";
import { SpecialCategories } from "@/widgets/SpecialCategories";
import styles from "./NavigatorPage.module.css";

export type NavigatorMode = AdmissionTrack;

const TRACK_ROUTES: Record<NavigatorMode, string> = {
  ege: ROUTES.navigator,
  internal: ROUTES.byDiploma,
};

function trackUrl(track: NavigatorMode) {
  const group = new URLSearchParams(window.location.search).get("group");
  return group ? `${TRACK_ROUTES[track]}?group=${encodeURIComponent(group)}` : TRACK_ROUTES[track];
}

export function NavigatorPage({
  mode,
  data,
  prefilledScores,
}: {
  mode: NavigatorMode;
  data: AdmissionsData;
  prefilledScores?: Scores;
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

  // Способ поступления общий для сайта. Страница внутренних экзаменов и ссылка с баллами
  // выбирают его явно; общий вход /navigator открывает каталог выбранного способа.
  const storedTrack = admissionState.track;
  const entryChecked = useRef(false);
  useEffect(() => {
    if (mode === "internal" || prefilledScores) setAdmissionTrack(mode);
  }, [mode, prefilledScores]);

  useEffect(() => {
    // track появляется после чтения localStorage; решаем один раз при входе.
    if (entryChecked.current || storedTrack === undefined) return;
    entryChecked.current = true;
    if (mode === "ege" && !prefilledScores && storedTrack === "internal") {
      router.replace(trackUrl("internal"));
    }
  }, [mode, prefilledScores, storedTrack, router]);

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
    <>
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
                    Направления бакалавриата и специалитета для тех, кто сдаёт вступительные
                    экзамены в университете вместо ЕГЭ.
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
                      mobileSummary="scores"
                      onScoresChange={handleScoresEdited}
                      scoreHint={scoreHint}
                    />
                  </div>
                )}
                {mode === "internal" && (
                  <AdmissionsCalculator
                    rules={data}
                    href={null}
                    face={{ name: "Экзамены", content: <InternalExamsInfo /> }}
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
              />
            </Suspense>
          </div>
        </section>
      </div>
      <AdmissionsContacts scope="university" />
    </>
  );
}
