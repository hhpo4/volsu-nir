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
        {parents.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
            <span aria-hidden="true">{" / "}</span>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
