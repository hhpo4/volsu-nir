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
  const name = "showFullName" in institute && institute.showFullName ? institute.name : id;
  const content = (
    <>
      <i aria-hidden="true" style={{ backgroundColor: institute.color }} />
      {name}
    </>
  );

  if (interactive && name !== institute.name) {
    return (
      <span className={[styles.interactive, className].filter(Boolean).join(" ")}>
        <InfoPopover
          text={institute.name}
          label={`${id} — расшифровка названия института`}
          triggerContent={<span className={styles.mark}>{content}</span>}
        />
      </span>
    );
  }

  return (
    <span
      className={[styles.mark, className].filter(Boolean).join(" ")}
      aria-label={name === institute.name ? undefined : institute.name}
    >
      {content}
    </span>
  );
}
