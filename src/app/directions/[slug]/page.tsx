import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDirectionBySlug, getDirections } from "@/entities/direction";
import { DirectionPage } from "@/pages/DirectionPage";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getDirections().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const direction = getDirectionBySlug(slug);
  if (!direction) notFound();
  return { title: direction.name };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const direction = getDirectionBySlug(slug);
  if (!direction) notFound();
  return <DirectionPage direction={direction} />;
}
