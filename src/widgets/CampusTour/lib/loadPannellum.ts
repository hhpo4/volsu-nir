import "pannellum";

// The npm build installs its API on window. This module is imported only when the tour opens.
export function getPannellum() {
  return window.pannellum;
}
