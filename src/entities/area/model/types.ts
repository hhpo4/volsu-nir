import type institutes from "./institutes.json";

export type Area = {
  slug: string;
  name: string;
  image: string;
  directionCount: number;
  institutes: (keyof typeof institutes)[];
  page?: {
    description: string;
    imageAlt: string;
    professions: string[];
  };
};
