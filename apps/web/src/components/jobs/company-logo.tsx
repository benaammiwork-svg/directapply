import Image from "next/image";
import { cn } from "@directapply/ui";

import { getCompanyLogoPath } from "@/lib/jobs/company-logos";

import { getMonogramInitials, getMonogramTone } from "./job-view";

type CompanyLogoProps = {
  name: string;
  slug: string | null;
  size?: "row" | "panel";
};

export function CompanyLogo({ name, slug, size = "row" }: CompanyLogoProps) {
  const logoPath = getCompanyLogoPath(slug);
  const tileClass = cn(
    "grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line/80 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
    size === "row" ? "size-11" : "size-14 rounded-2xl",
  );

  if (logoPath) {
    return (
      <span className={tileClass}>
        <Image
          src={logoPath}
          alt=""
          width={64}
          height={64}
          unoptimized
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        tileClass,
        "text-[12.5px] font-semibold tracking-[-0.02em]",
        size === "panel" && "text-lg tracking-[-0.03em]",
        getMonogramTone(name),
      )}
    >
      {getMonogramInitials(name)}
    </span>
  );
}
