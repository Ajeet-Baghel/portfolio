/**
 * Work, leadership + education timeline — newest first.
 */

export interface ExperienceItem {
  kind: "work" | "leadership" | "education";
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
    role: "LLM Post-Training Intern",
    org: "Ethara AI",
    period: "Jan 2026 — Feb 2026",
    location: "Gurugram",
    points: [
      "Contributed to data preparation and evaluation tasks on AI and data projects supporting Large Language Model post-training workflows.",
      "Prepared and curated training data, and evaluated model outputs for accuracy, quality and instruction-following against project guidelines.",
    ],
    tags: ["LLM Post-Training", "Data Curation", "Model Evaluation"],
  },
  {
    kind: "leadership",
    role: "President",
    org: "Gita Club (IYF-GWL)",
    period: "2+ years",
    location: "Gwalior",
    points: [
      "Led student coordination for over two years — organized and hosted cultural and spiritual events.",
      "Coordinated with departmental in-charges and club members to plan and run events.",
    ],
    tags: ["Leadership", "Event Management"],
  },
  {
    kind: "education",
    role: "B.Tech, Computer Science Engineering",
    org: "Shri Ram Institute of Information Technology (RGPV)",
    period: "2022 — 2026",
    location: "Gwalior",
    points: [
      "Strong foundation in data structures & algorithms, OOP and databases.",
      "Certified: Java Data Structures & Algorithms — NPTEL (IIT Madras); Full Stack Web Development — Coding Thinker, Gwalior.",
      "NCC C-Certificate (B Grade).",
    ],
  },
];
