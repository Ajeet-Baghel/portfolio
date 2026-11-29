import { motion, useInView, type Variants } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Database,
  Layers,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { lazy, Suspense, useRef } from "react";
import Section from "./Section";

const TechBubbles = lazy(() => import("./TechBubbles"));

interface Category {
  icon: LucideIcon;
  title: string;
  items: string[];
}

const categories: Category[] = [
  {
    icon: Code2,
    title: "Languages",
    items: ["Java", "JavaScript", "SQL", "HTML", "CSS"],
  },
  {
    icon: Layers,
    title: "Frameworks & Libraries",
    items: [
      "Spring Boot",
      "Spring AI",
      "React.js",
      "Next.js",
      "Express.js",
      "Tailwind CSS",
    ],
  },
  {
    icon: BrainCircuit,
    title: "AI & LLM",
    items: [
      "RAG Pipelines",
      "Google Gemini",
      "Groq",
      "LLM Post-Training",
      "Model Output Evaluation",
      "Embeddings & Semantic Search",
    ],
  },
  {
    icon: Server,
    title: "Backend & Architecture",
    items: [
      "RESTful APIs",
      "Microservices",
      "NATS JetStream",
      "Keycloak",
      "JWT Auth",
    ],
  },
  {
    icon: Database,
    title: "Databases",
    items: ["PostgreSQL", "pgvector", "MongoDB"],
  },
  {
    icon: Wrench,
    title: "Tools & Cloud",
    items: [
      "Git & GitHub",
      "AWS (Basic)",
      "Postman",
      "IntelliJ IDEA",
      "VS Code",
      "Claude Code",
    ],
  },
];

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function TechStack() {
  const playground = useRef<HTMLDivElement>(null);
  // only fetch the physics engine once the visitor nears the section
  const near = useInView(playground, { once: true, margin: "400px" });
  return (
    <Section id="stack" label="Tech Stack">
      <motion.div
        ref={playground}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-8 h-[360px] overflow-hidden rounded-md border border-border bg-surface/40 md:h-[440px]"
      >
        <Suspense fallback={null}>
          {near && <TechBubbles />}
        </Suspense>
        <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          Move your cursor through the bubbles
        </p>
      </motion.div>

      <motion.dl
        variants={list}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="divide-y divide-border border-y border-border"
      >
        {categories.map(({ icon: Icon, title, items }) => (
          <motion.div
            key={title}
            variants={card}
            className="grid gap-2 py-5 sm:grid-cols-[230px_1fr] sm:gap-6"
          >
            <dt className="flex items-center gap-3 text-sm font-medium text-foreground">
              <Icon size={16} className="text-muted" />
              {title}
            </dt>
            <dd className="text-sm leading-relaxed text-muted">
              {items.join("  ·  ")}
            </dd>
          </motion.div>
        ))}
      </motion.dl>
    </Section>
  );
}
