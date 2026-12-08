import type { Fetcher } from "./http.ts";

/** One recorded robots.txt outcome. A missing file is a fact, not a permit. */
export type RobotsOutcome =
  | { readonly kind: "absent"; readonly status: number; readonly reason: string }
  | { readonly kind: "allow"; readonly status: number }
  | { readonly kind: "deny"; readonly status: number }
  | { readonly kind: "unavailable"; readonly status: number | null; readonly reason: string };

interface Rule {
  readonly allow: boolean;
  readonly pattern: string;
}

const USER_AGENT_TOKEN = "directapplybot";

function toRule(line: string): Rule | null {
  const match = /^(allow|disallow)\s*:\s*(.*)$/i.exec(line.trim());
  if (!match) return null;
  const pattern = (match[2] ?? "").replace(/#.*$/, "").trim();
  return { allow: (match[1] ?? "").toLowerCase() === "allow", pattern };
}

/**
 * Parses robots.txt and returns the allow/deny rules that apply to our token,
 * following RFC 9309 group selection: the record naming our agent, otherwise
 * the wildcard record. Empty patterns are ignored.
 */
export function parseRobots(text: string): { rules: readonly Rule[]; matchedAgent: boolean } {
  const groups: { agents: string[]; rules: Rule[] }[] = [];
  let current: { agents: string[]; rules: Rule[] } | undefined;
  let lastWasAgent = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (line === "") continue;

    const separator = line.indexOf(":");
    if (separator < 0) continue;

    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (field === "user-agent") {
      if (!lastWasAgent || !current) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }

    lastWasAgent = false;

    if (!current) continue;

    if (field === "allow" || field === "disallow") {
      const rule = toRule(`${field}: ${value}`);
      if (rule && rule.pattern.length > 0) current.rules.push(rule);
    }
  }

  const forAgent = groups.filter((group) =>
    group.agents.some((agent) => agent.includes(USER_AGENT_TOKEN)),
  );
  const selected =
    forAgent.length > 0
      ? forAgent
      : groups.filter((group) => group.agents.includes("*"));

  return {
    rules: selected.flatMap((group) => group.rules),
    matchedAgent: forAgent.length > 0,
  };
}

function matches(pattern: string, pathname: string): boolean {
  if (pattern === "/") return true;

  const anchored = pattern.endsWith("$");
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const source = body
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");

  return new RegExp(`^${source}${anchored ? "$" : ""}`).test(pathname);
}

/** Returns the rule that applies to `pathname`: longest match wins, Allow wins ties. */
export function evaluateRobots(
  rules: readonly Rule[],
  pathname: string,
): "allow" | "deny" {
  let winner: { allow: boolean; length: number } | undefined;

  for (const rule of rules) {
    if (!matches(rule.pattern, pathname)) continue;
    const length = rule.pattern.length;
    if (!winner || length > winner.length || (length === winner.length && rule.allow)) {
      winner = { allow: rule.allow, length };
    }
  }

  return winner?.allow === false ? "deny" : "allow";
}

/**
 * Checks robots.txt for the host of `url`, exactly once per run. A missing file
 * (any 4xx except 408/429) is recorded as "absent" and grants nothing beyond
 * the standard reading that there are no published rules; a 5xx, a timeout or a
 * rate limit is "unavailable" and blocks the host for this run.
 */
export async function checkRobots(
  fetcher: Fetcher,
  url: string,
  cache: Map<string, RobotsOutcome>,
): Promise<RobotsOutcome> {
  const target = new URL(url);
  const cached = cache.get(target.host);
  if (cached) return cached;

  const robotsUrl = `${target.origin}/robots.txt`;
  let response;

  try {
    response = await fetcher.get(robotsUrl, { accept: "text/plain" });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const outcome: RobotsOutcome = { kind: "unavailable", status: null, reason };
    cache.set(target.host, outcome);
    return outcome;
  }

  const status = response.status;
  let outcome: RobotsOutcome;

  if (status >= 200 && status < 300) {
    const { rules } = parseRobots(response.body);
    const decision = evaluateRobots(rules, target.pathname);
    outcome = decision === "allow" ? { kind: "allow", status } : { kind: "deny", status };
  } else if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
    outcome = { kind: "absent", status, reason: "robots.txt not served" };
  } else {
    outcome = {
      kind: "unavailable",
      status,
      reason: `robots.txt answered ${status}` ,
    };
  }

  cache.set(target.host, outcome);
  return outcome;
}
