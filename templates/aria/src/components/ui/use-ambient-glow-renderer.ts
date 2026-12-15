"use client";

import { useEffect, useRef, type RefObject } from "react";

type Vec2 = [number, number];
type Vec3 = [number, number, number];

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

interface AmbientGlowRendererOptions {
  color: Vec3;
  centre: Vec2;
  radius: number | Vec2;
  intensity: number;
  bg: Vec3;
}

function toRadius(radius: number | Vec2): Vec2 {
  return typeof radius === "number" ? [radius, radius] : radius;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function useAmbientGlowRenderer({
  color,
  centre,
  radius,
  intensity,
  bg,
}: AmbientGlowRendererOptions): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const propsRef = useRef({ color, centre, radius: toRadius(radius), intensity, bg });

  useEffect(() => {
    propsRef.current = { color, centre, radius: toRadius(radius), intensity, bg };
    renderRef.current?.();
  }, [color, centre, radius, intensity, bg]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // WebGL context creation can throw (not just return null) on context-
    // creation failure, notably WebKit/Safari when the GPU process is
    // unavailable or the per-page context limit is hit. Wrap it so the host
    // keeps its static fallback instead of crashing; on success behaviour is
    // unchanged. The existing null / lost-context guard stays in place.
    // Always request an alpha channel (alpha:true). When the WebGL context
    // fails or is lost (e.g. the browser hits its per-page context cap of
    // ~16 in Chromium and reclaims this one), an alpha:false (opaque) canvas
    // composites WHITE in Chromium, whiting-out the whole surface; an
    // alpha:true canvas stays transparent (as Firefox already does), so the
    // dark fallback layer painted behind it (see AmbientGlow) shows through.
    // The fragment shader writes alpha 1.0, so the rendered glow is unchanged.
    let gl: WebGLRenderingContext | null;
    try {
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
    } catch {
      return;
    }
    if (!gl || gl.isContextLost()) return;

    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;

    const disposeResources = () => {
      if (buf) {
        gl.deleteBuffer(buf);
        buf = null;
      }
      if (prog) {
        gl.deleteProgram(prog);
        prog = null;
      }
      if (vs) {
        gl.deleteShader(vs);
        vs = null;
      }
      if (fs) {
        gl.deleteShader(fs);
        fs = null;
      }
    };

    vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
    fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      disposeResources();
      return;
    }

    prog = gl.createProgram();
    if (!prog) {
      disposeResources();
      return;
    }

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      disposeResources();
      return;
    }
    gl.useProgram(prog);

    buf = gl.createBuffer();
    if (!buf) {
      disposeResources();
      return;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uCentre = gl.getUniformLocation(prog, "u_centre");
    const uColor = gl.getUniformLocation(prog, "u_color");
    const uBg = gl.getUniformLocation(prog, "u_bg");
    const uRadius = gl.getUniformLocation(prog, "u_radius");
    const uIntensity = gl.getUniformLocation(prog, "u_intensity");

    const render = () => {
      if (gl.isContextLost()) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const props = propsRef.current;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uCentre, props.centre[0], props.centre[1]);
      gl.uniform3f(uColor, props.color[0], props.color[1], props.color[2]);
      gl.uniform3f(uBg, props.bg[0], props.bg[1], props.bg[2]);
      gl.uniform2f(uRadius, props.radius[0], props.radius[1]);
      gl.uniform1f(uIntensity, props.intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    render();
    // ResizeObserver guard: feature-detect for environments where it's
    // missing (very old browsers, restricted embedded contexts). Critical
    // because AmbientGlow is mounted in the global error boundary; the
    // boundary needs to survive even if WebGL succeeds but ResizeObserver
    // doesn't exist. Without this guard, `new ResizeObserver(...)` throws
    // and the error page itself crashes.
    if (typeof ResizeObserver === 'undefined') {
      renderRef.current = render;
      return () => {
        renderRef.current = null;
        disposeResources();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }
    const resizeObserver = new ResizeObserver(render);
    resizeObserver.observe(canvas);
    renderRef.current = render;

    return () => {
      resizeObserver.disconnect();
      renderRef.current = null;
      disposeResources();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return canvasRef;
}
