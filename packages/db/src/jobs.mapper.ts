import type { Database } from "./database.types";

export type RemoteScope =
  | "worldwide"
  | "region"
  | "country"
  | "hybrid"
  | "onsite"
  | "unknown";

export const REMOTE_SCOPE_LABELS: Record<RemoteScope, string> = {
  worldwide: "Worldwide",
  region: "Region-specific",
  country: "Country-specific",
  hybrid: "Hybrid",
  onsite: "On-site",
  unknown: "Not specified",
};

export type JobListRow = Pick<
  Database["public"]["Tables"]["jobs"]["Row"],
  | "id"
  | "title"
  | "company_id"
  | "apply_url"
  | "location_raw"
  | "remote_scope"
  | "first_seen_at"
>;

export type CompanyNameRow = Pick<
  Database["public"]["Tables"]["companies"]["Row"],
  "id" | "name"
>;

export type JobListItem = {
  id: string;
  title: string;
  companyName: string;
  remoteScope: RemoteScope;
  remoteScopeLabel: string;
  locationRaw: string | null;
  applyUrl: string | null;
};

export function isRemoteScope(value: string): value is RemoteScope {
  return Object.hasOwn(REMOTE_SCOPE_LABELS, value);
}

export function getRemoteScopeLabel(value: string): string {
  return isRemoteScope(value) ? REMOTE_SCOPE_LABELS[value] : REMOTE_SCOPE_LABELS.unknown;
}

/**
 * Only absolute HTTP(S) URLs may be rendered as apply links. This keeps
 * malformed or unsafe schemes out of the page even if a row is bad data.
 */
export function getSafeApplyUrl(value: string): string | null {
  const candidate = value.trim();

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

export function mapOpenJob(
  row: JobListRow,
  companyName: string,
): JobListItem {
  const remoteScope = isRemoteScope(row.remote_scope)
    ? row.remote_scope
    : "unknown";

  return {
    id: row.id,
    title: row.title,
    companyName,
    remoteScope,
    remoteScopeLabel: REMOTE_SCOPE_LABELS[remoteScope],
    locationRaw: row.location_raw?.trim() || null,
    applyUrl: getSafeApplyUrl(row.apply_url),
  };
}
