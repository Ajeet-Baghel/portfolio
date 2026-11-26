import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Quick name reveal on first load: letters rise in, an accent bar
 * sweeps under them, then the panel lifts away. ~1.6s total.
 */
const NAME = "Ajeet Baghel";

export default function Intro() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const t = setTimeout(() => setShow(false), reduce ? 300 : 1600);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!show) document.body.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[1000] grid place-items-center bg-background"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <div className="relative">
            <h1 className="flex overflow-hidden font-display text-4xl font-bold tracking-tight md:text-6xl">
              {NAME.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    delay: 0.1 + i * 0.035,
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block whitespace-pre"
                >
                  {ch}
                </motion.span>
              ))}
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-accent"
              >
                .
              </motion.span>
            </h1>
            <motion.span
              className="absolute -bottom-3 left-0 h-[2px] w-full origin-left bg-accent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                delay: 0.55,
                duration: 0.7,
                ease: [0.65, 0, 0.35, 1],
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
