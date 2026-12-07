import { admissionsCalendarUrl, type AdmissionsData } from "@/entities/admissions";
import { SECTION_IDS } from "@/shared/config";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import { CalendarDates, calendarDateOrder } from "./ui/CalendarDates";
import { CalendarSection } from "./ui/CalendarSection";
import styles from "./ui/AdmissionsCalendar.module.css";

type CalendarData = Pick<AdmissionsData, "calendar" | "internalExamDates" | "additionalCalendar">;

export function AdmissionsCalendar({
  data: { calendar, internalExamDates, additionalCalendar },
}: { data: CalendarData }) {
  const budgetDates = calendar.filter((date) => !date.internalExamDeadline);
  const priorityDates = budgetDates
    .filter(({ sharedWithPriority }) => sharedWithPriority)
    .map((date) =>
      date.egeDeadline
        ? { ...date, label: "Последний день подачи (20 июля — со вступительными в ВолГУ)" }
        : date,
    );
  const examDates = [
    ...calendar.filter(({ egeDeadline }) => !egeDeadline),
    ...internalExamDates,
  ].sort((a, b) => calendarDateOrder(a.date) - calendarDateOrder(b.date));
  const calendarSections = [
    { cohort: "budget", title: "Общий конкурс на бюджет", dates: budgetDates },
    ...additionalCalendar.map(({ cohort, title, dates }) => ({
      cohort,
      title,
      dates: [
        ...(cohort === "priority" ? priorityDates : []),
        ...dates.map(([date, description]) => ({ date, description })),
      ],
    })),
    { cohort: "exams", title: "Бюджет со вступительными в ВолГУ", dates: examDates },
  ];

  return (
    <section
      id={SECTION_IDS.schedule}
      className={styles.schedule}
      aria-labelledby="schedule-title"
    >
      <div className="container">
        <SectionLabel>календарь приёма</SectionLabel>
        <SectionHeading id="schedule-title">
          Сроки <HeadingAccent variant="marker">приёма</HeadingAccent>
        </SectionHeading>
        <div className={styles.scheduleColumns}>
          {calendarSections.map(({ cohort, title, dates }) => (
            <CalendarSection
              key={cohort}
              cohort={cohort}
              title={title}
              defaultExpanded={cohort === "budget"}
            >
              <CalendarDates dates={dates} />
            </CalendarSection>
          ))}
        </div>
        <a className={styles.scheduleLink} href={admissionsCalendarUrl}>Календарь ВолГУ на 2026 год · PDF ↗</a>
      </div>
    </section>
  );
}
