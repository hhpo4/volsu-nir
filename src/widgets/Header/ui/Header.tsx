import Image from "next/image";
import Link from "next/link";
import { areas } from "@/entities/area/index.server";
import { getDirections } from "@/entities/direction";
import { ROUTES } from "@/shared/config";
import { HeaderNavigation } from "./HeaderNavigation";
import styles from "./Header.module.css";

export function Header() {
  const contactPaths = [
    ROUTES.home,
    ROUTES.navigator,
    ROUTES.byDiploma,
    ROUTES.institute("imit"),
    ...areas.filter((area) => area.page).map((area) => ROUTES.area(area.slug)),
    ...getDirections()
      .filter((direction) => direction.page)
      .map((direction) => ROUTES.direction(direction.slug)),
  ];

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
        <HeaderNavigation contactPaths={contactPaths} />
      </div>
    </header>
  );
}
