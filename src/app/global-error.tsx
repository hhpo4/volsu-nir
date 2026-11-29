"use client";

import { RouteError } from "./RouteError";
import "./styles/globals.css";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="ru">
      <body>
        <title>Не удалось открыть страницу | ВолГУ</title>
        <main>
          <RouteError retry={retry} />
        </main>
      </body>
    </html>
  );
}
