import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { parseScoresParam } from "@/entities/admissions";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { NavigatorPage } from "@/pages/NavigatorPage";
import { ROUTES } from "@/shared/config";

export const metadata: Metadata = {
  title: "Направления и ЕГЭ-калькулятор",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string | string[];
    scores?: string | string[];
    track?: string | string[];
  }>;
}) {
  const { tab, scores, track } = await searchParams;
  if (tab === "college") redirect(ROUTES.byDiploma);
  if (tab === "special") redirect(ROUTES.special);
  return (
    <NavigatorPage
      mode="ege"
      data={getAdmissionsData()}
      prefilledScores={parseScoresParam(scores)}
      explicitEge={track === "ege"}
    />
  );
}
