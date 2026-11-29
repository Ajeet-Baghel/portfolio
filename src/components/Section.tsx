import type { ReactNode } from "react";

const ORDER = ["about", "stack", "projects", "experience", "contact"];

interface SectionProps {
  id: string;
  label: string;
  children: ReactNode;
}

/**
 * Editorial section wrapper — sticky label column on the left,
 * content column on the right.
 */
export default function Section({ id, label, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-24 md:grid-cols-[160px_1fr]">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="font-mono text-xs text-muted">
            {String(ORDER.indexOf(id) + 1).padStart(2, "0")}
          </p>
          <h2 className="mt-1 font-display text-3xl italic leading-none text-foreground">
            {label}
          </h2>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
