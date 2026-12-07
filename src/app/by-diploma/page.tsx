import type { Metadata } from "next";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { NavigatorPage } from "@/pages/NavigatorPage";

export const metadata: Metadata = {
  title: "После колледжа или вуза",
};

export default function Page() {
  return <NavigatorPage mode="by-diploma" data={getAdmissionsData()} />;
}
