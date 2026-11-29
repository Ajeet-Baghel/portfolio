/**
 * Railway-station style LED announcement board. Purely decorative —
 * the message is duplicated so the CSS marquee loops seamlessly.
 */

const MESSAGE = [
  "Attention please!",
  "Tell us your requirements — hunt them with the bull, and we'll be updated.",
  "Every planet is a tech I work with: Java · Spring Boot · Spring AI · React · PostgreSQL · MongoDB · Node.js",
  "Click a planet to hunt it",
];

function Run() {
  return (
    <span className="flex shrink-0 items-center">
      {MESSAGE.map((m) => (
        <span key={m} className="flex items-center">
          <span className="px-6">{m}</span>
          <span aria-hidden className="text-amber-500/60">◆</span>
        </span>
      ))}
    </span>
  );
}

export default function RailwayTicker({ className = "" }: { className?: string }) {
  return (
    <div
      role="marquee"
      aria-label={MESSAGE.join(" ")}
      className={`led-board relative w-full min-w-0 overflow-hidden rounded-md border border-[#2a2a2a] bg-[#0b0b0b] py-2 shadow-[inset_0_0_18px_rgba(0,0,0,0.9)] ${className}`}
    >
      {/* platform tag, like the fixed left panel on station boards */}
      <span className="absolute inset-y-0 left-0 z-10 flex items-center border-r border-[#2a2a2a] bg-[#0b0b0b] px-3 font-led text-[11px] text-amber-500">
        PF 1
      </span>
      {/* padding lives outside the track so the -50% loop has no seam */}
      <div className="ml-14 overflow-hidden">
        <div aria-hidden className="led-track flex w-max font-led text-sm text-amber-400 [text-shadow:0_0_6px_rgba(251,191,36,0.75)]">
          <Run />
          <Run />
        </div>
      </div>
      {/* dot-matrix grid overlay */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_45%,rgba(0,0,0,0.55)_46%)] bg-[size:3px_3px]"
      />
    </div>
  );
}
