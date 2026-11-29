import "server-only";
import content from "./model/areas.json";
import institutes from "./model/institutes.json";
import type { Area } from "./model/types";

export const areas: readonly Area[] = content.map((area) => ({
  ...area,
  institutes: area.institutes.filter((id): id is keyof typeof institutes =>
    Object.hasOwn(institutes, id),
  ),
}));
