"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

import { cn } from "@directapply/ui";

import {
  DEFAULT_SUGGESTION_LIMIT,
  EXPANDED_SUGGESTION_LIMIT,
  type SuggestionOption,
} from "@/lib/jobs/typeahead";

type TypeaheadFieldProps = {
  label: string;
  placeholder: string;
  name: string;
  selectedName?: string;
  getOptions: (query: string) => SuggestionOption[];
  selected: readonly string[];
  resolveLabel: (value: string) => string;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  emptyLabel?: string;
  className?: string;
};

export function TypeaheadField({
  label,
  placeholder,
  name,
  selectedName = name,
  getOptions,
  selected,
  resolveLabel,
  onAdd,
  onRemove,
  query: controlledQuery,
  onQueryChange,
  emptyLabel = "No matches.",
  className,
}: TypeaheadFieldProps) {
  const generatedId = useId();
  const baseId = `typeahead-${generatedId.replace(/:/g, "")}`;
  const listId = `${baseId}-listbox`;
  const [internalQuery, setInternalQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showAll, setShowAll] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const query = controlledQuery ?? internalQuery;
  const options = getOptions(query);
  const limit = showAll ? EXPANDED_SUGGESTION_LIMIT : DEFAULT_SUGGESTION_LIMIT;
  const visibleOptions = options.slice(0, limit);
  const activeOption = visibleOptions[activeIndex];

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const element = document.getElementById(`${baseId}-option-${activeIndex}`);
    element?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, baseId, open]);

  function changeQuery(next: string) {
    if (onQueryChange) {
      onQueryChange(next);
    } else {
      setInternalQuery(next);
    }
    setOpen(true);
    setActiveIndex(-1);
    setShowAll(false);
  }

  function select(value: string) {
    onAdd(value);
    changeQuery("");
    setOpen(false);
    setActiveIndex(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) =>
        Math.min(index + 1, Math.max(0, visibleOptions.length - 1)),
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Home" && open) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === "End" && open) {
      event.preventDefault();
      setActiveIndex(Math.max(0, visibleOptions.length - 1));
      return;
    }
    if (event.key === "Enter" && open && activeOption) {
      event.preventDefault();
      select(activeOption.value);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={cn("relative mt-1.5", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      {selected.length > 0 ? (
        <ul className="mb-1.5 flex flex-wrap gap-1" aria-label={`Selected ${label}`}>
          {selected.map((value) => (
            <li key={value}>
              <span className="inline-flex h-7 max-w-full items-center gap-1 rounded-full border border-brand/20 bg-brand-soft pr-1 pl-2.5 text-[11px] font-medium text-brand-strong">
                <input type="hidden" name={selectedName} value={value} />
                <span className="truncate">{resolveLabel(value)}</span>
                <button
                  type="button"
                  data-js-only
                  onClick={() => onRemove(value)}
                  aria-label={`Remove ${resolveLabel(value)}`}
                  className="grid size-5 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-soft/65"
          aria-hidden="true"
        />
        <input
          id={baseId}
          name={name}
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && activeOption
              ? `${baseId}-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-7 w-full rounded-lg border border-line bg-white pr-8 pl-8 text-[11.5px] text-ink shadow-[inset_0_1px_0_rgba(10,18,34,0.02)] transition-[border-color,box-shadow] placeholder:text-ink-soft/65 focus:border-brand/35 focus:ring-4 focus:ring-ring/20 focus:outline-none"
        />
        <button
          type="button"
          data-js-only
          tabIndex={-1}
          onClick={() => {
            setOpen((value) => !value);
            setShowAll(false);
          }}
          aria-label={open ? `Close ${label} suggestions` : `Open ${label} suggestions`}
          className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <ChevronDown
            className={cn("size-3.5 transition-transform", open && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      </div>

      {open ? (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute z-40 mt-1.5 max-h-[280px] w-full overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_18px_40px_-20px_rgba(10,18,34,0.35)]"
        >
          {visibleOptions.length === 0 ? (
            <p className="px-2.5 py-3 text-[11.5px] text-ink-soft">{emptyLabel}</p>
          ) : (
            visibleOptions.map((option, index) => {
              const previous = visibleOptions[index - 1];
              const showGroup = option.group && option.group !== previous?.group;
              return (
                <div key={`${option.group ?? "all"}-${option.value}`}>
                  {showGroup ? (
                    <p className="px-2.5 pt-2 pb-1 text-[9px] font-semibold tracking-[0.13em] text-ink-soft/70 uppercase">
                      {option.group}
                    </p>
                  ) : null}
                  <button
                    id={`${baseId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={selected.includes(option.value)}
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => select(option.value)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11.5px] transition-colors",
                      activeIndex === index
                        ? "bg-brand-soft text-brand-strong"
                        : "text-ink hover:bg-surface",
                    )}
                  >
                    {option.meta ? (
                      <span aria-hidden="true" className="w-4 shrink-0 text-center text-[11px]">
                        {option.meta}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {selected.includes(option.value) ? (
                      <Check
                        className="size-3 shrink-0 text-brand-strong"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="shrink-0 text-[9.5px] font-semibold text-ink-soft/70 tabular-nums">
                      {option.count}
                    </span>
                  </button>
                </div>
              );
            })
          )}
          {options.length > DEFAULT_SUGGESTION_LIMIT && !showAll ? (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setShowAll(true)}
              className="mt-1 flex w-full items-center justify-between rounded-lg border-t border-line/70 px-2.5 py-2 text-[10.5px] font-semibold text-brand-strong transition-colors hover:bg-brand-soft"
            >
              <span>Show more</span>
              <span className="text-[9px] font-medium text-ink-soft">
                {Math.min(EXPANDED_SUGGESTION_LIMIT, options.length)} of {options.length}
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}