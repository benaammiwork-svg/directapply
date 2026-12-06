"use client";

import { useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";

import { suggestCountries, type CountrySuggestion } from "@/lib/countries";
import type { FacetCount } from "@/lib/jobs/filter";
import { getCountryInfo } from "@/lib/jobs/taxonomy";

type CountryFilterProps = {
  countries: FacetCount<string>[];
  selected: string[];
  onToggle: (code: string) => void;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildNoJsCountryList(
  countries: readonly FacetCount<string>[],
  selected: readonly string[],
): string {
  const items = countries
    .map((country) => {
      const info = getCountryInfo(country.value);
      const checked = selected.includes(country.value);
      return [
        '<li style="list-style:none"><label style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:12px">',
        `<input type="checkbox" name="country" value="${escapeHtml(country.value)}"${checked ? " checked" : ""} style="width:14px;height:14px;accent-color:#1d4ed8">`,
        info.flag
          ? `<span aria-hidden="true">${escapeHtml(info.flag)}</span>`
          : "",
        `<span style="flex:1">${escapeHtml(info.name)}</span>`,
        `<span style="font-size:9.5px;color:#64748b">${escapeHtml(info.code)}</span>`,
        `<span style="min-width:20px;text-align:center;border-radius:999px;background:#f1f5f9;padding:1px 6px;font-size:10px;font-weight:600;color:#475569">${country.count}</span>`,
        "</label></li>",
      ].join("");
    })
    .join("");

  return [
    "<style>#country-filter-search,[data-country-js]{display:none !important}</style>",
    '<ul style="margin-top:8px;display:grid;gap:2px;list-style:none;padding:0;max-height:248px;overflow:auto">',
    items,
    "</ul>",
  ].join("");
}

export function CountryFilter({
  countries,
  selected,
  onToggle,
}: CountryFilterProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const counts = useMemo(
    () => new Map(countries.map((country) => [country.value, country.count])),
    [countries],
  );
  const visible = useMemo(
    () => suggestCountries(query, counts),
    [query, counts],
  );
  const activeCountry = visible[activeIndex];
  const activeId = activeCountry
    ? `country-option-${activeCountry.code}`
    : undefined;

  function moveActive(nextIndex: number) {
    if (visible.length === 0) {
      setActiveIndex(-1);
      return;
    }

    setActiveIndex(Math.max(0, Math.min(nextIndex, visible.length - 1)));
  }

  return (
    <div className="mt-3">
      <noscript
        dangerouslySetInnerHTML={{
          __html: buildNoJsCountryList(countries, selected),
        }}
      />
      <label htmlFor="country-filter-search" className="sr-only">
        Search countries
      </label>
      <input
        ref={inputRef}
        id="country-filter-search"
        type="search"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded="true"
        aria-controls="country-filter-list"
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        placeholder="Search all countries"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            moveActive(activeIndex + 1);
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            moveActive(activeIndex - 1);
          }
          if (event.key === "Home") {
            event.preventDefault();
            moveActive(0);
          }
          if (event.key === "End") {
            event.preventDefault();
            moveActive(visible.length - 1);
          }
          if (event.key === "Escape") {
            event.preventDefault();
            setQuery("");
            setActiveIndex(-1);
          }
          if (event.key === "Enter") {
            event.preventDefault();
            const target = activeCountry ?? visible[0];
            if (target) onToggle(target.code);
          }
        }}
        className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[12px] text-ink shadow-[inset_0_1px_0_rgba(10,18,34,0.02)] transition-[border-color,box-shadow] placeholder:text-ink-soft/70 focus:border-brand/30 focus:ring-4 focus:ring-ring/20 focus:outline-none"
        data-country-js
      />
      <ul
        id="country-filter-list"
        role="listbox"
        aria-multiselectable="true"
        aria-label="Countries"
        className="mt-2 max-h-52 space-y-0.5 overflow-y-auto pr-1"
        data-country-js
      >
        {visible.map((country: CountrySuggestion, index: number) => {
          const info = getCountryInfo(country.code);
          const checked = selected.includes(country.code);
          const active = activeCountry?.code === country.code;

          return (
            <li
              key={country.code}
              id={`country-option-${country.code}`}
              role="option"
              aria-selected={checked}
              onClick={() => onToggle(country.code)}
              onMouseEnter={() => setActiveIndex(index)}
              className={
                active
                  ? "flex cursor-pointer items-center gap-2 rounded-lg bg-brand-soft/70 px-2 py-1.5 text-[12px] text-ink"
                  : "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-ink transition-colors hover:bg-surface"
              }
            >
              <span
                aria-hidden="true"
                className={
                  checked
                    ? "grid size-3.5 shrink-0 place-items-center rounded-[4px] border border-brand-strong bg-brand-strong text-white"
                    : "grid size-3.5 shrink-0 place-items-center rounded-[4px] border border-line bg-white"
                }
              >
                {checked ? <Check className="size-2.5" strokeWidth={3} /> : null}
              </span>
              {info.flag ? (
                <span aria-hidden="true" className="text-[13px] leading-none">
                  {info.flag}
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">{country.name}</span>
              <span className="text-[9.5px] font-medium tracking-[0.05em] text-ink-soft/70">
                {info.code}
              </span>
              <span className="inline-flex min-w-5 justify-center rounded-full bg-surface px-1.5 text-[10px] font-semibold text-ink-soft tabular-nums">
                {country.count}
              </span>
            </li>
          );
        })}
        {visible.length === 0 ? (
          <li className="px-2 py-3 text-[11.5px] text-ink-soft">
            No countries match &ldquo;{query.trim()}&rdquo;.
          </li>
        ) : null}
      </ul>
      <p className="mt-2 text-[10.5px] leading-4 text-ink-soft/80">
        Choose any country. Roles must list at least one selected country.
      </p>
    </div>
  );
}
