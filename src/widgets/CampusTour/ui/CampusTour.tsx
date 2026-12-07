"use client";

import Image from "next/image";
import "pannellum/build/pannellum.css";
import { useEffect, useRef, useState } from "react";
import { SECTION_IDS } from "@/shared/config";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { SectionHeading, SectionLabel } from "@/shared/ui/SectionHeading";
import scenes from "../model/scenes.json";
import styles from "./CampusTour.module.css";
import dialogStyles from "./PanoramaDialog.module.css";

export function CampusTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<Pannellum.Viewer | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const scrollTop = useRef(0);
  const backdropDown = useRef(false);
  const activeId = useRef(scenes[0].id);
  const [current, setCurrent] = useState(scenes[0].id);
  const [hint, setHint] = useState(true);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(
    () => () => {
      viewer.current?.destroy();
      viewer.current = null;
      document.body.style.removeProperty("--tour-scroll-top");
    },
    [],
  );

  async function open(id: string, opener?: HTMLElement) {
    activeId.current = id;
    setCurrent(id);
    if (opener) trigger.current = opener;
    const panel = dialog.current;
    if (!panel) return;
    if (!panel.open) {
      scrollTop.current = window.scrollY;
      document.body.style.setProperty("--tour-scroll-top", `-${scrollTop.current}px`);
      panel.showModal();
    }
    if (viewer.current) {
      viewer.current.loadScene(id);
      return;
    }
    setError(false);
    setLoading(true);
    try {
      const { getPannellum } = await import("../lib/loadPannellum");
      if (!panel.open || !stage.current || viewer.current) return;
      const config = Object.fromEntries(
        scenes.map((scene) => [
          scene.id,
          {
            type: "equirectangular" as const,
            panorama: scene.src,
            autoLoad: true,
            hfov: 100,
            minHfov: 60,
            maxHfov: 110,
          },
        ]),
      );
      viewer.current = getPannellum().viewer(stage.current, {
        default: {
          firstScene: activeId.current,
          sceneFadeDuration: 600,
          showControls: false,
          compass: false,
          strings: { loadingLabel: "Загружаем панораму…" },
        },
        scenes: config,
      });
      stage.current
        .querySelector(".pnlm-load-box")
        ?.setAttribute("role", "status");
      viewer.current.on("scenechange", (id) => setCurrent(String(id)));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function zoom(amount: number) {
    const panorama = viewer.current;
    if (panorama) panorama.setHfov(panorama.getHfov() + amount);
  }

  function isOutside(
    event:
      | React.PointerEvent<HTMLDialogElement>
      | React.MouseEvent<HTMLDialogElement>,
  ) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return (
      event.target === event.currentTarget &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    );
  }

  return (
    <section
      className={styles.scope}
      id={SECTION_IDS.campus}
      aria-labelledby="tour-title"
    >
      <div className="container">
        <SectionLabel>виртуальный тур</SectionLabel>
        <SectionHeading id="tour-title" className={styles.heading}>
          Погуляй по <HeadingAccent variant="marker">кампусу</HeadingAccent>
        </SectionHeading>
        <div className={styles.tour}>
          {scenes.map((scene) => (
            <a
              key={scene.id}
              href={scene.src}
              onClick={(event) => {
                event.preventDefault();
                void open(scene.id, event.currentTarget);
              }}
            >
              <Image
                src={scene.thumbnail}
                alt=""
                fill
                loading="eager"
                sizes="(max-width: 1180px) 50vw, 25vw"
              />
              <span className={styles.badge360} aria-hidden="true">360°</span>
              <div className={styles.in}>
                <h3>{scene.name}</h3>
                <p>Открой панораму →</p>
              </div>
            </a>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className={dialogStyles.tourWin}
        aria-label="Виртуальный тур по кампусу"
        onClose={() => {
          document.body.style.removeProperty("--tour-scroll-top");
          window.scrollTo({ top: scrollTop.current, behavior: "instant" });
          trigger.current?.focus({ preventScroll: true });
        }}
        onPointerDown={(event) => {
          backdropDown.current = isOutside(event);
        }}
        onClick={(event) => {
          if (backdropDown.current && isOutside(event)) dialog.current?.close();
          backdropDown.current = false;
        }}
      >
        <div className={dialogStyles.panoBox}>
          <div
            className={dialogStyles.pano}
            ref={stage}
            onPointerDown={() => setHint(false)}
          />
          {hint && (
            <div className={dialogStyles.panoHint} aria-hidden="true">
              <span>⟷</span>Потяни, чтобы осмотреться
            </div>
          )}
          {loading && (
            <p className={dialogStyles.notice} role="status">
              Загружаем панораму…
            </p>
          )}
          {error && (
            <p className={dialogStyles.notice} role="status">
              Панораму не удалось загрузить.
            </p>
          )}
          <div className={dialogStyles.panoCtl}>
            <button
              type="button"
              aria-label="Приблизить"
              onClick={() => zoom(-15)}
            >
              +
            </button>
            <button
              type="button"
              aria-label="Отдалить"
              onClick={() => zoom(15)}
            >
              −
            </button>
            <button
              type="button"
              aria-label="На весь экран"
              onClick={() => viewer.current?.toggleFullscreen()}
            >
              ⛶
            </button>
          </div>
        </div>
        <div className={dialogStyles.tourBar}>
          <h3>{scenes.find((scene) => scene.id === current)?.name}</h3>
          <div className={dialogStyles.tourPts}>
            {scenes.map((scene) => (
              <button
                key={scene.id}
                type="button"
                aria-label={scene.name}
                aria-pressed={scene.id === current}
                onClick={() => void open(scene.id)}
              >
                <Image src={scene.thumbnail} alt="" width={48} height={48} />
                <span>{scene.name}</span>
              </button>
            ))}
          </div>
          <button
            className={dialogStyles.tourX}
            type="button"
            aria-label="Закрыть"
            autoFocus
            onClick={() => dialog.current?.close()}
          >
            ✕
          </button>
        </div>
      </dialog>
    </section>
  );
}
