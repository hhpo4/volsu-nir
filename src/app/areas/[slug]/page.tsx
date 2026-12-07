import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { areas } from "@/entities/area/index.server";
import { AreaPage } from "@/pages/AreaPage";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import { RouteStatus } from "@/shared/ui/RouteStatus";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return areas.map(({ slug }) => ({ slug }));
}

async function getArea({ params }: Props) {
  const { slug } = await params;
  const area = areas.find((item) => item.slug === slug);
  if (!area) notFound();
  return area;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const area = await getArea(props);
  if (area.page) return { title: `${area.name} в ВолГУ` };
  return { title: area.name, robots: { index: false } };
}

export default async function Page(props: Props) {
  const area = await getArea(props);
  if (area.page) {
    return <AreaPage area={area} data={getAdmissionsData()} />;
  }
  const group = SECTION_IDS.areaGroup(area.slug);
  return (
    <RouteStatus title={area.name} description="Страница этой области готовится.">
      <ButtonLink href={`${ROUTES.navigator}?view=all#${group}`}>К каталогу</ButtonLink>
    </RouteStatus>
  );
}
