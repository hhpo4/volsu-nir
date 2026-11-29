import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { HeaderNavigation } from "./HeaderNavigation";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link className={styles.brand} href={ROUTES.home}>
          <Image
            src="/volsu-logo.svg"
            alt="Волгоградский государственный университет, на главную"
            width={2180}
            height={610}
            className={styles.logo}
          />
        </Link>
        <HeaderNavigation />
      </div>
    </header>
  );
}
