"use client";

import { usePathname } from "next/navigation";
import { useAdmissionState } from "@/entities/admissions";
import { ANCHORS, ROUTES } from "@/shared/config";
import { ButtonLink, IconButtonLink } from "@/shared/ui/Button";
import styles from "./Header.module.css";

export function HeaderNavigation({ contactPaths }: { contactPaths: readonly string[] }) {
  const pathname = usePathname();
  const hasLocalContacts = contactPaths.includes(pathname);
  const { track } = useAdmissionState();
  const directionsHref = track === "internal" ? ROUTES.byDiploma : ROUTES.navigator;
  const askHref = hasLocalContacts ? ANCHORS.contacts : `${ROUTES.home}${ANCHORS.contacts}`;
  const isDirectionsActive =
    pathname === ROUTES.navigator ||
    pathname === ROUTES.byDiploma ||
    pathname.startsWith("/areas/") ||
    pathname.startsWith("/directions/") ||
    pathname.startsWith("/institutes/");

  return (
    <nav className={styles.menu} aria-label="Основное">
      <ButtonLink
        variant="subtle"
        size="sm"
        className={styles.navLink}
        href={directionsHref}
        data-active={isDirectionsActive}
      >
        <svg className={styles.navIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
        <span>Направления</span>
      </ButtonLink>
      <ButtonLink size="sm" className={styles.askLink} href={askHref}>
        Задать вопрос
      </ButtonLink>
      <IconButtonLink
        size="sm"
        className={styles.askIconLink}
        href={askHref}
        aria-label="Задать вопрос"
        title="Задать вопрос"
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M4.3 3.8h11.4a1.8 1.8 0 0 1 1.8 1.8v6.5a1.8 1.8 0 0 1-1.8 1.8H9.3l-3.4 2.6v-2.6H4.3a1.8 1.8 0 0 1-1.8-1.8V5.6a1.8 1.8 0 0 1 1.8-1.8Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M6.7 7.6h6.6M6.7 10.4h4.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </IconButtonLink>
    </nav>
  );
}
