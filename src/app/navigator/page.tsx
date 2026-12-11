import { redirect } from "next/navigation";
import { ROUTES } from "@/shared/config";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  if (params.tab === "college") redirect(ROUTES.byDiploma);
  if (params.tab === "special") redirect(ROUTES.special);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") query.set(key, value);
    else if (Array.isArray(value)) value.forEach((v) => query.append(key, v));
  }
  const qs = query.toString();
  redirect(qs ? `${ROUTES.navigator}?${qs}` : ROUTES.navigator);
}
