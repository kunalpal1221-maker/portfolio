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
  resume: 'assets/resume.pdf',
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
    { value: 3, label: 'Projects shipped' },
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
    id: 'erp-boq',
    title: 'AI-Embedded ERP — Blueprint to BOQ',
    blurb: 'Auto-generates Bills of Quantities straight from floor-layout blueprints.',
    highlights: [
      'YOLOv8 + Tesseract OCR + LoRA-fine-tuned Llama 3B pipeline',
      'Eliminated 80% of manual audit effort',
    ],
    stack: ['YOLOv8', 'OCR', 'LoRA', 'Llama 3B'],
    metric: '80% less manual audit effort',
    live: '',
    code: '',
  },
  {
    id: 'rag-query-engine',
    title: 'Enterprise RAG Query Engine',
    blurb: 'Natural-language querying over business data for enterprise ERP users.',
    highlights: [
      'LangChain + Pinecone + OpenAI API RAG pipeline',
      'Sub-3s latency, 99%+ uptime for 15–20 concurrent users',
    ],
    stack: ['LangChain', 'Pinecone', 'OpenAI API', 'FastAPI'],
    metric: 'Sub-3s latency · 99%+ uptime',
    live: '',
    code: '',
  },
  {
    id: 'toxicity',
    title: 'Multi-Label Toxicity Detection',
    blurb: 'Classifies toxic text across six categories in real time.',
    highlights: [
      'Stacked LSTM + BERT classifier, trained on 150K+ samples',
      'Cut false-positive rate by 18% via threshold tuning',
    ],
    stack: ['TensorFlow', 'LSTM', 'BERT', 'Hugging Face'],
    metric: '150K+ samples · 6 toxicity categories',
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
