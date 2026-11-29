import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Appearance = { variant?: "primary" | "secondary"; className?: string };

function buttonClass(
  variant: NonNullable<Appearance["variant"]>,
  className?: string,
) {
  return [styles.button, styles[variant], className].filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & Appearance) {
  return (
    <button
      type="button"
      {...props}
      className={buttonClass(variant, className)}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & Appearance) {
  return <Link {...props} className={buttonClass(variant, className)} />;
}
