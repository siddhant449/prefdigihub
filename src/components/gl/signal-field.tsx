"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * "Signal field" — a raw-WebGL fragment shader (no three.js, ~3KB) used behind
 * the hero. Domain-warped noise forms a cobalt light field; a beam fans out
 * from a focal point that eases toward the pointer. Pauses off-screen and
 * renders a single static frame for reduced-motion users.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uIntensity;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));
  vec2 u=f*f*(3.-2.*f);
  return mix(a,b,u.x)+(c-a)*u.y*(1.-u.x)+(d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v=0.,a=.5;
  mat2 r=mat2(.8,.6,-.6,.8);
  for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}
  return v;
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  vec2 p=(gl_FragCoord.xy-.5*uRes.xy)/uRes.y;
  float t=uTime*.06;

  // the pointer gently pushes the field aside, like a hand through water (no rays)
  vec2 m=(uMouse-.5)*vec2(uRes.x/uRes.y,1.);
  vec2 d=p-m;
  float lens=exp(-length(d)*3.2)*uIntensity;
  vec2 pw=p+normalize(d+1e-4)*lens*.12;

  // domain warp
  vec2 q=vec2(fbm(pw*1.6+vec2(0.,t)),fbm(pw*1.6+vec2(5.2,-t)));
  vec2 r=vec2(fbm(pw*2.2+q*2.+vec2(1.7,9.2)+t*1.4),fbm(pw*2.2+q*2.+vec2(8.3,2.8)-t));
  float f=fbm(pw*1.4+r*1.6);

  vec3 ink=vec3(.031,.031,.11);
  vec3 cobalt=vec3(.17,.17,1.);
  vec3 haze=vec3(.73,.72,1.);

  vec3 col=ink;
  col=mix(col,cobalt*.55,smoothstep(.35,.95,f));
  col=mix(col,cobalt,smoothstep(.62,1.05,f*f*1.6)*.8);
  col+=haze*.18*smoothstep(.75,1.,length(r));
  // a faint lift where the pointer is, soft and round
  col+=cobalt*.10*lens;

  // vignette + fade to ink at the bottom so the hero melts into the page
  float vig=smoothstep(1.25,.25,length(p*vec2(.85,1.1)));
  col*=mix(.35,1.,vig);
  col=mix(ink,col,smoothstep(0.,.35,uv.y));

  // subtle dither to kill banding
  col+=(hash(gl_FragCoord.xy+uTime)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

export function SignalField({ className, intensity = 1 }: { className?: string; intensity?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A fresh canvas per mount: a context lost in cleanup can't be reused
    // (React dev mode mounts effects twice).
    const host = ref.current!;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) {
      host.removeChild(canvas);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      host.removeChild(canvas);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uInt = gl.getUniformLocation(prog, "uIntensity");

    // Render at reduced resolution — the field is soft, so this is invisible but ~3x cheaper.
    // Low-power devices (phones, <=4 cores) render the field at lower resolution and 30fps.
    const lowPower =
      window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    const scale = Math.min(window.devicePixelRatio, 1.5) * (lowPower ? 0.4 : 0.6);
    const minFrame = lowPower ? 1000 / 30 : 0;
    let last = 0;
    const resize = () => {
      const w = Math.floor(canvas.clientWidth * scale);
      const h = Math.floor(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const target = { x: 0.72, y: 0.38 };
    const mouse = { x: 0.72, y: 0.38 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < minFrame) return;
      last = now;
      mouse.x += (target.x - mouse.x) * 0.04;
      mouse.y += (target.y - mouse.y) * 0.04;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uInt, intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (reduce) {
      gl.uniform1f(uTime, 12);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uInt, intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [intensity]);

  return <div ref={ref} aria-hidden className={cn("size-full bg-ink", className)} />;
}
