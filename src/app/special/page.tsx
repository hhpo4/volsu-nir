import type { Metadata } from "next";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { NavigatorPage } from "@/pages/NavigatorPage";

export const metadata: Metadata = {
  title: "Особые категории",
};

export default function Page() {
  return <NavigatorPage mode="special" data={getAdmissionsData()} />;
}
