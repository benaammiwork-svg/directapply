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

const moreCompanies = [
  {
    slug: "fixture-lumen-labs",
    name: "Lumen Labs",
    domain: "lumen-labs.example",
    verified: true,
  },
  {
    slug: "fixture-harbor-systems",
    name: "Harbor Systems",
    domain: "harbor-systems.example",
    verified: true,
  },
  {
    slug: "fixture-cedar-data",
    name: "Cedar Data",
    domain: "cedar-data.example",
    verified: true,
  },
];

const moreJobs = [
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-senior-frontend-engineer",
    title: "Senior Frontend Engineer",
    description:
      "Lead the frontend of a small product studio that ships customer-facing tools for independent teams. You will own architecture, accessibility, and performance for our React applications.",
    remoteScope: "worldwide",
    locationRaw: "Remote (Worldwide)",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["typescript", "react", "nextjs", "tailwindcss"],
    countryCodes: [],
    experienceMinYears: 5,
    experienceMaxYears: 9,
    firstSeenDaysAgo: 2,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-design-systems-engineer",
    title: "Design Systems Engineer",
    description:
      "Turn a scattered component library into a consistent, documented design system. You will partner with product designers and keep our tokens and components accessible by default.",
    remoteScope: "hybrid",
    locationRaw: "Berlin, Germany",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["typescript", "react", "css", "tailwindcss"],
    countryCodes: ["DE"],
    experienceMinYears: 3,
    experienceMaxYears: null,
    firstSeenDaysAgo: 9,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-full-stack-developer",
    title: "Full Stack Developer",
    description:
      "Build features across a TypeScript web app and its Node.js API. The team works in short cycles and expects everyone to help with testing, deployment, and customer support.",
    remoteScope: "region",
    locationRaw: "Europe",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["typescript", "nodejs", "postgresql", "docker"],
    countryCodes: ["DE", "FR", "NL"],
    experienceMinYears: 3,
    experienceMaxYears: 6,
    firstSeenDaysAgo: 17,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-product-analyst",
    title: "Product Analyst",
    description:
      "Help the product team answer practical questions with clean data. You will write SQL, build small reports, and explain what the numbers mean to non-technical colleagues.",
    remoteScope: "country",
    locationRaw: "United States",
    employmentType: "full_time",
    seniority: "entry",
    technologies: ["sql", "python", "postgresql"],
    countryCodes: ["US"],
    experienceMinYears: 0,
    experienceMaxYears: 2,
    firstSeenDaysAgo: 26,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-engineering-manager",
    title: "Engineering Manager",
    description:
      "Support a team of six engineers working on our core web platform. The role balances coaching, planning, and hands-on technical review without pretending to be a full-time coder.",
    remoteScope: "worldwide",
    locationRaw: null,
    employmentType: "full_time",
    seniority: "lead",
    technologies: ["typescript", "nodejs", "react"],
    countryCodes: [],
    experienceMinYears: 8,
    experienceMaxYears: null,
    firstSeenDaysAgo: 34,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-freelance-frontend-developer",
    title: "Freelance Frontend Developer",
    description:
      "Join us for a six-month engagement rebuilding a customer dashboard. We are looking for someone comfortable owning React features from sketch to production.",
    remoteScope: "worldwide",
    locationRaw: "Remote",
    employmentType: "freelance",
    seniority: "senior",
    technologies: ["react", "typescript", "css"],
    countryCodes: [],
    experienceMinYears: 4,
    experienceMaxYears: null,
    firstSeenDaysAgo: 5,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-mobile-engineer",
    title: "Mobile Engineer",
    description:
      "Build and maintain a React Native app used by field teams with unreliable connectivity. Offline behavior and thoughtful error states matter more here than flashy animations.",
    remoteScope: "hybrid",
    locationRaw: "London, United Kingdom",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["react-native", "typescript", "swift"],
    countryCodes: ["GB"],
    experienceMinYears: 2,
    experienceMaxYears: 5,
    firstSeenDaysAgo: 43,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-lumen-platform-engineer",
    title: "Platform Engineer",
    description:
      "Keep our internal developer platform predictable and pleasant. You will improve deployment workflows, manage Kubernetes clusters, and reduce the time from commit to production.",
    remoteScope: "onsite",
    locationRaw: "Berlin, Germany",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["kubernetes", "terraform", "aws", "docker"],
    countryCodes: ["DE"],
    experienceMinYears: 5,
    experienceMaxYears: 10,
    firstSeenDaysAgo: 51,
  },
  {
    companySlug: "fixture-lumen-labs",
    slug: "fixture-technical-writer",
    title: "Technical Writer",
    description:
      "Write clear documentation for APIs and internal tools. You will interview engineers, test examples yourself, and keep a growing knowledge base easy to search.",
    remoteScope: "worldwide",
    locationRaw: null,
    employmentType: "part_time",
    seniority: "mid",
    technologies: ["git", "rest-apis"],
    countryCodes: [],
    experienceMinYears: null,
    experienceMaxYears: null,
    firstSeenDaysAgo: 58,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-backend-engineer",
    title: "Backend Engineer",
    description:
      "Design and ship services for a logistics platform that tracks shipments across borders. You will work mostly in Java and Spring Boot, with a strong focus on reliable integrations.",
    remoteScope: "country",
    locationRaw: "Ireland",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["java", "spring-boot", "postgresql"],
    countryCodes: ["IE"],
    experienceMinYears: 5,
    experienceMaxYears: 8,
    firstSeenDaysAgo: 3,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-site-reliability-engineer",
    title: "Site Reliability Engineer",
    description:
      "Own the reliability of a platform that cannot afford long outages. You will improve observability, write runbooks, and work with product teams to make failure boring.",
    remoteScope: "worldwide",
    locationRaw: "Remote (Worldwide)",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["kubernetes", "linux", "terraform", "aws", "docker"],
    countryCodes: [],
    experienceMinYears: 6,
    experienceMaxYears: 10,
    firstSeenDaysAgo: 12,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-junior-software-engineer",
    title: "Junior Software Engineer",
    description:
      "Start your career on a team that reviews code carefully and plans time for learning. You will work on small JavaScript features with a mentor and gradually take on larger pieces.",
    remoteScope: "hybrid",
    locationRaw: "Lyon, France",
    employmentType: "full_time",
    seniority: "junior",
    technologies: ["javascript", "nodejs", "react"],
    countryCodes: ["FR"],
    experienceMinYears: 0,
    experienceMaxYears: 2,
    firstSeenDaysAgo: 21,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-freelance-devops-consultant",
    title: "Freelance DevOps Consultant",
    description:
      "Help us migrate a legacy deployment pipeline to a simpler, repeatable setup. This is a focused engagement for someone who has done infrastructure work in production before.",
    remoteScope: "worldwide",
    locationRaw: "Remote",
    employmentType: "freelance",
    seniority: "lead",
    technologies: ["terraform", "aws", "kubernetes", "docker"],
    countryCodes: [],
    experienceMinYears: 8,
    experienceMaxYears: null,
    firstSeenDaysAgo: 29,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-automation-engineer",
    title: "Automation Engineer",
    description:
      "Make repetitive operational work disappear. You will write Python and shell automation, improve test coverage, and document the tools other teams rely on.",
    remoteScope: "country",
    locationRaw: "Poland",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["python", "linux", "bash"],
    countryCodes: ["PL"],
    experienceMinYears: 3,
    experienceMaxYears: 6,
    firstSeenDaysAgo: 38,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-security-engineer",
    title: "Security Engineer",
    description:
      "Review systems, improve defaults, and help teams respond calmly to incidents. The role is practical rather than bureaucratic, with time reserved for proactive hardening.",
    remoteScope: "hybrid",
    locationRaw: "Amsterdam, Netherlands",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["linux", "bash", "python"],
    countryCodes: ["NL"],
    experienceMinYears: 5,
    experienceMaxYears: 9,
    firstSeenDaysAgo: 46,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-engineering-intern",
    title: "Engineering Intern",
    description:
      "Spend a structured internship learning how a small engineering team ships software. You will pair with experienced developers and complete a project you can present at the end.",
    remoteScope: "onsite",
    locationRaw: "Dublin, Ireland",
    employmentType: "internship",
    seniority: "entry",
    technologies: ["java", "spring-boot"],
    countryCodes: ["IE"],
    experienceMinYears: null,
    experienceMaxYears: null,
    firstSeenDaysAgo: 54,
  },
  {
    companySlug: "fixture-harbor-systems",
    slug: "fixture-frontend-engineer",
    title: "Frontend Engineer",
    description:
      "Build the customer portal used by shippers and carriers. You will work with Vue.js, improve accessibility, and keep complex forms understandable on small screens.",
    remoteScope: "country",
    locationRaw: "Spain",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["vuejs", "javascript", "css"],
    countryCodes: ["ES"],
    experienceMinYears: 2,
    experienceMaxYears: 5,
    firstSeenDaysAgo: 7,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-data-platform-engineer",
    title: "Data Platform Engineer",
    description:
      "Build the pipelines and storage layers that other teams depend on. You will work with Python, Kafka, and PostgreSQL to make data delivery reliable and observable.",
    remoteScope: "worldwide",
    locationRaw: "Remote (Worldwide)",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["python", "sql", "postgresql", "kafka", "aws"],
    countryCodes: [],
    experienceMinYears: 5,
    experienceMaxYears: 9,
    firstSeenDaysAgo: 14,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-analytics-engineer",
    title: "Analytics Engineer",
    description:
      "Turn raw event data into models that product and finance teams can trust. You will write SQL, review metric definitions, and reduce the number of contradictory dashboards.",
    remoteScope: "region",
    locationRaw: "North America",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["sql", "python", "git"],
    countryCodes: ["US", "CA"],
    experienceMinYears: 3,
    experienceMaxYears: 6,
    firstSeenDaysAgo: 24,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-data-scientist",
    title: "Data Scientist",
    description:
      "Work on forecasting and customer segmentation problems with a small, pragmatic team. You will spend as much time validating assumptions as fitting models.",
    remoteScope: "country",
    locationRaw: "United States",
    employmentType: "full_time",
    seniority: "senior",
    technologies: ["python", "sql", "postgresql"],
    countryCodes: ["US"],
    experienceMinYears: 5,
    experienceMaxYears: null,
    firstSeenDaysAgo: 31,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-backend-developer",
    title: "Backend Developer",
    description:
      "Build reliable APIs for high-volume event ingestion. The stack is Go with PostgreSQL and Redis, and the team cares about clear errors and measurable latency.",
    remoteScope: "onsite",
    locationRaw: "London, United Kingdom",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["go", "postgresql", "redis", "docker"],
    countryCodes: ["GB"],
    experienceMinYears: 3,
    experienceMaxYears: 7,
    firstSeenDaysAgo: 37,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-freelance-data-engineer",
    title: "Freelance Data Engineer",
    description:
      "Support a short migration from scheduled scripts to managed pipelines. We need someone who can leave behind documentation and a team that understands the result.",
    remoteScope: "worldwide",
    locationRaw: "Remote",
    employmentType: "freelance",
    seniority: "mid",
    technologies: ["python", "sql", "kafka"],
    countryCodes: [],
    experienceMinYears: 3,
    experienceMaxYears: null,
    firstSeenDaysAgo: 44,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-data-platform-intern",
    title: "Data Platform Intern",
    description:
      "Learn how a data platform is built, tested, and operated. You will help maintain ingestion jobs and write small utilities under the guidance of the platform team.",
    remoteScope: "hybrid",
    locationRaw: "Toronto, Canada",
    employmentType: "internship",
    seniority: "internship",
    technologies: ["python", "sql"],
    countryCodes: ["CA"],
    experienceMinYears: null,
    experienceMaxYears: null,
    firstSeenDaysAgo: 49,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-data-governance-lead",
    title: "Data Governance Lead",
    description:
      "Define practical ownership and quality rules for a growing data estate. You will work across teams, not in isolation, and turn policy into checks people can actually run.",
    remoteScope: "country",
    locationRaw: "Canada",
    employmentType: "full_time",
    seniority: "lead",
    technologies: ["sql", "git", "postgresql"],
    countryCodes: ["CA"],
    experienceMinYears: 7,
    experienceMaxYears: null,
    firstSeenDaysAgo: 56,
  },
  {
    companySlug: "fixture-cedar-data",
    slug: "fixture-solutions-architect",
    title: "Solutions Architect",
    description:
      "Help customers design integrations that fit their actual constraints. You will combine technical discovery, clear diagrams, and honest trade-off conversations.",
    remoteScope: "region",
    locationRaw: "EMEA",
    employmentType: "full_time",
    seniority: "lead",
    technologies: ["python", "google-cloud", "terraform"],
    countryCodes: ["DE", "GB", "FR"],
    experienceMinYears: 8,
    experienceMaxYears: 12,
    firstSeenDaysAgo: 59,
  },
];

const fixtureJobAttributes = new Map(
  [...jobs, ...moreJobs].map((job) => [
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

async function seedMore() {
  const companySlugs = moreCompanies.map((company) => company.slug);
  const externalIds = moreJobs.map((job) => job.slug);
  const existingCompanies = unwrap(
    await admin.from("companies").select("slug").in("slug", companySlugs),
    "Additional fixture company read",
  );
  const existingJobs = unwrap(
    await admin
      .from("jobs")
      .select("external_id")
      .in("external_id", externalIds),
    "Additional fixture job read",
  );

  if (existingCompanies.length > 0 || existingJobs.length > 0) {
    console.log("Additional fixture set already exists; seed-more skipped.");
    printCounts("Existing fixture counts", await fixtureCounts());
    return;
  }

  const companyRows = unwrap(
    await admin
      .from("companies")
      .insert(moreCompanies)
      .select("id,slug"),
    "Additional fixture company insert",
  );
  const companyIds = new Map(companyRows.map((company) => [company.slug, company.id]));

  const sourceRows = unwrap(
    await admin
      .from("career_sources")
      .insert(
        moreCompanies.map((company) => ({
          company_id: companyIds.get(company.slug),
          ats: "fixture",
          board_token: company.slug,
          state: "active",
        })),
      )
      .select("id,company_id"),
    "Additional fixture career source insert",
  );
  const sourceIds = new Map(
    sourceRows.map((source) => [source.company_id, source.id]),
  );

  const now = Date.now();
  const jobRows = moreJobs.map((job) => ({
    source_id: sourceIds.get(companyIds.get(job.companySlug)),
    company_id: companyIds.get(job.companySlug),
    external_id: job.slug,
    title: job.title,
    description_text: job.description,
    apply_url: `https://example.com/careers/${job.slug}`,
    location_raw: job.locationRaw,
    status: "open",
    remote_scope: job.remoteScope,
    salary_raw: null,
    posted_at: null,
    first_seen_at: new Date(
      now - job.firstSeenDaysAgo * 24 * 60 * 60 * 1000,
    ).toISOString(),
    employment_type: job.employmentType,
    seniority: job.seniority,
    technologies: job.technologies,
    country_codes: job.countryCodes,
    experience_min_years: job.experienceMinYears,
    experience_max_years: job.experienceMaxYears,
  }));

  unwrap(
    await admin.from("jobs").insert(jobRows).select("id"),
    "Additional fixture job insert",
  );

  const counts = await fixtureCounts();
  console.log("Additional fixture seed complete.");
  printCounts("Fixture counts", counts);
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

const NULL_POSTED_EXTERNAL_IDS = [
  "fixture-mobile-engineer",
  "fixture-technical-writer",
  "fixture-data-platform-intern",
];

// Minutes before the run time. The set covers minutes, hours, days, weeks,
// and four dates older than 35 days that render as absolute dates.
const POSTED_OFFSET_MINUTES = [
  2,
  12,
  18,
  30,
  47,
  55,
  2 * 60,
  4 * 60 + 10,
  7 * 60,
  9 * 60,
  12 * 60,
  23 * 60,
  24 * 60 + 40,
  2 * 24 * 60 + 3 * 60,
  3 * 24 * 60 + 12 * 60,
  5 * 24 * 60 + 90,
  6 * 24 * 60 + 10 * 60,
  7 * 24 * 60 + 60,
  10 * 24 * 60,
  14 * 24 * 60 + 5 * 60,
  17 * 24 * 60,
  21 * 24 * 60,
  28 * 24 * 60,
  34 * 24 * 60 + 2 * 60,
  40 * 24 * 60,
  55 * 24 * 60,
  70 * 24 * 60,
  85 * 24 * 60,
];

async function setPosted() {
  const fixtureRows = unwrap(
    await admin
      .from("jobs")
      .select("id,external_id,posted_at")
      .like("external_id", "fixture-%")
      .order("external_id", { ascending: true }),
    "Fixture job read for posted dates",
  ).filter((row) => row.external_id.startsWith("fixture-"));

  if (fixtureRows.length < 3) {
    throw new Error("At least three fixture jobs are required to leave three without a posted date.");
  }

  const rowsByExternalId = new Map(
    fixtureRows.map((row) => [row.external_id, row]),
  );
  const nullExternalIds = new Set(
    NULL_POSTED_EXTERNAL_IDS.filter((externalId) =>
      rowsByExternalId.has(externalId),
    ),
  );

  for (const row of fixtureRows) {
    if (nullExternalIds.size >= 3) break;
    if (!nullExternalIds.has(row.external_id)) {
      nullExternalIds.add(row.external_id);
    }
  }

  const now = Date.now();
  const datedRows = fixtureRows.filter(
    (row) => !nullExternalIds.has(row.external_id),
  );
  let updated = 0;

  for (const [index, row] of datedRows.entries()) {
    const offsetMinutes =
      POSTED_OFFSET_MINUTES[index % POSTED_OFFSET_MINUTES.length];
    const postedAt = new Date(now - offsetMinutes * 60 * 1000).toISOString();
    const result = unwrap(
      await admin
        .from("jobs")
        .update({ posted_at: postedAt })
        .eq("id", row.id)
        .like("external_id", "fixture-%")
        .select("id"),
      "Fixture posted date update",
    );
    updated += result.length;
  }

  const nullIds = [...nullExternalIds];
  if (nullIds.length > 0) {
    unwrap(
      await admin
        .from("jobs")
        .update({ posted_at: null })
        .in("id", nullIds.map((externalId) => rowsByExternalId.get(externalId).id))
        .like("external_id", "fixture-%")
        .select("id"),
      "Fixture posted date clear",
    );
  }

  const nullResult = await admin
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .like("external_id", "fixture-%")
    .is("posted_at", null);
  if (nullResult.error) {
    throw new Error(`Could not count fixture jobs without a posted date: ${nullResult.error.message}`);
  }
  const nullCount = nullResult.count ?? 0;

  console.log(
    `set-posted complete: updated=${updated}, null=${nullCount}`
  );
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
  } else if (command === "seed-more") {
    await seedMore();
  } else if (command === "enrich") {
    await enrich();
  } else if (command === "set-posted") {
    await setPosted();
  } else if (command === "unseed") {
    await unseed();
  } else {
    console.error(
      "Usage: node scripts/fixtures.mjs <seed|seed-more|enrich|set-posted|unseed>",
    );
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message ?? String(error));
  process.exitCode = 1;
}
