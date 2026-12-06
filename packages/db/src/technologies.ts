/**
 * Controlled technology vocabulary for filters, facets, and display.
 *
 * Stored job rows use these slugs. Raw source strings are normalised through
 * `normalizeTechnology`; anything outside this vocabulary is dropped rather
 * than shown as an unverified label.
 */

export type TechnologyCategory =
  | "language"
  | "backend"
  | "frontend"
  | "mobile"
  | "data"
  | "cloud"
  | "database"
  | "practice"
  | "security";

export type Technology = {
  slug: string;
  label: string;
  category: TechnologyCategory;
  aliases: readonly string[];
  featured: boolean;
};

export const TECHNOLOGY_CATEGORIES: ReadonlyArray<{
  id: TechnologyCategory;
  label: string;
}> = [
  { id: "language", label: "Languages" },
  { id: "backend", label: "Backend frameworks" },
  { id: "frontend", label: "Frontend" },
  { id: "mobile", label: "Mobile" },
  { id: "data", label: "Data and AI" },
  { id: "cloud", label: "Cloud and infrastructure" },
  { id: "database", label: "Databases" },
  { id: "practice", label: "Practices and tools" },
  { id: "security", label: "Security" },
];

export const TECHNOLOGIES: readonly Technology[] = [
  // Languages
  { slug: "java", label: "Java", category: "language", featured: true, aliases: ["java se", "java ee", "jdk"] },
  { slug: "python", label: "Python", category: "language", featured: true, aliases: ["py", "python3"] },
  { slug: "typescript", label: "TypeScript", category: "language", featured: true, aliases: ["ts"] },
  { slug: "javascript", label: "JavaScript", category: "language", featured: true, aliases: ["js", "ecmascript"] },
  { slug: "go", label: "Go", category: "language", featured: false, aliases: ["golang"] },
  { slug: "rust", label: "Rust", category: "language", featured: false, aliases: ["rustlang"] },
  { slug: "csharp", label: "C#", category: "language", featured: false, aliases: ["c#", "c sharp"] },
  { slug: "cpp", label: "C++", category: "language", featured: false, aliases: ["c++", "c plus plus"] },
  { slug: "kotlin", label: "Kotlin", category: "language", featured: false, aliases: [] },
  { slug: "scala", label: "Scala", category: "language", featured: false, aliases: [] },
  { slug: "php", label: "PHP", category: "language", featured: false, aliases: [] },
  { slug: "ruby", label: "Ruby", category: "language", featured: false, aliases: [] },
  { slug: "swift", label: "Swift", category: "language", featured: false, aliases: [] },
  { slug: "sql", label: "SQL", category: "language", featured: true, aliases: [] },
  { slug: "bash", label: "Bash", category: "language", featured: false, aliases: ["shell", "shell scripting", "bash scripting"] },
  { slug: "r", label: "R", category: "language", featured: false, aliases: ["r language"] },
  { slug: "elixir", label: "Elixir", category: "language", featured: false, aliases: [] },
  { slug: "haskell", label: "Haskell", category: "language", featured: false, aliases: [] },

  // Backend frameworks
  { slug: "spring-boot", label: "Spring Boot", category: "backend", featured: true, aliases: ["spring", "springboot", "spring boot"] },
  { slug: "nodejs", label: "Node.js", category: "backend", featured: true, aliases: ["node", "node.js", "node js"] },
  { slug: "django", label: "Django", category: "backend", featured: false, aliases: [] },
  { slug: "flask", label: "Flask", category: "backend", featured: false, aliases: [] },
  { slug: "fastapi", label: "FastAPI", category: "backend", featured: false, aliases: ["fast api"] },
  { slug: "dotnet", label: ".NET", category: "backend", featured: false, aliases: [".net", ".net core", "dotnet core"] },
  { slug: "laravel", label: "Laravel", category: "backend", featured: false, aliases: [] },
  { slug: "express", label: "Express", category: "backend", featured: false, aliases: ["express.js", "expressjs"] },
  { slug: "nestjs", label: "NestJS", category: "backend", featured: false, aliases: ["nest.js", "nest"] },
  { slug: "ruby-on-rails", label: "Ruby on Rails", category: "backend", featured: false, aliases: ["rails", "ror", "ruby on rails"] },
  { slug: "aspnet-core", label: "ASP.NET Core", category: "backend", featured: false, aliases: ["asp.net core", "aspnet core", "asp.net"] },
  { slug: "micronaut", label: "Micronaut", category: "backend", featured: false, aliases: [] },
  { slug: "quarkus", label: "Quarkus", category: "backend", featured: false, aliases: [] },
  { slug: "symfony", label: "Symfony", category: "backend", featured: false, aliases: [] },

  // Frontend
  { slug: "react", label: "React", category: "frontend", featured: true, aliases: ["react.js", "reactjs"] },
  { slug: "angular", label: "Angular", category: "frontend", featured: true, aliases: ["angularjs", "angular.js"] },
  { slug: "vuejs", label: "Vue.js", category: "frontend", featured: false, aliases: ["vue", "vue.js"] },
  { slug: "nextjs", label: "Next.js", category: "frontend", featured: false, aliases: ["next.js", "next"] },
  { slug: "svelte", label: "Svelte", category: "frontend", featured: false, aliases: ["sveltekit"] },
  { slug: "tailwindcss", label: "Tailwind CSS", category: "frontend", featured: false, aliases: ["tailwind", "tailwind css"] },
  { slug: "html", label: "HTML", category: "frontend", featured: false, aliases: ["html5"] },
  { slug: "css", label: "CSS", category: "frontend", featured: false, aliases: ["css3"] },
  { slug: "redux", label: "Redux", category: "frontend", featured: false, aliases: ["redux toolkit"] },
  { slug: "vite", label: "Vite", category: "frontend", featured: false, aliases: [] },
  { slug: "webpack", label: "Webpack", category: "frontend", featured: false, aliases: [] },
  { slug: "sass", label: "Sass", category: "frontend", featured: false, aliases: ["scss"] },

  // Mobile
  { slug: "android", label: "Android", category: "mobile", featured: false, aliases: ["android sdk"] },
  { slug: "ios", label: "iOS", category: "mobile", featured: false, aliases: ["ios sdk"] },
  { slug: "react-native", label: "React Native", category: "mobile", featured: false, aliases: ["react native"] },
  { slug: "flutter", label: "Flutter", category: "mobile", featured: false, aliases: ["flutter sdk"] },
  { slug: "swiftui", label: "SwiftUI", category: "mobile", featured: false, aliases: ["swift ui"] },
  { slug: "jetpack-compose", label: "Jetpack Compose", category: "mobile", featured: false, aliases: ["jetpack compose"] },

  // Data and AI
  { slug: "apache-spark", label: "Apache Spark", category: "data", featured: false, aliases: ["spark", "pyspark"] },
  { slug: "kafka", label: "Kafka", category: "data", featured: false, aliases: ["apache kafka"] },
  { slug: "airflow", label: "Airflow", category: "data", featured: false, aliases: ["apache airflow"] },
  { slug: "dbt", label: "dbt", category: "data", featured: false, aliases: ["data build tool"] },
  { slug: "snowflake", label: "Snowflake", category: "data", featured: false, aliases: [] },
  { slug: "bigquery", label: "BigQuery", category: "data", featured: false, aliases: ["big query", "google bigquery"] },
  { slug: "pytorch", label: "PyTorch", category: "data", featured: false, aliases: ["torch"] },
  { slug: "tensorflow", label: "TensorFlow", category: "data", featured: false, aliases: ["tf"] },
  { slug: "langchain", label: "LangChain", category: "data", featured: false, aliases: ["lang chain"] },
  { slug: "databricks", label: "Databricks", category: "data", featured: false, aliases: [] },
  { slug: "hadoop", label: "Hadoop", category: "data", featured: false, aliases: ["apache hadoop"] },
  { slug: "power-bi", label: "Power BI", category: "data", featured: false, aliases: ["power bi", "powerbi"] },
  { slug: "tableau", label: "Tableau", category: "data", featured: false, aliases: [] },
  { slug: "pandas", label: "pandas", category: "data", featured: false, aliases: ["pandas library"] },
  { slug: "scikit-learn", label: "scikit-learn", category: "data", featured: false, aliases: ["sklearn", "scikit learn"] },
  { slug: "hugging-face", label: "Hugging Face", category: "data", featured: false, aliases: ["huggingface", "hf transformers"] },

  // Cloud and infrastructure
  { slug: "aws", label: "AWS", category: "cloud", featured: true, aliases: ["amazon web services", "amazon aws"] },
  { slug: "azure", label: "Azure", category: "cloud", featured: true, aliases: ["microsoft azure"] },
  { slug: "google-cloud", label: "Google Cloud", category: "cloud", featured: true, aliases: ["gcp", "google cloud platform"] },
  { slug: "kubernetes", label: "Kubernetes", category: "cloud", featured: true, aliases: ["k8s"] },
  { slug: "docker", label: "Docker", category: "cloud", featured: true, aliases: ["docker engine"] },
  { slug: "terraform", label: "Terraform", category: "cloud", featured: true, aliases: ["hashicorp terraform"] },
  { slug: "ansible", label: "Ansible", category: "cloud", featured: false, aliases: [] },
  { slug: "linux", label: "Linux", category: "cloud", featured: true, aliases: ["gnu/linux"] },
  { slug: "openshift", label: "OpenShift", category: "cloud", featured: false, aliases: ["red hat openshift"] },
  { slug: "helm", label: "Helm", category: "cloud", featured: false, aliases: ["helm charts"] },
  { slug: "nginx", label: "NGINX", category: "cloud", featured: false, aliases: [] },
  { slug: "cloudformation", label: "CloudFormation", category: "cloud", featured: false, aliases: ["aws cloudformation", "cloud formation"] },

  // Databases
  { slug: "postgresql", label: "PostgreSQL", category: "database", featured: true, aliases: ["postgres", "postgre sql", "psql"] },
  { slug: "mysql", label: "MySQL", category: "database", featured: true, aliases: ["my sql"] },
  { slug: "mongodb", label: "MongoDB", category: "database", featured: false, aliases: ["mongo"] },
  { slug: "redis", label: "Redis", category: "database", featured: false, aliases: [] },
  { slug: "oracle-database", label: "Oracle Database", category: "database", featured: false, aliases: ["oracle", "oracle db"] },
  { slug: "elasticsearch", label: "Elasticsearch", category: "database", featured: false, aliases: ["elastic search", "elastic"] },
  { slug: "sqlite", label: "SQLite", category: "database", featured: false, aliases: ["sqlite3"] },
  { slug: "mariadb", label: "MariaDB", category: "database", featured: false, aliases: ["maria db"] },
  { slug: "dynamodb", label: "DynamoDB", category: "database", featured: false, aliases: ["dynamo db", "amazon dynamodb"] },
  { slug: "cassandra", label: "Cassandra", category: "database", featured: false, aliases: ["apache cassandra"] },
  { slug: "firebase", label: "Firebase", category: "database", featured: false, aliases: ["firestore"] },

  // Practices and tools
  { slug: "ci-cd", label: "CI/CD", category: "practice", featured: true, aliases: ["ci cd", "cicd", "continuous integration", "continuous delivery"] },
  { slug: "git", label: "Git", category: "practice", featured: true, aliases: ["git scm"] },
  { slug: "jenkins", label: "Jenkins", category: "practice", featured: true, aliases: [] },
  { slug: "github-actions", label: "GitHub Actions", category: "practice", featured: false, aliases: ["github actions", "gh actions"] },
  { slug: "prometheus", label: "Prometheus", category: "practice", featured: false, aliases: ["prometheus monitoring"] },
  { slug: "grafana", label: "Grafana", category: "practice", featured: false, aliases: [] },
  { slug: "rest-apis", label: "REST APIs", category: "practice", featured: true, aliases: ["rest", "rest api", "restful apis", "restful api"] },
  { slug: "graphql", label: "GraphQL", category: "practice", featured: false, aliases: ["graph ql"] },
  { slug: "microservices", label: "Microservices", category: "practice", featured: false, aliases: ["micro services", "microservice"] },
  { slug: "agile", label: "Agile", category: "practice", featured: false, aliases: ["agile development"] },
  { slug: "jira", label: "Jira", category: "practice", featured: false, aliases: ["atlassian jira"] },
  { slug: "confluence", label: "Confluence", category: "practice", featured: false, aliases: [] },
  { slug: "scrum", label: "Scrum", category: "practice", featured: false, aliases: ["scrum framework"] },
  { slug: "tdd", label: "TDD", category: "practice", featured: false, aliases: ["test driven development", "test-driven development"] },
  { slug: "opentelemetry", label: "OpenTelemetry", category: "practice", featured: false, aliases: ["otel"] },
  { slug: "maven", label: "Maven", category: "practice", featured: false, aliases: ["apache maven"] },

  // Security
  { slug: "penetration-testing", label: "Penetration testing", category: "security", featured: false, aliases: ["pen testing", "pentest", "penetration testing"] },
  { slug: "siem", label: "SIEM", category: "security", featured: false, aliases: ["security information and event management"] },
  { slug: "iam", label: "IAM", category: "security", featured: false, aliases: ["identity and access management"] },
  { slug: "owasp", label: "OWASP", category: "security", featured: false, aliases: ["owasp top 10"] },
  { slug: "vault", label: "HashiCorp Vault", category: "security", featured: false, aliases: ["hashicorp vault", "vault"] },
  { slug: "burp-suite", label: "Burp Suite", category: "security", featured: false, aliases: ["burp", "burpsuite"] },
  { slug: "zero-trust", label: "Zero Trust", category: "security", featured: false, aliases: ["zero trust"] },
];

const TECHNOLOGY_BY_SLUG = new Map(
  TECHNOLOGIES.map((technology) => [technology.slug, technology]),
);

const CATEGORY_LABELS = new Map(
  TECHNOLOGY_CATEGORIES.map((category) => [category.id, category.label]),
);

/** Lowercase, strip wrapping punctuation, collapse whitespace. */
export function cleanTechnologyInput(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/^[\s"'`()\[\]{}<>.,;:!?]+/u, "")
    .replace(/[\s"'`()\[\]{}<>.,;:!?]+$/u, "")
    .replace(/\s+/gu, " ");
}

const ALIAS_TO_SLUG = new Map<string, string>();
for (const technology of TECHNOLOGIES) {
  const keys = [technology.slug, technology.label, ...technology.aliases];
  for (const key of keys) {
    ALIAS_TO_SLUG.set(cleanTechnologyInput(key), technology.slug);
  }
}

/**
 * Maps any supported raw technology label to one canonical slug.
 * Unknown strings return null and must be dropped by callers.
 */
export function normalizeTechnology(value: string): string | null {
  if (typeof value !== "string") return null;
  const cleaned = cleanTechnologyInput(value);
  if (!cleaned) return null;
  return ALIAS_TO_SLUG.get(cleaned) ?? null;
}

export function getTechnology(slug: string): Technology | null {
  return TECHNOLOGY_BY_SLUG.get(slug) ?? null;
}

export function getTechnologyLabel(slug: string): string | null {
  return TECHNOLOGY_BY_SLUG.get(slug)?.label ?? null;
}

export function getTechnologyCategoryLabel(
  category: TechnologyCategory,
): string {
  return CATEGORY_LABELS.get(category) ?? category;
}

export const FEATURED_TECHNOLOGIES: readonly Technology[] = TECHNOLOGIES.filter(
  (technology) => technology.featured,
);

export function groupTechnologies(
  technologies: readonly Technology[],
): ReadonlyArray<{ category: TechnologyCategory; label: string; items: readonly Technology[] }> {
  return TECHNOLOGY_CATEGORIES.flatMap((category) => {
    const items = technologies.filter(
      (technology) => technology.category === category.id,
    );
    return items.length > 0
      ? [{ category: category.id, label: category.label, items }]
      : [];
  });
}
