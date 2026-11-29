import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { areas } from "@/entities/area/index.server";
import { ANCHORS, ROUTES } from "@/shared/config";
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
  const { name } = await getArea(props);
  return { title: name, robots: { index: false } };
}

export default async function Page(props: Props) {
  const { name } = await getArea(props);
  return (
    <RouteStatus title={name} description="Страница этой области готовится.">
      <ButtonLink href={`${ROUTES.home}${ANCHORS.areas}`}>К областям обучения</ButtonLink>
    </RouteStatus>
  );
}
