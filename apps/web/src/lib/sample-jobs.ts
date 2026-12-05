/**
 * Fictional sample data for the design prototype.
 * No real company, listing or application is represented here.
 */

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type SampleJob = {
  id: string;
  title: string;
  company: string;
  initials: string;
  logoClassName: string;
  location: string;
  workMode: WorkMode;
  employment: string;
  stack: readonly string[];
  posted: string;
  sourceLabel: string;
};

export const sampleJobs: readonly SampleJob[] = [
  {
    id: "northwind-frontend",
    title: "Senior Frontend Developer",
    company: "Northwind Labs",
    initials: "NL",
    logoClassName: "bg-[#eaf1ff] text-[#1d4ed8]",
    location: "Remote, Europe",
    workMode: "Remote",
    employment: "Full-time",
    stack: ["React", "TypeScript", "Next.js"],
    posted: "2d ago",
    sourceLabel: "Northwind Labs careers page",
  },
  {
    id: "halcyon-devops",
    title: "DevOps Engineer",
    company: "Halcyon Systems",
    initials: "HS",
    logoClassName: "bg-[#e9fbf4] text-[#0f766e]",
    location: "Berlin, Germany",
    workMode: "Hybrid",
    employment: "Full-time",
    stack: ["Kubernetes", "Terraform", "AWS"],
    posted: "3d ago",
    sourceLabel: "Halcyon Systems careers page",
  },
  {
    id: "kestrel-backend",
    title: "Software Engineer, Backend",
    company: "Kestrel Cloud",
    initials: "KC",
    logoClassName: "bg-[#eef0ff] text-[#4338ca]",
    location: "Remote, Worldwide",
    workMode: "Remote",
    employment: "Full-time",
    stack: ["Go", "PostgreSQL", "gRPC"],
    posted: "5d ago",
    sourceLabel: "Kestrel Cloud careers page",
  },
  {
    id: "marlow-platform",
    title: "Platform Engineer",
    company: "Marlow & Finch",
    initials: "MF",
    logoClassName: "bg-[#fff4e8] text-[#b45309]",
    location: "London, United Kingdom",
    workMode: "Hybrid",
    employment: "Full-time",
    stack: ["Go", "Kubernetes", "GCP"],
    posted: "1d ago",
    sourceLabel: "Marlow & Finch careers page",
  },
];

/** The first three listings, reused by the dashboard preview and the featured grid. */
export const featuredJobs: readonly SampleJob[] = sampleJobs.slice(0, 3);
