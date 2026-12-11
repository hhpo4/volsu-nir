import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { areaDirectory } from "@/entities/area";
import { getDirectionBySlug, getDirections } from "@/entities/direction";
import { DirectionPage } from "@/pages/DirectionPage";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import { RouteStatus } from "@/shared/ui/RouteStatus";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = new Set([
    ...getDirections().map(({ slug }) => slug),
    ...getAdmissionsData().directions.map(({ slug }) => slug),
  ]);
  return [...slugs].map((slug) => ({ slug }));
}

async function getPage({ params }: Props) {
  const { slug } = await params;
  const direction = getDirectionBySlug(slug);
  const admission = getAdmissionsData().directions.find((item) => item.slug === slug);
  if (direction) return { direction, admission };
  if (!admission) notFound();
  return { admission };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await getPage(props);
  if (page.direction) return { title: `${page.direction.name} — ВолГУ` };
  return { title: page.admission.name, robots: { index: false } };
}

export default async function Page(props: Props) {
  const page = await getPage(props);
  if (page.direction) {
    const areaName = page.admission?.area;
    const area = areaDirectory.find((item) => item.name === areaName);
    return (
      <DirectionPage
        direction={page.direction}
        admission={page.admission}
        area={area ? { slug: area.slug, name: area.name } : undefined}
        data={getAdmissionsData()}
      />
    );
  }
  const { name, area } = page.admission;
  const areaSlug = areaDirectory.find((item) => item.name === area)?.slug;
  const group = areaSlug ? SECTION_IDS.areaGroup(areaSlug) : SECTION_IDS.results;
  return (
    <RouteStatus title={name} description="Страница этого направления готовится.">
      <ButtonLink href={`${ROUTES.navigator}?view=all#${group}`}>К каталогу</ButtonLink>
    </RouteStatus>
  );
}
