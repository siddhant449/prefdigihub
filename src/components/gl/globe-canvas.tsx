"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Geography                                                          */
/* ------------------------------------------------------------------ */

const R = 1;

function latLon(lat: number, lon: number, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

const OFFICES = [
  { name: "Ahmedabad", lat: 23.0, lon: 72.6 },
  { name: "Dubai", lat: 25.2, lon: 55.3 },
];

const DESTINATIONS = [
  { name: "New York", lat: 40.7, lon: -74.0 },
  { name: "London", lat: 51.5, lon: -0.1 },
  { name: "Frankfurt", lat: 50.1, lon: 8.7 },
  { name: "Singapore", lat: 1.35, lon: 103.8 },
  { name: "Sydney", lat: -33.9, lon: 151.2 },
];

const ROUTES: [number, number][] = [
  [0, 1], // Ahmedabad to London
  [0, 3], // Ahmedabad to Singapore
  [0, 4], // Ahmedabad to Sydney
  [1, 0], // Dubai to New York
  [1, 2], // Dubai to Frankfurt
  [1, 3], // Dubai to Singapore
];

/* ------------------------------------------------------------------ */
/*  Dot sphere                                                         */
/* ------------------------------------------------------------------ */

const DOT_VERT = /* glsl */ `
  attribute float aRand;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vMix;

  // cheap 3D value noise
  float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
  float n3(vec3 p){
    vec3 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y), f.z);
  }

  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * position);
    float facing = dot(n, normalize(-mv.xyz));           // 1 = facing camera, <0 = back side
    float field = n3(position * 3.2 + vec3(0.0, uTime * 0.08, 0.0));
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aRand * 40.0);

    vMix = field;
    vAlpha = smoothstep(-0.25, 0.6, facing) * (0.25 + 0.75 * field) * twinkle;

    gl_PointSize = (1.2 + field * 2.6 + aRand * 0.8) * uPixelRatio * (3.2 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const DOT_FRAG = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uHigh;
  varying float vAlpha;
  varying float vMix;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.15, d) * vAlpha;
    vec3 col = mix(uBase * 1.35, uHigh, smoothstep(0.45, 0.9, vMix));
    gl_FragColor = vec4(col, a);
  }
`;

function DotSphere({ count = 5200 }: { count?: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      pos[i * 3] = Math.cos(t) * r * R;
      pos[i * 3 + 1] = y * R;
      pos[i * 3 + 2] = Math.sin(t) * r * R;
      // deterministic pseudo-random per point (stable between renders)
      rand[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand.map(Math.abs), 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uBase: { value: new THREE.Color("#1F5FA6") }, // brand
      uHigh: { value: new THREE.Color("#A7E3F2") }, // ice
    }),
    [],
  );

  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={mat}
        vertexShader={DOT_VERT}
        fragmentShader={DOT_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/*  Arcs with a travelling light                                       */
/* ------------------------------------------------------------------ */

const ARC_VERT = /* glsl */ `
  varying float vT;
  void main(){
    vT = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform vec3 uColor;
  uniform vec3 uHead;
  varying float vT;
  void main(){
    float head = fract(uTime * 0.22 + uOffset);
    float d = head - vT;                 // distance behind the head
    float trail = d >= 0.0 ? exp(-d * 9.0) : 0.0;
    float base = 0.14;
    vec3 col = mix(uColor, uHead, smoothstep(0.6, 1.0, trail));
    // fade ends so arcs grow from / land into the surface
    float ends = smoothstep(0.0, 0.04, vT) * smoothstep(1.0, 0.96, vT);
    gl_FragColor = vec4(col, (base + trail * 1.3) * ends);
  }
`;

function Arc({ from, to, offset }: { from: THREE.Vector3; to: THREE.Vector3; offset: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const dist = from.distanceTo(to);
    mid.normalize().multiplyScalar(R + dist * 0.42);
    const c1 = from.clone().lerp(mid, 0.6).normalize().multiplyScalar(R + dist * 0.32);
    const c2 = to.clone().lerp(mid, 0.6).normalize().multiplyScalar(R + dist * 0.32);
    const curve = new THREE.CubicBezierCurve3(from, c1, c2, to);
    return new THREE.TubeGeometry(curve, 96, 0.0045, 6, false);
  }, [from, to]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOffset: { value: offset },
      uColor: { value: new THREE.Color("#3B9CBB") }, // teal
      uHead: { value: new THREE.Color("#FFFFFF") },
    }),
    [offset],
  );

  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={mat}
        vertexShader={ARC_VERT}
        fragmentShader={ARC_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Markers                                                            */
/* ------------------------------------------------------------------ */

function Marker({ position, color, size = 0.018, pulse = false }: {
  position: THREE.Vector3;
  color: string;
  size?: number;
  pulse?: boolean;
}) {
  const ring = useRef<THREE.Mesh>(null);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), position.clone().normalize()),
    [position],
  );

  useFrame((state) => {
    if (!ring.current) return;
    const t = (((state.clock.elapsedTime * 0.7 + position.x) % 1) + 1) % 1;
    ring.current.scale.setScalar(1 + t * 3.2);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.8;
  });

  return (
    <group position={position} quaternion={quat}>
      <mesh>
        <circleGeometry args={[size, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
      </mesh>
      {pulse && (
        <mesh ref={ring}>
          <ringGeometry args={[size * 1.1, size * 1.45, 32]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

function Globe() {
  const group = useRef<THREE.Group>(null);

  const officePts = useMemo(() => OFFICES.map((o) => latLon(o.lat, o.lon, R * 1.004)), []);
  const destPts = useMemo(() => DESTINATIONS.map((d) => latLon(d.lat, d.lon, R * 1.004)), []);

  // Turn the globe so the midpoint of the two offices faces the camera.
  const base = useMemo(() => {
    const mid = officePts[0].clone().add(officePts[1]).normalize();
    return { y: Math.atan2(-mid.x, mid.z), x: 0.38 };
  }, [officePts]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    // gentle sway so the offices stay in view, plus a lean toward the pointer
    const ty = base.y + Math.sin(t * 0.12) * 0.55 + state.pointer.x * 0.35;
    const tx = base.x - state.pointer.y * 0.18;
    const k = 1 - Math.exp(-delta * 2.2);
    g.rotation.y += (ty - g.rotation.y) * k;
    g.rotation.x += (tx - g.rotation.x) * k;
  });

  return (
    <group ref={group} rotation={[base.x, base.y, 0]} position={[0, -0.05, 0]}>
      {/* dark core hides back-facing arcs and gives the sphere a body */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 48, 48]} />
        <meshBasicMaterial color="#0A1E52" />
      </mesh>
      <DotSphere />
      {ROUTES.map(([o, d], i) => (
        <Arc key={i} from={officePts[o]} to={destPts[d]} offset={i / ROUTES.length} />
      ))}
      {destPts.map((p, i) => (
        <Marker key={`d${i}`} position={p} color="#3B9CBB" size={0.012} />
      ))}
      {officePts.map((p, i) => (
        <Marker key={`o${i}`} position={p} color="#A7E3F2" size={0.02} pulse />
      ))}
    </group>
  );
}

export default function GlobeCanvas({
  active,
  reduceMotion,
  onReady,
}: {
  active: boolean;
  reduceMotion: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 3.1], fov: 40 }}
      frameloop={active && !reduceMotion ? "always" : "demand"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onReady()}
      aria-hidden
    >
      <Globe />
    </Canvas>
  );
}
