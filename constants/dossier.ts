/**
 * Homepage "case file" content: the six sections, the career timeline and the
 * seven case files.
 *
 * Every fact here is the CV's own wording or comes from content already on the
 * site (constants/index.ts, constants/independent-analysis.ts). Nothing is
 * estimated or rounded up. Where a case has no real figure, `findings` is left
 * out and the page skips that block.
 */
import { SITE_CONFIG, PROJECTS, NOTCH_PROJECT, EBOOK_DATA, SKILLS_EVIDENCE_MAP, HERO_CONTENT, SERVICES } from "@/constants";
import { INDEPENDENT_ANALYSIS } from "@/constants/independent-analysis";

/* ───────────────────────── sections / HUD ───────────────────────── */

/** Accent names map to CSS in app/dossier.css (all inside the gold family). */
export type Accent = "gold" | "amber" | "bronze" | "champagne";

export const SECTIONS = [
  { id: "top", label: "Subject", accent: "gold" },
  { id: "career", label: "Career", accent: "amber" },
  { id: "methods", label: "Method", accent: "bronze" },
  { id: "files", label: "Case files", accent: "champagne" },
  { id: "writing", label: "Writing", accent: "amber" },
  { id: "services", label: "Services", accent: "bronze" },
  { id: "contact", label: "Contact", accent: "gold" },
] as const satisfies readonly { id: string; label: string; accent: Accent }[];

export const pad2 = (n: number) => String(n).padStart(2, "0");

/* ───────────────────────── hero ───────────────────────── */

export const DOSSIER_HERO = {
  first: "Shivam",
  last: "Chaturvedi",
  tag: "CLASS: RESEARCH ANALYST · STYLE: RESEARCH + AI",
  photo: "/assets/profile-hero.jpg",
  photoAlt: "Portrait of Shivam Chaturvedi in a dark blazer, in a bright office",
  /** The one-sentence pitch, shown large under the name. */
  value: "Research analyst who builds AI tools for research work",
  /** The CV's own summary line, already used as the old hero's subheadline. */
  line: HERO_CONTENT.subheadline,
};

/* ───────────────────────── career ───────────────────────── */

/**
 * THE one place to edit the career timeline.
 *
 *  - `end` is the last day ("YYYY-MM-DD"). Until that day is over the job reads
 *    "… – Present", is marked Current and owns the "Current role" banner. After
 *    it, the dates become "… – Dec 2026" and the banner moves on by itself (the
 *    home page is re-rendered hourly, so no redeploy is needed).
 *  - The `kind: "next"` entry is a placeholder. It stays hidden while a job is
 *    current and appears once none is. To fill it in: set `title`, `org`,
 *    `start`, `bullets`, and change `kind` to "job". Nothing here is invented.
 *  - `kind: "independent"` entries (the AI builder work) never take the banner.
 */
type RoleSource = {
  title: string;
  org: string;
  /** "YYYY", "YYYY-MM" or "YYYY-MM-DD" */
  start?: string;
  /** Last day, "YYYY-MM" or "YYYY-MM-DD". Omit while the role is open-ended. */
  end?: string;
  kind: "job" | "independent" | "next";
  bullets: string[];
};

/** CV, "Professional Experience" and "AI Projects", in date order. */
const ROLE_SOURCES: RoleSource[] = [
  {
    title: "Research Analyst",
    org: "ZIGRAM",
    start: "2021-11",
    end: "2024-01",
    kind: "job",
    bullets: [
      "Conducted AML/KYC research, due diligence and intelligence investigations across structured and unstructured information.",
      "Produced 100+ intelligence reports supporting compliance, risk analysis and investigative workflows.",
      "Performed structured entity research, data validation and quality checks across large datasets.",
    ],
  },
  {
    title: "Senior Research Associate",
    org: "Robin & Berry (formerly Jasper Colin Research)",
    start: "2024-09",
    end: "2026-12-24", // last day
    kind: "job",
    bullets: [
      "Deliver market intelligence and competitive research engagements across healthcare, BFSI, technology, industrial and other sectors.",
      "Conduct secondary research, market sizing, competitor benchmarking and structured business analysis.",
      "Apply AI and LLM workflows to research, information extraction and structured analysis, verifying outputs against primary sources.",
    ],
  },
  {
    title: "AI builder",
    org: "Independent projects",
    start: "2026",
    kind: "independent",
    bullets: [
      "Built 3 AI applications end to end: a live GenAI tool, a full-stack AI career platform and a native macOS AI app.",
      "Start from the business problem, then use AI to solve it, and validate every AI output.",
    ],
  },
  // Placeholder for what comes next. Fill in later (see the note above).
  { title: "Next role", org: "To be announced", kind: "next", bullets: [] },
];

export type Role = {
  no: string;
  title: string;
  org: string;
  dates: string;
  /** A job that has not ended yet. At most the one that owns the banner. */
  current: boolean;
  placeholder: boolean;
  bullets: string[];
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (d: string) => {
  const [y, m] = d.split("-");
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};
/** True once the whole last day has passed (a bare "YYYY-MM" means the end of that month). */
const hasEnded = (end: string | undefined, now: Date) => {
  if (!end) return false;
  const [y, m, d] = end.split("-").map(Number);
  const lastMoment = d ? new Date(y, m - 1, d + 1) : new Date(y, m, 1);
  return now.getTime() >= lastMoment.getTime();
};

/** The timeline as of `now`: dates, the current flag and the placeholder all follow ROLE_SOURCES. */
export function getRoles(now: Date = new Date()): Role[] {
  const jobOpen = ROLE_SOURCES.some((r) => r.kind === "job" && !hasEnded(r.end, now));
  return ROLE_SOURCES.filter((r) => r.kind !== "next" || !jobOpen).map((r, i) => {
    const ended = hasEnded(r.end, now);
    const placeholder = r.kind === "next";
    return {
      no: pad2(i + 1),
      title: r.title,
      org: r.org,
      dates: placeholder ? "Details to follow" : `${fmt(r.start!)} – ${r.end && ended ? fmt(r.end) : "Present"}`,
      current: r.kind === "job" && !ended,
      placeholder,
      bullets: r.bullets,
    };
  });
}

/** What the diagonal banner says, and which card it sits on. Never names a past employer. */
export function getBanner(roles: Role[]): { index: number; text: string } | null {
  const cur = roles.findIndex((r) => r.current);
  if (cur >= 0) return { index: cur, text: `Current role · ${roles[cur].org.split(" (")[0]}` };
  const next = roles.findIndex((r) => r.placeholder);
  return next >= 0 ? { index: next, text: "Next role · to be announced" } : null;
}

/** The CV's own numbers (the hero metrics) plus the count of apps built. */
export const CAREER_STATS = [
  ...HERO_CONTENT.metrics.map((m) => ({ value: m.value, label: m.label })),
  { value: "3", label: "Apps built and in use" },
];

/* ───────────────────────── methods ───────────────────────── */

const METHOD_LABELS = {
  researchIntelligence: "Research & intelligence",
  dueDiligence: "Due diligence",
  marketResearch: "Market research",
  validation: "Verification",
  aiResearch: "AI-assisted work",
  researchInfrastructure: "Research infrastructure",
} as const;

export type MethodRow = { key: string; label: string; steps: { skill: string; meaning: string; usage: string }[]; sources: string[] };

/** One row per skill group in SKILLS_EVIDENCE_MAP; one step per skill in it. */
export const METHOD_ROWS: MethodRow[] = (Object.keys(METHOD_LABELS) as (keyof typeof METHOD_LABELS)[]).map((key) => {
  // Five groups name each entry `skill`; researchInfrastructure names it `tool`.
  const group = SKILLS_EVIDENCE_MAP[key] as readonly { skill?: string; tool?: string; source: string; meaning: string; usage: string }[];
  return {
    key,
    label: METHOD_LABELS[key],
    steps: group.map(({ skill, tool, meaning, usage }) => ({ skill: (skill ?? tool ?? "").trim(), meaning, usage })),
    sources: [...new Set(group.flatMap((g) => g.source.split(/\s*[&/]\s*/)))],
  };
});

/* ───────────────────────── case files ───────────────────────── */

export type CaseImage = { src: string; alt: string; width: number; height: number };
export type CaseLink = { label: string; href: string; external?: boolean; download?: boolean };

export type CaseFile = {
  slug: string;
  /** "CF-01": the number on the tile and the case page. */
  no: string;
  name: string;
  kind: "Audit" | "Build";
  year: string;
  /** The one-liner shown in the hover preview. */
  summary: string;
  /** The line under the title on the case page. */
  hook: string;
  story: string[];
  findings?: { figure: string; text: string }[];
  tools: string[];
  /**
 * Real artefacts only: a PDF cover page or a real app screen. Never a photo of one
 * of this site's own report pages. First image is the tile/preview image. Empty =
 * typographic cover.
 */
  images: CaseImage[];
  links: CaseLink[];
  /** Page <title>/description for the non-report cases. */
  description: string;
};

const shot = (file: string, alt: string, w = 1280, h = 720): CaseImage => ({ src: `/dossier/${file}.webp`, alt, width: w, height: h });
const page = (file: string, alt: string): CaseImage => shot(file, alt, 900, 1274);

const piece = (slug: string) => {
  const p = INDEPENDENT_ANALYSIS.find((x) => x.slug === slug);
  if (!p) throw new Error(`dossier: unknown piece ${slug}`);
  return p;
};
const careercrm = PROJECTS.find((p) => p.slug === "careercrm")!;

const pdfLink = (slug: string): CaseLink[] => {
  const pdf = piece(slug).pdf;
  return pdf ? [{ label: "Download the PDF", href: pdf, download: true }] : [];
};
const reportLink: CaseLink = { label: "Read the full report", href: "#report" };

export const CASES: CaseFile[] = [
  {
    slug: "sumble-india-data-quality-audit",
    no: "CF-01",
    name: "Sumble",
    kind: "Audit",
    year: "2026",
    summary: "India coverage data-quality audit: job-post inflation, under-counted headcount, flattened hierarchies.",
    hook: piece("sumble-india-data-quality-audit").standfirst,
    story: [
      "I tested Sumble's organization, team, technology and job-post views on companies whose public data I could check independently, including Bajaj Finserv, Charles Schwab India, Tata Trusts and Bristlecone, with Walmart and Amazon as global reference points.",
      "I cross-checked Sumble's figures against company LinkedIn pages, careers pages and other public sources. For each finding I wrote what I saw, why it matters and a suggested fix.",
      "My conclusion: its India coverage has systematic gaps in deduplication, entity resolution and parent linking. These issues are fixable.",
    ],
    findings: [
      { figure: "~420", text: "“tech jobs” in each of Bajaj Finserv's Collections, Credit and Off Rolls teams, 419 of them tagged “Microsoft Excel”." },
      { figure: "97", text: "employees shown for Charles Schwab India, against 501 to 1,000 on its own LinkedIn page." },
      { figure: "856,299", text: "employees shown for Tata Trusts, a sum of the Tata Group's companies listed as direct children." },
    ],
    tools: ["Sumble", "Company LinkedIn pages", "Careers pages", "Public sources"],
    images: [page("sumble-3", "First page of the Sumble India data-quality audit PDF: title, scope and the first findings.")],
    links: [reportLink, ...pdfLink("sumble-india-data-quality-audit")],
    description: piece("sumble-india-data-quality-audit").standfirst,
  },
  {
    slug: "comparables-india-data-spot-check",
    no: "CF-02",
    name: "Comparables.ai",
    kind: "Audit",
    year: "2026",
    summary: "A spot-check of one Coimbatore company group in Comparables.ai: three findings, each traced to a likely cause.",
    hook: piece("comparables-india-data-spot-check").standfirst,
    story: [
      "Company Lookup profiles (Overview and Industry tabs) for the Janatics group, on a free account. Free-tier locked fields were not assessed.",
      "I checked them against janatics.com, the Janatics company profile, the CIN numbers shown in the profiles and the UN ISIC Rev.4 and India NIC-2008 definitions.",
      "One company group, chosen because I know the Indian pneumatics market. It is not a statistical sample, and the causes are my best inference from what is visible.",
    ],
    findings: [
      { figure: "NAICS 323111", text: "Janatics' sales and marketing entity is described and benchmarked as a photocopying business." },
      { figure: "NACE 2814", text: "A pneumatics maker is coded as taps and valves instead of 28.12, fluid power, and benchmarked against that peer set." },
      { figure: "1991 vs 1977", text: "“Founding year” shows the incorporation date; the business dates from 1977." },
    ],
    tools: ["Comparables.ai", "UN ISIC Rev.4", "India NIC-2008", "Company registry data"],
    images: [],
    links: [reportLink],
    description: piece("comparables-india-data-spot-check").standfirst,
  },
  {
    slug: "drivetrain-ai-search-memo",
    no: "CF-03",
    name: "Drivetrain",
    kind: "Audit",
    year: "2026",
    summary: "How Google AI Mode, ChatGPT and Perplexity describe Drivetrain when a buyer doesn't name it.",
    hook: piece("drivetrain-ai-search-memo").standfirst,
    story: [
      "I ran three buyer-style questions through Google AI Mode, ChatGPT and Perplexity and checked each answer against Drivetrain's website, its G2 page and the sources the engines cited.",
      "When the buyer names Drivetrain, all three engines recommend it. When the buyer asks a general category question or looks for Pigment alternatives, Drivetrain makes the top three in only 3 of 6 answers.",
    ],
    findings: [
      { figure: "3 of 6", text: "unbranded answers put Drivetrain in the top three." },
      { figure: "1st · 5th of 6 · absent", text: "Drivetrain's position on the category question in Google, ChatGPT and Perplexity." },
      { figure: "3 engines", text: "put Abacum first on “alternatives to Pigment”." },
    ],
    tools: ["Google AI Mode", "ChatGPT", "Perplexity", "G2"],
    images: [page("drivetrain-3", "First page of the Drivetrain AI search memo PDF: summary and method.")],
    links: [reportLink, ...pdfLink("drivetrain-ai-search-memo")],
    description: piece("drivetrain-ai-search-memo").standfirst,
  },
  {
    slug: "india-ai-data-centre-insight",
    no: "CF-04",
    name: "AI data centres",
    kind: "Audit",
    year: "2026",
    summary: "One city's announced AI data-centre pipeline roughly matches India's entire installed capacity.",
    hook: piece("india-ai-data-centre-insight").standfirst,
    story: [
      "India's installed data-centre capacity reached 1.57 GW as of August 2026, up from about 375 MW in 2020, according to government figures.",
      "In Hyderabad alone, four sponsors have announced about 1.55 GW of campus capacity. I don't read this as Hyderabad doubling India's capacity: none of the four gives phase dates. The useful question is how much has a grid connection and a power purchase agreement behind it.",
    ],
    findings: [
      { figure: "1.57 GW", text: "India's installed capacity, August 2026." },
      { figure: "~1.55 GW", text: "announced in Hyderabad alone, by four sponsors." },
      { figure: "38 vs 116", text: "listed data centres in Hyderabad against Mumbai and Navi Mumbai combined." },
    ],
    tools: ["Government capacity figures", "Company announcements", "Public data"],
    images: [page("datacentre-3", "First page of the India AI data-centre insight PDF: installed capacity against Hyderabad's announced pipeline.")],
    links: [reportLink, ...pdfLink("india-ai-data-centre-insight")],
    description: piece("india-ai-data-centre-insight").standfirst,
  },
  {
    slug: "careercrm",
    no: "CF-05",
    name: "CareerCRM",
    kind: "Build",
    year: "2026 – Present",
    summary: careercrm.tagline + ": one private application for the whole job-search pipeline, with an AI layer on top.",
    hook: careercrm.tagline,
    story: [careercrm.problem, careercrm.solution],
    findings: [{ figure: "19", text: "pipeline stages, from draft through offer, negotiation and acceptance." }],
    tools: [...careercrm.stack],
    // The repo holds no real CareerCRM app screens (only its write-up), so no gallery.
    images: [],
    links: [
      { label: "Try the Resume AI demo", href: "/demo" },
      { label: "Technical write-up", href: "/projects/careercrm" },
    ],
    description: `${careercrm.name}: ${careercrm.tagline}.`,
  },
  {
    slug: "resume-ai-builder",
    no: "CF-06",
    name: "Resume AI Builder",
    kind: "Build",
    year: "2026",
    summary: "Live GenAI tool: scores a resume against a job description and returns matched and missing skills with an AI review.",
    hook: "A live GenAI tool that scores a resume against a job description.",
    story: [
      "It scores a resume against a job description and returns matched and missing skills with an AI review.",
      "It is protected with bot checks and usage caps. The demo is public and anonymous, throttled per visitor and bounded by its own token budget, so anyone can try it without an account.",
    ],
    tools: ["Next.js", "TypeScript", "Anthropic API", "Cloudflare Turnstile", "Supabase", "Vercel"],
    images: [shot("resumeai-1", "The live Resume AI Builder demo: a resume upload box beside a job-description field and an Analyze button.")],
    links: [{ label: "Try the live demo", href: "/demo" }],
    description: "Resume AI Builder: a live GenAI tool that scores a resume against a job description.",
  },
  {
    slug: "notch-for-mac",
    no: "CF-07",
    name: "Notch for Mac",
    kind: "Build",
    year: NOTCH_PROJECT.period,
    summary: "Native macOS app that turns the MacBook notch into a productivity hub with 20 tool tabs.",
    hook: NOTCH_PROJECT.tagline,
    story: [NOTCH_PROJECT.summary],
    findings: [{ figure: "20", text: "tool tabs in one native macOS app." }],
    tools: [...NOTCH_PROJECT.stack],
    images: [],
    links: [{ label: "GitHub", href: NOTCH_PROJECT.repoUrl, external: true }],
    description: `${NOTCH_PROJECT.name}: ${NOTCH_PROJECT.tagline}.`,
  },
];

export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);
/** Slugs that also have a long-form report under the case summary. */
export const hasReport = (slug: string) => INDEPENDENT_ANALYSIS.some((p) => p.slug === slug);

/* ───────────────────────── writing & downloads ───────────────────────── */

export type WritingItem = {
  no: string;
  title: string;
  meta: string;
  line: string;
  href: string;
  download?: boolean;
  cta: string;
};

/** The four published analyses, then the Research Playbook. "Upcoming" notes are not listed. */
export const WRITING: WritingItem[] = [
  ...INDEPENDENT_ANALYSIS.map((p, i) => ({
    no: pad2(i + 1),
    title: p.title,
    meta: `${p.vendor} · ${p.date}`,
    line: p.standfirst,
    href: `/work/${p.slug}`,
    cta: "Read the report",
  })),
  {
    no: pad2(INDEPENDENT_ANALYSIS.length + 1),
    title: EBOOK_DATA.title,
    meta: "Ebook · PDF",
    line: EBOOK_DATA.subtitle,
    href: SITE_CONFIG.ebookPdfUrl,
    download: true,
    cta: "Download the PDF",
  },
];

/* ───────────────────────── services ───────────────────────── */

/**
 * "What I can do for you": four of the site's existing SERVICES, by title, with
 * their own descriptions. Competitive Intelligence is the competitor teardowns,
 * Market & Industry Research the market sizing, Company & Competitor Analysis the
 * company and industry profiles, AI-Assisted Research the AI workflows.
 */
const SERVICE_TITLES = ["Competitive Intelligence", "Market & Industry Research", "Company & Competitor Analysis", "AI-Assisted Research"] as const;
export const SERVICE_PICKS = SERVICE_TITLES.map((title, i) => {
  const s = SERVICES.find((x) => x.title === title);
  if (!s) throw new Error(`dossier: unknown service ${title}`);
  return { no: pad2(i + 1), title: s.title, desc: s.desc };
});

/** The one fixed-price offer, shown above the four services. */
export const FIXED_OFFER = {
  title: "Competitor teardown",
  desc: "You name up to 5 competitors. I research each one from public sources (product, pricing, positioning, customers, recent moves, hiring) and send a comparison table, a short report and the source for every claim.",
  price: "$350 · 5 working days",
  cta: "Book on Contra",
  href: "https://contra.com/s/Xk3YPUlg-competitor-teardown-report-up-to-5-competitors",
};

/* ───────────────────────── contact ───────────────────────── */

export const CONTACT_TOPICS = ["Hire me", "Freelance research", "Just talk"] as const;
