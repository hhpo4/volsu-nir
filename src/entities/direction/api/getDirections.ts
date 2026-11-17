import "server-only";
import content from "../model/data/directions.json";
import type { Direction } from "../model/types/direction";

const directions: readonly Direction[] = content satisfies Direction[];

export function getDirections(): readonly Direction[] {
  return directions;
}

export function getDirectionBySlug(slug: string): Direction | undefined {
  return directions.find((direction) => direction.slug === slug);
}
