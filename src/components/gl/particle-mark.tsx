"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { MARK, MARK_VIEWBOX as VB } from "@/components/visuals/logo-mark";
import { cn } from "@/lib/utils";
import { coveredByIntro, isSoftwareGL, linkProgram, whenIdle } from "@/lib/gpu";

/**
 * The logo mark as a field of dots (the mark itself is made of dots), drawn
 * with WebGL points:
 * - on `play` the dots fly in from across the frame and assemble into the P
 * - they breathe, and part around the pointer like iron filings around a magnet
 * - `scatter` (0..1, e.g. hero scroll progress) bursts them outward
 * The mark is sampled once from the real logo paths onto a grid. Pauses off
 * screen; fewer dots on small/low-power screens; a still mark for reduced
 * motion. Pointer-events none: the copy above stays fully interactive.
 */
const VERT = `
attribute vec2 aHome; attribute vec3 aSeed;
uniform vec2 uRes; uniform vec2 uCenter; uniform float uSize; uniform float uTime;
uniform float uIntro; uniform float uScatter; uniform vec2 uMouse; uniform float uPt; uniform float uMotion;
varying float vTone; varying float vAlpha; varying float vSpark;
void main(){
  vec2 home=uCenter+aHome*uSize;
  float delay=aSeed.z*.45;
  float k=clamp((uIntro-delay)/.55,0.,1.);
  k=1.-pow(1.-k,3.);
  vec2 from=uCenter+(aSeed.xy-.5)*uRes*1.7;
  vec2 p=mix(from,home,k);
  p+=vec2(sin(uTime*1.3+aSeed.x*40.),cos(uTime*1.1+aSeed.y*40.))*1.8*uMotion;
  vec2 d=p-uMouse; float r=uSize*.22;
  p+=normalize(d+1e-4)*uSize*.12*exp(-dot(d,d)/(2.*r*r))*uMotion;
  vec2 dir=normalize(aHome+(aSeed.xy-.5)*.7+1e-4);
  p+=dir*uScatter*(uSize*.6+aSeed.z*uSize*1.6);
  vTone=aHome.y+.5;
  vSpark=step(.93,aSeed.x);
  vAlpha=(1.-uScatter*.85)*smoothstep(0.,.25,k);
  vec2 c=(p/uRes)*2.-1.; c.y=-c.y;
  gl_Position=vec4(c,0.,1.);
  gl_PointSize=uPt*(.75+aSeed.y*.55)*(1.+vSpark*.5);
}`;

const FRAG = `
precision mediump float;
varying float vTone; varying float vAlpha; varying float vSpark;
void main(){
  vec2 c=gl_PointCoord-.5; float r=length(c);
  float a=smoothstep(.5,.32,r);
  vec3 ice=vec3(.655,.89,.949), teal=vec3(.231,.612,.733);
  vec3 col=mix(ice,teal,smoothstep(.05,1.,vTone));
  col=mix(col,vec3(1.),vSpark*.7);
  gl_FragColor=vec4(col*a*vAlpha,a*vAlpha);
}`;

/** Sample the mark's filled area on a grid; returns home positions centred on 0 (height = 1). */
function sampleMark(step: number) {
  const W = 440;
  const scale = W / VB.w;
  const H = Math.ceil(VB.h * scale);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(scale, 0, 0, scale, -VB.x * scale, -VB.y * scale);
  for (const d of [MARK.arc, MARK.stroke, ...MARK.dots]) ctx.fill(new Path2D(d));
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  for (let y = step / 2; y < H; y += step) {
    for (let x = step / 2; x < W; x += step) {
      const jx = x + (Math.random() - 0.5) * step * 0.35;
      const jy = y + (Math.random() - 0.5) * step * 0.35;
      const i = (Math.floor(jy) * W + Math.floor(jx)) * 4 + 3;
      if (data[i] > 128) pts.push((jx - W / 2) / H, (jy - H / 2) / H);
    }
  }
  return pts;
}

export function ParticleMark({
  play,
  scatter,
  className,
}: {
  play: boolean;
  scatter?: MotionValue<number>;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  }, [play]);

  useEffect(() => {
    const el = host.current!;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    el.appendChild(canvas);
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      el.removeChild(canvas);
      return;
    }
    // compile off the main thread, then set up; `stop` tears down whatever started
    let stop = () => {};
    const cancelLink = linkProgram(gl, VERT, FRAG, (prog) => {
      if (!prog) {
        canvas.remove();
        return;
      }
      stop = setup(prog);
    });
    const setup = (prog: WebGLProgram) => {
      gl.useProgram(prog);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const small = window.matchMedia("(max-width: 1023px)").matches;
      const lowPower = small || (navigator.hardwareConcurrency ?? 8) <= 4;
      // no GPU (software GL): treat like reduced motion, a still assembled mark
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || isSoftwareGL(gl);
      // phones: noticeably fewer dots (calmer, lighter); tablets: the mark is large there, so close to desktop
      const phone = window.matchMedia("(max-width: 639px)").matches;
      const home = sampleMark(phone ? 11 : small ? 7.5 : lowPower ? 9 : 6.5);
      const n = home.length / 2;
      const seeds = new Float32Array(n * 3);
      for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();

      const bind = (name: string, data: Float32Array, size: number) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      bind("aHome", new Float32Array(home), 2);
      bind("aSeed", seeds, 3);

      const u = (name: string) => gl.getUniformLocation(prog, name);
      const uRes = u("uRes"), uCenter = u("uCenter"), uSize = u("uSize"), uTime = u("uTime");
      const uIntro = u("uIntro"), uScatter = u("uScatter"), uMouse = u("uMouse"), uPt = u("uPt"), uMotion = u("uMotion");

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let W = 1, H = 1;
      let redrawStill: (() => void) | null = null;
      const frame = el.closest<HTMLElement>(".hero-frame");
      const copy = frame?.querySelector<HTMLElement>("[data-hero-copy]") ?? null;
      const layout = () => {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        canvas.width = Math.max(1, Math.floor(W * dpr));
        canvas.height = Math.max(1, Math.floor(H * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        // upright screens stack: the mark fills the room above the copy
        const upright = window.matchMedia("(max-aspect-ratio: 4/5)").matches;
        const wide = W >= 1024 && !upright;
        // desktop: upper right, clear of the headline (bottom left) and above the card
        let size = wide ? Math.min(H * 0.46, W * 0.28) : Math.min(W * 0.52, H * 0.24);
        let cx = wide ? W * 0.7 : W * 0.5;
        let cy = wide ? H * 0.3 : H * 0.22;
        if (!wide && copy && frame) {
          let top = 0;
          for (let e: HTMLElement | null = copy; e && e !== frame; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
          const start = upright ? 10 : 60;
          const room = top - start;
          if (room > 100) {
            size = Math.min(W * (upright ? 0.66 : 0.52), room * 0.84);
            cy = start + room * 0.5;
          } else {
            // short phones: beside the headline's short lines, never behind the words
            const h1 = copy.querySelector("h1");
            size = W * 0.27;
            cx = W * 0.8;
            cy = top + (h1 ? h1.offsetTop - copy.offsetTop + h1.offsetHeight * 0.27 : 0);
          }
        }
        gl.uniform2f(uRes, W * dpr, H * dpr);
        gl.uniform2f(uCenter, cx * dpr, cy * dpr);
        gl.uniform1f(uSize, size * dpr);
        gl.uniform1f(uPt, (wide ? 3.4 : 2.6) * dpr * (size / 380 + 0.45));
        redrawStill?.();
      };
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(canvas);
      // the copy grows when the fonts arrive; the mark follows
      if (copy) ro.observe(copy);

      const mouse = { x: -1e4, y: -1e4 }, target = { x: -1e4, y: -1e4 };
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        target.x = (e.clientX - r.left) * dpr;
        target.y = (e.clientY - r.top) * dpr;
        if (mouse.x < -1e3) {
          mouse.x = target.x;
          mouse.y = target.y;
        }
      };
      const onLeave = () => {
        target.x = -1e4;
        target.y = -1e4;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(canvas);

      let intro = reduce ? 1 : 0;
      let raf = 0, last = performance.now();
      const t0 = last;
      const draw = (now: number) => {
        raf = requestAnimationFrame(draw);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        // the looping mark skips frames the intro still covers; a still mark always draws
      if (!visible || (!reduce && coveredByIntro())) return;
        if (playRef.current && intro < 1) intro = Math.min(1, intro + dt / 2.1);
        mouse.x += (target.x - mouse.x) * 0.12;
        mouse.y += (target.y - mouse.y) * 0.12;
        // no burst-on-scroll on small/touch screens (calmer); it only fades with the hero
        const s = scatter && !small ? Math.pow(Math.min(1, Math.max(0, scatter.get() * 1.5)), 1.4) : 0;
        gl.uniform1f(uTime, (now - t0) / 1000);
        gl.uniform1f(uIntro, intro);
        gl.uniform1f(uScatter, reduce ? 0 : s);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uMotion, reduce ? 0 : 1);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, n);
      };
      // still mark: draw once; otherwise start the loop when the main thread is idle
      let cancelIdle = () => {};
      if (reduce) {
        redrawStill = () => {
          draw(performance.now());
          cancelAnimationFrame(raf);
        };
        redrawStill();
      } else cancelIdle = whenIdle(() => (raf = requestAnimationFrame(draw)));

      return () => {
        cancelIdle();
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      };
    };
    return () => {
      cancelLink();
      stop();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [scatter]);

  return <div ref={host} aria-hidden className={cn("pointer-events-none absolute inset-0", className)} />;
}
