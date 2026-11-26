/**
 * Work + education timeline — newest first.
 * TODO: replace placeholder entries with real history.
 */

export interface ExperienceItem {
  kind: "work" | "education";
  role: string;
  org: string;
  period: string;
  location?: string;
  points: string[];
  tags?: string[];
}

export const experience: ExperienceItem[] = [
  {
    kind: "work",
    role: "Software Engineer",
    org: "Your Company",
    period: "2024 — Present",
    location: "Remote",
    points: [
      "Own the frontend for a customer-facing dashboard used daily by thousands of users.",
      "Cut initial bundle size ~40% with route-level code splitting and lazy-loaded charts.",
      "Built a shared component library with motion primitives adopted across teams.",
    ],
    tags: ["React", "TypeScript", "Tailwind"],
  },
  {
    kind: "work",
    role: "Frontend Developer Intern",
    org: "Previous Company",
    period: "2023 — 2024",
    location: "India",
    points: [
      "Shipped responsive marketing pages and an onboarding flow with A/B tested variants.",
      "Wrote integration tests that caught regressions before release.",
    ],
    tags: ["Next.js", "Jest", "Figma"],
  },
  {
    kind: "education",
    role: "B.Tech, Computer Science",
    org: "Your University",
    period: "2020 — 2024",
    points: [
      "Focused on data structures, web systems and computer graphics.",
      "Led the college coding club's web team.",
    ],
  },
];
