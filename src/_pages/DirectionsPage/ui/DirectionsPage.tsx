import Link from "next/link";
import type { Direction } from "@/entities/direction";
import { ROUTES } from "@/shared/config";
import styles from "./DirectionsPage.module.css";

type Props = { directions: readonly Direction[] };

export function DirectionsPage({ directions }: Props) {
  return (
    <>
      <div className={styles.intro}>
        <h1>Направления обучения</h1>
      </div>
      <ul className={styles.list}>
        {directions.map((direction) => (
          <li key={direction.slug}>
            <Link
              className={styles.card}
              href={ROUTES.direction(direction.slug)}
            >
              <h2>{direction.name}</h2>
              <p className={styles.profile}>{direction.profile}</p>
              <p>
                {direction.degree} ·{" "}
                {direction.studyForm.toLocaleLowerCase("ru-RU")} форма ·{" "}
                {direction.duration}
              </p>
              <span className={styles.action}>
                О направлении <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
