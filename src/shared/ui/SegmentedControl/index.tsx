"use client";

import type { KeyboardEvent, ReactNode } from "react";
import styles from "./SegmentedControl.module.css";

type Option<Value extends string> = {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
};

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
  className,
}: {
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;

    const positions: Record<string, number> = {
      Home: 0,
      End: buttons.length - 1,
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      ArrowRight: (index + 1) % buttons.length,
    };
    const position = positions[event.key];
    if (position === undefined) return;

    event.preventDefault();
    buttons[position].focus();
    onChange(options.filter((option) => !option.disabled)[position].value);
  }

  return (
    <div
      className={[styles.control, styles[size], className].filter(Boolean).join(" ")}
      role="group"
      aria-label={label}
      onKeyDown={moveFocus}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={option.disabled}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
