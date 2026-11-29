import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, GraduationCap, Users } from "lucide-react";
import Section from "./Section";
import { experience } from "../data/experience";

/**
 * Vertical timeline — the accent rail "draws" itself as you scroll
 * through the section; each entry slides in from the right.
 */
export default function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 60%"],
  });
  const rail = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <Section id="experience" label="Experience">
      <ol ref={listRef} className="relative space-y-12 pl-10">
        {/* static track + animated fill */}
        <span
          aria-hidden
          className="absolute left-[11px] top-1 bottom-1 w-px bg-border"
        />
        <motion.span
          aria-hidden
          style={{ scaleY: rail }}
          className="absolute left-[11px] top-1 bottom-1 w-px origin-top bg-accent shadow-[0_0_12px_var(--color-accent)]"
        />

        {experience.map((item) => {
          const Icon =
            item.kind === "education"
              ? GraduationCap
              : item.kind === "leadership"
                ? Users
                : Briefcase;
          return (
            <motion.li
              key={item.role + item.org}
              className="relative"
              initial={{ opacity: 0, x: 32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="absolute -left-10 top-0.5 grid h-6 w-6 place-items-center rounded-full border border-accent/50 bg-background text-accent">
                <Icon size={12} />
              </span>

              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-2xl leading-tight">
                  {item.role}{" "}
                  <span className="italic text-accent">at {item.org}</span>
                </h3>
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  {item.period}
                  {item.location && ` · ${item.location}`}
                </p>
              </div>

              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                {item.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {p}
                  </li>
                ))}
              </ul>

              {item.tags && (
                <p className="mt-4 font-mono text-[11px] text-muted/80">
                  {item.tags.join(" / ")}
                </p>
              )}
            </motion.li>
          );
        })}
      </ol>
    </Section>
  );
}
