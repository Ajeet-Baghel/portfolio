import { motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { lazy, Suspense } from "react";
import Magnetic from "./Magnetic";
import { profile } from "../data/profile";

const BullCharacter = lazy(() => import("./BullCharacter"));

const linkedin = profile.socials.find((s) => s.label === "LinkedIn")!.url;

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 1.7 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 pt-16 lg:grid-cols-[1.15fr_1fr]">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p
            variants={item}
            className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted"
          >
            <span>Gwalior, India</span>
            <span aria-hidden className="h-px w-6 bg-border" />
            <span>B.Tech CSE, 2026</span>
            <span aria-hidden className="h-px w-6 bg-border" />
            <span className="text-accent">Open to work</span>
          </motion.p>

          <motion.h1
            variants={item}
            className="font-display text-6xl leading-[0.95] md:text-8xl"
          >
            Ajeet Baghel
          </motion.h1>

          <motion.h2
            variants={item}
            className="mt-4 font-display text-3xl italic text-muted md:text-5xl"
          >
            I build AI-powered full-stack apps.
          </motion.h2>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted"
          >
            CSE graduate (2026) working across Java, Spring Boot and React —
            from RAG pipelines with Spring AI and pgvector to full-stack apps
            on Node.js and MongoDB. Previously an LLM post-training intern at
            Ethara AI.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-wrap gap-4">
            <Magnetic>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-bright"
              >
                View my work
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-md border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent/60"
              >
                Connect on LinkedIn
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>

        <motion.div
          className="hidden h-[500px] min-w-0 lg:block"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={null}>
            <BullCharacter />
          </Suspense>
        </motion.div>

        <motion.a
          href="#about"
          aria-label="Scroll to about section"
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted transition-colors hover:text-accent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 0.8 }}
        >
          <motion.span
            className="block"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown size={20} />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
