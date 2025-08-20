/* eslint-disable react/no-unknown-property */
"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useReducedMotion } from "motion/react";

import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture, Environment, Lightformer } from "@react-three/drei";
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

/** register custom meshline elements */
extend({ MeshLineGeometry, MeshLineMaterial });

/** preload asset agar nggak spike pas first render */
useGLTF.preload("/card.glb");
useTexture.preload("/lanyard.png");

export default function LanyardCanvas({
  camPos = [0, 0, 14],
  fov = 18,
  gravity = [0, -40, 0],
  physicsEnabled = true,               // dikontrol dari Hero (GSAP onToggle)
  envIntensity = 1,                    // kalau masih berat, turunin
}) {
  const reduce = useReducedMotion();

  return (
    <Canvas
      camera={{ position: camPos, fov }}
      gl={{
        alpha: true,
        antialias: false,               // kurangi beban GPU
        powerPreference: "high-performance",
        stencil: false,
        depth: true,
        preserveDrawingBuffer: false,
      }}
      dpr={[1, 1.5]}                    // cap DPR biar aman di mobile/HiDPI
      frameloop={physicsEnabled && !reduce ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.setClearColor(new THREE.Color(0x000000), 0);
        // cegah browser nge-kill context tanpa restore attempt
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => e.preventDefault(),
          { passive: false }
        );
      }}
    >
      <ambientLight intensity={Math.PI * (reduce ? 0.7 : 1)} />
      <Suspense fallback={null}>
        {!reduce && physicsEnabled && (
          <Physics gravity={gravity} timeStep={1 / 60}>
            <Band />
          </Physics>
        )}
        <SoftEnvironment intensity={envIntensity} />
      </Suspense>
    </Canvas>
  );
}

/** Lingkungan hemat (lebih ringan dari banyak Lightformer bertenaga besar) */
function SoftEnvironment({ intensity = 1 }) {
  return (
    <Environment blur={0.6}>
      <Lightformer
        intensity={2 * intensity}
        color="white"
        position={[0, -1, 5]}
        rotation={[0, 0, Math.PI / 3]}
        scale={[50, 0.1, 1]}
      />
      <Lightformer
        intensity={3 * intensity}
        color="white"
        position={[-1, -1, 1]}
        rotation={[0, 0, Math.PI / 3]}
        scale={[60, 0.1, 1]}
      />
      {/* satu fill besar → cukup */}
      <Lightformer
        intensity={4 * intensity}
        color="white"
        position={[8, 0, 10]}
        rotation={[0, Math.PI / 2, Math.PI / 3]}
        scale={[80, 4, 1]}
      />
    </Environment>
  );
}

function Band({ maxSpeed = 50, minSpeed = 0, clampMin = 0.1, segments = 32 }) {
  const band = useRef(),
    fixed = useRef(),
    j1 = useRef(),
    j2 = useRef(),
    j3 = useRef(),
    card = useRef();

  const vec = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  const segmentProps = useMemo(
    () => ({ type: "dynamic", canSleep: true, colliders: false, angularDamping: 4, linearDamping: 4 }),
    []
  );

  // Aset dari /public
  const { nodes, materials } = useGLTF("/card.glb");
  const texture = useTexture("/lanyard.png");

  // kurva untuk jalur meshline
  const [curve] = useState(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
  );
  curve.curveType = "chordal";

  // state interaksi
  const [dragged, setDragged] = useState(false);
  const [hovered, setHovered] = useState(false);

  // pointer coarse → disable drag (biar gak ganggu scroll)
  const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches;

  // meshline resolution dinamis → tajam di HiDPI
  const { size, gl } = useThree();
  const dpr = gl.getPixelRatio?.() || 1;
  const res = useMemo(() => [size.width * dpr, size.height * dpr], [size.width, size.height, dpr]);

  // setup texture & anisotropy aman
  useEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    const maxAniso = gl.capabilities?.getMaxAnisotropy?.() || 4;
    texture.anisotropy = Math.min(4, maxAniso); // jangan kebesaran, rawan context lost
    texture.needsUpdate = true;
  }, [texture, gl]);

  // UX cursor
  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? "grabbing" : "grab";
      return () => void (document.body.style.cursor = "auto");
    }
  }, [hovered, dragged]);

  // joints
  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.5, 0]]);

  useFrame((state, delta) => {
    // drag → gerakkan kartu secara kinematic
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

    // update rope curve + damping
    if (fixed.current) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        const dist = ref.current.lerped.distanceTo(ref.current.translation());
        const clamped = Math.max(clampMin, Math.min(1, dist));
        ref.current.lerped.lerp(
          ref.current.translation(),
          delta * (minSpeed + clamped * (maxSpeed - minSpeed))
        );
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());
      band.current.geometry.setPoints(curve.getPoints(segments));

      // stabilkan rotasi agar gak over-spin
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
    }
  });

  return (
    <>
      {/* Rope & card */}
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
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onPointerUp={(e) => (e.target.releasePointerCapture(e.pointerId), setDragged(false))}
            onPointerDown={(e) => {
              if (isCoarse) return; // biar scroll mobile nggak keganggu
              e.target.setPointerCapture(e.pointerId);
              setDragged(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())));
            }}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={materials.base.map}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
                // anisotropy di-set di texture effect
              />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      {/* Lanyard band (meshline) */}
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={res}
          useMap
          map={texture}
          repeat={[-4, 1]}          
        />
      </mesh>
    </>
  );
}
