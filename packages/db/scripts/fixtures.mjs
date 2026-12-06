import { createClient } from "@supabase/supabase-js";

const KEY_NAMESPACE = "sb";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

for (const [name, value] of [
  ["NEXT_PUBLIC_SUPABASE_URL", url],
  ["SUPABASE_SERVICE_ROLE_KEY", secretKey],
]) {
  if (!value) {
    console.error(`Missing required environment variable: ${name}.`);
    process.exit(1);
  }
}

if (!secretKey.startsWith(`${KEY_NAMESPACE}_secret_`)) {
  console.error(
    "SUPABASE_SERVICE_ROLE_KEY must be a new Supabase secret key, not a legacy key.",
  );
  process.exit(1);
}

const admin = createClient(url, secretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const companies = [
  {
    slug: "fixture-northwind",
    name: "Northwind Labs",
    domain: "northwind.example",
    verified: true,
  },
  {
    slug: "fixture-acme-cloud",
    name: "Acme Cloud",
    domain: "acme-cloud.example",
    verified: true,
  },
  {
    slug: "fixture-hidden-corp",
    name: "Hidden Corp",
    domain: "hidden-corp.example",
    verified: false,
  },
];

const jobs = [
  {
    companySlug: "fixture-northwind",
    slug: "fixture-software-engineer",
    title: "Software Engineer",
    remoteScope: "worldwide",
    locationRaw: "Remote (Worldwide)",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["typescript", "react", "nodejs"],
    countryCodes: [],
    experienceMinYears: 3,
    experienceMaxYears: 5,
  },
  {
    companySlug: "fixture-northwind",
    slug: "fixture-frontend-developer",
    title: "Frontend Developer",
    remoteScope: "unknown",
    locationRaw: null,
    employmentType: "internship",
    seniority: "internship",
    technologies: ["typescript", "react", "css"],
    countryCodes: ["FR"],
    experienceMinYears: 0,
    experienceMaxYears: 1,
  },
  {
    companySlug: "fixture-northwind",
    slug: "fixture-platform-engineer",
    title: "Platform Engineer",
    remoteScope: "country",
    locationRaw: "United Kingdom",
    employmentType: "full_time",
    seniority: "lead",
    technologies: ["kubernetes", "terraform", "aws"],
    countryCodes: ["GB"],
    experienceMinYears: 8,
    experienceMaxYears: 15,
  },
  {
    companySlug: "fixture-acme-cloud",
    slug: "fixture-devops-engineer",
    title: "DevOps Engineer",
    remoteScope: "country",
    locationRaw: "Ireland",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["kubernetes", "terraform", "aws"],
    countryCodes: ["IE"],
    experienceMinYears: 5,
    experienceMaxYears: 10,
  },
  {
    companySlug: "fixture-acme-cloud",
    slug: "fixture-data-engineer",
    title: "Data Engineer",
    remoteScope: "worldwide",
    locationRaw: null,
    employmentType: "full_time",
    seniority: "entry",
    technologies: ["python", "apache-spark", "sql"],
    countryCodes: [],
    experienceMinYears: 0,
    experienceMaxYears: 2,
  },
  {
    companySlug: "fixture-hidden-corp",
    slug: "fixture-hidden-backend-engineer",
    title: "Backend Engineer",
    remoteScope: "unknown",
    locationRaw: "Remote",
    employmentType: "full_time",
    seniority: "junior",
    technologies: ["java", "spring-boot", "postgresql"],
    countryCodes: ["US"],
    experienceMinYears: 1,
    experienceMaxYears: 3,
  },
];

const fixtureJobAttributes = new Map(
  jobs.map((job) => [
    job.slug,
    {
      employment_type: job.employmentType,
      seniority: job.seniority,
      technologies: job.technologies,
      country_codes: job.countryCodes,
      experience_min_years: job.experienceMinYears,
      experience_max_years: job.experienceMaxYears,
    },
  ]),
);

function unwrap(result, label) {
  if (result.error) {
    throw new Error(`${label} failed: ${result.error.message}`);
  }
  return result.data;
}

async function fixtureCounts() {
  const queries = [
    ["companies", admin.from("companies").select("id", { count: "exact", head: true }).like("slug", "fixture-%")],
    ["career_sources", admin.from("career_sources").select("id", { count: "exact", head: true }).like("board_token", "fixture-%")],
    ["jobs", admin.from("jobs").select("id", { count: "exact", head: true }).like("external_id", "fixture-%")],
  ];

  const entries = await Promise.all(
    queries.map(async ([table, query]) => {
      const result = await query;
      if (result.error) {
        throw new Error(`Could not count fixture ${table}: ${result.error.message}`);
      }
      return [table, result.count ?? 0];
    }),
  );

  return Object.fromEntries(entries);
}

function printCounts(label, counts) {
  console.log(
    `${label}: companies=${counts.companies}, career_sources=${counts.career_sources}, jobs=${counts.jobs}`,
  );
}

async function seed() {
  const existing = await fixtureCounts();
  if (Object.values(existing).some((count) => count > 0)) {
    console.log("Fixture rows already exist; seed skipped.");
    printCounts("Existing fixture counts", existing);
    return;
  }

  const companyRows = unwrap(
    await admin
      .from("companies")
      .insert(companies)
      .select("id,slug"),
    "Company insert",
  );
  const companyIds = new Map(companyRows.map((company) => [company.slug, company.id]));

  const sourceRows = unwrap(
    await admin
      .from("career_sources")
      .insert(
        companies.map((company) => ({
          company_id: companyIds.get(company.slug),
          ats: "fixture",
          board_token: company.slug,
          state: "active",
        })),
      )
      .select("id,company_id"),
    "Career source insert",
  );
  const sourceIds = new Map(
    sourceRows.map((source) => [source.company_id, source.id]),
  );

  const jobRows = jobs.map((job) => ({
    source_id: sourceIds.get(companyIds.get(job.companySlug)),
    company_id: companyIds.get(job.companySlug),
    external_id: job.slug,
    title: job.title,
    apply_url: `https://example.com/careers/${job.slug}`,
    location_raw: job.locationRaw,
    status: "open",
    remote_scope: job.remoteScope,
    salary_raw: null,
    posted_at: null,
    employment_type: job.employmentType,
    seniority: job.seniority,
    technologies: job.technologies,
    country_codes: job.countryCodes,
    experience_min_years: job.experienceMinYears,
    experience_max_years: job.experienceMaxYears,
  }));

  unwrap(await admin.from("jobs").insert(jobRows).select("id"), "Job insert");

  const counts = await fixtureCounts();
  console.log("Seed complete.");
  printCounts("Inserted fixture counts", counts);
}

async function enrich() {
  const fixtureRows = unwrap(
    await admin
      .from("jobs")
      .select("external_id")
      .like("external_id", "fixture-%"),
    "Fixture job read",
  );

  let updated = 0;

  for (const row of fixtureRows) {
    if (!row.external_id.startsWith("fixture-")) continue;

    const attributes = fixtureJobAttributes.get(row.external_id);
    if (!attributes) continue;

    const result = unwrap(
      await admin
        .from("jobs")
        .update(attributes)
        .eq("external_id", row.external_id)
        .like("external_id", "fixture-%")
        .select("id"),
      "Fixture job update",
    );

    updated += result.length;
  }

  console.log(updated);
}

async function unseed() {
  const deleted = {
    jobs: unwrap(
      await admin
        .from("jobs")
        .delete()
        .like("external_id", "fixture-%")
        .select("id"),
      "Job delete",
    ).length,
    career_sources: unwrap(
      await admin
        .from("career_sources")
        .delete()
        .like("board_token", "fixture-%")
        .select("id"),
      "Career source delete",
    ).length,
    companies: unwrap(
      await admin
        .from("companies")
        .delete()
        .like("slug", "fixture-%")
        .select("id"),
      "Company delete",
    ).length,
  };

  console.log(
    `Unseed complete: jobs=${deleted.jobs}, career_sources=${deleted.career_sources}, companies=${deleted.companies}`,
  );

  const remaining = await fixtureCounts();
  printCounts("Remaining fixture counts", remaining);
  if (Object.values(remaining).some((count) => count > 0)) {
    throw new Error("Fixture rows remain after unseed.");
  }
}

const command = process.argv[2];

try {
  if (command === "seed") {
    await seed();
  } else if (command === "enrich") {
    await enrich();
  } else if (command === "unseed") {
    await unseed();
  } else {
    console.error("Usage: node scripts/fixtures.mjs <seed|enrich|unseed>");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message ?? String(error));
  process.exitCode = 1;
}