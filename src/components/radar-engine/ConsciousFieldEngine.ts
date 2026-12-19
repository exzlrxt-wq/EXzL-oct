import type { NodeKind, NodeRunState, TreeNodeDef } from "./data";
import { buildRadarStyle } from "./data";

const MAX_NODES = 8; // 1 Brand Core + up to 7 Module Hubs
const IDLE_BREATH_HZ = 0.16;
// Thermal cap tuned for smooth 60fps on every laptop GPU (zero soft blur, pinpoint stars stay crisp)
const MAX_BUFFER_LONG_EDGE = 1280;

const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;

const vec2 QUAD[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);

void main() {
  gl_Position = vec4(QUAD[gl_VertexID], 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

out vec4 fragColor;

const int MAX_NODES = 8;

uniform vec2 uResolution;
uniform float uPhase;
uniform float uIdleClock;
uniform vec2 uCursor;
uniform float uCursorActive;
uniform vec3 uAccent;
uniform vec4 uCoreState;
uniform vec4 uFieldState;
uniform int uNodeCount;
uniform vec4 uNodes[8];
uniform vec4 uNodeMeta[8];

const vec3 COL_BONE_PEARL  = vec3(0.925, 0.910, 0.875);
const vec3 COL_CRYSTAL_IRI = vec3(0.240, 0.310, 0.680);
const vec3 COL_SLATE_MIST  = vec3(0.580, 0.635, 0.690);

vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289_2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute3(vec3 x) { return mod289_3(((x * 34.0) + 1.0) * x); }

float snoise2(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289_2(i);
  vec3 p = permute3(permute3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec2 curl2D(vec2 p, vec2 drift) {
  const float e = 0.035;
  vec2 q = p + drift;
  float n1 = snoise2(vec2(q.x, q.y + e));
  float n2 = snoise2(vec2(q.x, q.y - e));
  float n3 = snoise2(vec2(q.x + e, q.y));
  float n4 = snoise2(vec2(q.x - e, q.y));
  return vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float ignDither(vec2 fragCoord) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy))) - 0.5;
}

vec2 toAspect(vec2 uvTopLeft, float aspect) {
  return vec2((uvTopLeft.x - 0.5) * aspect, (0.5 - uvTopLeft.y));
}

vec3 renderDeepStarfield(vec2 pAspect, vec2 rootPos, float breath, float calm) {
  vec2 relRoot = pAspect - rootPos;
  float rRoot = length(relRoot);
  float theta = atan(relRoot.y, relRoot.x);
  float spiralPhase = theta * 3.0 - log(max(rRoot, 0.025)) * 4.2 + uIdleClock * 0.06 * (1.0 - calm);
  float spiralArm = 0.5 + 0.5 * cos(spiralPhase);
  float spiralDensity = mix(0.84, 0.75, smoothstep(0.04, 0.55, rRoot) * pow(spiralArm, 1.8));

  vec3 stars = vec3(0.0);
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float scale = layer == 0 ? 28.0 : (layer == 1 ? 54.0 : 92.0);
    vec2 drift = (1.0 - calm) * vec2(uIdleClock * (0.004 + fl * 0.002), -uIdleClock * 0.003);
    vec2 grid = (pAspect + drift) * scale + vec2(fl * 19.7, fl * 11.3);
    vec2 id = floor(grid);
    vec2 f = fract(grid) - 0.5;
    vec2 rnd = hash22(id + fl * 73.0);

    float threshold = layer == 2 ? 0.89 : spiralDensity;
    if (rnd.x > threshold) {
      vec2 offset = (rnd - 0.5) * 0.72;
      float d = length(f - offset);
      float radius = mix(0.014, layer == 0 ? 0.036 : 0.026, fract(rnd.y * 13.7));
      float core = smoothstep(radius, 0.0, d);
      float pinpoint = pow(core, 2.2);
      float twinkle = calm > 0.5 ? 0.88 : (0.72 + 0.28 * sin(uIdleClock * (1.1 + fl * 0.5) + rnd.x * 47.0));
      vec3 starTint = mix(COL_BONE_PEARL, mix(uAccent, COL_BONE_PEARL, 0.65), fract(rnd.y * 7.3) * 0.35);
      float layerWeight = layer == 0 ? 0.62 : (layer == 1 ? 0.38 : 0.22);
      stars += starTint * pinpoint * twinkle * layerWeight;
    }
  }
  return stars * (0.94 + 0.06 * breath);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uvTopLeft = vec2(gl_FragCoord.x / uResolution.x, 1.0 - (gl_FragCoord.y / uResolution.y));
  vec2 p = toAspect(uvTopLeft, aspect);
  vec2 cursorP = toAspect(uCursor, aspect);
  float calm = uFieldState.w;

  float breath = calm > 0.5 ? 0.5 : (0.5 + 0.5 * sin(uIdleClock));
  vec3 accentMist = mix(uAccent, COL_BONE_PEARL, 0.45);

  vec2 driftVec = (1.0 - calm) * vec2(uPhase * 0.042, -uPhase * 0.030);
  vec2 curlField = curl2D(p * 1.55, driftVec);
  float rawWave1 = snoise2(p * 2.15 + curlField * 0.32 + driftVec * 1.15);
  float rawWave2 = snoise2(p * 3.60 - curlField * 0.24 - driftVec * 0.85);
  float causticRidge = pow(clamp(1.0 - abs(rawWave1 * 0.72 + rawWave2 * 0.28), 0.0, 1.0), 2.6);
  float silkVeil = 0.5 + 0.5 * rawWave1;

  vec2 rootPos = uNodeCount > 0 ? toAspect(uNodes[0].xy, aspect) : vec2(0.0);
  vec2 corePos = toAspect(uCoreState.xy, aspect);
  float coreEnergy = uCoreState.z;
  float coreAwake = uCoreState.w;
  float pendingStrength = uFieldState.x;
  float burstStrength = uFieldState.y;
  float listeningStrength = uFieldState.z;

  vec3 color = renderDeepStarfield(p, rootPos, breath, calm);

  vec3 nodeLight = vec3(0.0);
  for (int i = 0; i < MAX_NODES; i++) {
    if (i >= uNodeCount) break;
    float fade = uNodeMeta[i].x;
    if (fade <= 0.01) continue;

    vec2 nPos = toAspect(uNodes[i].xy, aspect);
    float rNode = max(uNodes[i].z, 0.012);
    float energy = uNodes[i].w;
    float isLive = uNodeMeta[i].y;
    float isFocused = uNodeMeta[i].z;
    bool isRoot = (i == 0);

    vec2 toCursor = cursorP - nPos;
    float cDist = length(toCursor);
    vec2 pull = (cDist > 1e-4 ? toCursor / cDist : vec2(0.0)) * (uCursorActive * exp(-cDist * 3.5) * 0.008 * (0.3 + 0.7 * energy));

    vec2 rel = (p - nPos - pull) + curlField * (0.010 + 0.008 * energy);
    float d2 = dot(rel, rel);

    float sigmaWide = rNode * (isRoot ? 2.55 : 1.95) * (0.97 + 0.04 * breath);
    float sigmaCore = rNode * mix(0.88, 1.48, energy) * (isRoot ? 1.18 : 1.0);

    float ambientFalloff = 1.0 / pow(1.0 + d2 / max(sigmaWide * sigmaWide, 1e-6), 2.25);
    float coreFalloff    = 1.0 / pow(1.0 + d2 / max(sigmaCore * sigmaCore, 1e-6), 2.55);

    float liveScale = mix(0.20, 1.0, isLive);
    float baseIntensity = (isRoot ? 0.085 : 0.052) * liveScale;
    float activeIntensity = mix(baseIntensity, isRoot ? 0.24 : 0.22, energy) * (1.0 + 0.25 * isFocused);

    vec3 hubTint = isLive > 0.5 ? uAccent : COL_SLATE_MIST;
    vec3 hubMist = isLive > 0.5 ? accentMist : mix(COL_SLATE_MIST, COL_BONE_PEARL, 0.35);

    float causticMod = mix(0.62, 1.42, causticRidge);
    nodeLight += hubTint * ambientFalloff * causticMod * activeIntensity * fade;
    nodeLight += COL_CRYSTAL_IRI * coreFalloff * activeIntensity * (isLive > 0.5 ? 0.34 : 0.14) * fade;
    nodeLight += hubMist * coreFalloff * activeIntensity * (0.36 + 0.44 * energy) * fade;
  }

  vec2 relCore = p - corePos;
  vec2 coreScaled = vec2(relCore.x * 0.58, relCore.y * (relCore.y > 0.0 ? 1.15 : 1.85));
  float coreD2 = dot(coreScaled + curlField * 0.016, coreScaled + curlField * 0.016);

  float coreSigma = mix(0.065, 0.165, clamp(coreAwake * 0.75 + pendingStrength * 0.35 + listeningStrength * 0.35, 0.0, 1.0));
  float coreAura = 1.0 / pow(1.0 + coreD2 / (coreSigma * coreSigma), 2.15);

  float tideActivity = clamp(coreAwake * 0.55 + listeningStrength * 0.85 + burstStrength * 1.0, 0.0, 1.2);
  float distCore = length(relCore);
  float upwardMask = smoothstep(-0.04, 0.28, relCore.y) * exp(-distCore * 2.4);
  float tideWave = calm > 0.5 ? 0.5 : (0.5 + 0.5 * sin(distCore * 20.0 - uPhase * (2.2 + listeningStrength * 2.0) + silkVeil * 1.5));
  float causticTide = upwardMask * pow(tideWave, 2.5) * mix(0.65, 1.35, causticRidge) * tideActivity * 0.11;

  float coreStrength = mix(0.032, 0.15, clamp(coreEnergy * 0.6 + coreAwake * 0.55 + pendingStrength * 0.35, 0.0, 1.0));
  vec3 coreLight = mix(uAccent, COL_CRYSTAL_IRI, 0.28) * (coreAura * coreStrength * mix(0.75, 1.25, causticRidge) + causticTide);
  coreLight += mix(uAccent, COL_BONE_PEARL, 0.58) * pow(coreAura, 2.4) * coreStrength * (0.35 + 0.45 * listeningStrength + 0.55 * burstStrength);

  float cursorD2 = dot(p - cursorP, p - cursorP);
  vec3 cursorWhisper = mix(uAccent, COL_BONE_PEARL, 0.5) * (uCursorActive * 0.022 / (1.0 + cursorD2 * 28.0));

  color += nodeLight + coreLight + cursorWhisper;
  color = color / (1.0 + color * 0.42);
  color += ignDither(gl_FragCoord.xy) / 255.0;

  fragColor = vec4(max(color, 0.0), 1.0);
}
`;

interface PassUniforms {
  uResolution: WebGLUniformLocation | null;
  uPhase: WebGLUniformLocation | null;
  uIdleClock: WebGLUniformLocation | null;
  uCursor: WebGLUniformLocation | null;
  uCursorActive: WebGLUniformLocation | null;
  uAccent: WebGLUniformLocation | null;
  uCoreState: WebGLUniformLocation | null;
  uFieldState: WebGLUniformLocation | null;
  uNodeCount: WebGLUniformLocation | null;
  uNodes: WebGLUniformLocation | null;
  uNodeMeta: WebGLUniformLocation | null;
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate WebGL shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to allocate WebGL program");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || "Unknown program link error";
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

function getUniforms(gl: WebGL2RenderingContext, prog: WebGLProgram): PassUniforms {
  return {
    uResolution: gl.getUniformLocation(prog, "uResolution"),
    uPhase: gl.getUniformLocation(prog, "uPhase"),
    uIdleClock: gl.getUniformLocation(prog, "uIdleClock"),
    uCursor: gl.getUniformLocation(prog, "uCursor"),
    uCursorActive: gl.getUniformLocation(prog, "uCursorActive"),
    uAccent: gl.getUniformLocation(prog, "uAccent"),
    uCoreState: gl.getUniformLocation(prog, "uCoreState"),
    uFieldState: gl.getUniformLocation(prog, "uFieldState"),
    uNodeCount: gl.getUniformLocation(prog, "uNodeCount"),
    uNodes: gl.getUniformLocation(prog, "uNodes"),
    uNodeMeta: gl.getUniformLocation(prog, "uNodeMeta"),
  };
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#00C896";
  return [
    parseInt(clean.slice(1, 3), 16) / 255,
    parseInt(clean.slice(3, 5), 16) / 255,
    parseInt(clean.slice(5, 7), 16) / 255,
  ];
}

export interface ConsciousFieldNodeInput {
  id: string;
  x: number;
  y: number;
  kind: NodeKind;
  opacity: number;
  focusVal?: number;
  preview?: boolean;
}

export class ConsciousFieldEngine {
  private bgCanvas: HTMLCanvasElement;
  private glBg: WebGL2RenderingContext | null = null;
  private progBg: WebGLProgram | null = null;
  private vaoBg: WebGLVertexArrayObject | null = null;
  private locBg: PassUniforms | null = null;
  private supported = false;

  private nodesVec4 = new Float32Array(MAX_NODES * 4);
  private metaVec4 = new Float32Array(MAX_NODES * 4);

  private nodeEnergy = new Map<string, number>();
  private nodeFlow = new Map<string, number>();
  private smoothedCursorActive = 0;
  private smoothedAwake = 0;
  private smoothedPending = 0;
  private smoothedListening = 0;
  private smoothedAccent: [number, number, number] = [0, 0.784, 0.588];
  private phase = 0;
  private idleClock = 0;
  private cachedAccent = "";
  private cachedStyleMap = buildRadarStyle("#00C896");

  constructor(bgCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    const glBg = bgCanvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "default",
    });
    if (!glBg) return;

    try {
      this.progBg = createProgram(glBg, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE);
      this.vaoBg = glBg.createVertexArray();
      this.locBg = getUniforms(glBg, this.progBg);
      this.glBg = glBg;
      this.supported = true;
    } catch {
      this.destroy();
    }
  }

  isSupported(): boolean {
    return this.supported;
  }

  resize(w: number, h: number) {
    if (!this.supported || !this.glBg) return;
    const longEdge = Math.max(w, h, 1);
    const dprCap = Math.min(window.devicePixelRatio || 1, 1.25);
    const scale = Math.min(dprCap, MAX_BUFFER_LONG_EDGE / longEdge);
    const pw = Math.max(1, Math.round(w * scale));
    const ph = Math.max(1, Math.round(h * scale));
    if (this.bgCanvas.width !== pw || this.bgCanvas.height !== ph) {
      this.bgCanvas.width = pw;
      this.bgCanvas.height = ph;
      this.glBg.viewport(0, 0, pw, ph);
    }
  }

  drawFrame(params: {
    width: number;
    height: number;
    dtSeconds: number;
    calm: boolean;
    rootId: string;
    tree: Record<string, TreeNodeDef>;
    nodeMap: Map<string, ConsciousFieldNodeInput>;
    camera: { tx: number; ty: number; scale: number };
    selectedId: string | null;
    hoveredId: string | null;
    focusedIds: Set<string>;
    cursorNormX: number;
    cursorNormY: number;
    cursorActive: boolean;
    accentHex: string;
    coreAwake: boolean;
    hasPending: boolean;
    listening: boolean;
    coreBottomOffset?: number;
  }) {
    if (!this.supported || !this.glBg || !this.progBg || !this.locBg) return;
    const {
      width,
      height,
      dtSeconds,
      calm,
      rootId,
      tree,
      nodeMap,
      camera,
      selectedId,
      hoveredId,
      focusedIds,
      cursorNormX,
      cursorNormY,
      cursorActive,
      accentHex,
      coreAwake,
      hasPending,
      listening,
      coreBottomOffset = 72,
    } = params;
    if (width <= 0 || height <= 0) return;

    const rootNode = nodeMap.get(rootId);
    if (!rootNode) return;

    const hubNodes: ConsciousFieldNodeInput[] = [rootNode];
    nodeMap.forEach((n) => {
      if (n.id !== rootId && n.id.startsWith("mod:") && hubNodes.length < MAX_NODES) {
        hubNodes.push(n);
      }
    });

    if (accentHex !== this.cachedAccent) {
      this.cachedAccent = accentHex;
      this.cachedStyleMap = buildRadarStyle(accentHex);
    }
    const targetRgb = hexToRgbNorm(accentHex);
    const dt = calm ? 0 : Math.min(dtSeconds, 0.08);
    const alphaFast = calm ? 1.0 : 1.0 - Math.exp(-dt * 7.2);
    const alphaFlow = calm ? 1.0 : 1.0 - Math.exp(-dt * 4.6);
    const alphaColor = calm ? 1.0 : 1.0 - Math.exp(-dt * 4.8);

    this.smoothedAccent[0] += (targetRgb[0] - this.smoothedAccent[0]) * alphaColor;
    this.smoothedAccent[1] += (targetRgb[1] - this.smoothedAccent[1]) * alphaColor;
    this.smoothedAccent[2] += (targetRgb[2] - this.smoothedAccent[2]) * alphaColor;

    this.smoothedCursorActive += ((cursorActive ? 1 : 0) - this.smoothedCursorActive) * alphaFast;
    this.smoothedAwake += ((coreAwake ? 1 : 0) - this.smoothedAwake) * alphaFlow;
    this.smoothedPending += ((hasPending ? 1 : 0) - this.smoothedPending) * alphaFlow;
    this.smoothedListening += ((listening ? 1 : 0) - this.smoothedListening) * alphaFast;

    const toNormX = (wx: number) => (wx * camera.scale + camera.tx) / width;
    const toNormY = (wy: number) => (wy * camera.scale + camera.ty) / height;

    const anyEngaged = Boolean(selectedId) || Boolean(hoveredId) || focusedIds.size > 0 || coreAwake;
    let maxActivity = Math.max(this.smoothedAwake * 0.5, this.smoothedListening * 0.7);
    const count = Math.min(hubNodes.length, MAX_NODES);

    for (let i = 0; i < count; i++) {
      const node = hubNodes[i];
      const def = tree[node.id];
      const isLive = def?.status !== "planned" && !node.preview;
      const isSelected = selectedId === node.id;
      const isHovered = hoveredId === node.id;
      const isFocused = focusedIds.has(node.id);
      const isAwaiting = def?.status === "awaiting_approval";

      let targetEnergy = 0;
      let targetFlow = 0;
      if (i === 0) {
        targetEnergy = isSelected || isHovered ? 1.0 : anyEngaged ? 0.62 : 0.22;
        targetFlow = coreAwake ? 0.55 : 0.0;
      } else {
        targetEnergy = isSelected ? 1.0 : isHovered ? 0.82 : isFocused ? 0.74 : isAwaiting ? 0.58 : 0.14;
        targetFlow = isSelected || isFocused ? 0.9 : isHovered ? 0.65 : isAwaiting ? 0.45 : 0.0;
      }

      const prevE = this.nodeEnergy.get(node.id) ?? targetEnergy;
      const prevF = this.nodeFlow.get(node.id) ?? targetFlow;
      const nextE = prevE + (targetEnergy - prevE) * alphaFast;
      const nextF = prevF + (targetFlow - prevF) * alphaFlow;
      this.nodeEnergy.set(node.id, nextE);
      this.nodeFlow.set(node.id, nextF);
      maxActivity = Math.max(maxActivity, nextE);

      const s = this.cachedStyleMap[node.kind] || this.cachedStyleMap.opp;
      const radiusUvY = (s.r * 1.12 * camera.scale) / height;
      const fade = Math.max(0, Math.min(1, node.opacity * (node.focusVal ?? 1)));

      const base = i * 4;
      this.nodesVec4[base + 0] = toNormX(node.x);
      this.nodesVec4[base + 1] = toNormY(node.y);
      this.nodesVec4[base + 2] = radiusUvY;
      this.nodesVec4[base + 3] = nextE;

      this.metaVec4[base + 0] = fade;
      this.metaVec4[base + 1] = isLive ? 1.0 : 0.0;
      this.metaVec4[base + 2] = isSelected || isFocused ? 1.0 : 0.0;
      this.metaVec4[base + 3] = nextF;
    }

    if (!calm) {
      const omegaIdle = 2.0 * Math.PI * IDLE_BREATH_HZ;
      this.idleClock = (this.idleClock + dt * omegaIdle) % (Math.PI * 200.0);
      this.phase = (this.phase + dt * omegaIdle * (1.0 + maxActivity * 1.65)) % (Math.PI * 200.0);
    }

    const coreNormX = 0.5;
    const coreNormY = Math.max(0.5, (height - coreBottomOffset) / height);
    const coreEnergy = Math.min(
      1.0,
      0.2 + this.smoothedAwake * 0.52 + this.smoothedPending * 0.25 + this.smoothedListening * 0.35
    );

    const gl = this.glBg;
    const loc = this.locBg;
    gl.useProgram(this.progBg);
    gl.bindVertexArray(this.vaoBg);
    gl.uniform2f(loc.uResolution, this.bgCanvas.width, this.bgCanvas.height);
    gl.uniform1f(loc.uPhase, this.phase);
    gl.uniform1f(loc.uIdleClock, this.idleClock);
    gl.uniform2f(loc.uCursor, cursorNormX, cursorNormY);
    gl.uniform1f(loc.uCursorActive, this.smoothedCursorActive);
    gl.uniform3f(loc.uAccent, this.smoothedAccent[0], this.smoothedAccent[1], this.smoothedAccent[2]);
    gl.uniform4f(loc.uCoreState, coreNormX, coreNormY, coreEnergy, this.smoothedAwake);
    gl.uniform4f(loc.uFieldState, this.smoothedPending, 0.0, this.smoothedListening, calm ? 1.0 : 0.0);
    gl.uniform1i(loc.uNodeCount, count);
    gl.uniform4fv(loc.uNodes, this.nodesVec4);
    gl.uniform4fv(loc.uNodeMeta, this.metaVec4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    if (this.glBg && this.progBg) this.glBg.deleteProgram(this.progBg);
    if (this.glBg && this.vaoBg) this.glBg.deleteVertexArray(this.vaoBg);
    this.glBg = null;
    this.progBg = null;
    this.vaoBg = null;
    this.supported = false;
  }
}
