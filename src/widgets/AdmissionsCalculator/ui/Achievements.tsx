import { useId, useRef, useState } from "react";
import type {
  Achievement,
  AchievementValue,
  AdmissionState,
} from "@/entities/admissions";
import { setAchievement } from "@/entities/admissions";
import { InfoPopover } from "@/shared/ui/InfoPopover";
import styles from "./Calculator.module.css";

const explanations: Record<string, [string, string]> = {
  medal: [
    "Что значит с отличием",
    "Аттестат или диплом СПО с отличием даёт 10 баллов. Золотая и серебряная медали относятся к тому же основанию: вместе баллы не складываются. Обычный документ об образовании бонуса не даёт.",
  ],
  olymp: [
    "Какие олимпиады учитываются",
    "Учитываются очные открытые олимпиады школьников не ниже регионального уровня и интеллектуальные конкурсы по правилам ВолГУ. Достижение не должно использоваться для особого права или преимущества при поступлении. Творческие и спортивные олимпиады сюда не входят. Укажи число дипломов каждого вида.",
  ],
};

const mobileLabels: Record<string, string> = {
  medal: "Медаль или документ с отличием",
  gto: "Знак ГТО",
  olymp: "Региональные олимпиады и выше",
  step: "Олимпиада «Шаг в ВолГУ»",
};

function AchievementLabel({ rule }: { rule: Achievement }) {
  const mobileLabel = mobileLabels[rule.id];
  if (!mobileLabel) return rule.short;

  return (
    <>
      <span className={styles.achDesktopLabel}>{rule.short}</span>
      <span className={styles.achMobileLabel}>{mobileLabel}</span>
    </>
  );
}

function AchievementPicker({
  rule,
  value,
  open,
  onOpen,
}: {
  rule: Achievement;
  value?: AchievementValue;
  open: boolean;
  onOpen: (open: boolean) => void;
}) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [up, setUp] = useState(false);
  const options: [string, number][] = [["", 0], ...(rule.options ?? [])];
  const selected = options.find(([name]) => name === value) ?? options[0];
  const label = (name: string, points: number) =>
    `${name || "Нет"}${points ? ` +${points}` : ""}`;
  const help = explanations[rule.id];

  return (
    <div className={styles.achSelect}>
      <span className={styles.achFieldLabel}>
        <span className={styles.achLabel} id={`${id}-label`}>
          <AchievementLabel rule={rule} />
        </span>
        {help && <InfoPopover label={help[0]} text={help[1]} inline />}
      </span>
      <details
        className={`${styles.achPicker} ${up ? styles.up : ""}`}
        open={open}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) onOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            onOpen(false);
            trigger.current?.focus();
            return;
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return;
          event.preventDefault();
          onOpen(true);
          window.requestAnimationFrame(() => {
            const buttons = Array.from(
              menu.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
            );
            const index = buttons.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            const active =
              index < 0 ? Math.max(0, options.indexOf(selected)) : index;
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? buttons.length - 1
                  : index < 0
                    ? active
                    : (index +
                        buttons.length +
                        (event.key === "ArrowDown" ? 1 : -1)) %
                      buttons.length;
            buttons[next]?.focus();
          });
        }}
      >
        <summary
          ref={trigger}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={(event) => {
            event.preventDefault();
            setUp(
              window.innerHeight -
                event.currentTarget.getBoundingClientRect().bottom <
                options.length * 34 + 20,
            );
            onOpen(!open);
          }}
        >
          <span id={`${id}-value`}>{label(...selected)}</span>
        </summary>
        <div
          className={styles.achOptions}
          ref={menu}
          role="listbox"
          aria-labelledby={`${id}-label`}
        >
          {options.map(([name, points]) => (
            <button
              key={name}
              type="button"
              role="option"
              aria-selected={selected[0] === name}
              tabIndex={selected[0] === name ? 0 : -1}
              onClick={() => {
                setAchievement(rule.id, name);
                onOpen(false);
                trigger.current?.focus();
              }}
            >
              {label(name, points)}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}

export function Achievements({
  rules,
  state,
}: {
  rules: Achievement[];
  state: AdmissionState;
}) {
  const [picker, setPicker] = useState<string>();
  const toggles = rules.filter((rule) => rule.pts);
  const pickers = rules.filter((rule) => !rule.pts && !rule.each);
  const ordered = Array.from(
    { length: Math.max(toggles.length, pickers.length) },
    (_, index) => [toggles[index], pickers[index]],
  )
    .flat()
    .filter(Boolean)
    .concat(rules.filter((rule) => rule.each));

  return (
    <div className={styles.achList}>
      {ordered.map((rule) => {
        const value = state.ach[rule.id];
        if (rule.pts)
          return (
            <div key={rule.id} className={styles.achUnit}>
              <label className={styles.achCheck}>
                <input
                  type="checkbox"
                  role="switch"
                  checked={value === true}
                  onChange={(event) =>
                    setAchievement(rule.id, event.currentTarget.checked)
                  }
                />
                <span>{rule.short}</span>
                <b>+{rule.pts}</b>
                <i className={styles.toggleTrack} aria-hidden="true" />
              </label>
            </div>
          );
        if (!rule.each)
          return (
            <div key={rule.id} className={styles.achUnit}>
              <AchievementPicker
                rule={rule}
                value={value}
                open={picker === rule.id}
                onOpen={(open) =>
                  setPicker((current) =>
                    open ? rule.id : current === rule.id ? undefined : current,
                  )
                }
              />
            </div>
          );
        const counts = value && typeof value === "object" ? value : {};
        const help = explanations[rule.id];
        return (
          <div
            key={rule.id}
            className={`${styles.achUnit} ${styles.achOlymp}`}
            role="group"
            aria-label={rule.name}
          >
            <div className={styles.olympCaption}>
              <span className={styles.achLabel}><AchievementLabel rule={rule} /></span>
              {help && <InfoPopover label={help[0]} text={help[1]} inline />}
            </div>
            <div className={styles.achCounts}>
              {rule.options?.map(([name, points]) => {
                const count = counts[name] ?? 0;
                const setCount = (next: number) =>
                  setAchievement(rule.id, {
                    ...counts,
                    [name]: Math.min(
                      Number.MAX_SAFE_INTEGER,
                      Math.max(0, Math.floor(next || 0)),
                    ),
                  });
                return (
                  <div key={name} className={styles.achCountRow}>
                    <span>
                      {name === "победитель" ? "Победы" : "Призовые места"}{" "}
                      <b>+{points}</b>
                    </span>
                    <div className={styles.achCounter}>
                      <button
                        type="button"
                        disabled={!count}
                        aria-label={`Уменьшить: ${name}`}
                        onClick={(event) => {
                          if (count === 1)
                            event.currentTarget.parentElement
                              ?.querySelector<HTMLButtonElement>(
                                "button:last-child",
                              )
                              ?.focus();
                          setCount(count - 1);
                        }}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={count}
                        aria-label={`Количество: ${name}`}
                        onChange={(event) =>
                          setCount(Number(event.currentTarget.value))
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Добавить: ${name}`}
                        onClick={() => setCount(count + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
