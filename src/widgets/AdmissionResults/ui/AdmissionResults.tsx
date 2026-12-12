"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useId, useState } from "react";
import type {
  AdmissionDirection,
  AdmissionState,
  AdmissionsData,
} from "@/entities/admissions";
import { admissionScore, passingScore } from "@/entities/admissions";
import { areaDirectory, InstituteBand, institutes } from "@/entities/area";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { hyphenateAreaName, pluralRu } from "@/shared/lib";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import styles from "./AdmissionResults.module.css";

export function AdmissionResults({
  data,
  state,
  hasCompleteSet,
  hasPartialScores = false,
  renderDirections,
}: {
  data: AdmissionsData;
  state?: AdmissionState;
  hasCompleteSet: boolean;
  hasPartialScores?: boolean;
  /** Карточки группы рисует общая витрина направлений — та же, что на страницах сферы, института и направления. */
  renderDirections: (props: {
    directions: AdmissionDirection[];
    showInstitute: boolean;
    expanded: boolean;
    onExpandedChange: (expanded: boolean) => void;
  }) => ReactNode;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const titleId = useId();
  const searchParams = useSearchParams();
  const byInstitute = searchParams.get("group") === "institute";
  const showMatches = Boolean(state) && hasCompleteSet && searchParams.get("view") !== "all";

  function setGroupExpanded(targetKey: string, open: boolean) {
    setExpanded((current) =>
      open
        ? current.includes(targetKey)
          ? current
          : [...current, targetKey]
        : current.filter((key) => key !== targetKey),
    );
  }

  const matches =
    state && hasCompleteSet
      ? data.directions.filter((direction) => admissionScore(direction, state, data) != null)
      : [];
  const displayed = showMatches ? matches : data.directions;
  // Переключатель «Подходят / Все» имеет смысл, только когда подбор что-то отсекает:
  // при 51 из 51 или неполном наборе баллов он только загромождает шапку.
  const showViewSwitch = matches.length > 0 && matches.length < data.directions.length;
  const count =
    displayed.length === 0
      ? null
      : showMatches
        ? `${displayed.length} из ${data.directions.length}`
        : String(displayed.length);
  const countLabel = `${displayed.length} ${pluralRu(displayed.length, ["направление", "направления", "направлений"])}`;
  const countId = `${titleId}-count`;
  const groups = byInstitute
    ? Object.entries(institutes)
        .sort(([, a], [, b]) => a.name.localeCompare(b.name, "ru"))
        .map(([id, institute]) => {
          const showFull = "showFullName" in institute && institute.showFullName;
          return {
            key: `institute:${id}`,
            instituteId: id,
            name: showFull ? institute.name : id,
            fullName: showFull ? undefined : institute.name,
            color: institute.color,
            href: ROUTES.institute(institute.slug),
            anchor: SECTION_IDS.instituteGroup(institute.slug),
            includes: (direction: AdmissionDirection) => direction.inst === id,
          };
        })
    : data.areas.map(({ name }) => {
        const area = areaDirectory.find((item) => item.name === name);
        const slug = area?.slug ?? name.replaceAll(" ", "-");
        return {
          key: `area:${name}`,
          instituteId: undefined,
          name,
          fullName: undefined,
          color: undefined,
          href: ROUTES.area(slug),
          anchor: SECTION_IDS.areaGroup(slug),
          includes: (direction: AdmissionDirection) => direction.area === name,
        };
      });

  useEffect(() => {
    function expandFromHash() {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (!hash) return;
      const target = groups.find((group) => group.anchor === hash);
      if (target) {
        setExpanded((current) =>
          current.includes(target.key) ? current : [...current, target.key],
        );
      }
    }
    expandFromHash();
    window.addEventListener("hashchange", expandFromHash);
    return () => window.removeEventListener("hashchange", expandFromHash);
  }, [groups]);

  function toggleResultOption(key: "group" | "view", value: string) {
    const url = new URL(window.location.href);
    if (url.searchParams.get(key) === value) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    if (key === "group") url.hash = "";
    window.history.replaceState(null, "", url);
  }

  function changeGrouping(grouping: "area" | "institute") {
    if ((grouping === "institute") !== byInstitute) toggleResultOption("group", "institute");
  }

  function changeView(view: "all" | "ege") {
    if ((view === "ege") !== showMatches) toggleResultOption("view", "all");
  }

  const visibleGroups = groups
    .map((group) => {
      const rank = (direction: AdmissionDirection) =>
        (direction.href ? 0 : 2) + (passingScore(direction, data) ? 0 : 1);
      const directions = displayed
        .filter(group.includes)
        .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "ru"));
      if (!directions.length) return null;
      const all = data.directions.filter(group.includes);
      const allMarks = [...new Set(all.map((direction) => direction.inst))].filter(
        (id): id is string => Boolean(id),
      );
      const marks = allMarks.filter((id) => directions.some((direction) => direction.inst === id));
      const bandInstitutes = group.instituteId
        ? [group.instituteId]
        : marks.length > 0
          ? marks
          : allMarks;
      return {
        group,
        directions,
        all,
        bandInstitutes,
        showCardInstitute: !byInstitute && allMarks.length > 1,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className={styles.catalog}>
      <div className="container">
        <SectionLabel>{showMatches ? "результат" : "каталог"}</SectionLabel>
        <div className={styles.resultsHeaderRow}>
          <SectionHeading
            id={titleId}
            aria-describedby={count ? countId : undefined}
            className={styles.resultsHeading}
          >
            {showMatches ? (
              <>
                Тебе <HeadingAccent variant="marker">подходят</HeadingAccent>
              </>
            ) : (
              <>
                Направления <HeadingAccent variant="marker">ВолГУ</HeadingAccent>
              </>
            )}
            <span className={styles.resultsHeadingMeta}>
              {count && (
                <span id={countId} className={styles.headingCount} aria-label={countLabel}>
                  {count}
                </span>
              )}
              <InfoPopover
                label="Пояснение проходного балла"
                text="Проходной — балл последнего зачисленного на бюджет. Где известно среднее за 3 года, показываем его, иначе проходной 2025 года. Звёздочкой (*) отмечены обязательные предметы, из остальных засчитывается один с лучшим баллом."
              />
            </span>
          </SectionHeading>
          <div className={styles.resultsActions}>
            {showViewSwitch && (
              <SegmentedControl
                label="Какие направления показывать"
                value={showMatches ? "ege" : "all"}
                onChange={changeView}
                size="sm"
                options={[
                  { value: "ege", label: `Подходящие (${matches.length})` },
                  { value: "all", label: `Все (${data.directions.length})` },
                ]}
              />
            )}
            <SegmentedControl
              label="Группировка направлений"
              value={byInstitute ? "institute" : "area"}
              onChange={changeGrouping}
              size="sm"
              options={[
                { value: "area", label: "Сферы" },
                { value: "institute", label: "Институты" },
              ]}
            />
          </div>
        </div>
        {hasPartialScores && (
          <p className={styles.partialNotice} role="status">
            Показаны все направления — добавь баллы по остальным предметам ЕГЭ выше, чтобы
            увидеть персональный подбор и оценку шансов.
          </p>
        )}
        {displayed.length === 0 && (
          <div className={styles.emptyWrap}>
            <div className={styles.empty}>
              <b>Подходящих направлений пока нет</b>
              Для направлений с этим набором предметов баллы ниже вступительного минимума.
            </div>
          </div>
        )}
      </div>

      {visibleGroups.length > 0 && (
        <div data-results className={styles.bands}>
          {visibleGroups.map(
            ({ group, directions, all, bandInstitutes, showCardInstitute }) => (
              <InstituteBand
                id={group.anchor}
                key={group.key}
                institutes={bandInstitutes}
                showCornerMarks={!byInstitute}
                hideLeadTick={Boolean(group.color)}
                header={
                  <div className={styles.areaHead}>
                    <div className={styles.areaTitleRow}>
                      <h3 className={styles.areaHeading}>
                        <Link href={group.href} className={styles.groupHeadingLink}>
                          {group.color && (
                            <i
                              className={styles.instituteColor}
                              aria-hidden="true"
                              style={{ backgroundColor: group.color }}
                            />
                          )}
                          <span className={styles.groupHeadingMain}>
                            {hyphenateAreaName(group.name)}
                          </span>
                        </Link>
                      </h3>
                      <span
                        className={styles.cnt}
                        aria-label={showMatches ? undefined : `Всего направлений: ${all.length}`}
                      >
                        {showMatches ? `${directions.length} из ${all.length}` : all.length}
                      </span>
                    </div>
                    {group.fullName && (
                      <Link href={group.href} className={styles.instituteFullName}>
                        {group.fullName}
                      </Link>
                    )}
                  </div>
                }
              >
                {renderDirections({
                  directions,
                  showInstitute: showCardInstitute,
                  expanded: expanded.includes(group.key),
                  onExpandedChange: (open) => setGroupExpanded(group.key, open),
                })}
              </InstituteBand>
            ),
          )}
        </div>
      )}
    </div>
  );
}
