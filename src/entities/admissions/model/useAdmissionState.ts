"use client";

import { useSyncExternalStore } from "react";
import { subjectNames } from "./types";
import type {
  AdmissionState,
  AdmissionTrack,
  AchievementValue,
  Scores,
  Subject,
} from "./types";


const storageKey = "volsu-abitur-v2";
const initial: AdmissionState = { scores: {}, ach: {} };
let current = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const scores: Scores = {};
    for (const [key, value] of Object.entries(saved.scores ?? {})) {
      if (
        Object.hasOwn(subjectNames, key) &&
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 0 &&
        value <= 100
      )
        scores[key as Subject] = value;
    }
    const ach: AdmissionState["ach"] =
      saved.ach && typeof saved.ach === "object" ? { ...saved.ach } : {};
    if (ach.medal === true) ach.medal = "С отличием";
    // Прежние значения by-diploma и special означают внутренние экзамены.
    const track: AdmissionTrack =
      saved.track === "internal" || saved.track === "by-diploma" || saved.track === "special"
        ? "internal"
        : "ege";
    current = { scores, ach, track };
  } catch {
    current = initial;
  }
}

function syncTrackAttribute(track?: AdmissionTrack) {
  if (typeof document === "undefined") return;
  if (track === "internal") document.documentElement.dataset.track = "internal";
  else delete document.documentElement.dataset.track;
}

function handleStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== storageKey) return;
  loaded = false;
  load();
  syncTrackAttribute(current.track);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function update(next: AdmissionState, persist = true) {
  current = next;
  if (persist) {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...current, subj: Object.keys(current.scores) }),
      );
    } catch {}
  }
  for (const listener of listeners) listener();
}

export function useAdmissionState() {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return current;
    },
    () => initial,
  );
}

export function applyPrefilledScores(scores: Scores) {
  load();
  update({ ...current, scores: { ...scores } }, false);
}

export function setAdmissionScore(subject: Subject, value: number | undefined) {
  load();
  const scores = { ...current.scores };
  if (value !== undefined) scores[subject] = value;
  else delete scores[subject];
  update({ ...current, scores });
}

export function setAchievement(id: string, value: AchievementValue) {
  load();
  update({ ...current, ach: { ...current.ach, [id]: value } });
}

export function setAdmissionTrack(track: AdmissionTrack) {
  load();
  syncTrackAttribute(track);
  if (current.track === track) return;
  update({ ...current, track });
}
