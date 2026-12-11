import { Fragment } from "react";
import { admissionsChannels } from "@/entities/admissions";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { pluralRu } from "@/shared/lib";
import styles from "./AdmissionsTicker.module.css";

export function AdmissionsTicker() {
  const { calendar, directions } = getAdmissionsData();
  const items = [
    ...calendar.map(({ date, description }) => [date, description]),
    [
      String(directions.length),
      `${pluralRu(directions.length, ["направление", "направления", "направлений"])} бакалавриата и специалитета`,
    ],
    [admissionsChannels.phone.value, "горячая линия приёмной комиссии"],
  ];

  return (
    <div className={styles.ticker} aria-label="Сроки приёма">
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <span key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {items.map(([title, description]) => (
              <Fragment key={title}>
                <span className={styles.item}><b>{title}</b> {description}</span>
                <i aria-hidden="true" />
              </Fragment>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
