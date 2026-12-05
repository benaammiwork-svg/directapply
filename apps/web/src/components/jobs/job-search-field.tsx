"use client";

import { useRef } from "react";

import { MAX_SEARCH_LENGTH } from "./job-query";

type JobSearchFieldProps = {
  defaultValue: string;
};

export function JobSearchField({ defaultValue }: JobSearchFieldProps) {
  const lastSubmittedValue = useRef(defaultValue);

  return (
    <input
      id="job-search"
      name="q"
      type="search"
      defaultValue={defaultValue}
      maxLength={MAX_SEARCH_LENGTH}
      autoComplete="off"
      enterKeyHint="search"
      aria-describedby="job-search-hint"
      className="h-11 w-full rounded-xl border border-line bg-white pr-10 pl-9 text-[13.5px] text-ink shadow-[0_1px_2px_rgba(10,18,34,0.025)] transition-[border-color,box-shadow] placeholder:text-ink-soft/70 focus-visible:border-brand/35 focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      onBlur={(event) => {
        const input = event.currentTarget;
        const form = input.form;
        if (!form) return;

        const nextValue = input.value.trim();
        if (nextValue === lastSubmittedValue.current.trim()) return;

        const related = event.relatedTarget;
        if (related instanceof HTMLElement) {
          if (form.contains(related) || related.closest("[data-skip-search]")) {
            return;
          }
        }

        lastSubmittedValue.current = input.value;
        const submitter = form.querySelector<HTMLButtonElement>(
          "[data-search-submit]",
        );
        form.requestSubmit(submitter ?? undefined);
      }}
    />
  );
}
