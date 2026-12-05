import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

for (const [name, value] of [
  ["NEXT_PUBLIC_SUPABASE_URL", url],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", publishableKey],
  ["SUPABASE_SERVICE_ROLE_KEY", secretKey],
]) {
  if (!value) {
    console.error(`Missing required environment variable: ${name}.`);
    process.exit(1);
  }
}

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

const publishable = createClient(url, publishableKey, clientOptions);
const admin = createClient(url, secretKey, clientOptions);

const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const slug = `rls-test-${runId}`;
const fixtureName = "RLS Test Fixture";
let companyId;
let sourceId;
let openJobId;
let closedJobId;
let anonCompanyId;
let unverifiedCompanyId;
let unverifiedSourceId;
let unverifiedOpenJobId;
const invalidDomainCompanyIds = [];
let startingCounts = null;
let passed = 0;
let failed = 0;

function check(name, ok) {
  if (ok) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    console.error(`FAIL  ${name}`);
  }
}

// Denial means an actual permission/RLS error or an empty result set. A
// network or schema error must fail the assertion instead of looking secure.
function denied(result) {
  if (result.error) {
    const code = result.error.code;
    const message = result.error.message ?? "";
    return code === "42501" || /permission denied|row-level security/i.test(message);
  }
  return Array.isArray(result.data) ? result.data.length === 0 : !result.data;
}

function succeeded(result) {
  return !result.error && Boolean(result.data);
}

async function countRows(table) {
  const result = await admin
    .from(table)
    .select("*", { count: "exact", head: true });
  if (result.error) {
    throw new Error(`Could not count ${table}: ${result.error.message}`);
  }
  return result.count ?? 0;
}

async function readCounts() {
  return {
    companies: await countRows("companies"),
    career_sources: await countRows("career_sources"),
    jobs: await countRows("jobs"),
  };
}

try {
  startingCounts = await readCounts();
} catch (error) {
  console.error("Initial count failed:", error.message ?? String(error));
  failed += 1;
}

try {
  const company = await admin
    .from("companies")
    .insert({ slug, name: fixtureName, verified: true })
    .select("id")
    .single();
  if (company.error) throw company.error;
  companyId = company.data.id;

  const source = await admin
    .from("career_sources")
    .insert({
      company_id: companyId,
      ats: "custom",
      board_token: slug,
      state: "active",
    })
    .select("id")
    .single();
  if (source.error) throw source.error;
  sourceId = source.data.id;

  const openJob = await admin
    .from("jobs")
    .insert({
      source_id: sourceId,
      company_id: companyId,
      external_id: `${slug}-open`,
      title: "RLS Test Open Role",
      apply_url: "https://example.invalid/apply/open",
      status: "open",
      remote_scope: "unknown",
    })
    .select("id")
    .single();
  if (openJob.error) throw openJob.error;
  openJobId = openJob.data.id;

  const closedJob = await admin
    .from("jobs")
    .insert({
      source_id: sourceId,
      company_id: companyId,
      external_id: `${slug}-closed`,
      title: "RLS Test Closed Role",
      apply_url: "https://example.invalid/apply/closed",
      status: "closed",
      closed_at: new Date().toISOString(),
      remote_scope: "unknown",
    })
    .select("id")
    .single();
  if (closedJob.error) throw closedJob.error;
  closedJobId = closedJob.data.id;

  const unverified = await admin
    .from("companies")
    .insert({
      slug: `${slug}-unverified`,
      name: "RLS Unverified Fixture",
      verified: false,
    })
    .select("id")
    .single();
  if (unverified.error) throw unverified.error;
  unverifiedCompanyId = unverified.data.id;

  const unverifiedSource = await admin
    .from("career_sources")
    .insert({
      company_id: unverifiedCompanyId,
      ats: "custom",
      board_token: `${slug}-unverified`,
      state: "active",
    })
    .select("id")
    .single();
  if (unverifiedSource.error) throw unverifiedSource.error;
  unverifiedSourceId = unverifiedSource.data.id;

  const unverifiedOpenJob = await admin
    .from("jobs")
    .insert({
      source_id: unverifiedSourceId,
      company_id: unverifiedCompanyId,
      external_id: `${slug}-unverified-open`,
      title: "RLS Unverified Open Role",
      apply_url: "https://example.invalid/apply/unverified-open",
      status: "open",
      remote_scope: "unknown",
    })
    .select("id")
    .single();
  if (unverifiedOpenJob.error) throw unverifiedOpenJob.error;
  unverifiedOpenJobId = unverifiedOpenJob.data.id;
} catch (error) {
  console.error("Setup failed:", error.message ?? String(error));
  failed += 1;
}

if (
  companyId &&
  sourceId &&
  openJobId &&
  closedJobId &&
  unverifiedCompanyId &&
  unverifiedSourceId &&
  unverifiedOpenJobId
) {
  const companyRead = await publishable
    .from("companies")
    .select("id")
    .eq("id", companyId)
    .single();
  check("publishable key can read verified companies", succeeded(companyRead));

  const serviceUnverifiedRead = await admin
    .from("companies")
    .select("id")
    .eq("id", unverifiedCompanyId)
    .single();
  check("service role can read unverified companies", succeeded(serviceUnverifiedRead));

  const unverifiedRead = await publishable
    .from("companies")
    .select("id")
    .eq("id", unverifiedCompanyId);
  check("publishable key cannot read unverified companies", denied(unverifiedRead));

  const openJobRead = await publishable
    .from("jobs")
    .select("id")
    .eq("id", openJobId)
    .single();
  check("publishable key can read open jobs", succeeded(openJobRead));

  const verifiedCompanyOpenJobRead = await publishable
    .from("jobs")
    .select("id")
    .eq("id", openJobId)
    .single();
  check(
    "publishable key can read open jobs from verified companies",
    succeeded(verifiedCompanyOpenJobRead),
  );

  const unverifiedCompanyOpenJobRead = await publishable
    .from("jobs")
    .select("id")
    .eq("id", unverifiedOpenJobId);
  check(
    "publishable key cannot read open jobs from unverified companies",
    denied(unverifiedCompanyOpenJobRead),
  );

  const serviceUnverifiedOpenJobRead = await admin
    .from("jobs")
    .select("id")
    .eq("id", unverifiedOpenJobId)
    .single();
  check(
    "service role can read unverified company open jobs",
    succeeded(serviceUnverifiedOpenJobRead),
  );

  const closedJobRead = await publishable
    .from("jobs")
    .select("id")
    .eq("id", closedJobId);
  check("publishable key cannot read closed jobs", denied(closedJobRead));

  const sourceRead = await publishable
    .from("career_sources")
    .select("id")
    .eq("id", sourceId);
  check("publishable key cannot read career_sources", denied(sourceRead));

  const companyInsert = await publishable
    .from("companies")
    .insert({ slug: `${slug}-anon`, name: "RLS Tampered Company" })
    .select("id")
    .single();
  check("publishable key cannot insert companies", denied(companyInsert));
  if (companyInsert.data?.id) anonCompanyId = companyInsert.data.id;

  const companyUpdate = await publishable
    .from("companies")
    .update({ name: "RLS Tampered Company" })
    .eq("id", companyId)
    .select("id");
  check("publishable key cannot update companies", denied(companyUpdate));
  const companyStill = await admin
    .from("companies")
    .select("name")
    .eq("id", companyId)
    .single();
  check("company row was not modified", companyStill.data?.name === fixtureName);

  const jobInsert = await publishable
    .from("jobs")
    .insert({
      source_id: sourceId,
      company_id: companyId,
      external_id: `${slug}-anon`,
      title: "RLS Tampered Job",
      apply_url: "https://example.invalid/apply/anon",
      status: "open",
      remote_scope: "unknown",
    })
    .select("id")
    .single();
  check("publishable key cannot insert jobs", denied(jobInsert));

  const jobUpdate = await publishable
    .from("jobs")
    .update({ title: "RLS Tampered Job" })
    .eq("id", openJobId)
    .select("id");
  check("publishable key cannot update jobs", denied(jobUpdate));
  const jobStill = await admin
    .from("jobs")
    .select("title")
    .eq("id", openJobId)
    .single();
  check("job row was not modified", jobStill.data?.title === "RLS Test Open Role");

  const mismatchedJob = await admin
    .from("jobs")
    .insert({
      source_id: sourceId,
      company_id: unverifiedCompanyId,
      external_id: `${slug}-mismatch`,
      title: "RLS Mismatched Job",
      apply_url: "https://example.invalid/apply/mismatch",
      status: "open",
      remote_scope: "unknown",
    })
    .select("id")
    .single();
  check("job with mismatched source/company is rejected", mismatchedJob.error?.code === "23503");

  for (const [label, domain] of [
    ["uppercase", "Example.COM"],
    ["space-padded", " example.com "],
    ["tab", "exa\tmple.com"],
    ["internal-space", "exa mple.com"],
  ]) {
    const invalidDomain = await admin
      .from("companies")
      .insert({
        slug: `${slug}-${label}`,
        name: "RLS Invalid Domain Fixture",
        domain,
        verified: false,
      })
      .select("id")
      .single();
    check(`${label} domain is rejected`, invalidDomain.error?.code === "23514");
    if (invalidDomain.data?.id) invalidDomainCompanyIds.push(invalidDomain.data.id);
  }
}

let finalCounts = null;
try {
  const ids = [
    companyId,
    anonCompanyId,
    unverifiedCompanyId,
    ...invalidDomainCompanyIds,
  ].filter(Boolean);
  if (ids.length > 0) {
    const deletion = await admin.from("companies").delete().in("id", ids);
    if (deletion.error) {
      console.error("Cleanup failed:", deletion.error.message);
      failed += 1;
    }
  }
  finalCounts = await readCounts();
} catch (error) {
  console.error("Cleanup failed:", error.message ?? String(error));
  failed += 1;
}

const countsRestored =
  startingCounts !== null &&
  finalCounts !== null &&
  Object.keys(startingCounts).every((table) => startingCounts[table] === finalCounts[table]);
check("table row counts returned to starting values", countsRestored);

console.log(`Starting counts: ${JSON.stringify(startingCounts)}`);
console.log(`Final counts: ${JSON.stringify(finalCounts)}`);
console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
