'use client';

import { useEffect, useRef } from 'react';

const VERT = `attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 u_res;
uniform vec2 u_centre;
uniform vec3 u_color;
uniform vec3 u_bg;
uniform vec2 u_radius;
uniform float u_intensity;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 d = uv - u_centre;
  d.x *= aspect;
  float dist = length(d / u_radius);

  float t = u_intensity * (1.0 - smoothstep(0.0, 1.2, dist));

  float noise = ign(gl_FragCoord.xy);
  float dither = (noise - 0.5) / 128.0;
  float a = clamp(t + dither, 0.0, 1.0);
  vec3 col = mix(u_bg, u_color, a) + dither;

  gl_FragColor = vec4(col, 1.0);
}`;

/* Neutral dark default (sRGB ~ #0a0a0a) — kits override via the `bg` prop or
   by passing the runtime-resolved value of `--bg-deep` through getComputedStyle.
   Keeping the foundation default neutral avoids any one kit's hue tinting
   the WebGL ambient on every other kit that inherits the component. */
const BG_PRIMARY: [number, number, number] = [0.0098, 0.0098, 0.0098];

interface AmbientGlowProps {
  color?: [number, number, number];
  centre?: [number, number];
  radius?: number | [number, number];
  intensity?: number;
  bg?: [number, number, number];
  /** When true, the WebGL context is created with `alpha: true` so the canvas
   *  composites over whatever's below it rather than its own opaque `bg`. Used
   *  where AmbientGlow layers behind a dashboard mockup. */
  transparent?: boolean;
  className?: string;
}

function toRadius(r: number | [number, number]): [number, number] {
  return typeof r === 'number' ? [r, r] : r;
}

// Neutral mid-grey foundation default. Kits SHOULD pass their own brand
// hue via the `color` prop (typically resolved at runtime from --brand-accent
// via getComputedStyle). Encoding any specific kit's accent here would tint
// the ambient on every other kit that inherits without overriding.
const DEFAULT_GLOW_RGB: [number, number, number] = [0.5, 0.5, 0.5];

export function AmbientGlow({
  color = DEFAULT_GLOW_RGB,
  centre = [0.5, 0.5],
  radius = 0.6,
  intensity = 0.15,
  bg = BG_PRIMARY,
  transparent = false,
  className,
}: AmbientGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderRef = useRef<(() => void) | null>(null);
  // Store props in refs so the render (rAF) closure always reads current values.
  // Must sync via effect — assigning to ref.current during render violates the
  // react-hooks/refs rule introduced in eslint-config-next 16.2.4.
  const propsRef = useRef({ color, centre, radius: toRadius(radius), intensity, bg });
  useEffect(() => {
    propsRef.current = { color, centre, radius: toRadius(radius), intensity, bg };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Always request an alpha channel (alpha:true). When the WebGL context fails
    // or is lost — e.g. the browser hits its per-page context cap (Chromium ~16)
    // and reclaims this one — an alpha:false (opaque) canvas composites WHITE in
    // Chromium, whiting-out the surface; an alpha:true canvas stays transparent
    // so the dark fallback layer painted behind it (see below) shows through.
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl || gl.isContextLost()) return;

    function compileShader(type: number, src: string): WebGLShader | null {
      const sh = gl!.createShader(type);
      if (!sh) return null;
      gl!.shaderSource(sh, src);
      gl!.compileShader(sh);
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compileShader(gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uCentre = gl.getUniformLocation(prog, 'u_centre');
    const uColor = gl.getUniformLocation(prog, 'u_color');
    const uBg = gl.getUniformLocation(prog, 'u_bg');
    const uRadius = gl.getUniformLocation(prog, 'u_radius');
    const uIntensity = gl.getUniformLocation(prog, 'u_intensity');

    const render = () => {
      if (gl.isContextLost()) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const p = propsRef.current;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uCentre, p.centre[0], p.centre[1]);
      gl.uniform3f(uColor, p.color[0], p.color[1], p.color[2]);
      gl.uniform3f(uBg, p.bg[0], p.bg[1], p.bg[2]);
      gl.uniform2f(uRadius, p.radius[0], p.radius[1]);
      gl.uniform1f(uIntensity, p.intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    render();

    // ResizeObserver guard — feature-detect for environments where it's
    // missing (very old browsers, restricted embedded contexts). Critical
    // because AmbientGlow is mounted in the global error boundary; the
    // boundary needs to survive even if WebGL succeeds but ResizeObserver
    // doesn't exist. Without this guard, `new ResizeObserver(...)` throws
    // and the error page itself crashes.
    if (typeof ResizeObserver === 'undefined') {
      renderRef.current = render;
      return () => {
        renderRef.current = null;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }

    const ro = new ResizeObserver(() => render());
    ro.observe(canvas);
    renderRef.current = render;

    return () => {
      ro.disconnect();
      renderRef.current = null;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    // WebGL context is intentionally created once at mount (always alpha:true).
    // The `transparent` prop only gates the dark fallback layer in the render
    // output; it no longer affects context creation, and the effect closes over
    // no reactive values, so the dep array is genuinely empty.
  }, []);

  useEffect(() => {
    renderRef.current?.();
  }, [color, centre, radius, intensity, bg]);

  // Degrade-to-dark fallback. For opaque glows (transparent=false) paint the
  // same bg colour behind the canvas. If WebGL fails or its context is lost
  // (e.g. the browser hits its per-page context cap), the alpha:true canvas
  // stays transparent and this layer shows the dark background — never the
  // white that an opaque canvas composites in Chromium on context loss.
  // Transparent glows need no fallback: a failed canvas reveals the real
  // background behind it.
  const fallbackBg = `rgb(${Math.round(bg[0] * 255)} ${Math.round(bg[1] * 255)} ${Math.round(bg[2] * 255)})`;

  return (
    <>
      {!transparent && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${className ?? ''}`}
          style={{ zIndex: 0, backgroundColor: fallbackBg }}
        />
      )}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ''}`}
        style={{ zIndex: 0 }}
        aria-hidden="true"
      />
    </>
  );
}
