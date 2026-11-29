import Link from "next/link";
import type { Direction } from "@/entities/direction";
import { ANCHORS, ROUTES } from "@/shared/config";
import styles from "./DirectionPage.module.css";

type Props = { direction: Direction };

export function DirectionPage({ direction }: Props) {
  return (
    <>
      <nav className={styles.back} aria-label="Возврат">
        <Link href={`${ROUTES.home}${ANCHORS.areas}`}>← Все направления</Link>
      </nav>
      <section aria-labelledby="direction-title">
        <h1 id="direction-title">{direction.name}</h1>
        <p className={styles.profile}>{direction.profile}</p>
        <dl className={styles.facts}>
          <div>
            <dt>Уровень образования</dt>
            <dd>{direction.degree}</dd>
          </div>
          <div>
            <dt>Форма обучения</dt>
            <dd>{direction.studyForm}</dd>
          </div>
          <div>
            <dt>Срок обучения</dt>
            <dd>{direction.duration}</dd>
          </div>
        </dl>
        <p className={styles.source}>
          <a href={direction.source.url}>
            Страница направления на сайте ВолГУ{" "}
            <span aria-hidden="true">↗</span>
          </a>
        </p>
      </section>
    </>
  );
}
