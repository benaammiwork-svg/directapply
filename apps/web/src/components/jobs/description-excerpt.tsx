"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@directapply/ui";

import { getDescriptionExcerpt } from "@/lib/jobs/excerpt";

type DescriptionExcerptProps = {
  text: string | null;
  id: string;
};

export function DescriptionExcerpt({ text, id }: DescriptionExcerptProps) {
  const description = getDescriptionExcerpt(text);
  const [expanded, setExpanded] = useState(false);

  if (!description) return null;

  const body = expanded ? description.fullText : description.excerpt;

  return (
    <div>
      <p
        id={id}
        className="text-[12px] leading-[1.65] text-pretty text-ink-soft"
      >
        {body}
      </p>
      {description.truncated ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="mt-1.5 inline-flex items-center gap-1 rounded-md text-[11px] font-semibold text-brand-strong transition-colors hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          {expanded ? "Show less" : "Read more"}
          <ChevronDown
            className={cn(
              "size-3 transition-transform duration-200 motion-reduce:transition-none",
              expanded && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      ) : null}
    </div>
  );
}
