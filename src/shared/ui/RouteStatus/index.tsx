import type { ReactNode } from "react";
import { SectionLabel } from "../SectionHeading";
import styles from "./RouteStatus.module.css";

type Props = {
  id?: string;
  code?: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
};

export function RouteStatus({ id, code, title, description, children }: Props) {
  return (
    <section id={id} className={styles.screen} aria-labelledby="route-status-title">
      <div className="container">
        {code && <SectionLabel>Ошибка {code}</SectionLabel>}
        <h1 id="route-status-title" className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
        <div className={styles.actions}>{children}</div>
      </div>
    </section>
  );
}
