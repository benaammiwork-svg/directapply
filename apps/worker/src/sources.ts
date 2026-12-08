import { z } from "zod";

/**
 * Approved sources for the first real ingestion (Phase 03.1).
 *
 * Only a source listed here is ever fetched. Notion and Ramp are Ashby-based
 * and remain pending confirmation that the employer opted in to a partner
 * feed, so there is no Ashby entry and nothing to fetch for them.
 */
export const sourceSchema = z.object({
  /** CLI identifier for `sync --source <slug>`. */
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** companies.slug; the employer is created unverified. */
  companySlug: z.string().regex(/^[a-z0-9-]+$/),
  /** Display name recorded on the companies row. */
  companyName: z.string().trim().min(1),
  /** Adapter id, e.g. "lever". */
  ats: z.string().regex(/^[a-z0-9-]+$/),
  /** The board token the ATS API expects in its path. */
  boardToken: z.string().trim().min(1),
  /**
   * Public board URL as given by the vendor. For Lever this is also the
   * board token used in the API path; taken from the vendor documentation.
   */
  careersUrl: z.url({ protocol: /^https$/ }),
  /** Default page size for a paged list request, when the adapter paginates. */
  pageSize: z.number().int().positive().optional(),
});

export type SourceConfig = z.infer<typeof sourceSchema>;

export const SOURCES: readonly SourceConfig[] = z
  .array(sourceSchema)
  .parse([
    {
      slug: "spotify",
      companySlug: "spotify",
      companyName: "Spotify",
      ats: "lever",
      boardToken: "spotify",
      careersUrl: "https://jobs.lever.co/spotify",
      pageSize: 100,
    },
  ]);

export function findSource(slug: string): SourceConfig | undefined {
  return SOURCES.find((source) => source.slug === slug);
}
