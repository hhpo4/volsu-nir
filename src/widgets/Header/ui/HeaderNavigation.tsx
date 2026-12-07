"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useAdmissionState } from "@/entities/admissions";
import { ANCHORS, ROUTES } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import styles from "./Header.module.css";

const PAGES_WITH_CONTACTS = new Set<string>([
  ROUTES.home,
  ROUTES.navigator,
  ROUTES.byDiploma,
  ROUTES.area("programming"),
  ROUTES.institute("imit"),
]);

export function HeaderNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const hasLocalContacts = PAGES_WITH_CONTACTS.has(pathname);
  const { track } = useAdmissionState();
  const directionsHref = track === "internal" ? ROUTES.byDiploma : ROUTES.navigator;

  return (
    <div
      className={styles.navigation}
      data-open={open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={toggle}
        className={styles.toggle}
        type="button"
        aria-label="Меню"
        aria-controls="main-nav"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">☰</span>
      </button>
      <nav id="main-nav" className={styles.menu} aria-label="Основное">
        {pathname !== ROUTES.home && (
          <Link
            className={`${styles.navLink} ${styles.mobileHomeLink}`}
            href={ROUTES.home}
            onClick={() => setOpen(false)}
          >
            Поступить в ВолГУ
          </Link>
        )}
        <Link
          className={styles.navLink}
          href={directionsHref}
          data-active={
            pathname === ROUTES.navigator ||
            pathname === ROUTES.byDiploma ||
            pathname.startsWith("/areas/") ||
            pathname.startsWith("/directions/") ||
            pathname.startsWith("/institutes/")
          }
          onClick={() => setOpen(false)}
        >
          Направления
        </Link>
        <ButtonLink
          className={styles.askLink}
          href={hasLocalContacts ? ANCHORS.contacts : `${ROUTES.home}${ANCHORS.contacts}`}
          onClick={() => setOpen(false)}
        >
          Задать вопрос
        </ButtonLink>
      </nav>
    </div>
  );
}
