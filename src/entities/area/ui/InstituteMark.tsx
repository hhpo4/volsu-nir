import institutes from "../model/institutes.json";
import styles from "./InstituteMark.module.css";

export function InstituteMark({ id, className }: { id: string; className?: string }) {
  if (!Object.hasOwn(institutes, id)) return null;
  const institute = institutes[id as keyof typeof institutes];

  return (
    <span className={className ? `${styles.mark} ${className}` : styles.mark} title={institute.name}>
      <i aria-hidden="true" style={{ backgroundColor: institute.color }} />
      {id}
    </span>
  );
}
