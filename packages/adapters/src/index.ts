/**
 * ATS adapter contracts (Phase 00, section E.3).
 *
 * These interfaces describe boundaries only. Implementations, HTTP clients,
 * and ATS-specific payload types belong in later tickets.
 */

export interface AtsDetectionContext {
  /** Careers page or job URL being evaluated. */
  readonly url: string;
  /** Optional already-fetched HTML for adapters that detect via markup. */
  readonly html?: string;
}

export interface AtsListRequestContext {
  /** Board or tenant URL the adapter reads from. */
  readonly url: string;
  /** Optional pagination cursor supplied by a previous list page. */
  readonly cursor?: string;
}

export interface AtsListRequest {
  readonly url: string;
  readonly method: "GET" | "POST";
  readonly headers?: Readonly<Record<string, string>>;
  /** Request body, left opaque until an implementation exists. */
  readonly body?: unknown;
}

export interface AtsListResult {
  /** Opaque job payloads; parsing into domain types happens elsewhere. */
  readonly jobs: readonly unknown[];
  /** Cursor for the next page when the board paginates. */
  readonly nextCursor?: string;
}

export interface AtsAdapterCapabilities {
  /** Whether the adapter exposes a per-job detail request. */
  readonly detail: boolean;
  readonly pagination: "none" | "cursor" | "page";
}

export interface AtsAdapter {
  /** Stable adapter identifier, for example `greenhouse`. */
  readonly id: string;
  /** Returns true when this adapter owns the given careers page or ATS URL. */
  detect(context: AtsDetectionContext): boolean;
  /** Builds the list request for a board, without performing it. */
  buildListRequest(context: AtsListRequestContext): AtsListRequest;
  /** Extracts opaque job payloads from an ATS list response. */
  parseList(payload: unknown): AtsListResult;
  /** Extracts a single opaque job payload when the adapter supports detail. */
  parseDetail?(payload: unknown): unknown;
  readonly capabilities: AtsAdapterCapabilities;
  /**
   * Validates and maps a whole list response into rows that may be stored.
   * Optional so the contract above stays unchanged for existing callers.
   * Implementations never throw on a malformed payload: every rejected job is
   * reported in the rejected list, and a caller must abandon the sync when
   * that list is not empty.
   */
  normalizeList?(payload: unknown): AtsNormalizedResult;
}

/**
 * A job field the store accepts. postedAt is the publication date the source
 * itself reports, or null when the source reports none for this listing;
 * callers must never fill it from observation time.
 */
export interface AtsNormalizedJob {
  readonly externalId: string;
  readonly title: string;
  /** Exact https apply URL as given by the source. */
  readonly applyUrl: string;
  readonly locationRaw: string | null;
  readonly remoteScope: AtsRemoteScope;
  readonly employmentType: AtsEmploymentType;
  /** ISO 8601 timestamp published by the source, or null. */
  readonly postedAt: string | null;
  /**
   * Plain-text description excerpt exactly as the source published it, capped
   * and cut at a word boundary. Never HTML, never rewritten.
   */
  readonly description: string | null;
}

export type AtsRemoteScope =
  | "worldwide"
  | "region"
  | "country"
  | "hybrid"
  | "onsite"
  | "unknown";

export type AtsEmploymentType =
  | "full_time"
  | "part_time"
  | "internship"
  | "freelance"
  | "unknown";

/** One job that failed validation, reported instead of silently dropped. */
export interface AtsRejectedJob {
  /** Source identifier when it could be read, otherwise null. */
  readonly externalId: string | null;
  /** Zero-based position in the source list. */
  readonly index: number;
  readonly issues: readonly string[];
}

export interface AtsNormalizedResult {
  readonly jobs: readonly AtsNormalizedJob[];
  readonly rejected: readonly AtsRejectedJob[];
}

/** Implemented adapters, by `AtsAdapter.id`. */
export { leverAdapter, normalizeLeverList } from "./lever.ts";
