import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

const layers = ["shared", "entities", "features", "widgets", "_pages", "app"];
const publicEntry = ["index.ts", "index.tsx", "index.server.ts", "index.server.tsx"];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: true },
      "boundaries/elements": layers.map((type) => ({
        type,
        pattern: type === "shared" || type === "app" ? `src/${type}` : `src/${type}/*`,
      })),
    },
    rules: {
      "boundaries/no-unknown-files": "error",
      "boundaries/dependencies": ["error", {
        default: "disallow",
        policies: layers.slice(1).map((type, index) => ({
          from: { element: { type } },
          allow: [
            { to: { element: { type: "shared" } } },
            ...(index === 0 ? [] : [{
              to: { element: { types: layers.slice(1, index + 1), fileInternalPath: publicEntry } },
            }]),
          ],
        })),
      }],
    },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts"]),
]);
