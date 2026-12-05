import { cn } from "@directapply/ui";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-balance text-[1.85rem] leading-[1.12] font-semibold tracking-[-0.03em] text-ink sm:text-[2.35rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-pretty text-[14.5px] leading-7 text-ink-soft">
          {description}
        </p>
      ) : null}
    </div>
  );
}
