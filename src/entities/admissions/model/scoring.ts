import type {
  AdmissionDirection,
  AdmissionRules,
  AdmissionState,
  AdmissionsData,
  Scores,
  Subject,
} from "./types";

export function achievementPoints(
  state: AdmissionState,
  rules: AdmissionRules,
) {
  return rules.achievements.reduce((sum, rule) => {
    const value = state.ach[rule.id];
    if (rule.pts) return sum + (value === true ? rule.pts : 0);
    if (rule.each && value && typeof value === "object") {
      return (
        sum +
        (rule.options ?? []).reduce(
          (points, [name, score]) => points + (value[name] ?? 0) * score,
          0,
        )
      );
    }
    return sum + (rule.options?.find(([name]) => name === value)?.[1] ?? 0);
  }, 0);
}

export function directionMinimum(
  subject: Subject,
  direction: AdmissionDirection,
  rules: AdmissionRules,
) {
  return rules.minimumOverrides[direction.slug]?.[subject] ?? rules.minimums[subject];
}

export function meetsMinimum(
  subject: Subject,
  direction: AdmissionDirection,
  data: AdmissionsData,
  scores: Scores,
) {
  const score = scores[subject];
  return score !== undefined && score >= directionMinimum(subject, direction, data);
}

export function entryMinimum(subject: Subject, rules: AdmissionRules) {
  return Object.values(rules.minimumOverrides).reduce(
    (minimum, override) => Math.min(minimum, override[subject] ?? minimum),
    rules.minimums[subject],
  );
}

export function hasCompleteScores(direction: AdmissionDirection, scores: Scores) {
  const entered = (subject: Subject) => scores[subject] !== undefined;
  return direction.req.length > 0 &&
    direction.req.every(entered) &&
    (!direction.choice.length || direction.choice.some(entered));
}

export function admissionScore(
  direction: AdmissionDirection,
  state: AdmissionState,
  data: AdmissionsData,
) {
  const { scores } = state;
  const qualifies = (subject: Subject) =>
    meetsMinimum(subject, direction, data, scores);
  if (!direction.req.length || !direction.req.every(qualifies)) return null;
  const bestChoice = direction.choice
    .filter(qualifies)
    .reduce((best, key) => Math.max(best, scores[key] ?? 0), 0);
  if (direction.choice.length && !bestChoice) return null;
  return (
    direction.req.reduce((sum, key) => sum + (scores[key] ?? 0), bestChoice) +
    Math.min(data.achievementsCap, achievementPoints(state, data))
  );
}

export function passingScore(
  direction: AdmissionDirection,
  data: AdmissionsData,
) {
  return (
    (direction.group ? data.groups[direction.group]?.avg : undefined) ??
    direction.avg ??
    direction.score
  );
}
