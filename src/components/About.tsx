import { motion, type Variants } from "framer-motion";
import Section from "./Section";

const stats = [
  { value: "3", label: "Full-stack AI projects live" },
  { value: "80+", label: "LeetCode problems solved" },
  { value: "2+ yrs", label: "Leading the Gita Club" },
];

const reveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function About() {
  return (
    <Section id="about" label="About">
      <motion.div
        variants={reveal}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        <h3 className="font-display text-4xl leading-tight md:text-5xl">
          Backend-minded, AI-curious engineer.
        </h3>

        <div className="mt-6 max-w-2xl space-y-4 leading-relaxed text-muted">
          <p>
            I'm Ajeet — a Computer Science Engineering graduate (2026) from
            Gwalior. I like building the full path of an app: Java and Spring
            Boot services, REST APIs, SQL schemas, and the React frontend on
            top.
          </p>
          <p>
            Lately that means AI: retrieval-augmented generation with Spring
            AI, Gemini embeddings and pgvector, and LLM integrations with
            Groq. At Ethara AI I worked on the other side of the model too —
            curating training data and evaluating LLM outputs for quality and
            instruction-following.
          </p>
          <p>
            Off the keyboard: I've led the Gita Club (IYF-GWL) as President for
            over two years, organizing cultural and spiritual events, and I
            hold an NCC C-Certificate.
          </p>
        </div>

        <dl className="mt-12 grid grid-cols-1 border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="flex flex-col-reverse py-6 sm:px-6 sm:first:pl-0"
            >
              <dt className="mt-2 text-sm text-muted">{label}</dt>
              <dd className="font-display text-5xl leading-none text-foreground">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </Section>
  );
}
