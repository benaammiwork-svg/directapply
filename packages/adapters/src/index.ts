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
}
