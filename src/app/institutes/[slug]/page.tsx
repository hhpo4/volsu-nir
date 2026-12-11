import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdmissionsData } from "@/entities/admissions/index.server";
import { institutes } from "@/entities/area";
import { InstitutePage } from "@/pages/InstitutePage";
import { ROUTES, SECTION_IDS } from "@/shared/config";
import { ButtonLink } from "@/shared/ui/Button";
import { RouteStatus } from "@/shared/ui/RouteStatus";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(institutes).map(({ slug }) => ({ slug }));
}

async function getInstitute({ params }: Props) {
  const { slug } = await params;
  const entry = Object.entries(institutes).find(([, item]) => item.slug === slug);
  if (!entry) notFound();
  const [id, institute] = entry;
  return { id, ...institute };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, slug } = await getInstitute(props);
  if (slug === "imit") return { title: `${name} — ВолГУ` };
  return { title: name, robots: { index: false } };
}

export default async function Page(props: Props) {
  const institute = await getInstitute(props);
  if (institute.slug === "imit") {
    return <InstitutePage institute={institute} data={getAdmissionsData()} />;
  }
  const group = SECTION_IDS.instituteGroup(institute.slug);
  return (
    <RouteStatus title={institute.name} description="Страница этого института готовится.">
      <ButtonLink href={`${ROUTES.navigator}?view=all&group=institute#${group}`}>К каталогу</ButtonLink>
    </RouteStatus>
  );
}
