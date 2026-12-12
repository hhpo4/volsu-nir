import type { CSSProperties, ReactNode } from "react";
import { ROUTES } from "@/shared/config";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import {
  FALLBACK_INSTITUTE_PALETTE,
  INSTITUTE_PALETTES,
  type InstitutePalette,
} from "../model/institutePalettes";
import institutes from "../model/institutes.json";
import styles from "./InstituteBand.module.css";

type ResolvedBand = {
  palette: InstitutePalette;
  validIds: string[];
  dual: boolean;
  accentBar: string;
};

function resolveBand(instituteIds: readonly string[]): ResolvedBand {
  const validIds = [...new Set(instituteIds)].filter((id) => Object.hasOwn(INSTITUTE_PALETTES, id));

  if (validIds.length === 0) {
    return {
      palette: FALLBACK_INSTITUTE_PALETTE,
      validIds: [],
      dual: false,
      accentBar: FALLBACK_INSTITUTE_PALETTE.accent,
    };
  }

  if (validIds.length === 1) {
    const single = INSTITUTE_PALETTES[validIds[0]!]!;
    return {
      palette: single,
      validIds,
      dual: false,
      accentBar: single.accent,
    };
  }

  // Для сферы с двумя институтами («Социогуманитарные») — единый спокойный нейтрально-серый тон
  // без двухстороннего градиента.
  return {
    palette: {
      ...FALLBACK_INSTITUTE_PALETTE,
      veilBg: "#f5f6f7",
      veilStrongBg: "#eceef1",
      contestBg: "#e8eaee",
      contestMobileBg: "#e3e6eb",
      cardRing: "rgb(24 36 52 / 7.5%)",
      contestRing: "rgb(24 36 52 / 11%)",
    },
    validIds,
    dual: true,
    accentBar: "#8e96a0",
  };
}

function CornerInstituteSign({
  id,
  compact = false,
  neutralRest = false,
}: {
  id: string;
  compact?: boolean;
  neutralRest?: boolean;
}) {
  if (!Object.hasOwn(institutes, id) || !Object.hasOwn(INSTITUTE_PALETTES, id)) return null;
  const inst = institutes[id as keyof typeof institutes];
  const palette = INSTITUTE_PALETTES[id]!;
  const href = ROUTES.institute(inst.slug);
  const long = !compact && palette.watermark.length >= 5;

  const signVars = {
    "--sign-rest": neutralRest ? "#5c6674" : palette.signColor,
    "--sign-mobile": neutralRest ? "#525c6a" : palette.signMobileColor,
    "--sign-ring": neutralRest ? "rgb(24 36 52 / 12%)" : palette.signRing,
    "--sign-hover": palette.pillInk,
  } as CSSProperties;

  return (
    <span className={styles.signWrap} style={signVars}>
      <InfoPopover
        text={inst.name}
        label={`${palette.watermark} — ${inst.name}, перейти на страницу института`}
        href={href}
        linkLabel="Страница института"
        triggerContent={
          <span
            className={styles.signText}
            data-compact={compact ? "true" : undefined}
            data-long={long ? "true" : undefined}
          >
            {palette.watermark}
          </span>
        }
      />
    </span>
  );
}

export function InstituteBand({
  id,
  institutes: instituteIds,
  header,
  showCornerMarks = true,
  hideLeadTick = false,
  className,
  children,
}: {
  id?: string;
  institutes: readonly string[];
  header?: ReactNode;
  /** Показывать интерактивный угловой знак института справа (отключается, когда заголовок уже называет институт) */
  showCornerMarks?: boolean;
  /** Скрыть тонкий цветной штрих слева у шапки, если в заголовке уже есть свой маркер */
  hideLeadTick?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { palette, validIds, dual, accentBar } = resolveBand(instituteIds);
  const renderMarks = showCornerMarks && validIds.length > 0;

  const cssVars = {
    "--inst-accent": accentBar,
    "--veil-bg": palette.veilBg,
    "--veil-strong-bg": palette.veilStrongBg,
    "--veil-contest-bg": palette.contestBg,
    "--veil-contest-mobile-bg": palette.contestMobileBg,
    "--band-card-ring": palette.cardRing,
    "--band-contest-ring": palette.contestRing,
  } as CSSProperties;

  return (
    <div
      id={id}
      data-dual={dual ? "true" : undefined}
      className={[styles.band, className].filter(Boolean).join(" ")}
      style={cssVars}
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.surface}>
          <div className={styles.headBar} data-dual-marks={dual && renderMarks ? "true" : undefined}>
            {renderMarks && (
              <div
                className={styles.cornerMarks}
                data-dual={dual ? "true" : undefined}
              >
                {validIds.map((instId) => (
                  <CornerInstituteSign
                    key={instId}
                    id={instId}
                    compact={dual}
                    neutralRest={dual}
                  />
                ))}
              </div>
            )}
            {header && (
              <div
                className={styles.headMain}
                data-lead-tick={!hideLeadTick ? "true" : undefined}
              >
                {header}
              </div>
            )}
          </div>
          <div className={styles.body}>{children}</div>
        </div>
      </div>
    </div>
  );
}
