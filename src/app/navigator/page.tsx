import type { Metadata } from "next";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import { RouteStatus } from "@/shared/ui/RouteStatus";

export const metadata: Metadata = {
  title: "ЕГЭ-калькулятор",
  robots: { index: false },
};

export default function Page() {
  return (
    <RouteStatus id={SECTION_IDS.results} title="ЕГЭ-калькулятор" description="Навигатор по направлениям готовится к запуску.">
      <ButtonLink href={ROUTES.home}>На главную</ButtonLink>
    </RouteStatus>
  );
}
