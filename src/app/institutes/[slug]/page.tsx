import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { institutes } from "@/entities/area";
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
  const institute = Object.values(institutes).find((item) => item.slug === slug);
  if (!institute) notFound();
  return institute;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name } = await getInstitute(props);
  return { title: name, robots: { index: false } };
}

export default async function Page(props: Props) {
  const { name, slug } = await getInstitute(props);
  const group = SECTION_IDS.instituteGroup(slug);
  return (
    <RouteStatus title={name} description="Страница этого института готовится.">
      <ButtonLink href={`${ROUTES.navigator}?view=all&group=institute#${group}`}>К каталогу</ButtonLink>
    </RouteStatus>
  );
}
