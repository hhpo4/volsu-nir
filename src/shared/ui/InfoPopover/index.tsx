"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./InfoPopover.module.css";

export function InfoPopover({
  text,
  label = "Пояснение",
  inline = false,
  openOnHover = true,
  triggerContent,
  href,
  linkLabel,
}: {
  text: string;
  label?: string;
  inline?: boolean;
  openOnHover?: boolean;
  triggerContent?: ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  const id = useId();
  const router = useRouter();
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  const hoverOpened = useRef(false);
  const dismissTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(dismissTimer.current), []);

  return (
    <span
      className={[styles.info, inline && styles.inline, triggerContent && styles.custom].filter(Boolean).join(" ")}
      onPointerEnter={openOnHover ? (event) => {
        if (event.pointerType !== "mouse" || !window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches) return;
        window.clearTimeout(dismissTimer.current);
        const popover = content.current;
        if (popover && !popover.matches(":popover-open")) {
          // Use the same invoker so native anchor positioning works for hover too.
          hoverOpened.current = false;
          trigger.current?.click();
          hoverOpened.current = popover.matches(":popover-open");
        }
      } : undefined}
      onPointerLeave={openOnHover ? () => {
        if (!hoverOpened.current) return;
        dismissTimer.current = window.setTimeout(() => {
          if (hoverOpened.current && content.current?.matches(":popover-open")) {
            content.current.hidePopover();
          }
        }, 150);
      } : undefined}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        popoverTarget={id}
        onClick={(event) => {
          if (
            href &&
            event.detail > 0 &&
            window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches
          ) {
            event.preventDefault();
            content.current?.hidePopover();
            router.push(href);
            return;
          }
          if (!openOnHover || !hoverOpened.current || !content.current?.matches(":popover-open")) return;
          event.preventDefault();
          hoverOpened.current = false;
        }}
      >
        {triggerContent ?? "i"}
      </button>
      <span
        ref={content}
        className={styles.content}
        id={id}
        popover="auto"
        onToggle={openOnHover ? (event) => {
          if (!event.currentTarget.matches(":popover-open")) hoverOpened.current = false;
        } : undefined}
      >
        <span>{text}</span>
        {href && (
          <Link
            href={href}
            className={styles.popoverLink}
            onClick={() => content.current?.hidePopover()}
          >
            {linkLabel ?? "Перейти"} →
          </Link>
        )}
      </span>
    </span>
  );
}
