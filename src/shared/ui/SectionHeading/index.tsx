import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./SectionHeading.module.css";

export function SectionLabel({ children }: { children: ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}

export function SectionHeading({
  children,
  className,
  size = "default",
  ...props
}: ComponentPropsWithoutRef<"h2"> & { size?: "default" | "compact" }) {
  const classes = [styles.title, size === "compact" && styles.compact, className].filter(Boolean);
  return (
    <h2 {...props} className={classes.join(" ")}>
      {children}
    </h2>
  );
}
