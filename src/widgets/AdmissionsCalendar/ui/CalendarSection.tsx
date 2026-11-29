"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./AdmissionsCalendar.module.css";

type CalendarSectionProps = {
  cohort: string;
  title: string;
  children: ReactNode;
};

export function CalendarSection({ cohort, title, children }: CalendarSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const datesId = useId();

  return (
    <section className={styles.scheduleColumn} data-cohort={cohort} data-expanded={expanded}>
      <div className={styles.scheduleHeadingRow}>
        <h3 id={titleId} className={styles.scheduleColumnTitle}>{title}</h3>
        <button
          type="button"
          className={styles.scheduleToggle}
          aria-labelledby={titleId}
          aria-expanded={expanded}
          aria-controls={datesId}
          onClick={() => setExpanded((open) => !open)}
        />
      </div>
      <div id={datesId} className={styles.scheduleDetails}>
        {children}
      </div>
    </section>
  );
}
