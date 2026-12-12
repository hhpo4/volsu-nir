"use client";

import { useAdmissionState } from "@/entities/admissions";
import { SECTION_IDS } from "@/shared/config";
import { SpecialCategories } from "./SpecialCategories";

export function InternalSpecialCategories({ className }: { className?: string }) {
  const { track = "ege" } = useAdmissionState();
  if (track !== "internal") return null;

  return (
    <div id={SECTION_IDS.special} className={className}>
      <SpecialCategories />
    </div>
  );
}
