"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface EmberOrbProps {
  /** Hex colour of the body of the orb. */
  core: string;
  /** Hex colour of the hot spots, rim and halo. */
  glow: string;
  /** Called once, after the first frame has been drawn. */
  onReady?: () => void;
  className?: string;
}

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

/* A flat disc whose edge and surface are pushed around by two layers of value
   noise, then lit from the rim outwards. Output is premultiplied alpha, so the
   same shader sits correctly on a light or a dark page. */
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform vec3 uCore;
uniform vec3 uGlow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), s.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), s.x),
    s.y
  );
}

float layered(vec2 p) {
  float total = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 4; i++) {
    total += noise(p) * weight;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    weight *= 0.5;
  }
  return total;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uSize) / min(uSize.x, uSize.y);
  float distanceFromCentre = length(p);

  float turn = uTime * 0.06;
  vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p * 3.2;
  float drift = layered(q * 1.3 - uTime * 0.1);
  float heat = layered(q + drift * 1.8);

  float edge = 0.36 + (heat - 0.45) * 0.16;
  float outside = max(distanceFromCentre - edge, 0.0);
  float body = smoothstep(edge, edge - 0.3, distanceFromCentre);
  float rim = exp(-abs(distanceFromCentre - edge) * 16.0);
  float halo = exp(-outside * 7.0) * (1.0 - body);

  float alpha = clamp(body * (0.2 + heat * 0.75) + rim * 0.3 + halo * 0.28, 0.0, 1.0);
  alpha *= smoothstep(0.95, 0.45, distanceFromCentre);
  vec3 colour = mix(uCore, uGlow, clamp(heat * body + rim * 0.6, 0.0, 1.0));
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 160.0;

  gl_FragColor = vec4(colour * alpha + grain * alpha, alpha);
}
`;

function toRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(value)) return [1, 0.4, 0.35];
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * Glowing, slowly turning orb for the hero background.
 *
 * Decorative only. The caller decides whether to mount it (desktop, motion
 * allowed); if WebGL is unavailable nothing is drawn and the CSS glow behind it
 * remains. Rendering stops while the orb is off screen or the tab is hidden.
 */
export default function EmberOrb({ core, glow, onReady, className }: EmberOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coloursRef = useRef({ core, glow });
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    coloursRef.current = { core, glow };
    onReadyRef.current = onReady;
  }, [core, glow, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!canvas || !gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uSize = gl.getUniformLocation(program, "uSize");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uCore = gl.getUniformLocation(program, "uCore");
    const uGlow = gl.getUniformLocation(program, "uGlow");

    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let onScreen = true;
    let announced = false;

    const draw = (now: number) => {
      elapsed += previous ? Math.min(now - previous, 100) / 1000 : 0;
      previous = now;
      gl.uniform2f(uSize, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform3fv(uCore, toRgb(coloursRef.current.core));
      gl.uniform3fv(uGlow, toRgb(coloursRef.current.glow));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!announced) {
        announced = true;
        onReadyRef.current?.();
      }
      frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (onScreen && !document.hidden && !gl.isContextLost()) frame = requestAnimationFrame(draw);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    const stop = () => cancelAnimationFrame(frame);

    resize.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("webglcontextlost", stop);

    return () => {
      stop();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", stop);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("block h-full w-full", className)} />;
}
