"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { DirectionProfession } from "@/entities/direction";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import styles from "./DirectionPage.module.css";

export function ProfessionTabs({
  professions,
  heading,
}: {
  professions: DirectionProfession[];
  heading?: ReactNode;
}) {
  const [active, setActive] = useState(professions[0]?.id ?? "");
  const profession = professions.find(({ id }) => id === active) ?? professions[0];
  if (!profession) return null;

  return (
    <>
      <div className={styles.profHeader}>
        {heading}
        <div className={styles.profSwitch}>
          <SegmentedControl<string>
            label="Профессия"
            value={profession.id}
            onChange={setActive}
            size="md"
            options={professions.map(({ id, title }) => ({ value: id, label: title }))}
          />
        </div>
      </div>
      <div className={styles.prof}>
        <div className={styles.profCard} aria-live="polite">
          <div className={styles.profIntro}>
            <h3>{profession.title}</h3>
            <p>{profession.description}</p>
          </div>
          <dl>
            <div>
              <dt>Кем работают</dt>
              <dd>{profession.work}</dd>
            </div>
            <div>
              <dt>Навыки</dt>
              <dd>{profession.skills}</dd>
            </div>
            <div>
              <dt>Ценит работодатель</dt>
              <dd>{profession.valued}</dd>
            </div>
          </dl>
        </div>
        <div className={`${styles.photo} ${styles.profPhoto}`}>
          <Image src={profession.photo} alt="" fill sizes="(max-width: 980px) 100vw, 420px" />
        </div>
      </div>
    </>
  );
}
