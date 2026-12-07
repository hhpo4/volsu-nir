"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ANCHORS, ROUTES } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import styles from "./Header.module.css";

const PAGES_WITH_CONTACTS = new Set<string>([
  ROUTES.home,
  ROUTES.navigator,
  ROUTES.byDiploma,
  ROUTES.special,
  ROUTES.area("programming"),
]);

export function HeaderNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const hasLocalContacts = PAGES_WITH_CONTACTS.has(pathname);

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
          href={ROUTES.navigator}
          aria-current={pathname === ROUTES.navigator ? "page" : undefined}
          onClick={() => setOpen(false)}
        >
          ЕГЭ-калькулятор
        </Link>
        <Link
          className={styles.navLink}
          href={ROUTES.catalog}
          data-active={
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
