/** Shared HTTP policy for every outgoing request the worker makes. */

export const USER_AGENT = "DirectApplyBot/0.1 (+https://REPLACE-WITH-YOUR-URL)";

/** Lever publishes "Crawl-delay: 1" for api.lever.co; we never go below it. */
export const MIN_REQUEST_SPACING_MS = 1_000;

export interface Clock {
  now(): number;
  /** Resolves once at least `ms` have elapsed. */
  wait(ms: number): Promise<void>;
}

export const systemClock: Clock = {
  now: () => Date.now(),
  wait: (ms) => new Promise<void>((resolve) => { setTimeout(resolve, ms); }),
};

/**
 * One request at a time per host, spaced by at least MIN_REQUEST_SPACING_MS.
 * The spacing is reserved before the previous request finishes, so two calls
 * in flight can never start closer together than the delay.
 */
export class HostRateLimiter {
  private readonly nextAllowedAt = new Map<string, number>();

  private readonly clock: Clock;
  private readonly spacingMs: number;

  constructor(clock: Clock, spacingMs: number = MIN_REQUEST_SPACING_MS) {
    this.clock = clock;
    this.spacingMs = spacingMs;
  }

  async acquire(host: string): Promise<void> {
    const now = this.clock.now();
    const at = Math.max(now, this.nextAllowedAt.get(host) ?? now);
    this.nextAllowedAt.set(host, at + this.spacingMs);
    const delay = at - now;
    if (delay > 0) await this.clock.wait(delay);
  }
}

export interface FetchedResponse {
  readonly status: number;
  readonly body: string;
  readonly headers: Readonly<Record<string, string>>;
  /** Final URL after redirects, or the requested URL when none happened. */
  readonly finalUrl: string;
}

export interface Fetcher {
  get(url: string, init?: { accept?: string; timeoutMs?: number }): Promise<FetchedResponse>;
}

function headersToRecord(headers: Headers): Record<string, string> {
  const record: Record<string, string> = {};
  headers.forEach((value, key) => {
    record[key.toLowerCase()] = value;
  });
  return record;
}

/**
 * Native fetch with the project user agent, per-host pacing and a timeout.
 * Rate limits, logins, CAPTCHAs and bot checks are never bypassed: a non-2xx
 * response is returned as-is and the caller decides to fail.
 */
export function createFetcher(
  limiter: HostRateLimiter,
  defaultTimeoutMs = 90_000,
): Fetcher {
  return {
    async get(url, init) {
      const target = new URL(url);
      await limiter.acquire(target.host);

      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "user-agent": USER_AGENT,
          accept: init?.accept ?? "application/json",
        },
        signal: AbortSignal.timeout(init?.timeoutMs ?? defaultTimeoutMs),
      });

      return {
        status: response.status,
        body: await response.text(),
        headers: headersToRecord(response.headers),
        finalUrl: response.url || url,
      };
    },
  };
}
