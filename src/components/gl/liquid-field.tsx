"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { coveredByIntro, isSoftwareGL, linkProgram, whenIdle } from "@/lib/gpu";

/**
 * v2 "Liquid field": a slow, calm liquid gradient in the logo palette
 * (navy, blue, teal, ice) for the hero frame and CTA. Raw WebGL (~3KB, no
 * three.js). Renders at reduced resolution, pauses off screen, 30fps on low
 * power devices, one static frame for reduced motion. A fresh canvas per mount
 * (React dev double-mounts effects and a lost context can't be reused).
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));
  vec2 u=f*f*(3.-2.*f);
  return mix(a,b,u.x)+(c-a)*u.y*(1.-u.x)+(d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v=0.,a=.5; mat2 r=mat2(.8,.6,-.6,.8);
  for(int i=0;i<4;i++){v+=a*noise(p);p=r*p*2.03;a*=.5;}
  return v;
}

uniform float uOrbs;

vec3 NAVY=vec3(.024,.086,.247);   // #06163F
vec3 BLUE=vec3(.122,.373,.651);   // #1F5FA6
vec3 TEAL=vec3(.231,.612,.733);   // #3B9CBB
vec3 ICE =vec3(.655,.89,.949);    // #A7E3F2

// the liquid itself at point p (aspect-corrected), uv for the bias/calm masks
vec3 liquid(vec2 p,vec2 uv,float t){
  vec2 q=vec2(fbm(p*1.2+vec2(0.,t)),fbm(p*1.2+vec2(4.1,-t*.8)));
  vec2 r=vec2(fbm(p*1.6+q*1.8+vec2(1.7,9.2)+t),fbm(p*1.6+q*1.8+vec2(8.3,2.8)-t*.7));
  float f=fbm(p*1.1+r*1.4);
  // brighter toward the top-right, away from the headline
  f=f+(uv.x*.55+uv.y*.45)*.32-.12;
  vec3 col=NAVY;
  col=mix(col,BLUE,smoothstep(.22,.62,f));
  col=mix(col,TEAL,smoothstep(.48,.86,f));
  col=mix(col,ICE,smoothstep(.78,1.02,f)*.65);
  // keep the lower-left calm so the headline always reads
  float calm=smoothstep(.9,.1,length((uv-vec2(.12,.2))*vec2(1.25,1.5)));
  return mix(col,NAVY,calm*.5);
}

// a glass orb (Polpharma): magnifies and refracts the liquid behind it,
// with a bright rim, an inner shade and a soft specular highlight
vec3 orb(vec3 col,vec2 p,vec2 uv,float t,vec2 c,float rad){
  vec2 d=p-c;
  float l=length(d);
  float aa=1.5/uRes.y;
  float inside=1.-smoothstep(rad-aa,rad+aa,l);
  if(inside<=0.) return col;
  float k=l/rad;
  // lens: sample closer to the centre (magnify), bent toward the rim
  vec2 sp=c+d*(.45+.4*k*k)+vec2(.03,-.02);
  vec3 g=liquid(sp,uv+(sp-p)*.5,t*1.15);
  g=mix(g,ICE,.10)+.04;
  // rim light and edge shade
  float rim=smoothstep(.78,1.,k);
  g=mix(g,NAVY*.6,rim*.35);
  g+=ICE*smoothstep(.93,.995,k)*(.55+.45*dot(normalize(d+1e-4),vec2(-.6,.8)));
  // specular highlight, upper left
  float spec=exp(-pow(length(d/rad-vec2(-.38,.42))*3.2,2.));
  g+=vec3(1.)*spec*.38;
  return mix(col,g,inside);
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  vec2 p=(gl_FragCoord.xy-.5*uRes.xy)/uRes.y;
  float t=uTime*.035;
  float asp=uRes.x/uRes.y;

  // the pointer gently bends the flow
  vec2 m=(uMouse-.5)*vec2(asp,1.);
  vec2 dm=p-m;
  vec2 pf=p+normalize(dm+1e-4)*exp(-length(dm)*2.2)*.13;

  vec3 col=liquid(pf,uv,t);

  if(uOrbs>.5){
    float T=uTime;
    // drifting orbs, kept to the right half (the copy lives bottom-left)
    vec2 c1=vec2(asp*.5*.62+.05*sin(T*.21),.12+.06*cos(T*.17));
    vec2 c2=vec2(asp*.5*.18+.04*cos(T*.26),.30+.04*sin(T*.31));
    vec2 c3=vec2(asp*.5*.86+.03*sin(T*.33),-.24+.05*cos(T*.24));
    // the small one is drawn toward the pointer
    c2=mix(c2,m,.22);
    col=orb(col,pf,uv,t,c1,.27);
    col=orb(col,pf,uv,t,c3,.14);
    col=orb(col,pf,uv,t,c2,.075);
  }

  col+=(hash(gl_FragCoord.xy+uTime)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

export function LiquidField({ className, orbs = false }: { className?: string; orbs?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current!;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) {
      host.removeChild(canvas);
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
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uRes = gl.getUniformLocation(prog, "uRes");
      const uTime = gl.getUniformLocation(prog, "uTime");
      const uMouse = gl.getUniformLocation(prog, "uMouse");
      gl.uniform1f(gl.getUniformLocation(prog, "uOrbs"), orbs ? 1 : 0);

      const lowPower =
        window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
      const scale = Math.min(window.devicePixelRatio, 1.5) * (lowPower ? 0.35 : 0.5);
      const minFrame = lowPower ? 1000 / 30 : 0;
      let last = 0;
      let still = false;
      const resize = () => {
        const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
        const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uRes, w, h);
        if (still) draw(18);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      const target = { x: 0.7, y: 0.6 };
      const mouse = { x: 0.7, y: 0.6 };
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
      const draw = (time: number) => {
        gl.uniform1f(uTime, time);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || coveredByIntro() || now - last < minFrame) return;
        last = now;
        mouse.x += (target.x - mouse.x) * 0.03;
        mouse.y += (target.y - mouse.y) * 0.03;
        draw((now - start) / 1000);
      };
      // no GPU (software GL) or reduced motion: one still frame, no loop
      let cancelIdle = () => {};
      still = reduce || isSoftwareGL(gl);
      if (still) draw(18);
      else cancelIdle = whenIdle(() => (raf = requestAnimationFrame(frame)));

      return () => {
        cancelIdle();
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
      };
    };
    return () => {
      cancelLink();
      stop();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [orbs]);

  return <div ref={ref} aria-hidden className={cn("size-full bg-navy", className)} />;
}
