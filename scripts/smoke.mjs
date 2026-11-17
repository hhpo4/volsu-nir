import assert from "node:assert/strict";

const base = process.env.VITRINA_URL ?? "http://127.0.0.1:3000";
const revision = process.env.SOURCE_REVISION;
assert.match(revision ?? "", /^[a-f0-9]{40}$/);

async function page(path, status, text) {
  const response = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get("x-vitrina-revision"), revision, path);
  const html = await response.text();
  assert.ok(html.includes(text), `${path}: ${text}`);
  return html;
}

const catalog = await page("/", 200, "Направления обучения");
assert.ok(catalog.includes('href="/directions/program-engineering"'));
const direction = await page("/directions/program-engineering", 200, "Программная инженерия");
assert.ok(direction.includes('href="/"'));
assert.ok(direction.includes("https://postupi.volsu.ru/program-engineering"));
await page("/directions/unknown", 404, "Страница не найдена");
await page("/unknown", 404, "Страница не найдена");

const assets = [...new Set([...catalog.matchAll(/(?:src|href)="([^" ]*\/_next\/static\/[^" ]+)"/g)].map((m) => m[1]))];
assert.ok(assets.length > 0, "Static assets are present");
for (const asset of assets) {
  const response = await fetch(new URL(asset.replaceAll("&amp;", "&"), base), {
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, 200, asset);
  await response.arrayBuffer();
}
console.log(`Smoke passed: routes, 404, ${assets.length} assets, revision ${revision}`);
