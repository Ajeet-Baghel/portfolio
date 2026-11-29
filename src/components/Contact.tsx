import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import {
  ArrowUpRight,
  CheckCircle2,
  Github,
  Linkedin,
  Loader2,
  Send,
} from "lucide-react";
import Section from "./Section";
import { profile } from "../data/profile";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID as
  | string
  | undefined;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as
  | string
  | undefined;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as
  | string
  | undefined;
const emailConfigured = !!(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

const socialIcon = { LinkedIn: Linkedin, GitHub: Github } as const;

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-md border border-border bg-background/60 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 outline-none transition-colors focus:border-accent/70 focus:ring-2 focus:ring-accent/20";

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    // No EmailJS keys yet → fall back to the visitor's mail client.
    if (!emailConfigured) {
      const data = new FormData(form);
      const to = profile.email;
      const subject = encodeURIComponent(
        `Portfolio contact from ${data.get("name")}`,
      );
      const body = encodeURIComponent(
        `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`,
      );
      if (to) {
        window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      } else {
        window.open(profile.socials[0].url, "_blank", "noopener");
      }
      return;
    }

    setStatus("sending");
    try {
      await emailjs.sendForm(SERVICE_ID!, TEMPLATE_ID!, form, {
        publicKey: PUBLIC_KEY!,
      });
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  return (
    <Section id="contact" label="Contact">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h3 className="font-display text-5xl leading-[1.02] md:text-6xl">
            Let's build
            <br />
            something <span className="italic text-accent">great.</span>
          </h3>
          <p className="mt-6 max-w-md leading-relaxed text-muted">
            Graduating in 2026 and open to full-time software engineering
            roles — especially backend and AI. Drop a message and I'll get
            back to you soon.
          </p>

          <ul className="mt-10 space-y-3">
            {profile.socials.map(({ label, url }) => {
              const Icon = socialIcon[label as keyof typeof socialIcon];
              return (
                <li key={label}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-md border border-border bg-surface px-5 py-4 transition-colors hover:border-accent/50"
                  >
                    <span className="flex items-center gap-3 text-sm">
                      {Icon && <Icon size={18} className="text-accent" />}
                      {label}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </motion.div>

        <motion.form
          ref={formRef}
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4 rounded-md border border-border bg-surface p-6 md:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-muted">
                Name
              </span>
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Jane Doe"
                className={field}
              />
            </label>
            <label className="block">
              <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-muted">
                Email
              </span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="jane@company.com"
                className={field}
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-muted">
              Message
            </span>
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Tell me about your project…"
              className={`${field} resize-none`}
            />
          </label>

          <button
            type="submit"
            disabled={status === "sending"}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-bright disabled:opacity-60"
          >
            {status === "sending" ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Sending…
              </>
            ) : status === "sent" ? (
              <>
                <CheckCircle2 size={16} /> Message sent
              </>
            ) : (
              <>
                Send message
                <Send
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </>
            )}
          </button>

          <p role="status" className="min-h-5 text-center text-xs text-muted">
            {status === "error" && (
              <span className="text-red-400">
                Something went wrong — try LinkedIn instead.
              </span>
            )}
            {status === "sent" && "Thanks! I'll get back to you soon."}
          </p>
        </motion.form>
      </div>
    </Section>
  );
}
