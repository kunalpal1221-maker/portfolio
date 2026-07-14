/**
 * content.js — SINGLE SOURCE OF TRUTH for all site copy & data.
 * Edit here to update the site; no render logic lives in this file.
 * Anything marked  // TODO(swap)  is a placeholder to replace later.
 */

export const profile = {
  name: 'Kunal Pal',
  role: 'AI/ML Engineer',
  tagline: 'Building end-to-end intelligent systems.',
  location: 'Indore, Madhya Pradesh',
  timezone: 'Asia/Kolkata',        // drives the live local-time chip in Act V
  email: 'Kunalpal1221@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/kunalpal1221-maker' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kunal-pal-95937b322/' },
  ],
  // Dark, high-contrast portrait (~1200×1500). Ships as an SVG placeholder.
  portrait: 'assets/portrait.svg', // TODO(swap): replace with your real photo (jpg/png works too)
  resume: 'assets/resume.pdf',     // TODO(swap): drop in your real resume
};

export const about = {
  heading: 'Signal, out of the noise.',
  body: [
    'I’m an AI/ML engineer who likes the whole pipeline — from raw, messy data to a model that ships and actually holds up in production.',
    'My focus sits across machine learning, generative AI, NLP and deep learning. I care about systems that are legible: models you can reason about, debug, and trust.',
  ],
  // Counting stats (count up on scroll-enter). value is the target integer.
  stats: [
    { value: 5, label: 'Core domains' },
    { value: 3, label: 'Projects shipped' },       // TODO(swap): real count
    { value: 2027, label: 'Graduating', raw: true }, // raw = don't format/animate as count
  ],
  education: {
    school: 'Prestige Institute of Engineering, Management and Research',
    degree: 'B.Tech · AI/ML',
    years: '2023 – 2027',
  },
};

// Act III — the work reel. Order = filmstrip order.
// Every entry carries the same shape (blurb + 2 highlights + metric) so the
// cards read as equally-weighted work, not "one real project + two stubs" —
// swap the TODO(swap) placeholders without touching act3-work.js or the CSS.
export const projects = [
  {
    id: 'toxicity',
    title: 'Toxicity Analysis',
    blurb: 'Filters toxic text from social-media streams in real time.',
    highlights: [
      'Real-time inference on live text streams',
      'Transformer-based toxicity classifier',
    ],
    stack: ['Python', 'NLP', 'Transformers'],
    metric: 'Content-moderation pipeline',
    live: '',                                  // TODO(swap)
    code: '',                                  // TODO(swap)
  },
  {
    id: 'project-2',
    title: 'Project Two',                      // TODO(swap)
    blurb: 'One-sentence description of what it does.',
    highlights: [
      'Key result — swap in real metric',
      'Key detail — swap in real metric',
    ],
    stack: ['PyTorch', 'CV'],
    metric: 'Placeholder',
    live: '',
    code: '',
  },
  {
    id: 'project-3',
    title: 'Project Three',                    // TODO(swap)
    blurb: 'One-sentence description of what it does.',
    highlights: [
      'Key result — swap in real metric',
      'Key detail — swap in real metric',
    ],
    stack: ['GenAI', 'RAG'],
    metric: 'Placeholder',
    live: '',
    code: '',
  },
];

// Act IV — skill constellation. weight (0..1) = proficiency = node brightness/size.
// group ties related nodes together (drawn as edges within a group).
export const skills = [
  { label: 'Machine Learning', weight: 0.95, group: 'core' },
  { label: 'Deep Learning', weight: 0.9, group: 'core' },
  { label: 'Generative AI', weight: 0.85, group: 'core' },
  { label: 'NLP', weight: 0.88, group: 'lang' },
  { label: 'Transformers', weight: 0.8, group: 'lang' },
  { label: 'PyTorch', weight: 0.82, group: 'tools' },
  { label: 'Python', weight: 0.92, group: 'tools' },
  { label: 'Computer Vision', weight: 0.7, group: 'core' },
];

// Act IV — the process playhead beats.
export const process = ['Data', 'Model', 'Insight', 'Impact'];

export const contact = {
  heading: 'Let’s build something worth lighting up.',
  sub: 'Open to internships, research and full-time AI/ML roles.',
  availability: 'Available for opportunities', // the pulsing status badge in Act V
  // cycling ghost-text for the transmission console's input (ui/transmission.js)
  prompts: [
    'Say hello…',
    'Pitch a project…',
    'Ask about the toxicity pipeline…',
    'Just say hi…',
  ],
};
