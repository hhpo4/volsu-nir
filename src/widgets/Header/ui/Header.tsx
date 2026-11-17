import Link from "next/link";
import { ROUTES } from "@/shared/config";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link
          className={styles.brand}
          href={ROUTES.directions}
          aria-label="ВолГУ, направления обучения"
        >
          ВолГУ
        </Link>
        <span className={styles.label}>Направления обучения</span>
      </div>
    </header>
  );
}
