import {
  TREE as DEFAULT_TREE,
  buildRadarStyle,
  type TreeNodeDef,
  type NodeKind,
  type NodeRunState,
} from "./data";

export interface RenderNode {
  id: string;
  x: number;
  y: number;
  kind: NodeKind;
  opacity: number;
  visible?: boolean;
  focusVal?: number;
  preview?: boolean;
}

export interface RenderEdge {
  id: string;
  from: string;
  to: string;
  idx: number;
  preview: boolean;
  opacity?: number;
}

export interface CoreRenderContext {
  awake: boolean;
  hasPending: boolean;
  pendingNodeId: string | null;
  rootId: string;
  calm: boolean;
  listening?: boolean;
  busy?: boolean;
  lens?: "A" | "B" | "C";
  coreBottomOffset?: number;
}

interface AccentPaletteCache {
  styleMap: ReturnType<typeof buildRadarStyle>;
  bloomSprite: HTMLCanvasElement;
  dustLiveSprite: HTMLCanvasElement;
}

/**
 * Exact High-Craft Optical Silk Filament & Node Renderer ported from `apps/web`:
 * - Feathered dark-crystal `/node-icon.webp` (14KB RGBA) hub spheres with zero rim artifacts.
 * - Center-filled micro-stardust clouds around leaf nodes (cached per lens accent — zero green bleed).
 * - Sculpted cubic Bezier silk filaments with tapered liquid-light travelling luminance crests.
 * - Screen-space Intelligence Threads landing dead-center inside `<LivingOrbSlot />`.
 */
export class GraphRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 0;
  private height = 0;

  private tree: Record<string, TreeNodeDef> = DEFAULT_TREE;
  private accentHex = "#00C896";

  private accentCache = new Map<string, AccentPaletteCache>();
  private pearlBloomSprite: HTMLCanvasElement;
  private dustPlannedSprite: HTMLCanvasElement;
  private nodeSprites = new Map<string, HTMLCanvasElement>();
  private iconImage: HTMLImageElement | null = null;
  private iconLoaded = false;

  private edges: RenderEdge[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("Failed to get 2d context");
    this.ctx = ctx;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.pearlBloomSprite = this.createBloomSprite("#ECE8DF");
    this.dustPlannedSprite = this.createDustSprite(["#ECE8DF", "#94a3b8"], 0.4);
    this.ensureAccentCache("#00C896");
    this.ensureAccentCache("#9D7BFF");
    this.ensureAccentCache("#E5A93C");
    this.loadNodeIcon();
  }

  destroy() {
    this.nodeSprites.clear();
    this.accentCache.clear();
    this.iconImage = null;
  }

  private ensureAccentCache(hex: string): AccentPaletteCache {
    const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#00C896";
    const existing = this.accentCache.get(clean);
    if (existing) return existing;
    const cache: AccentPaletteCache = {
      styleMap: buildRadarStyle(clean),
      bloomSprite: this.createBloomSprite(clean),
      dustLiveSprite: this.createDustSprite([clean, this.mixHex(clean, "#ECE8DF", 0.45), "#ECE8DF"], 0.8),
    };
    this.accentCache.set(clean, cache);
    return cache;
  }

  setGraphConfig(tree: Record<string, TreeNodeDef>, accentHex: string) {
    this.tree = tree;
    const clean = /^#[0-9a-fA-F]{6}$/.test(accentHex) ? accentHex : "#00C896";
    this.accentHex = clean;
    this.ensureAccentCache(clean);
  }

  private mixHex(a: string, b: string, t: number): string {
    const ar = parseInt(a.slice(1, 3), 16);
    const ag = parseInt(a.slice(3, 5), 16);
    const ab = parseInt(a.slice(5, 7), 16);
    const br = parseInt(b.slice(1, 3), 16);
    const bg = parseInt(b.slice(3, 5), 16);
    const bb = parseInt(b.slice(5, 7), 16);
    const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
    return `#${toHex(ar + (br - ar) * t)}${toHex(ag + (bg - ag) * t)}${toHex(ab + (bb - ab) * t)}`;
  }

  private buildNodeSprites(icon: HTMLImageElement) {
    const baseStyle = this.ensureAccentCache("#00C896").styleMap;
    for (const [kind, s] of Object.entries(baseStyle) as [NodeKind, (typeof baseStyle)[NodeKind]][]) {
      const imgSize = Math.ceil(s.r * 2.4);
      const pr = 2;
      const c = document.createElement("canvas");
      c.width = Math.round(imgSize * pr);
      c.height = Math.round(imgSize * pr);
      const x = c.getContext("2d")!;
      x.scale(pr, pr);

      const cx = imgSize / 2;
      const cy = imgSize / 2;
      x.beginPath();
      x.arc(cx, cy, s.r * 0.88, 0, Math.PI * 2);
      x.clip();
      x.drawImage(icon, 0, 0, imgSize, imgSize);

      x.globalCompositeOperation = "destination-in";
      const feather = x.createRadialGradient(cx, cy, s.r * 0.34, cx, cy, s.r * 0.86);
      feather.addColorStop(0, "rgba(0,0,0,1)");
      feather.addColorStop(0.55, "rgba(0,0,0,0.84)");
      feather.addColorStop(0.82, "rgba(0,0,0,0.28)");
      feather.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = feather;
      x.fillRect(0, 0, imgSize, imgSize);
      x.globalCompositeOperation = "source-over";

      this.nodeSprites.set(kind, c);
    }
  }

  private createBloomSprite(hex: string): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, this.hexRgba(hex, 0.92));
    g.addColorStop(0.18, this.hexRgba(hex, 0.46));
    g.addColorStop(0.52, this.hexRgba(hex, 0.1));
    g.addColorStop(1, this.hexRgba(hex, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  }

  private createDustSprite(colors: string[], brightness: number): HTMLCanvasElement {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const x = c.getContext("2d")!;
    const cx = size / 2;
    const cy = size / 2;

    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < 22; i++) {
      const angle = nextRand() * Math.PI * 2;
      const distNorm = Math.pow(nextRand(), 0.76);
      const r = 4 + distNorm * 41;
      const tilt = nextRand() * Math.PI * 2;
      const dotR = 0.55 + (1 - distNorm * 0.5) * nextRand() * 0.95;
      const color = colors[i % colors.length];
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle + tilt * 0.28) * r * 0.86;

      x.globalAlpha = brightness * (1 - distNorm * 0.58) * (0.45 + nextRand() * 0.55);
      x.fillStyle = color;
      x.beginPath();
      x.arc(px, py, dotR, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;
    return c;
  }

  private loadNodeIcon() {
    const img = new Image();
    img.src = "/node-icon.webp";
    img.onload = () => {
      this.iconImage = img;
      this.buildNodeSprites(img);
      this.iconLoaded = true;
    };
  }

  resize(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.width === w && this.height === h && this.dpr === dpr) return;
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setEdges(edges: RenderEdge[]) {
    this.edges = edges;
  }

  drawFrame(
    nodeMap: Map<string, RenderNode>,
    camera: { tx: number; ty: number; scale: number },
    selectedId: string | null,
    hoveredId: string | null,
    nodeStates: Record<string, NodeRunState>,
    pulsePhase: number,
    focusedIds: Set<string> | undefined,
    coreCtx: CoreRenderContext,
    webglFieldActive: boolean
  ) {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const { tx, ty, scale } = camera;
    const focusSet = focusedIds && focusedIds.size > 0 ? focusedIds : null;
    const calm = coreCtx.calm;
    const palette = this.ensureAccentCache(this.accentHex);

    // 1. Screen-space Intelligence Threads from the bottom-center LivingOrbSlot
    if (this.width > 0 && this.height > 0) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      this.renderCoreAndScreenBeams(ctx, nodeMap, camera, coreCtx, focusSet, pulsePhase);
    }

    // 2. World-space sculpted silk filaments
    const blueprintBoost = coreCtx.lens === "C";
    ctx.setTransform(this.dpr * scale, 0, 0, this.dpr * scale, tx * this.dpr, ty * this.dpr);
    ctx.globalCompositeOperation = "source-over";
    this.renderEdges(ctx, nodeMap, selectedId, hoveredId, nodeStates, focusSet, pulsePhase, calm, blueprintBoost);

    // 3. Soft ambient blooms + leaf stardust clouds
    ctx.globalCompositeOperation = "lighter";
    this.renderNodeGalaxies(ctx, nodeMap, selectedId, hoveredId, nodeStates, focusSet, pulsePhase, calm, webglFieldActive, palette);

    // 4. Crystal spheres & crisp editorial labels on top
    ctx.globalCompositeOperation = "source-over";
    this.renderNodeFaces(ctx, nodeMap, selectedId, hoveredId, nodeStates, focusSet, pulsePhase, calm, blueprintBoost, palette);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  private drawOrb(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    size: number,
    alpha: number,
    sprite: HTMLCanvasElement
  ) {
    if (alpha <= 0.003 || size <= 0) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
  }

  private drawDot(ctx: CanvasRenderingContext2D, px: number, py: number, r: number, alpha: number, color = "#ECE8DF") {
    if (alpha <= 0.003 || r <= 0) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  private evalCubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  private drawSilkFilament(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    v: number,
    isActive: boolean,
    idx = 0,
    isPlanned = false,
    flowIntensity = 0,
    pulsePhase = 0,
    calm = false
  ) {
    if (v <= 0.005) return;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;

    const perpX = -dy / dist;
    const perpY = dx / dist;
    const cv = dist * 0.095 * (idx % 2 === 0 ? 1 : -1);
    const mx = (x0 + x1) / 2 + perpX * cv;
    const my = (y0 + y1) / 2 + perpY * cv;
    const cp1x = x0 + (mx - x0) * 0.7;
    const cp1y = y0 + (my - y0) * 0.7;
    const cp2x = x1 + (mx - x1) * 0.7;
    const cp2y = y1 + (my - y1) * 0.7;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x1, y1);
    ctx.lineCap = "round";

    if (isPlanned) {
      ctx.setLineDash([1.6, 6.8]);
      ctx.strokeStyle = isActive ? this.accentHex : "#d8d5ce";
      ctx.lineWidth = isActive ? 0.95 : 0.72;
      ctx.globalAlpha = v * (isActive ? 0.44 : 0.17);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }

    ctx.strokeStyle = isActive ? this.accentHex : "#f2f7f6";
    ctx.lineWidth = isActive ? 3.2 : 2.0;
    ctx.globalAlpha = v * (isActive ? 0.11 : 0.025);
    ctx.stroke();

    ctx.strokeStyle = isActive ? this.mixHex(this.accentHex, "#FFFFFF", 0.72) : "#ebe8e0";
    ctx.lineWidth = isActive ? 1.05 : 0.76;
    ctx.globalAlpha = v * (isActive ? 0.66 : 0.31);
    ctx.stroke();

    if (flowIntensity > 0.02 && !calm) {
      const prevComp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = "lighter";

      const crest = ((pulsePhase * 0.38 + (idx % 3) * 0.27) % 1.36) - 0.18;
      const tailLen = 0.34;
      const headLen = 0.09;
      const tStart = Math.max(0.02, crest - tailLen);
      const tEnd = Math.min(0.98, crest + headLen);

      if (tEnd - tStart > 0.02) {
        const SEGMENTS = 10;
        const step = (tEnd - tStart) / SEGMENTS;
        let prevX = this.evalCubic(x0, cp1x, cp2x, x1, tStart);
        let prevY = this.evalCubic(y0, cp1y, cp2y, y1, tStart);

        for (let s = 1; s <= SEGMENTS; s++) {
          const tMid = tStart + (s - 0.5) * step;
          const tNext = tStart + s * step;
          const nextX = this.evalCubic(x0, cp1x, cp2x, x1, tNext);
          const nextY = this.evalCubic(y0, cp1y, cp2y, y1, tNext);

          const rel =
            tMid <= crest
              ? Math.max(0, 1 - (crest - tMid) / tailLen)
              : Math.max(0, 1 - (tMid - crest) / headLen);
          const terminalTaper = Math.sin(Math.min(1, Math.max(0, tMid)) * Math.PI);
          const profile = Math.pow(rel, 1.55) * Math.pow(terminalTaper, 0.45);

          if (profile > 0.02) {
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(nextX, nextY);
            ctx.strokeStyle = this.accentHex;
            ctx.lineWidth = 1.1 + profile * 2.1;
            ctx.globalAlpha = v * flowIntensity * profile * 0.4;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(nextX, nextY);
            ctx.strokeStyle = "#F4F8F7";
            ctx.lineWidth = 0.55 + profile * 0.85;
            ctx.globalAlpha = v * flowIntensity * Math.pow(profile, 1.3) * 0.74;
            ctx.stroke();
          }
          prevX = nextX;
          prevY = nextY;
        }
      }
      ctx.globalCompositeOperation = prevComp;
    }
  }

  private renderEdges(
    ctx: CanvasRenderingContext2D,
    nodeMap: Map<string, RenderNode>,
    selectedId: string | null,
    hoveredId: string | null,
    nodeStates: Record<string, NodeRunState>,
    focusSet: Set<string> | null,
    pulsePhase: number,
    calm: boolean,
    blueprintBoost: boolean
  ) {
    for (const edge of this.edges) {
      const src = nodeMap.get(edge.from);
      const tgt = nodeMap.get(edge.to);
      if (!src || !tgt || !edge.opacity || edge.opacity <= 0.005) continue;

      const tgtDef = this.tree[edge.to];
      const tgtState: NodeRunState = nodeStates[edge.to] ?? tgtDef?.status ?? "idle";
      const isPlanned = tgtState === "planned" || Boolean(tgt.preview) || edge.preview;

      const fv = Math.min(src.focusVal ?? 1, tgt.focusVal ?? 1);
      const v = edge.opacity * fv;
      const isSel = selectedId === edge.from || selectedId === edge.to;
      const isHov = hoveredId === edge.from || hoveredId === edge.to;
      const isFocused = Boolean(focusSet && focusSet.has(edge.to) && focusSet.has(edge.from));
      const isRunningOrPending = tgtState === "running" || tgtState === "awaiting_approval";

      const flowIntensity = isPlanned
        ? blueprintBoost
          ? 0.25
          : 0
        : isFocused || isSel
          ? 0.95
          : isRunningOrPending
            ? 0.82
            : isHov
              ? 0.58
              : 0.2;

      this.drawSilkFilament(
        ctx,
        src.x,
        src.y,
        tgt.x,
        tgt.y,
        v,
        isSel || isFocused || isHov,
        edge.idx,
        isPlanned,
        flowIntensity,
        pulsePhase,
        calm
      );
    }
  }

  private renderNodeGalaxies(
    ctx: CanvasRenderingContext2D,
    nodeMap: Map<string, RenderNode>,
    selectedId: string | null,
    hoveredId: string | null,
    nodeStates: Record<string, NodeRunState>,
    focusSet: Set<string> | null,
    pulsePhase: number,
    calm: boolean,
    webglFieldActive: boolean,
    palette: AccentPaletteCache
  ) {
    nodeMap.forEach((n) => {
      if (n.opacity <= 0.002) return;
      const def = this.tree[n.id];
      if (!def) return;
      const s = palette.styleMap[n.kind];
      if (!s) return;

      const state: NodeRunState = nodeStates[n.id] ?? def.status ?? "idle";
      const live = state !== "planned" && !n.preview;
      const isFocused = Boolean(focusSet && focusSet.has(n.id));
      const isSel = selectedId === n.id;
      const isHov = hoveredId === n.id;
      const v = n.opacity * (n.focusVal ?? 1);

      const isParentOrHub =
        n.id === "brand" ||
        n.id.startsWith("mod:") ||
        def.children.length > 0 ||
        n.kind === "owner" ||
        n.kind === "opp";
      const nodeRadius = isParentOrHub ? s.r * 1.15 : Math.max(10, s.r * 0.74);
      const breath = calm ? 0 : 5 * Math.sin(pulsePhase * 1.5);

      if (isParentOrHub) {
        const seatSize = nodeRadius * (isFocused || isSel ? 3.0 : isHov ? 2.6 : 2.15) + breath;
        const seatAlpha = webglFieldActive ? (live ? 0.16 : 0.06) : live ? 0.3 : 0.12;
        this.drawOrb(ctx, n.x, n.y, seatSize, v * seatAlpha, live ? palette.bloomSprite : this.pearlBloomSprite);
        return;
      }

      const bloomSize = nodeRadius * (isFocused || isSel ? 3.3 : isHov ? 2.8 : 2.2) + breath;
      this.drawOrb(ctx, n.x, n.y, bloomSize, v * (live ? 0.24 : 0.09), live ? palette.bloomSprite : this.pearlBloomSprite);

      const dustSprite = live ? palette.dustLiveSprite : this.dustPlannedSprite;
      const dustSize = nodeRadius * 4.5;
      const rot = calm ? 0 : pulsePhase * (live ? 0.14 : 0.04);

      ctx.save();
      ctx.translate(n.x, n.y);
      if (rot !== 0) ctx.rotate(rot);
      ctx.globalAlpha = v * (live ? 0.68 : 0.32);
      ctx.drawImage(dustSprite, -dustSize / 2, -dustSize / 2, dustSize, dustSize);
      ctx.restore();
    });
  }

  private renderNodeFaces(
    ctx: CanvasRenderingContext2D,
    nodeMap: Map<string, RenderNode>,
    selectedId: string | null,
    hoveredId: string | null,
    nodeStates: Record<string, NodeRunState>,
    focusSet: Set<string> | null,
    pulsePhase: number,
    calm: boolean,
    blueprintBoost: boolean,
    palette: AccentPaletteCache
  ) {
    nodeMap.forEach((n) => {
      if (n.opacity <= 0.002) return;
      const def = this.tree[n.id];
      if (!def) return;
      const s = palette.styleMap[n.kind];
      if (!s) return;

      const state: NodeRunState = nodeStates[n.id] ?? def.status ?? "idle";
      const live = state !== "planned" && !n.preview;
      const isFocused = Boolean(focusSet && focusSet.has(n.id));
      const isSel = selectedId === n.id;
      const isHov = hoveredId === n.id;
      const v = n.opacity * (n.focusVal ?? 1);

      const isParentOrHub =
        n.id === "brand" ||
        n.id.startsWith("mod:") ||
        def.children.length > 0 ||
        n.kind === "owner" ||
        n.kind === "opp";
      const scaleVal = (isSel || isFocused ? 1.06 : 1) + (isHov ? 0.06 : 0);

      ctx.save();
      ctx.translate(n.x, n.y);
      if (Math.abs(scaleVal - 1) > 0.001) ctx.scale(scaleVal, scaleVal);

      if (isParentOrHub) {
        if (this.iconLoaded) {
          const sprite = this.nodeSprites.get(n.kind);
          if (sprite) {
            ctx.globalAlpha = v * (live ? 0.96 : 0.62);
            const imgSize = s.r * 2.4;
            ctx.drawImage(sprite, -imgSize / 2, -imgSize / 2, imgSize, imgSize);
          }
        }
        if (live && (isFocused || isSel || state === "awaiting_approval")) {
          ctx.globalCompositeOperation = "lighter";
          const pulse = calm ? 0 : 3 * Math.sin(pulsePhase * 2.1);
          this.drawOrb(ctx, 0, 0, s.r * 1.35 + pulse, v * 0.28, palette.bloomSprite);
          ctx.globalCompositeOperation = "source-over";
        }
      } else {
        ctx.globalCompositeOperation = "lighter";
        const breath = calm ? 0 : 3 * Math.sin(pulsePhase * 1.5);
        const lightSize = (isFocused || isSel ? 68 : isHov ? 58 : 46) + breath;
        this.drawOrb(
          ctx,
          0,
          0,
          lightSize,
          v * (live ? (isFocused || isSel ? 0.54 : 0.4) : 0.18),
          live ? palette.bloomSprite : this.pearlBloomSprite
        );
        this.drawDot(ctx, 0, 0, live ? (isSel || isFocused ? 2.3 : 1.7) : 1.15, v * (live ? 0.84 : 0.42), "#ECE8DF");
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.restore();

      if (def.label && n.opacity > 0.04 && v > 0.22) {
        let placeAbove = false;
        if (n.id !== "brand" && def.children.length > 0) {
          let sumDy = 0;
          let countChild = 0;
          for (const cid of def.children) {
            const cNode = nodeMap.get(cid);
            if (cNode && cNode.opacity > 0.05) {
              sumDy += cNode.y - n.y;
              countChild++;
            }
          }
          if (countChild > 0 && sumDy / countChild > 10) {
            placeAbove = true;
          }
        }

        const labelY = placeAbove
          ? n.y - (s.r * 1.2 + 12)
          : n.y + (isParentOrHub ? s.r * 1.2 + 17 : s.r * 0.9 + 15);
        ctx.font = `500 ${isParentOrHub ? 12.5 : 11}px 'Space Grotesk', 'Inter', system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";

        ctx.globalAlpha = v * (live ? 0.9 : 0.66);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3.6;
        ctx.lineJoin = "round";
        ctx.strokeText(def.label, n.x, labelY);

        ctx.globalAlpha = v * (live ? 0.96 : blueprintBoost ? 0.82 : 0.58);
        ctx.fillStyle = live ? "#ECE8DF" : blueprintBoost ? "#DFDBD0" : "#b7b4ac";
        ctx.fillText(def.label, n.x, labelY);

        if (live && state === "awaiting_approval") {
          ctx.globalAlpha = v * 0.92;
          ctx.fillStyle = this.accentHex;
          ctx.font = `500 9px 'JetBrains Mono', 'Inter', monospace`;
          ctx.fillText("YES / NO", n.x, labelY + (placeAbove ? -13 : 13));
        }
      }
    });
  }

  private renderCoreAndScreenBeams(
    ctx: CanvasRenderingContext2D,
    nodeMap: Map<string, RenderNode>,
    camera: { tx: number; ty: number; scale: number },
    coreCtx: CoreRenderContext,
    focusSet: Set<string> | null,
    pulsePhase: number
  ) {
    const coreX = this.width / 2;
    const coreY = this.height - (coreCtx.coreBottomOffset ?? 72);
    const toScreen = (n: RenderNode) => ({
      x: n.x * camera.scale + camera.tx,
      y: n.y * camera.scale + camera.ty,
    });

    if (coreCtx.hasPending && !coreCtx.awake && coreCtx.pendingNodeId) {
      const pNode = nodeMap.get(coreCtx.pendingNodeId);
      if (pNode && (pNode.visible ?? true) && pNode.opacity > 0.05) {
        const sp = toScreen(pNode);
        this.drawSilkFilament(ctx, coreX, coreY, sp.x, sp.y, 0.42, true, 0, false, 0.72, pulsePhase, coreCtx.calm);
      }
    }

    if (coreCtx.awake) {
      if (focusSet && focusSet.size > 0) {
        let threadIdx = 0;
        focusSet.forEach((id) => {
          if (id === coreCtx.rootId && focusSet.size > 1) return;
          const target = nodeMap.get(id);
          if (!target || !(target.visible ?? true) || target.opacity <= 0.05) return;
          const sp = toScreen(target);
          this.drawSilkFilament(
            ctx,
            coreX,
            coreY,
            sp.x,
            sp.y,
            0.34,
            true,
            threadIdx++,
            false,
            coreCtx.busy || coreCtx.listening ? 0.95 : 0.7,
            pulsePhase,
            coreCtx.calm
          );
        });
      }
    }
  }

  private hexRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
