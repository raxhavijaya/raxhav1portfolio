/* eslint-disable react/no-unknown-property */
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { inView, animate, stagger } from "motion";

import { Canvas, extend, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  useTexture,
  Environment,
  Lightformer,
} from "@react-three/drei";
import {
  Physics,
  RigidBody,
  BallCollider,
  CuboidCollider,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import * as THREE from "three";

import { ChevronDown, ArrowRight, Mail } from "lucide-react";

// Register meshline custom elements
extend({ MeshLineGeometry, MeshLineMaterial });

/* ===== Data ===== */
const TECHNOLOGIES = [
  { key: "react", label: "React" },
  { key: "next", label: "Next.js" },
  { key: "tailwindcss", label: "Tailwind CSS" },
  { key: "typescript", label: "TypeScript" },
  { key: "nodejs", label: "Node.js" },
  { key: "supabase", label: "Supabase" },
  { key: "mysql", label: "MySQL" },
  { key: "git", label: "Git" },
  { key: "bash", label: "Bash" },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const leftRef = useRef(null);

  /* Smooth anchor scroll + a11y */
  const onAnchorClick = useCallback(
    (e, href) => {
      if (!href?.startsWith("#")) return;
      e.preventDefault();
      const id = href.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
      const url = new URL(window.location.href);
      url.hash = id;
      history.replaceState(null, "", url);
      const prev = el.getAttribute("tabindex");
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      setTimeout(() => {
        if (prev === null) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", prev);
      }, 0);
    },
    [reduce]
  );

  /* Reveal left column children on in-view, staggered */
  useEffect(() => {
    const el = leftRef.current;
    if (!el) return;
    const stop = inView(
      el,
      () => {
        const items = el.querySelectorAll("[data-hero-reveal]");
        items.forEach((item, i) => {
          animate(
            item,
            {
              opacity: [0, 1],
              transform: reduce
                ? ["none", "none"]
                : ["translateY(12px)", "translateY(0px)"],
            },
            {
              duration: 0.28,
              delay: reduce ? 0 : i * 0.06,
              easing: "cubic-bezier(0.22,1,0.36,1)",
              fill: "both",
            }
          );
        });
      },
      { margin: "-20% 0% -20% 0%", once: true }
    );

    return () => stop?.();
  }, [reduce]);

  const stats = [
    { label: "Years", value: "4+", sub: "Experience" },
    { label: "Projects", value: "20+", sub: "Shipped" },
    { label: "OSS", value: "1.2k", sub: "Stars" },
  ];

  return (
    <>
      <section
        id="home"
        className="relative scroll-mt-24 lg:scroll-mt-32 py-16 md:py-20 lg:py-28"
        aria-label="Hero"
      >
        {/* Background gradient & glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div
            className="absolute left-1/2 top-[-10%] h-[60vmax] w-[60vmax] -translate-x-1/2 rounded-full blur-3xl opacity-30"
            style={{
              background:
                "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 35%, transparent), transparent 70%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              background:
                "linear-gradient(135deg, color-mix(in oklab, var(--surface) 70%, transparent) 0%, transparent 35%, transparent 65%, color-mix(in oklab, var(--surface) 70%, transparent) 100%)",
            }}
          />
        </div>

        <div className="grid grid-cols-12 items-center gap-6 lg:gap-10">
          {/* LEFT: copy + CTA */}
          <div ref={leftRef} className="col-span-12 lg:col-span-7">
            <div
              data-hero-reveal
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5 text-xs text-[var(--fg)]/80 backdrop-blur"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Available for freelance / remote
            </div>

            <h1
              data-hero-reveal
              className="mt-4 text-[var(--heading)] font-extrabold leading-tight tracking-[-0.02em] [text-wrap:balance] text-4xl md:text-5xl lg:text-6xl"
            >
              Raxha — Full-Stack React & AI Engineer
            </h1>

            <p
              data-hero-reveal
              className="mt-4 md:mt-5 max-w-2xl text-base md:text-lg text-[var(--fg)]/85"
            >
              I craft fast, accessible interfaces with Next.js + Tailwind, wired
              to real data and AI tooling. Shipping clean, modern products with
              a sprinkle of micro-interactions.
            </p>

            {/* Socials */}
            <div
              data-hero-reveal
              className="mt-4 flex items-center gap-3 text-sm"
            >
              <a
                href="https://github.com/raxha"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5 text-[var(--fg)]/85 backdrop-blur hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 hover:shadow-[var(--shadow-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                aria-label="GitHub - Raxha"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M12 .5A12 12 0 0 0 8.21 23.9c.6.11.82-.26.82-.57v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.4-1.35-1.77-1.35-1.77-1.1-.74.08-.73.08-.73 1.22.09 1.86 1.26 1.86 1.26 1.08 1.85 2.84 1.31 3.53 1 .11-.79.42-1.31.77-1.61-2.66-.3-5.47-1.33-5.47-5.9 0-1.3.47-2.36 1.25-3.19-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.22 1.69-.46 3.5-.46 5.19 0 2.3-1.54 3.3-1.22 3.3-1.22.66 1.65.25 2.87.12 3.17.78.83 1.25 1.89 1.25 3.19 0 4.59-2.81 5.6-5.49 5.89.43.37.82 1.1.82 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z"
                  />
                </svg>
              </a>
              <a
                href="https://linkedin.com/in/raxha"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5 text-[var(--fg)]/85 backdrop-blur hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 hover:shadow-[var(--shadow-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                aria-label="LinkedIn - Raxha"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M6.94 8.5v12H3.74v-12h3.2Zm.2-3.87a1.87 1.87 0 1 1-3.74 0 1.87 1.87 0 0 1 3.74 0ZM21 13.36v7.14h-3.2v-6.65c0-1.67-.6-2.8-2.11-2.8-1.15 0-1.84.78-2.14 1.54-.11.27-.14.64-.14 1.01v6.9H10.2s.04-11.2 0-12.34h3.21v1.75c.43-.66 1.21-1.6 2.95-1.6 2.15 0 3.64 1.41 3.64 4.46Z"
                  />
                </svg>
              </a>
            </div>

            <div
              data-hero-reveal
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <Link
                href="#projects"
                onClick={(e) => onAnchorClick(e, "#projects")}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-5 py-2.5 text-[var(--heading)] hover:shadow-[var(--shadow-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.98]"
              >
                View Projects
                <ArrowRight size={18} aria-hidden />
              </Link>
              <Link
                href="#contact"
                onClick={(e) => onAnchorClick(e, "#contact")}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-[var(--fg)] hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.98]"
              >
                Contact Me
                <Mail size={18} aria-hidden />
              </Link>
            </div>

            {/* Stats */}
            <div
              data-hero-reveal
              className="mt-8 grid grid-cols-3 max-w-lg gap-2"
            >
              {stats.map((s) => (
                <div
                  key={s.sub}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-3 backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-[var(--heading)] leading-none">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-[var(--fg)]/70">
                    {s.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Lanyard 3D embedded in glass card */}
          <div className="col-span-12 lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[520px]">
              {/* Glow blob behind card */}
              <div
                aria-hidden
                className="absolute -inset-8 -z-10 blur-2xl opacity-40"
                style={{
                  background:
                    "radial-gradient(60% 60% at 50% 40%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 70%)",
                }}
              />
              <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]/40 backdrop-blur-md shadow-[var(--shadow-soft)]">
                {/* Subtle decorative stripes */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{
                    background:
                      "repeating-linear-gradient(135deg, color-mix(in oklab, var(--surface-2) 35%, transparent), color-mix(in oklab, var(--surface-2) 35%, transparent) 2px, transparent 2px, transparent 10px)",
                  }}
                />
                {/* Canvas holder */}
                <div className="relative h-[360px] md:h-[420px] lg:h-[480px]">
                  <LanyardCanvas />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : -4 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.24 } }}
          className="mt-10 flex justify-center"
        >
          <Link
            href="#about"
            onClick={(e) => onAnchorClick(e, "#about")}
            className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5 text-xs text-[var(--fg)]/80 backdrop-blur hover:text-[var(--heading)] hover:bg-[var(--surface-2)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ChevronDown
              className="transition-transform group-hover:translate-y-0.5"
              size={16}
              aria-hidden
            />
            Scroll to About
          </Link>
        </motion.div>
      </section>

      {/* ===== Stack strip under Hero ===== */}
      <section
        aria-label="Technology stack"
        className="relative overflow-x-hidden border-t border-[var(--border)] py-8"
      >
        {/* fade edges */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--bg)] to-transparent z-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--bg)] to-transparent z-20" />

        {/* Desktop: ticker */}
        <div className="hidden md:flex animate-ticker gap-12 md:gap-20 w-max px-2">
          {[...TECHNOLOGIES, ...TECHNOLOGIES].map((t, i) => (
            <div
              key={`${t.key}-${i}`}
              className="flex items-center gap-2 group transition-transform duration-300"
            >
              <img
                src={`/svg/${t.key}.svg`}
                alt=""
                aria-hidden="true"
                className="h-6 w-6 object-contain opacity-80"
                width={24}
                height={24}
                loading="lazy"
                decoding="async"
                draggable="false"
              />
              <span className="text-sm md:text-base font-medium text-[var(--fg)]">
                {t.label}
              </span>
            </div>
          ))}
        </div>

        {/* Mobile: grid badges */}
        <div className="md:hidden grid grid-cols-3 gap-3 px-2">
          {TECHNOLOGIES.map((t) => (
            <div
              key={t.key}
              className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-1.5"
            >
              <img
                src={`/svg/${t.key}.svg`}
                alt=""
                aria-hidden="true"
                className="h-5 w-5 object-contain opacity-80"
                width={20}
                height={20}
                loading="lazy"
                decoding="async"
                draggable="false"
              />
              <span className="text-sm text-[var(--fg)]">{t.label}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ================= Lanyard 3D ================= */

function LanyardCanvas({
  camPos = [0, 0, 20],
  fov = 20,
  gravity = [0, -40, 0],
}) {
  // Respect reduced motion: lighten scene but tetap render (no crazy motion)
  const reduce = useReducedMotion();
  return (
    <Canvas
      camera={{ position: camPos, fov }}
      gl={{ alpha: true }}
      onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), 0)}
    >
      <ambientLight intensity={Math.PI * (reduce ? 0.7 : 1)} />
      {!reduce && (
        <Physics gravity={gravity} timeStep={1 / 60}>
          <Band />
        </Physics>
      )}
      {reduce &&
        // Static non-physics pose (just lights & empty scene keeps GPU cool)
        null}
      <Environment blur={0.6}>
        <Lightformer
          intensity={2}
          color="white"
          position={[0, -1, 5]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[50, 0.1, 1]}
        />
        <Lightformer
          intensity={3}
          color="white"
          position={[-1, -1, 1]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[60, 0.1, 1]}
        />
        <Lightformer
          intensity={6}
          color="white"
          position={[8, 0, 10]}
          rotation={[0, Math.PI / 2, Math.PI / 3]}
          scale={[80, 6, 1]}
        />
      </Environment>
    </Canvas>
  );
}

function Band({ maxSpeed = 50, minSpeed = 0 }) {
  const band = useRef(),
    fixed = useRef(),
    j1 = useRef(),
    j2 = useRef(),
    j3 = useRef(),
    card = useRef();

  const vec = new THREE.Vector3(),
    ang = new THREE.Vector3(),
    rot = new THREE.Vector3(),
    dir = new THREE.Vector3();

  const segmentProps = {
    type: "dynamic",
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };

  const { nodes, materials } = useGLTF("/card.glb");
  const texture = useTexture("/lanyard.png");

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ])
  );
  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);
  const [isSmall, setIsSmall] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false
  );

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.5, 0],
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? "grabbing" : "grab";
      return () => void (document.body.style.cursor = "auto");
    }
  }, [hovered, dragged]);

  useEffect(() => {
    const handleResize = () => setIsSmall(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }
    if (fixed.current) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped)
          ref.current.lerped = new THREE.Vector3().copy(
            ref.current.translation()
          );
        const clamped = Math.max(
          0.1,
          Math.min(1, ref.current.lerped.distanceTo(ref.current.translation()))
        );
        ref.current.lerped.lerp(
          ref.current.translation(),
          delta * (minSpeed + clamped * (maxSpeed - minSpeed))
        );
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());
      band.current.geometry.setPoints(curve.getPoints(32));
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
    }
  });

  curve.curveType = "chordal";
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? "kinematicPosition" : "dynamic"}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => (
              e.target.releasePointerCapture(e.pointerId), drag(false)
            )}
            onPointerDown={(e) => (
              e.target.setPointerCapture(e.pointerId),
              drag(
                new THREE.Vector3()
                  .copy(e.point)
                  .sub(vec.copy(card.current.translation()))
              )
            )}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={materials.base.map}
                map-anisotropy={16}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
              />
            </mesh>
            <mesh
              geometry={nodes.clip.geometry}
              material={materials.metal}
              material-roughness={0.3}
            />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isSmall ? [1000, 2000] : [1000, 1000]}
          useMap
          map={texture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}
