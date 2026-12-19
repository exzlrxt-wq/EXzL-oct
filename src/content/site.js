/**
 * EXZLR landing: single source of truth for every word on the public site.
 * Rules (from AGENTS.md): no invented clients, results, testimonials or prices.
 * Anything not built and tested is described as planned, or not mentioned.
 * Components import from here; they never hard-code copy.
 */

export const SITE = {
  name: "EXZLR",
  domain: "https://www.exzlr.com",
  city: "Vadodara, India",
  email: "admin@exzlr.com",
  phone: "+91 75050 19910",
  instagram: "https://instagram.com/exzlr.corp",
  founder: "Ojas",
  // Legal entity line intentionally omitted until the founder confirms the wording.
  copyright: "EXZLR · Vadodara, India",
};

export const SEO = {
  title: "EXZLR — AI Business Automation & Digital Reflection | Vadodara, India",
  description:
    "EXZLR sets up an AI business engine on your own server in Vadodara, India: 60-second lead closing, outbound hunting, dead-lead revival, dual-AI content, ad waste audits, and review loops. Nothing goes live without your yes or no.",
  keywords: [
    "EXZLR",
    "AI business automation India",
    "AI automation Vadodara",
    "business automation Gujarat",
    "WhatsApp lead automation",
    "outbound B2B automation",
    "dead lead reactivation",
    "Meta ad waste audit",
    "AI employees for small business",
    "dedicated server workflow automation",
    "n8n automation agency India",
  ],
  ogTitle: "EXZLR — Business, unmanned.",
  ogDescription:
    "Six AI-assisted engines on your own server: Inbound & Revival, Outbound Hunter, Content & Ads, Money & Retention, Market Watch, and Owner Brief. Nothing fires without your Yes.",
  orgDescription:
    "EXZLR sets up a digital reflection and autonomous business engines on the client's own server — 24/7, open-book run cost, and human Yes/No approval on every action.",
  jobTitle: "Founder, EXZLR",
};

export const HERO = {
  stencil: "CONTINUUM",
  wordmark: "EXZLR",
  ghost: "Beyond.",
  line: "Your next timeline is already live — and it’s been waiting.",
  subWhisper: "Digital reflection & autonomous engines · 24/7, on your own server",
  cta: { label: "Book a Call →", href: "#contact" },
  scrollCue: { label: "Scroll to enter Radar ↓", href: "#radar" },
};

export const RADAR_CINEMA = {
  brand: "EXZLR",
  badge: "DEMO",
  lenses: [
    { id: "pulse", name: "PULSE", color: "#00C896", chapters: [0, 1] },
    { id: "memory", name: "MEMORY", color: "#9D7BFF", chapters: [2] },
    { id: "elixir", name: "ELIXIR", color: "#E5A93C", chapters: [3] },
  ],
  chapters: [
    {
      id: "pulse",
      lens: "PULSE",
      accent: "#00C896",
      kicker: "01 · PULSE — LIVE OPERATIONS",
      title: "Your business. One living graph.",
      body: "Every department and automation skill mapped in real time on a dedicated server in your own name. Six engines, sixteen skills, one living graph you can read at a glance.",
      meta: "Dedicated single-tenant Radar",
    },
    {
      id: "reflection",
      lens: "PULSE",
      accent: "#00C896",
      kicker: "02 · REFLECTION — CONSCIOUS CORE",
      title: "It speaks first. It remembers every call.",
      body: "Tell it about your day. Reflection recalls your business rules and past decisions, asks one sharp question at a time, and prepares three concise options.",
      dockStatus: "PULSE · 1 AWAITING YES / NO",
      dockPrompt: "All signals nominal. Where do we direct the engine?",
      dockPills: [
        "Shape today’s narrative",
        "Calibrate my context",
        "Recall your rules",
        "Read fuel & output",
      ],
      meta: "Space to wake · Text, photos & files",
    },
    {
      id: "memory",
      lens: "MEMORY",
      accent: "#9D7BFF",
      kicker: "03 · MEMORY & GATE — DUAL-AI VERIFIED",
      title: "Checked twice. Nothing fires without your Yes.",
      body: "One AI drafts in your voice; a second independent AI audits facts, tone, and banned claims. Execution pauses at a hard Yes/No gate — with an automatic Safety Switch if anything errors.",
      meta: "01 Options · 02 QA Signal · 03 Dispatch",
    },
    {
      id: "elixir",
      lens: "ELIXIR",
      accent: "#E5A93C",
      kicker: "04 · ELIXIR — OPEN-BOOK RUN COST",
      title: "The system is the car. Run cost is the fuel.",
      body: "You own the server, the accounts, and the API keys directly. Every Sunday, Elixir audits exact 7-day brain spend, completed work, and one new skill worth plugging in.",
      meta: "Sunday Self-Synopsis · Zero hidden markup",
    },
  ],
};

/** Replaces the old fabricated testimonials block. */
export const LAYERS = {
  label: "How it works",
  items: [
    {
      code: "01",
      title: "Reflection",
      role: "The brain over everything",
      body:
        "Tell it about your day. It remembers your business rules and every past yes or no, asks you three or four questions, and puts three different options in front of you.",
    },
    {
      code: "02",
      title: "Engines",
      role: "The systems doing the work",
      body:
        "Content & Ads, Outbound Hunter, Inbound & Revival, Money & Retention, Market Watch, and Owner Brief. You switch on the ones your business needs.",
    },
    {
      code: "03",
      title: "Automations",
      role: "Small skills inside every engine",
      body:
        "Add or remove them anytime. Every month it suggests one new automation. Say yes and we build it and plug it in. Nothing goes live without your approval.",
    },
  ],
};

export const STATEMENT = {
  tagline: "The system is the car. Run cost is the fuel.",
  sub: "You buy the server, the APIs and the tools directly, in your own name. One server per client.",
  stats: [
    { value: "03", label: "Layers" },
    { value: "01", label: "Server per client" },
    { value: "2–3", label: "Weeks, 3 meetings" },
  ],
};

export const PROCESS = {
  label: "From call to live",
  steps: [
    { num: "01", title: "Audit", body: "We map the daily work eating your team’s hours and seed Day-1 memory from the AI you already use." },
    { num: "02", title: "Architecture", body: "We select your Phase-1 Engines on the Radar and lock a written scope and open-book cost baseline." },
    { num: "03", title: "Configure", body: "We provision your dedicated server, connect your tools in your name, and calibrate dual-AI brand rules." },
    { num: "04", title: "Deploy", body: "Two to three weeks, three meetings: kickoff, midway live review, and full handover with Safety Switch active." },
    { num: "05", title: "Compound", body: "Every Sunday Elixir reports what ran and what it cost — and every month suggests one new skill to plug in." },
  ],
};

export const ENGINES = {
  label: "Engines",
  title: "Revenue & operations that run every day.",
  items: [
    { name: "Inbound & Dead-Lead Revival", line: "Replies to ad & DM enquiries in seconds, qualifies buyers, and revives sleeping leads in approved batches." },
    { name: "Outbound Signal Hunter", line: "Finds fresh B2B signals daily and drafts three personalized hooks for one-tap Yes/No outreach." },
    { name: "Content & Ad Watchdog", line: "Dual-AI posts in your voice plus daily Meta/Google ad audits that flag wasted spend for your sign-off." },
    { name: "Billing, Reviews & Referrals", line: "Payment links, polite overdue chasers, and post-sale Google review, referral, and reorder loops." },
    { name: "Market Watch", line: "Scans industry feeds and policy updates, surfacing only signals worth acting on." },
    { name: "Owner Brief & Safety Switch", line: "Automatic workflow pause on errors plus a Sunday Elixir fuel and output synopsis." },
  ],
  note: "Each engine plugs directly into your Radar on your own server — switched on module by module as your operations grow.",
};

export const ABOUT = {
  label: "Platform",
  paragraphs: [
    "A business engine that lives on your own server. You talk to it, it remembers, it prepares the work, and you approve it.",
    "Built in Vadodara by Ojas. You own the server, the accounts and the data. Run cost is open book: you see what the brain spends, every week.",
  ],
  chips: [
    "Reflection",
    "Content & Ads",
    "Outbound Hunter",
    "60s Ad & DM Closer",
    "Dead-Lead Revival",
    "Ad Waste Watchdog",
    "Review & Referral",
    "Safety Switch",
    "Elixir Synopsis",
  ],
};

/** "The System" showcase: real captures of the Radar, labelled sample data only. */
export const SHOWCASE = {
  label: "Sample workspace · demo data",
  title: "The",
  titleEm: "System.",
  hintDesktop: "Scroll to explore →",
  hintMobile: "Scroll vertically · Axis glides →",
  stencil: "SYSTEM",
  items: [
    { id: "01", image: "/system/01-radar.jpg", video: "/system/01-radar.mp4", alt: "The EXZLR Radar showing a business as connected modules", caption: "Radar · your business, one view" },
    { id: "02", image: "/system/02-reflection.jpg", video: "/system/02-reflection.mp4", alt: "Reflection asking where to direct the engine, with ready prompts", caption: "Reflection · it speaks first" },
    { id: "03", image: "/system/03-memory.jpg", video: "/system/03-memory.mp4", alt: "The Memory lens of the Radar in violet", caption: "Memory lens · what it learned" },
    { id: "04", image: "/system/04-elixir.jpg", video: "/system/04-elixir.mp4", alt: "The Elixir lens of the Radar in amber", caption: "Elixir lens · open-book run cost" },
    { id: "05", image: "/system/05-node.jpg", video: "/system/05-node.mp4", alt: "A module opened on the Radar with its details", caption: "Module · tap anything to look inside" },
    { id: "06", image: "/system/06-mobile-wide.jpg", video: "/system/06-mobile.mp4", alt: "The Radar on a phone", caption: "On your phone · full touch Radar" },
  ],
};

export const CONTACT = {
  label: "Free business audit",
  line: "Tell us one task you hate doing. We'll show you how it would run.",
};
