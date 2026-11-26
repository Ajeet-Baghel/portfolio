# Portfolio — Build Plan

Personal portfolio for **Ajeet Baghel** — inspired by modern animated developer portfolios, with an original design language (not a clone).

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + shadcn/ui components + Lucide icons
- **Animation:** GSAP 3.13+ (ScrollTrigger, ScrollSmoother — now free on npm), Framer Motion for component-level motion
- **3D:** Three.js via @react-three/fiber + @react-three/drei (particle/interactive hero backdrop)
- **Contact:** EmailJS (env-based keys, no backend needed)
- **Hosting:** Vercel

## Design Direction (differentiated from reference)

- Light theme: warm paper off-white + ink text + deep teal accent (reference is dark black+purple)
- Typography: Space Grotesk (display) + Inter (body) — not Geist
- Asymmetric editorial layout: sticky section labels, bento project cards — not centered marquees
- Intro: quick name/title reveal, not a terminal loading screen
- Signature interactions: custom cursor dot, magnetic buttons, scroll progress, particle hero field
- Cursor-tracking 3D **bull mascot** in the hero — original stylized model built from primitives
  (inspired-by only: the reference avatar is proprietary and its repo license forbids copying)

## Sections

1. Hero — name, role, pitch, 3D particle backdrop, CTAs
2. About — bio + stats
3. Tech Stack — categorized grid (languages / frameworks / tools)
4. Projects — 3–5 featured cards (horizontal scroll or alternating)
5. Experience — vertical timeline
6. Contact — EmailJS form + socials
7. Footer

## Commit Convention

One commit per feature — `feat:`, `chore:`, `fix:` prefixes, linked to GitHub issues (`Closes #N`).

## Roadmap / Issues

- [x] Scaffold: Vite + React + TS + Tailwind + deps
- [x] Layout shell: navbar, smooth scroll, section scaffolding
- [x] Hero + intro reveal
- [x] About + Tech Stack
- [x] Projects
- [x] Experience + Contact + Footer
- [x] 3D particles + scroll animations + cursor polish
- [ ] Responsive/a11y/SEO polish
- [ ] Deploy to Vercel
