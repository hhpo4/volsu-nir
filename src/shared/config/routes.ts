export const ROUTES = {
  home: "/",
  area: (slug: string) => `/areas/${encodeURIComponent(slug)}`,
  institute: (slug: string) => `/institutes/${encodeURIComponent(slug)}`,
  navigator: "/navigator",
  catalog: "/navigator?view=all#results",
  byDiploma: "/by-diploma",
  special: "/special",
  direction: (slug: string) => `/directions/${encodeURIComponent(slug)}`,
} as const;

export const SECTION_IDS = {
  areas: "areas",
  contacts: "ask",
  results: "results",
  areaGroup: (slug: string) => `area-${slug}`,
  instituteGroup: (slug: string) => `institute-${slug}`,
  campus: "tour",
  schedule: "schedule",
} as const;

export const ANCHORS = {
  areas: `#${SECTION_IDS.areas}`,
  contacts: `#${SECTION_IDS.contacts}`,
  results: `#${SECTION_IDS.results}`,
} as const;
