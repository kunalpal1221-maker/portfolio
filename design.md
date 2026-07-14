

Aesthetic: Vibrant dark. Think: deep space meets neon city. Rich, saturated colours that glow. Not flat. Not pastel. Alive.
Key feel: Scrolling through this site should feel like descending through different worlds. Each section has its own colour temperature and atmosphere — but they all belong together.
Reference energy:

Stripe.com (dynamic gradient backgrounds, premium feel)
Lusion.co (immersive scroll experience)
Basement.studio (bold dark with vivid colour pops)
Linear.app (precision + colour)

The one thing people remember: The background. It constantly breathes, shifts, and responds. It's never static.
Framework:      Next.js 14 (App Router)
Styling:        Tailwind CSS v3
Animation:      Framer Motion
Scroll utility: react-intersection-observer
Icons:          lucide-react
Fonts:          next/font (Google) — Outfit (headings) + Inter (body)
Particles:      tsparticles (react-tsparticles) — for hero section only
Noise texture:  CSS SVG filter (no external package)


Global base:   #03040A  (deep space black)

Section palettes (background changes as you scroll into each):
─────────────────────────────────────────────────────────────
Hero:        Indigo → Violet   #1a0533 → #0d1a4d  (deep purple cosmos)
About:       Teal → Emerald    #051a1a → #0a2a1a  (deep ocean)
Skills:      Orange → Rose     #1a0d00 → #1a0a14  (ember glow)
Experience:  Blue → Cyan       #030d1a → #03141a  (arctic depths)
Projects:    Violet → Pink     #0f0326 → #1a0314  (neon dusk)
Contact:     Gold → Amber      #0f0a00 → #1a0f00  (golden hour)
─────────────────────────────────────────────────────────────

Accent colours (one per section — used for glows, highlights, borders):
Hero:        #7C3AED  (vivid violet)
About:       #10B981  (electric emerald)
Skills:      #F97316  (vivid orange)
Experience:  #0EA5E9  (electric sky)
Projects:    #EC4899  (hot pink)
Contact:     #F59E0B  (amber gold)

Text always: #F1F5F9 primary, #94A3B8 secondary
THE DYNAMIC BACKGROUND — CORE FEATURE
This is the most important component. It must work like this:
Behaviour:

A fixed full-screen <div> sits behind all content (position: fixed, z-index: 0)
It contains 3 layers:

Base gradient — slow-morphing radial gradient, changes colour per active section
Noise overlay — SVG feTurbulence grain, opacity: 0.06, adds texture depth
Floating orbs — 3–4 blurred colour blobs that drift slowly (blur(120px))



How section detection works:
tsx// DynamicBackground.tsx
'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SECTION_THEMES = {
  hero:       { from: '#1a0533', to: '#0d1a4d', accent: '#7C3AED', orb1: '#4C1D95', orb2: '#1E3A8A' },
  about:      { from: '#051a1a', to: '#0a2a1a', accent: '#10B981', orb1: '#064E3B', orb2: '#065F46' },
  skills:     { from: '#1a0d00', to: '#1a0a14', accent: '#F97316', orb1: '#7C2D12', orb2: '#831843' },
  experience: { from: '#030d1a', to: '#03141a', accent: '#0EA5E9', orb1: '#0C4A6E', orb2: '#164E63' },
  projects:   { from: '#0f0326', to: '#1a0314', accent: '#EC4899', orb1: '#581C87', orb2: '#831843' },
  contact:    { from: '#0f0a00', to: '#1a0f00', accent: '#F59E0B', orb1: '#78350F', orb2: '#92400E' },
}

// Listen to a global event dispatched by SectionWrapper when section enters view
// Update background colours with Framer Motion animate
SectionWrapper dispatches which section is active:
tsx// SectionWrapper.tsx — wraps every section
'use client'
import { useInView } from 'react-intersection-observer'
import { useEffect } from 'react'

export function SectionWrapper({ id, children }) {
  const { ref, inView } = useInView({ threshold: 0.3 })

  useEffect(() => {
    if (inView) {
      window.dispatchEvent(new CustomEvent('sectionchange', { detail: { section: id } }))
    }
  }, [inView, id])

  return <section id={id} ref={ref}>{children}</section>
}
Background transition: Framer Motion animate with transition: { duration: 1.2, ease: 'easeInOut' } on all colour values. Smooth crossfade between worlds.
Orb animation: Each orb has animate={{ x, y }} on a slow loop (10–20s) using keyframes. They drift lazily around their quadrant.

NAVBAR

position: fixed, full width, z-index: 50
backdrop-filter: blur(20px) + background: rgba(3,4,10,0.6)
Left: your initials in a small box with accent-colour border — colour changes with active section
Center: smooth-scroll nav links — Hero, About, Skills, Work, Contact
Right: "Hire Me" button — glows with section accent colour
Active link: underline that is the current section's accent colour
On mobile: hamburger → slide-down menu

Active section highlight:
tsx// Nav links track active section via same CustomEvent
// Active link gets: color = currentAccent, border-bottom = currentAccent
// Transition: 300ms ease

SECTION SPECS

HERO
Full viewport. Single scroll snap.
Layout:
[Floating particles layer — tsparticles, sparse, slow-moving dots]

[Center content — z-index above particles]
  "Available for work" pill — pulsing dot + text — top, animated slide down
  
  Huge heading — 2 lines:
    Line 1: "Hi, I'm"  ← muted, smaller
    Line 2: [YOUR NAME] ← massive (clamp 4rem–9rem), gradient text
    
  Role tag: [Your Role] — monospace font, accent colour, typewriter effect
  
  Tagline: your tagline — muted, medium size, fade in after role
  
  CTA row:
    [View My Work ↓]   ← filled button with glow + pulse animation
    [Download Resume]  ← ghost button
    
  Scroll indicator — bottom center — bouncing arrow + "scroll" text
Gradient text on name:
cssbackground: linear-gradient(135deg, #A78BFA 0%, #60A5FA 50%, #34D399 100%);
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;
background-size: 200% 200%;
animation: gradient-pan 4s ease infinite;
Particles config (tsparticles):
js{
  particles: {
    number: { value: 60 },
    color: { value: ['#7C3AED', '#3B82F6', '#10B981'] },
    opacity: { value: { min: 0.1, max: 0.4 } },
    size: { value: { min: 1, max: 3 } },
    move: { enable: true, speed: 0.6, direction: 'none', random: true },
    links: { enable: true, distance: 150, opacity: 0.15, width: 1, color: '#7C3AED' }
  },
  background: { color: 'transparent' }
}
Framer Motion entrance: Each element staggers in from bottom with opacity 0→1. Delays: pill=0s, line1=0.2s, name=0.4s, role=0.8s, tagline=1.0s, CTAs=1.2s.

ABOUT
Two-column layout.
Left column:

Section label: "01 — About" in small caps, accent colour
Large heading: "A bit about me"
2-paragraph bio (your content)
Location badge: 📍 [City] — pill with emerald border
"Years coding" + "Projects shipped" + "Coffees consumed" — 3 stat numbers, large, with counting animation on scroll-enter (0 → final number over 1.5s)

Right column:

A large decorative element: a div with your initials at massive scale (font-size: 12rem), filled with the same gradient as hero name, opacity: 0.08 — just visible, ghosted. Creates depth.
Over it: a bordered card with a few "currently" items — e.g. "Currently building: [Project]", "Currently reading: [Book]", "Currently listening: [Artist]" — these are personal touches

Entrance: Left slides in from left, right from right. useInView triggers both.

SKILLS
Layout: Scattered, organic — not a boring grid.

Section heading: "What I work with"
Skills float in a flex-wrap container but with randomised margin offsets (subtle, not chaotic) — gives an organic flow feel
Each skill pill: icon (Simple Icons via <img src="https://cdn.simpleicons.org/[name]/[hexcolour]">), label, subtle background
On hover: pill glows with orange accent, scales 1.06, icon brightens
Pills enter with stagger: each one fades+scales in from 0.8→1 with 60ms delay per pill
Background orbs in this section: orange/rose palette — warm, fiery


EXPERIENCE
Vertical timeline.

Section heading: "Where I've been"
Timeline: vertical line running down center, scaleY animates 0→1 on scroll-enter (Framer Motion useScroll + useTransform)
Each role: alternating left/right layout on desktop, single column on mobile
Each card: backdrop-filter: blur, border in current section accent (#0EA5E9), company name large, role medium, dates small, summary text, tech tags at bottom
On scroll-enter: cards slide in from their respective side (left cards from left, right from right)
Timeline dot: circle at intersection point, glows section accent colour, pulses


PROJECTS
Featured work grid.

Section heading: "Selected Work" with project count in muted: "(03)"
Layout: Tall cards, 1 column on mobile, 2 columns on desktop
Each card:

Top area: project number (01, 02, 03) — huge, ghost text, top-left
Gradient overlay unique per project (use vivid colours: violet+blue, pink+orange, teal+green)
Project title — large, white
Tech stack pills
Description — 1–2 lines, muted
Bottom: "Live ↗" + "Code ↗" links


Card hover: scale(1.02), border glow in pink accent, gradient shifts brightness
Cards enter: scale from 0.95→1 + fade, stagger 150ms


CONTACT
Simple. Powerful. Closing the experience.

Full section height
Center-aligned
Huge heading (2 lines):

"Got an idea?"
"Let's build it." ← gradient text again


Muted subtext: "I'm currently available for freelance and full-time opportunities"
Status pill: pulsing green dot + "Open to work" — if openToWork: true
Big email link: your email, giant, hover = sweeping underline in gold accent
Social icons row: GitHub, LinkedIn, Twitter, Instagram — 28px Lucide icons, muted → accent on hover, 1.1 scale
Bottom: a thin divider then copyright line


SCROLL BEHAVIOUR
The site scrolls normally (no scroll-snap except hero). Smooth scroll enabled via:
js// next.config.js
// CSS: html { scroll-behavior: smooth; }
Nav links use href="#section-id" — native smooth scroll.
The dynamic background responds to scroll position giving the illusion that the world around the content is changing as you scroll, even though the content itself doesn't snap.

FRAMER MOTION PATTERNS
Standard section entrance (reuse this):
tsxconst variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 }
}

// In component:
const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true })

<motion.div
  ref={ref}
  variants={variants}
  initial="hidden"
  animate={inView ? 'visible' : 'hidden'}
  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
>
Stagger children:
tsx<motion.div
  variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
  initial="hidden"
  animate={inView ? 'visible' : 'hidden'}
>
  {items.map(item => (
    <motion.div key={item} variants={variants}>{item}</motion.div>
  ))}
</motion.div>
Number counter animation:
tsx// Use Framer Motion useMotionValue + useTransform + animate
// Animate from 0 to target number on inView, duration 1.5s
// Display rounded integer

TAILWIND CONFIG ADDITIONS
ts// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['var(--font-outfit)'],
        inter:  ['var(--font-inter)'],
        mono:   ['var(--font-mono)'],
      },
      animation: {
        'gradient-pan':   'gradient-pan 4s ease infinite',
        'pulse-glow':     'pulse-glow 2s ease-in-out infinite',
        'float':          'float 6s ease-in-out infinite',
        'bounce-subtle':  'bounce-subtle 2s ease-in-out infinite',
      },
      keyframes: {
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':       { backgroundPosition: '100% 50%' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(124,58,237,0.4)' },
          '50%':       { boxShadow: '0 0 0 12px rgba(124,58,237,0)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-12px)' },
        },
        'bounce-subtle': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':       { transform: 'translateY(6px)' },
        },
      },
    },
  },
  plugins: [],
}

export default config

GLOBALS.CSS ADDITIONS
css/* globals.css — add after Tailwind directives */

html {
  scroll-behavior: smooth;
}

body {
  background: #03040A;
  color: #F1F5F9;
  overflow-x: hidden;
}

/* Grain overlay — applied to DynamicBackground noise layer */
.grain {
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
  opacity: 0.04;
  pointer-events: none;
}

/* Gradient text utility */
.gradient-text {
  background: linear-gradient(135deg, #A78BFA 0%, #60A5FA 50%, #34D399 100%);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradient-pan 4s ease infinite;
}

/* Glowing border card */
.glow-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  transition: border-color 300ms ease, box-shadow 300ms ease;
}
.glow-card:hover {
  border-color: var(--accent, rgba(124,58,237,0.5));
  box-shadow: 0 0 24px -4px var(--accent, rgba(124,58,237,0.3));
}

/* Custom scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: #03040A; }
::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
::-webkit-scrollbar-thumb:hover { background: #7C3AED; }

METADATA (app/layout.tsx)
tsxexport const metadata = {
  title: '[Your Name] — [Your Role]',
  description: '[Your tagline]',
  openGraph: {
    title: '[Your Name] — [Your Role]',
    description: '[Your tagline]',
    url: 'https://[yourdomain]',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '[Your Name]',
    description: '[Your tagline]',
    images: ['/og-image.jpg'],
  },
}