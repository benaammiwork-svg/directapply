import { describe, expect, it } from "vitest";

import {
  FEATURED_TECHNOLOGIES,
  TECHNOLOGIES,
  TECHNOLOGY_CATEGORIES,
  cleanTechnologyInput,
  getTechnology,
  getTechnologyCategoryLabel,
  getTechnologyLabel,
  groupTechnologies,
  normalizeTechnology,
} from "./technologies.ts";

describe("technology vocabulary", () => {
  it("stays within the requested size and has unique slugs and labels", () => {
    expect(TECHNOLOGIES.length).toBeGreaterThanOrEqual(80);
    expect(TECHNOLOGIES.length).toBeLessThanOrEqual(120);
    expect(new Set(TECHNOLOGIES.map((technology) => technology.slug)).size).toBe(
      TECHNOLOGIES.length,
    );
    expect(new Set(TECHNOLOGIES.map((technology) => technology.label)).size).toBe(
      TECHNOLOGIES.length,
    );
  });

  it("covers every category", () => {
    const categories = new Set(TECHNOLOGIES.map((technology) => technology.category));
    expect(categories.size).toBe(TECHNOLOGY_CATEGORIES.length);
    expect(getTechnologyCategoryLabel("cloud")).toBe("Cloud and infrastructure");
  });

  it("features the common IT set only", () => {
    const featured = FEATURED_TECHNOLOGIES.map((technology) => technology.label);
    expect(featured).toEqual([
      "Java",
      "Python",
      "TypeScript",
      "JavaScript",
      "SQL",
      "Spring Boot",
      "Node.js",
      "React",
      "Angular",
      "AWS",
      "Azure",
      "Google Cloud",
      "Kubernetes",
      "Docker",
      "Terraform",
      "Linux",
      "PostgreSQL",
      "MySQL",
      "CI/CD",
      "Git",
      "Jenkins",
      "REST APIs",
    ]);
    expect(featured).not.toContain("HTML");
    expect(featured).not.toContain("CSS");
  });
});

describe("normalizeTechnology", () => {
  it.each([
    ["Node", "nodejs"],
    [" node.js ", "nodejs"],
    ["NODEJS", "nodejs"],
    ["React.js", "react"],
    ["(TypeScript)", "typescript"],
    ["Spring", "spring-boot"],
    ["Apache Spark", "apache-spark"],
    ["spark", "apache-spark"],
    ["C#", "csharp"],
    ["C++", "cpp"],
    ["restful APIs", "rest-apis"],
    ["scikit learn", "scikit-learn"],
    ["k8s", "kubernetes"],
    ["postgres", "postgresql"],
    ["  CI  CD  ", "ci-cd"],
  ])("maps %s to %s", (input, expected) => {
    expect(normalizeTechnology(input)).toBe(expected);
  });

  it("returns null for unknown, empty, and punctuation-only input", () => {
    expect(normalizeTechnology("Fortran")).toBeNull();
    expect(normalizeTechnology("")).toBeNull();
    expect(normalizeTechnology("   ")).toBeNull();
    expect(normalizeTechnology("()")).toBeNull();
  });

  it("cleans case, wrapping punctuation, and whitespace", () => {
    expect(cleanTechnologyInput("  (React.)  ")).toBe("react");
    expect(cleanTechnologyInput("C#")).toBe("c#");
    expect(cleanTechnologyInput("C++")).toBe("c++");
    expect(cleanTechnologyInput("Google   Cloud")).toBe("google cloud");
  });
});

describe("technology lookup and grouping", () => {
  it("resolves canonical labels", () => {
    expect(getTechnology("nodejs")?.label).toBe("Node.js");
    expect(getTechnologyLabel("postgresql")).toBe("PostgreSQL");
    expect(getTechnologyLabel("unknown")).toBeNull();
  });

  it("groups technologies in vocabulary category order", () => {
    const groups = groupTechnologies([
      getTechnology("docker")!,
      getTechnology("typescript")!,
      getTechnology("postgresql")!,
    ]);
    expect(groups.map((group) => group.label)).toEqual([
      "Languages",
      "Cloud and infrastructure",
      "Databases",
    ]);
    expect(groups[0]?.items[0]?.slug).toBe("typescript");
  });
});