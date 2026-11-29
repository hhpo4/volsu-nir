import type { ReactNode } from "react";
import styles from "./SectionHeading.module.css";

export function SectionLabel({ children }: { children: ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}

export function SectionHeading({ children, id, className }: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <h2 id={id} className={className ? `${styles.title} ${className}` : styles.title}>
      {children}
    </h2>
  );
}
