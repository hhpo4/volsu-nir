import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Appearance = {
  variant?: "primary" | "secondary" | "subtle";
  size?: "md" | "sm";
  className?: string;
};

type IconAppearance = Appearance & {
  "aria-label": string;
};

function buttonClass(
  variant: NonNullable<Appearance["variant"]>,
  size: NonNullable<Appearance["size"]>,
  iconOnly: boolean,
  className?: string,
) {
  return [
    styles.button,
    styles[variant],
    size === "sm" && styles.sm,
    iconOnly && styles.iconOnly,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & Appearance) {
  return (
    <button
      type="button"
      {...props}
      className={buttonClass(variant, size, false, className)}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & Appearance) {
  return (
    <Link
      {...props}
      className={buttonClass(variant, size, false, className)}
    />
  );
}

export function IconButton({
  variant = "primary",
  size = "sm",
  className,
  ...props
}: ComponentProps<"button"> & IconAppearance) {
  return (
    <button
      type="button"
      {...props}
      className={buttonClass(variant, size, true, className)}
    />
  );
}

export function IconButtonLink({
  variant = "primary",
  size = "sm",
  className,
  ...props
}: ComponentProps<typeof Link> & IconAppearance) {
  return (
    <Link
      {...props}
      className={buttonClass(variant, size, true, className)}
    />
  );
}
