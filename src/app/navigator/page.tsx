import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { parseScoresParam } from "@/entities/admissions";
import { NavigatorPage } from "@/pages/NavigatorPage";
import { ROUTES } from "@/shared/config";

export const metadata: Metadata = {
  title: "ЕГЭ-калькулятор",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string | string[];
    scores?: string | string[];
  }>;
}) {
  const { tab, scores } = await searchParams;
  if (tab === "college") redirect(ROUTES.byDiploma);
  if (tab === "special") redirect(ROUTES.special);
  return (
    <NavigatorPage
      mode="ege"
      data={getAdmissionsData()}
      prefilledScores={parseScoresParam(scores)}
    />
  );
}
