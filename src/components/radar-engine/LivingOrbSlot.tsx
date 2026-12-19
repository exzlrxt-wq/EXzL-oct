"use client";

import React, { useEffect, useRef } from "react";

export type OrbMood =
  | "idle"
  | "greeting"
  | "asking"
  | "thinking"
  | "learning"
  | "awaiting_approval";

interface MoodPhysics {
  speed: number;
  expansion: number;
  turbulence: number;
  pulseHz: number;
  coreHeat: number;
}

const MOOD_PHYSICS: Record<OrbMood, MoodPhysics> = {
  idle: { speed: 0.42, expansion: 0.84, turbulence: 0.18, pulseHz: 0.22, coreHeat: 0.48 },
  awaiting_approval: { speed: 0.64, expansion: 0.95, turbulence: 0.28, pulseHz: 0.65, coreHeat: 0.72 },
  greeting: { speed: 0.82, expansion: 1.06, turbulence: 0.36, pulseHz: 0.42, coreHeat: 0.82 },
  asking: { speed: 1.25, expansion: 1.14, turbulence: 0.76, pulseHz: 1.35, coreHeat: 0.94 },
  thinking: { speed: 1.85, expansion: 1.02, turbulence: 0.58, pulseHz: 1.9, coreHeat: 1.0 },
  learning: { speed: 0.95, expansion: 1.08, turbulence: 0.24, pulseHz: 0.8, coreHeat: 0.95 },
};

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 Q[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main() {
  gl_Position = vec4(Q[gl_VertexID], 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uPulseClock;
uniform vec3 uAccent;
uniform vec4 uMoodA;

const vec3 BONE_PEARL = vec3(0.95, 0.94, 0.90);
const vec3 SAPPHIRE   = vec3(0.22, 0.36, 0.82);

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float gyroid(vec3 p) {
  return dot(sin(p), cos(p.yzx));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));
  float r = length(uv);
  if (r > 1.0) {
    fragColor = vec4(0.0);
    return;
  }

  float expansion  = uMoodA.x;
  float turbulence = uMoodA.y;
  float coreHeat   = uMoodA.z;

  float breath = 0.5 + 0.5 * sin(uPulseClock);
  float scaleR = r / max(0.74 * expansion * (0.95 + 0.07 * breath), 0.18);
  float radialMask = pow(clamp(1.0 - r, 0.0, 1.0), 1.75);

  vec3 accum = vec3(0.0);
  float angle = atan(uv.y, uv.x);

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float zSlice = mix(-0.72, 0.72, fi / 5.0);
    vec3 p3 = vec3(uv / max(0.68 * expansion, 0.22), zSlice);

    p3.xz *= rot(uTime * (0.52 + fi * 0.09) + fi * 0.82);
    p3.yz *= rot(uTime * (-0.44 - fi * 0.07) + fi * 1.15);
    p3.xy *= rot(uTime * 0.31);

    float waveMod = gyroid(p3 * (2.85 + turbulence * 1.6) + vec3(0.0, 0.0, uTime * 0.9));
    float waveMod2 = gyroid(p3 * (5.2 + turbulence * 2.1) - vec3(uTime * 0.7, 0.0, 0.0));

    float ridge1 = pow(clamp(1.0 - abs(waveMod) * 0.76, 0.0, 1.0), 3.1);
    float ridge2 = pow(clamp(1.0 - abs(waveMod2) * 0.88, 0.0, 1.0), 4.2);

    float shellDist = abs(length(p3) - (0.72 + 0.16 * sin(uTime + fi * 1.2 + waveMod * (0.35 + turbulence))));
    float shellFocus = 1.0 / (1.0 + shellDist * shellDist * 13.5);

    vec3 sliceCol = mix(uAccent, SAPPHIRE, 0.32 + 0.38 * sin(fi * 1.3 + uTime * 0.45));
    accum += sliceCol * ridge1 * shellFocus * 0.48;
    accum += mix(uAccent, BONE_PEARL, 0.62) * ridge2 * shellFocus * (0.34 + 0.42 * coreHeat);
  }

  float tendrilWave = sin(angle * 7.0 + uTime * 1.3 - scaleR * 4.5) * cos(angle * 5.0 - uTime * 0.9 + scaleR * 3.2);
  float tendrils = pow(clamp(1.0 - abs(tendrilWave), 0.0, 1.0), 5.0) / (1.0 + scaleR * scaleR * 2.4);
  accum += mix(uAccent, BONE_PEARL, 0.4) * tendrils * (0.26 + 0.34 * turbulence);

  float heartGlow = 1.0 / pow(1.0 + scaleR * scaleR * 5.5, 1.85);
  float innerPin  = 1.0 / pow(1.0 + scaleR * scaleR * 28.0, 2.2);

  accum += uAccent * heartGlow * (0.48 + 0.32 * breath * coreHeat);
  accum += SAPPHIRE * pow(heartGlow, 1.5) * 0.32;
  accum += BONE_PEARL * innerPin * (0.72 + 0.45 * coreHeat);

  vec3 col = accum * radialMask;
  col = col / (1.0 + col * 0.35);

  float lum = clamp(max(col.r, max(col.g, col.b)) * 1.25, 0.0, 1.0);
  fragColor = vec4(col, lum);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#00C896";
  return [
    parseInt(clean.slice(1, 3), 16) / 255,
    parseInt(clean.slice(3, 5), 16) / 255,
    parseInt(clean.slice(5, 7), 16) / 255,
  ];
}

export function LivingOrbSlot({
  mood,
  sizePx = 116,
  accent = "#00C896",
  paused = false,
}: {
  mood: OrbMood;
  sizePx?: number;
  accent?: string;
  paused?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef({ mood, accent, paused });

  useEffect(() => {
    targetRef.current = { mood, accent, paused };
  }, [mood, accent, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const bufSize = Math.round(sizePx * dpr);
    canvas.width = bufSize;
    canvas.height = bufSize;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    });

    if (!gl) {
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) return;
      ctx2d.clearRect(0, 0, bufSize, bufSize);
      const cx = bufSize / 2;
      const g = ctx2d.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.85);
      g.addColorStop(0, "#ECE8DF");
      g.addColorStop(0.28, accent);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx2d.fillStyle = g;
      ctx2d.fillRect(0, 0, bufSize, bufSize);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const vao = gl.createVertexArray();
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uPulseClock = gl.getUniformLocation(prog, "uPulseClock");
    const uAccent = gl.getUniformLocation(prog, "uAccent");
    const uMoodA = gl.getUniformLocation(prog, "uMoodA");

    const initMood = MOOD_PHYSICS[targetRef.current.mood] || MOOD_PHYSICS.idle;
    let curExpansion = initMood.expansion;
    let curTurbulence = initMood.turbulence;
    let curCoreHeat = initMood.coreHeat;
    let [curR, curG, curB] = hexToRgb(targetRef.current.accent);
    let simTime = 1.7;
    let pulseClock = 0;
    let lastTs = performance.now();
    let drewStatic = false;
    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (typeof document !== "undefined" && document.hidden) {
        lastTs = now;
        return;
      }

      const { mood: activeMood, accent: activeAccent, paused: isPaused } = targetRef.current;
      const tgt = MOOD_PHYSICS[activeMood] || MOOD_PHYSICS.idle;
      const [tr, tg, tb] = hexToRgb(activeAccent);
      const dt = Math.min((now - lastTs) / 1000, 0.08);
      lastTs = now;

      if (isPaused) {
        if (drewStatic && Math.abs(tr - curR) < 0.01 && Math.abs(tg - curG) < 0.01) return;
        curExpansion = tgt.expansion;
        curTurbulence = tgt.turbulence;
        curCoreHeat = tgt.coreHeat;
        curR = tr;
        curG = tg;
        curB = tb;
        drewStatic = true;
      } else {
        drewStatic = false;
        const k = 1 - Math.exp(-dt * 5.2);
        curExpansion += (tgt.expansion - curExpansion) * k;
        curTurbulence += (tgt.turbulence - curTurbulence) * k;
        curCoreHeat += (tgt.coreHeat - curCoreHeat) * k;
        curR += (tr - curR) * k;
        curG += (tg - curG) * k;
        curB += (tb - curB) * k;

        simTime = (simTime + dt * tgt.speed) % 628.318;
        pulseClock = (pulseClock + dt * tgt.pulseHz * Math.PI * 2) % 628.318;
      }

      gl.viewport(0, 0, bufSize, bufSize);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, bufSize, bufSize);
      gl.uniform1f(uTime, simTime);
      gl.uniform1f(uPulseClock, pulseClock);
      gl.uniform3f(uAccent, curR, curG, curB);
      gl.uniform4f(uMoodA, curExpansion, curTurbulence, curCoreHeat, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteProgram(prog);
      if (vao) gl.deleteVertexArray(vao);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizePx]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="EXZLR Conscious Energy Core"
      style={{
        width: sizePx,
        height: sizePx,
        display: "block",
        pointerEvents: "none",
      }}
    />
  );
}
