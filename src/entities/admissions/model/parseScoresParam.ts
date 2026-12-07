import { subjectNames, type Scores, type Subject } from "./types";

export function parseScoresParam(value: string | string[] | undefined): Scores | undefined {
  if (typeof value !== "string") return undefined;

  const scores: Scores = {};
  for (const pair of value.split(",")) {
    const [subject, rawScore] = pair.split(":");
    if (!Object.hasOwn(subjectNames, subject) || !/^\d+$/.test(rawScore ?? "")) continue;

    const score = Number(rawScore);
    if (score <= 100) scores[subject as Subject] = score;
  }

  return Object.keys(scores).length ? scores : undefined;
}
