import "server-only";
import admissions from "./model/admissions.json";
import { subjectNames } from "./model/types";
import type { AdmissionsData, Subject } from "./model/types";

function toSubjects(values: string[]) {
  return values.filter((value): value is Subject =>
    Object.hasOwn(subjectNames, value),
  );
}

export function getAdmissionsData(): AdmissionsData {
  const { data } = admissions;
  return {
    ...data,
    directions: data.directions.map((direction) => ({
      ...direction,
      req: toSubjects(direction.req),
      choice: toSubjects(direction.choice),
    })),
    achievements: data.achievements.map((achievement) => ({
      ...achievement,
      options: achievement.options?.map(([name, points]) => [
        String(name),
        Number(points),
      ]),
    })),
  };
}
