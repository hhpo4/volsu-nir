import type { CalendarDate } from "@/entities/admissions";
import styles from "./AdmissionsCalendar.module.css";

const months = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

export function calendarDateOrder(date: string) {
  const [day, month] = date.split(" ");
  return months.indexOf(month) * 31 + Number.parseInt(day, 10);
}

export function CalendarDates({ dates }: { dates: CalendarDate[] }) {
  return (
    <ol className={styles.scheduleDates}>
      {dates.map(({ date, description, label }) => (
        <li key={date} className={styles.timelineRow}>
          <strong>{date}</strong>
          <span>
            {label ?? (description.charAt(0).toLocaleUpperCase("ru") + description.slice(1))}
          </span>
        </li>
      ))}
    </ol>
  );
}
