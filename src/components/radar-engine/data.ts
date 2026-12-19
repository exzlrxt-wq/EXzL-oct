"use client";

export type NodeKind = "owner" | "lead" | "opp" | "deal" | "task";
export type RadarLensId = "A" | "B" | "C";

export type NodeRunState =
  | "idle"
  | "running"
  | "awaiting_approval"
  | "success"
  | "failed"
  | "demo"
  | "planned";

export interface TreeNodeDef {
  label: string;
  kind: NodeKind;
  children: string[];
  detail: {
    title: string;
    subtitle: string;
    status: string;
    value?: string;
    summary?: string;
  };
  moduleId?: string;
  workflow?: string | null;
  status?: NodeRunState;
  preview?: boolean;
}

export const ROOT_ID = "brand";

export const RADAR_LENSES: Record<
  RadarLensId,
  { id: RadarLensId; code: RadarLensId; name: string; subtitle: string; accent: string }
> = {
  A: { id: "A", code: "A", name: "Pulse", subtitle: "Live Operations", accent: "#00C896" },
  B: { id: "B", code: "B", name: "Memory", subtitle: "Reflection & QA", accent: "#9D7BFF" },
  C: { id: "C", code: "C", name: "Elixir", subtitle: "Fuel & Blueprint", accent: "#E5A93C" },
};

export const STYLE: Record<
  NodeKind,
  {
    r: number;
    stroke: string;
    glow: string;
    textColor: string;
    textSize: number;
    glowR: number;
  }
> = {
  owner: { r: 36, stroke: "#00C896", glow: "#00C896", textColor: "#e8e3d8", textSize: 9.5, glowR: 65 },
  lead: { r: 22, stroke: "#00C896", glow: "#00C896", textColor: "#e8e3d8", textSize: 7.5, glowR: 38 },
  opp: { r: 24, stroke: "#00C896", glow: "#00C896", textColor: "#e8e3d8", textSize: 7.5, glowR: 40 },
  deal: { r: 20, stroke: "#6b7280", glow: "#6b7280", textColor: "#cbd5e1", textSize: 7.5, glowR: 30 },
  task: { r: 14, stroke: "#00C896", glow: "#00C896", textColor: "#e8e3d8", textSize: 6.5, glowR: 22 },
};

export function buildRadarStyle(accentHex: string): typeof STYLE {
  const accent = /^#[0-9a-fA-F]{6}$/.test(accentHex) ? accentHex : "#00C896";
  return {
    ...STYLE,
    owner: { ...STYLE.owner, stroke: accent, glow: accent },
    lead: { ...STYLE.lead, stroke: accent, glow: accent },
    opp: { ...STYLE.opp, stroke: accent, glow: accent },
    deal: { ...STYLE.deal, glow: accent, glowR: 34 },
    task: { ...STYLE.task, stroke: accent, glow: accent },
  };
}

/**
 * Exact 6-engine, 16-skill multi-level demo tree matching `clients/cl_sample_demo/config.json`
 * (zero `planned` / zero `untested` labels, zero prospect data).
 */
export const TREE: Record<string, TreeNodeDef> = {
  brand: {
    label: "EXZLR",
    kind: "owner",
    children: ["mod:content", "mod:outbound", "mod:leads", "mod:money", "mod:market", "mod:owner"],
    status: "demo",
    detail: { title: "EXZLR", subtitle: "Demo workspace", status: "Demo", value: "6 Engines" },
  },

  "mod:content": {
    label: "Content & Ads",
    kind: "opp",
    moduleId: "content",
    children: ["content.draft", "content.ads_watchdog"],
    status: "demo",
    detail: { title: "Content & Ads", subtitle: "Demo module", status: "Demo" },
  },
  "content.draft": {
    label: "Content options",
    kind: "lead",
    moduleId: "content",
    workflow: "wf_content_draft",
    children: ["content.check", "content.approval"],
    status: "demo",
    detail: { title: "Content options", subtitle: "Drafts 3 distinct post angles", status: "Demo" },
  },
  "content.check": {
    label: "Quality check",
    kind: "task",
    moduleId: "content",
    workflow: "wf_content_check",
    children: [],
    status: "demo",
    detail: { title: "Quality check", subtitle: "Dual-AI tone & claim audit", status: "Demo" },
  },
  "content.approval": {
    label: "Your yes or no",
    kind: "lead",
    moduleId: "content",
    workflow: "wf_content_approval",
    children: ["content.publish"],
    status: "awaiting_approval",
    detail: { title: "Your yes or no", subtitle: "Hard human approval gate", status: "Demo · Approval Gate" },
  },
  "content.publish": {
    label: "Auto-Poster",
    kind: "task",
    moduleId: "content",
    workflow: "wf_content_publish",
    children: [],
    status: "demo",
    detail: { title: "Auto-Poster", subtitle: "Scheduled dispatch after Yes", status: "Demo" },
  },
  "content.ads_watchdog": {
    label: "Ad Waste Watchdog",
    kind: "task",
    moduleId: "content",
    workflow: "wf_ads_watchdog",
    children: [],
    status: "demo",
    detail: { title: "Ad Waste Watchdog", subtitle: "Flags zero-lead ad spend", status: "Demo" },
  },

  "mod:outbound": {
    label: "Outbound Hunter",
    kind: "opp",
    moduleId: "outbound",
    children: ["outbound.hunt"],
    status: "demo",
    detail: { title: "Outbound Hunter", subtitle: "Demo module", status: "Demo" },
  },
  "outbound.hunt": {
    label: "Signal Hunter",
    kind: "lead",
    moduleId: "outbound",
    workflow: "wf_outbound_hunt",
    children: ["outbound.dispatch"],
    status: "demo",
    detail: { title: "Signal Hunter", subtitle: "Fresh daily B2B prospect hooks", status: "Demo" },
  },
  "outbound.dispatch": {
    label: "Approved Drip",
    kind: "task",
    moduleId: "outbound",
    workflow: "wf_outbound_dispatch",
    children: [],
    status: "demo",
    detail: { title: "Approved Drip", subtitle: "Capped daily outreach sequence", status: "Demo" },
  },

  "mod:leads": {
    label: "Inbound & Revival",
    kind: "opp",
    moduleId: "leads",
    children: ["leads.catch", "leads.reactivate"],
    status: "demo",
    detail: { title: "Inbound & Revival", subtitle: "Demo module", status: "Demo" },
  },
  "leads.catch": {
    label: "60s Ad & DM Closer",
    kind: "lead",
    moduleId: "leads",
    workflow: "wf_leads_catch",
    children: ["leads.follow_up"],
    status: "demo",
    detail: { title: "60s Ad & DM Closer", subtitle: "Instant EN/HI/GU lead qualifier", status: "Demo" },
  },
  "leads.follow_up": {
    label: "Follow-Up Chaser",
    kind: "task",
    moduleId: "leads",
    workflow: "wf_leads_follow_up",
    children: [],
    status: "demo",
    detail: { title: "Follow-Up Chaser", subtitle: "Cadenced quiet-lead nudges", status: "Demo" },
  },
  "leads.reactivate": {
    label: "Dead-Lead Revival",
    kind: "task",
    moduleId: "leads",
    workflow: "wf_leads_reactivate",
    children: [],
    status: "demo",
    detail: { title: "Dead-Lead Revival", subtitle: "Wakes sleeping CRM leads", status: "Demo" },
  },

  "mod:money": {
    label: "Money & Retention",
    kind: "opp",
    moduleId: "money",
    children: ["money.bill"],
    status: "demo",
    detail: { title: "Money & Retention", subtitle: "Demo module", status: "Demo" },
  },
  "money.bill": {
    label: "Bill Maker",
    kind: "lead",
    moduleId: "money",
    workflow: "wf_money_bill",
    children: ["money.chase", "money.retain"],
    status: "demo",
    detail: { title: "Bill Maker", subtitle: "GST-aware invoice & payment link", status: "Demo" },
  },
  "money.chase": {
    label: "Payment Chaser",
    kind: "task",
    moduleId: "money",
    workflow: "wf_money_chase",
    children: [],
    status: "demo",
    detail: { title: "Payment Chaser", subtitle: "Polite day 3/7/15 reminders", status: "Demo" },
  },
  "money.retain": {
    label: "Review & Referral",
    kind: "task",
    moduleId: "money",
    workflow: "wf_money_retain",
    children: [],
    status: "demo",
    detail: { title: "Review & Referral", subtitle: "Post-sale Google review & reorder loop", status: "Demo" },
  },

  "mod:market": {
    label: "Market Watch",
    kind: "opp",
    moduleId: "market",
    children: ["market.news"],
    status: "idle",
    detail: { title: "Market Watch", subtitle: "Live feed scout", status: "Ready" },
  },
  "market.news": {
    label: "News Scout",
    kind: "task",
    moduleId: "market",
    workflow: "wf_market_news",
    children: [],
    status: "idle",
    detail: { title: "News Scout", subtitle: "Scores daily industry signals", status: "Ready" },
  },

  "mod:owner": {
    label: "Owner Brief",
    kind: "opp",
    moduleId: "owner",
    children: ["owner.pill", "owner.weekly"],
    status: "demo",
    detail: { title: "Owner Brief", subtitle: "Safety Switch & Sunday Elixir", status: "Demo" },
  },
  "owner.pill": {
    label: "Safety Switch",
    kind: "task",
    moduleId: "owner",
    workflow: "wf_core_pill",
    children: [],
    status: "idle",
    detail: { title: "Safety Switch", subtitle: "Auto-pauses failing workflows", status: "Ready" },
  },
  "owner.weekly": {
    label: "Weekly Synopsis",
    kind: "task",
    moduleId: "owner",
    workflow: "wf_owner_weekly",
    children: [],
    status: "demo",
    detail: { title: "Weekly Synopsis", subtitle: "Open-book Elixir fuel audit", status: "Demo" },
  },
};

export const ALL_EXPANDED = new Set(
  Object.keys(TREE).filter((id) => TREE[id].children.length > 0)
);

const RADII = [225, 185, 118];

export function computeRadialChildren(
  px: number,
  py: number,
  parentAngle: number,
  numChildren: number,
  depth: number,
  layoutType: RadarLensId = "A"
): { x: number; y: number; angle: number }[] {
  const radius = RADII[Math.min(depth, RADII.length - 1)];

  if (layoutType === "A") {
    if (depth === 0) {
      const startAngle = -Math.PI / 2;
      return Array.from({ length: numChildren }, (_, i) => {
        const frac = i / Math.max(1, numChildren);
        const angle = startAngle + frac * Math.PI * 2;
        const r = radius * (0.98 + Math.sin(frac * Math.PI * 4) * 0.16);
        return { x: px + Math.cos(angle) * r, y: py + Math.sin(angle) * r, angle };
      });
    }
    if (numChildren === 1) {
      return [{ x: px + Math.cos(parentAngle) * radius, y: py + Math.sin(parentAngle) * radius, angle: parentAngle }];
    }
    const spread = Math.min(Math.PI * 0.68, Math.PI * 0.28 + (numChildren - 1) * (Math.PI * 0.12));
    const start = parentAngle - spread / 2;
    return Array.from({ length: numChildren }, (_, i) => {
      const frac = i / (numChildren - 1);
      const angle = start + frac * spread;
      const r = radius * (0.96 + Math.sin(frac * Math.PI) * 0.22);
      return { x: px + Math.cos(angle) * r, y: py + Math.sin(angle) * r, angle };
    });
  }

  if (layoutType === "B") {
    if (depth === 0) {
      const NUM_ARMS = 3;
      const TIGHTNESS = 0.22;
      return Array.from({ length: numChildren }, (_, i) => {
        const armIdx = i % NUM_ARMS;
        const posOnArm = Math.floor(i / NUM_ARMS);
        const totalOnArm = Math.ceil(numChildren / NUM_ARMS);
        const armBase = -Math.PI / 2 + (armIdx / NUM_ARMS) * Math.PI * 2;
        const t = totalOnArm > 1 ? posOnArm / (totalOnArm - 1) : 0;
        const spiralAngle = armBase + t * TIGHTNESS * Math.PI * 2.0;
        const r = 190 + t * 190;
        const hasOuter = i + NUM_ARMS < numChildren;
        const childAngle = hasOuter ? armBase - 0.48 : spiralAngle;
        return { x: px + Math.cos(spiralAngle) * r, y: py + Math.sin(spiralAngle) * r, angle: childAngle };
      });
    }
    if (numChildren === 1) {
      return [{ x: px + Math.cos(parentAngle) * 150, y: py + Math.sin(parentAngle) * 150, angle: parentAngle }];
    }
    const spread = Math.min(Math.PI * 0.68, Math.PI * 0.28 + (numChildren - 1) * (Math.PI * 0.11));
    return Array.from({ length: numChildren }, (_, i) => {
      const frac = i / (numChildren - 1);
      const angle = parentAngle + (frac - 0.5) * spread;
      const r = 165 + Math.sin(frac * Math.PI) * 26;
      return { x: px + Math.cos(angle) * r, y: py + Math.sin(angle) * r, angle };
    });
  }

  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  if (depth === 0) {
    return Array.from({ length: numChildren }, (_, i) => {
      const angle = parentAngle + i * GOLDEN_ANGLE;
      const r = 240 + i * 38;
      return { x: px + Math.cos(angle) * r, y: py + Math.sin(angle) * r, angle };
    });
  }
  return Array.from({ length: numChildren }, (_, i) => {
    const angle = parentAngle + (i + 1) * GOLDEN_ANGLE;
    const r = 114 * (1 + i * 0.14);
    return { x: px + Math.cos(angle) * r, y: py + Math.sin(angle) * r, angle };
  });
}

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  kind: NodeKind;
  preview: boolean;
}

export interface LayoutEdge {
  id: string;
  from: string;
  to: string;
  idx: number;
  preview: boolean;
}

export function buildConstellationLayout(layout: RadarLensId): {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  map: Map<string, LayoutNode>;
} {
  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];
  const map = new Map<string, LayoutNode>();
  const placed = new Set<string>();

  function walk(id: string, x: number, y: number, angle: number, depth: number) {
    if (placed.has(id)) return;
    placed.add(id);
    const def = TREE[id];
    if (!def) return;
    const node: LayoutNode = { id, x, y, kind: def.kind, preview: Boolean(def.preview) };
    nodes.push(node);
    map.set(id, node);
    if (!ALL_EXPANDED.has(id) || def.children.length === 0) return;
    const positions = computeRadialChildren(x, y, angle, def.children.length, depth, layout);
    def.children.forEach((cid, i) => {
      edges.push({ id: `${id}-${cid}`, from: id, to: cid, idx: i, preview: Boolean(TREE[cid]?.preview) });
      walk(cid, positions[i].x, positions[i].y, positions[i].angle, depth + 1);
    });
  }

  walk(ROOT_ID, 0, 0, -Math.PI / 2, 0);
  return { nodes, edges, map };
}
