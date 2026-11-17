export const ROUTES = {
  directions: "/",
  direction: (slug: string) => `/directions/${encodeURIComponent(slug)}`,
} as const;
