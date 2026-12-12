import Link from "next/link";
import styles from "./Breadcrumbs.module.css";

type Crumb = {
  label: string;
  href: string;
};

type Props = {
  parents: readonly Crumb[];
  current: string;
  className?: string;
};

export function Breadcrumbs({ parents, current, className }: Props) {
  return (
    <nav className={className ? `${styles.nav} ${className}` : styles.nav} aria-label="Хлебные крошки">
      <ol className={styles.list}>
        {parents.map(({ href, label }, index) => (
          <li
            key={href}
            data-last-parent={index === parents.length - 1 ? "true" : undefined}
          >
            <Link href={href}>{label}</Link>
            <span className={styles.sep} aria-hidden="true">{" / "}</span>
          </li>
        ))}
        <li data-current="true" aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
