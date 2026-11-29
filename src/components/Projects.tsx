import { motion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { projects, type Project } from "../data/projects";

const grid: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const link =
  "inline-flex items-center gap-1 text-sm text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-accent";

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const { title, description, tags, repo, live } = project;
  return (
    <motion.li
      variants={card}
      className="group grid gap-3 border-t border-border py-8 md:grid-cols-[56px_1fr_auto] md:gap-8"
    >
      <span className="font-mono text-xs text-muted">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div>
        <h3 className="font-display text-3xl leading-tight transition-colors group-hover:text-accent">
          {title}
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {description}
        </p>
        <p className="mt-4 font-mono text-[11px] text-muted/80">
          {tags.join(" / ")}
        </p>
      </div>

      <div className="flex gap-6 md:flex-col md:items-end md:gap-2 md:pt-2">
        {live && (
          <a href={live} target="_blank" rel="noopener noreferrer" className={link}>
            Live <ArrowUpRight size={14} />
          </a>
        )}
        {repo && (
          <a href={repo} target="_blank" rel="noopener noreferrer" className={link}>
            Code <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </motion.li>
  );
}

export default function Projects() {
  return (
    <Section id="projects" label="Projects">
      <motion.ol
        variants={grid}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="border-b border-border"
      >
        {projects.map((project, i) => (
          <ProjectRow key={project.title} project={project} index={i} />
        ))}
      </motion.ol>
    </Section>
  );
}
