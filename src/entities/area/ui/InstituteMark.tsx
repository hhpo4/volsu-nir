import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import institutes from "../model/institutes.json";
import styles from "./InstituteMark.module.css";

export function InstituteMark({
  id,
  className,
  interactive = false,
}: {
  id: string;
  className?: string;
  interactive?: boolean;
}) {
  if (!Object.hasOwn(institutes, id)) return null;
  const institute = institutes[id as keyof typeof institutes];
  const showFullName = "showFullName" in institute && institute.showFullName;
  const name = showFullName ? institute.name : id;
  const href = ROUTES.institute(institute.slug);
  const content = (
    <>
      <i aria-hidden="true" style={{ backgroundColor: institute.color }} />
      {name}
    </>
  );

  if (interactive && !showFullName) {
    return (
      <span className={[styles.interactive, className].filter(Boolean).join(" ")}>
        <InfoPopover
          text={institute.name}
          label={`${id} — ${institute.name}, перейти на страницу института`}
          href={href}
          linkLabel="Страница института"
          triggerContent={<span className={styles.mark}>{content}</span>}
        />
      </span>
    );
  }

  if (interactive && showFullName) {
    return (
      <Link
        href={href}
        className={[styles.interactive, styles.directLink, className].filter(Boolean).join(" ")}
      >
        <span className={styles.mark}>{content}</span>
      </Link>
    );
  }

  return (
    <span
      className={[styles.mark, className].filter(Boolean).join(" ")}
      aria-label={showFullName ? undefined : institute.name}
    >
      {content}
    </span>
  );
}
