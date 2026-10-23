"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type HeroSceneProps = {
  imageUrl: string;
  triggerSelector?: string;
  onReady?: () => void;
};

type SharedMotion = {
  pointer: THREE.Vector2;
  pointerSmooth: THREE.Vector2;
  progress: { value: number };
  intro: { value: number };
};

function useHeroMotion(triggerSelector: string): SharedMotion {
  const pointer = useMemo(() => new THREE.Vector2(0, 0), []);
  const pointerSmooth = useMemo(() => new THREE.Vector2(0, 0), []);
  const progress = useMemo(() => ({ value: 0 }), []);
  const intro = useMemo(() => ({ value: 0 }), []);
  const { gl } = useThree();

  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onLeave = () => {
      gsap.to(pointer, { x: 0, y: 0, duration: 1.1, ease: "power3.out" });
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [gl, pointer]);

  useEffect(() => {
    const tween = gsap.to(intro, {
      value: 1,
      duration: 2.2,
      ease: "power3.out",
      delay: 0.15,
    });
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerSelector,
        start: "top top",
        end: "bottom top",
        scrub: 0.55,
        onUpdate: (self) => {
          progress.value = self.progress;
        },
      });
    });
    return () => {
      tween.kill();
      ctx.revert();
    };
  }, [triggerSelector, progress, intro]);

  useFrame(() => {
    pointerSmooth.x += (pointer.x - pointerSmooth.x) * 0.08;
    pointerSmooth.y += (pointer.y - pointerSmooth.y) * 0.08;
  });

  return { pointer, pointerSmooth, progress, intro };
}

/** Main plate — mouse ripple + intro iris + scroll pullback. */
function ReactivePlate({
  imageUrl,
  motion,
  onReady,
}: {
  imageUrl: string;
  motion: SharedMotion;
  onReady?: () => void;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const tex = useTexture(imageUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;

  useEffect(() => {
    onReady?.();
  }, [onReady, tex]);

  const { viewport } = useThree();
  const h = Math.max(viewport.height * 1.05, 2.6);
  const w = h * (viewport.width / viewport.height);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uMap: { value: tex },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uIntro: { value: 0 },
          uProgress: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uIntro;
          uniform float uProgress;
          varying vec2 vUv;

          void main() {
            vec2 uv = vUv;
            vec2 p = uPointer * 0.5 + 0.5;
            float dist = distance(uv, p);
            float ripple = sin(dist * 28.0 - uTime * 4.5) * exp(-dist * 5.5) * 0.018 * uIntro;
            vec2 dir = normalize(uv - p + 0.0001);
            uv += dir * ripple;
            // Soft chase warp
            uv += (p - 0.5) * 0.03 * uIntro;

            vec4 color = texture2D(uMap, uv);
            // Intro iris
            vec2 c = vUv * 2.0 - 1.0;
            float r = length(c);
            float iris = smoothstep(1.35 - uIntro * 1.45, 0.15 - uIntro * 0.2, r);
            // Paper grade
            color.rgb *= mix(vec3(0.92, 0.88, 0.82), vec3(1.0), 0.75);
            float a = iris * (1.0 - uProgress * 0.35);
            gl_FragColor = vec4(color.rgb, color.a * a);
          }
        `,
      }),
    [tex]
  );

  useFrame((_s, delta) => {
    material.uniforms.uTime.value += delta;
    material.uniforms.uPointer.value.copy(motion.pointerSmooth);
    material.uniforms.uIntro.value = motion.intro.value;
    material.uniforms.uProgress.value = motion.progress.value;
    if (!mesh.current) return;
    mesh.current.rotation.x = motion.pointerSmooth.y * 0.12;
    mesh.current.rotation.y = motion.pointerSmooth.x * 0.16;
    const s = 1.08 - motion.intro.value * 0.08 - motion.progress.value * 0.06;
    mesh.current.scale.setScalar(s);
  });

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh ref={mesh} position={[0, 0, 0]} material={material}>
      <planeGeometry args={[w, h, 1, 1]} />
    </mesh>
  );
}

/** Magnetic polaroid cards that spring toward the cursor. */
function MagneticCards({
  imageUrl,
  motion,
}: {
  imageUrl: string;
  motion: SharedMotion;
}) {
  const group = useRef<THREE.Group>(null);
  const tex = useTexture(imageUrl);
  tex.colorSpace = THREE.SRGBColorSpace;

  const cards = useMemo(
    () => [
      { home: [-1.15, 0.7, 0.55] as [number, number, number], size: [0.55, 0.72], rot: 0.18, pull: 0.22 },
      { home: [1.1, 0.15, 0.7] as [number, number, number], size: [0.48, 0.62], rot: -0.22, pull: 0.28 },
      { home: [-0.35, -0.95, 0.6] as [number, number, number], size: [0.62, 0.42], rot: 0.1, pull: 0.18 },
      { home: [0.85, -0.75, 0.45] as [number, number, number], size: [0.4, 0.52], rot: -0.14, pull: 0.25 },
      { home: [-1.0, -0.2, 0.8] as [number, number, number], size: [0.36, 0.48], rot: 0.28, pull: 0.32 },
    ],
    []
  );

  const vel = useRef(cards.map(() => new THREE.Vector3()));

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const intro = motion.intro.value;
    group.current.children.forEach((child, i) => {
      const cfg = cards[i];
      const target = new THREE.Vector3(
        cfg.home[0] + motion.pointerSmooth.x * cfg.pull * 1.4,
        cfg.home[1] + motion.pointerSmooth.y * cfg.pull * 1.1 + Math.sin(t * 0.7 + i) * 0.04,
        cfg.home[2]
      );
      // Spring
      const pos = child.position;
      const force = target.clone().sub(pos).multiplyScalar(8);
      vel.current[i].add(force.multiplyScalar(delta));
      vel.current[i].multiplyScalar(0.86);
      pos.add(vel.current[i].clone().multiplyScalar(delta));

      child.rotation.z = cfg.rot + motion.pointerSmooth.x * 0.08;
      child.rotation.x = motion.pointerSmooth.y * 0.1;
      child.rotation.y = motion.pointerSmooth.x * 0.12;
      // Cascade in from outside
      const burst = 1 - intro;
      pos.x += cfg.home[0] * burst * 0.4;
      pos.y += cfg.home[1] * burst * 0.3;
      child.scale.setScalar(0.55 + intro * 0.45);
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = 0.72 * intro * (1 - motion.progress.value * 0.5);
    });
  });

  return (
    <group ref={group}>
      {cards.map((c, i) => (
        <mesh key={i} position={c.home}>
          <planeGeometry args={[c.size[0], c.size[1]]} />
          <meshBasicMaterial
            map={tex}
            transparent
            opacity={0}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Cursor trail — bright paper sparks that chase the pointer. */
function CursorTrail({ motion }: { motion: SharedMotion }) {
  const count = 48;
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const history = useRef<THREE.Vector3[]>([]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.computeBoundingSphere();
    return g;
  }, [positions]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color("#f7f3eb"),
        size: 0.045,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    []
  );

  useFrame(() => {
    const head = new THREE.Vector3(
      motion.pointerSmooth.x * 1.4,
      motion.pointerSmooth.y * 1.2,
      1.1
    );
    history.current.unshift(head);
    if (history.current.length > count) history.current.length = count;
    for (let i = 0; i < count; i++) {
      const p = history.current[i] ?? head;
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z - i * 0.012;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = 0.15 + 0.7 * motion.intro.value * (1 - motion.progress.value);
  });

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );

  return <points geometry={geo} material={mat} />;
}

/** Ambient floating motes. */
function Atmosphere({ motion }: { motion: SharedMotion }) {
  const count = 100;
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uPointer: { value: new THREE.Vector2() },
          uPixelRatio: {
            value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
          },
        },
        vertexShader: `
          attribute float aSize; attribute float aPhase;
          uniform float uTime; uniform float uIntro; uniform float uPixelRatio; uniform vec2 uPointer;
          varying float vA;
          void main() {
            vec3 pos = position;
            float t = uTime * 0.25 + aPhase;
            pos.x += sin(t) * 0.1 + uPointer.x * 0.2;
            pos.y += cos(t * 0.9) * 0.08 + uPointer.y * 0.15;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = aSize * uPixelRatio * (160.0 / -mv.z) * uIntro;
            gl_Position = projectionMatrix * mv;
            vA = 0.35 + 0.4 * sin(t * 2.0);
          }
        `,
        fragmentShader: `
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float m = smoothstep(0.5, 0.05, d);
            gl_FragColor = vec4(0.96, 0.94, 0.9, m * vA * 0.55);
          }
        `,
      }),
    []
  );

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3.6;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
      size[i] = 1.5 + Math.random() * 4;
      phase[i] = Math.random() * Math.PI * 2;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.computeBoundingSphere();
    return g;
  }, [count]);

  useFrame((_s, d) => {
    material.uniforms.uTime.value += d;
    material.uniforms.uIntro.value = motion.intro.value;
    material.uniforms.uPointer.value.copy(motion.pointerSmooth);
  });

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  return <points geometry={geometry} material={material} />;
}

function SceneBody({
  imageUrl,
  triggerSelector,
  onReady,
}: HeroSceneProps) {
  const motion = useHeroMotion(triggerSelector ?? ".hero");
  const root = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!root.current) return;
    root.current.rotation.y = motion.pointerSmooth.x * 0.04;
    root.current.rotation.x = -motion.pointerSmooth.y * 0.025;
  });

  return (
    <group ref={root}>
      <ReactivePlate imageUrl={imageUrl} motion={motion} onReady={onReady} />
      <MagneticCards imageUrl={imageUrl} motion={motion} />
      <CursorTrail motion={motion} />
      <Atmosphere motion={motion} />
    </group>
  );
}

export function HeroScene(props: HeroSceneProps) {
  return (
    <Suspense fallback={null}>
      <SceneBody {...props} />
    </Suspense>
  );
}
