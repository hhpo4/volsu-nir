import type { ReactNode } from "react";
import styles from "./HeadingAccent.module.css";

export function HeadingAccent({
  children,
  variant = "label",
}: {
  children: ReactNode;
  variant?: "label" | "marker";
}) {
  return <span className={styles[variant]}>{children}</span>;
}
