export const ROUTES = {
  home: "/",
  area: (slug: string) => `/areas/${encodeURIComponent(slug)}`,
  navigator: "/navigator",
  direction: (slug: string) => `/directions/${encodeURIComponent(slug)}`,
} as const;

export const SECTION_IDS = {
  areas: "areas",
  contacts: "ask",
  results: "results",
  campus: "tour",
  schedule: "schedule",
} as const;

export const ANCHORS = {
  areas: `#${SECTION_IDS.areas}`,
  contacts: `#${SECTION_IDS.contacts}`,
  results: `#${SECTION_IDS.results}`,
} as const;
