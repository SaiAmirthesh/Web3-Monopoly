"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";

const FACE_ROTATIONS: Record<number, { x: number; y: number; z: number }> = {
  1: { x: 0, y: 0, z: 0 },
  2: { x: Math.PI / 2, y: 0, z: 0 },
  3: { x: 0, y: Math.PI / 2, z: 0 },
  4: { x: 0, y: -Math.PI / 2, z: 0 },
  5: { x: -Math.PI / 2, y: 0, z: 0 },
  6: { x: Math.PI, y: 0, z: 0 },
};

export function InteractiveDice() {
  const mountRef = useRef<HTMLDivElement>(null);
  const dieGroupRef = useRef<THREE.Group | null>(null);
  const isRollingRef = useRef(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = 220;
    const height = 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.3, 4.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // Spider-Verse Neon Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));

    const cyanKey = new THREE.DirectionalLight(0x22d3ee, 2.5);
    cyanKey.position.set(-4, 5, 5);
    scene.add(cyanKey);

    const crimsonRim = new THREE.DirectionalLight(0xf43f5e, 2.6);
    crimsonRim.position.set(5, 4, 4);
    scene.add(crimsonRim);

    const goldFill = new THREE.PointLight(0xfbbf24, 2.4, 15);
    goldFill.position.set(0, -2, 4);
    scene.add(goldFill);

    const dieGroup = new THREE.Group();
    dieGroup.rotation.set(0.45, 0.65, 0.15);
    dieGroup.scale.setScalar(1.25);
    scene.add(dieGroup);
    dieGroupRef.current = dieGroup;

    const loader = new GLTFLoader();
    let disposed = false;

    loader.load(
      "/models/monopoly-dice.glb",
      (gltf) => {
        if (disposed) return;
        dieGroup.add(gltf.scene);
      },
      undefined,
      (err) => console.error("Failed to load monopoly-dice.glb:", err)
    );

    let rafId = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  function handleRoll() {
    if (isRollingRef.current || !dieGroupRef.current) return;

    const nextNumber = Math.floor(Math.random() * 6) + 1;
    const target = FACE_ROTATIONS[nextNumber];
    const die = dieGroupRef.current;

    isRollingRef.current = true;

    const spinsX = Math.PI * 2 * (2 + Math.floor(Math.random() * 2));
    const spinsY = Math.PI * 2 * (2 + Math.floor(Math.random() * 2));

    gsap.to(die.position, {
      y: 0.45,
      duration: 0.35,
      ease: "power2.out",
      yoyo: true,
      repeat: 1,
    });

    gsap.to(die.rotation, {
      x: target.x + spinsX,
      y: target.y + spinsY,
      z: target.z,
      duration: 1.05,
      ease: "power3.out",
      onComplete: () => {
        die.rotation.set(target.x, target.y, target.z);
        isRollingRef.current = false;
      },
    });
  }

  return (
    <div className="relative z-30 -my-12 flex flex-col items-center justify-center">
      <button
        type="button"
        onClick={handleRoll}
        aria-label="Roll 3D Monopoly Die"
        className="group relative flex flex-col items-center focus:outline-none"
      >
        <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-cyan-500/25 via-fuchsia-500/20 to-rose-500/25 blur-2xl transition group-hover:scale-110" />
        <div
          ref={mountRef}
          className="relative h-[220px] w-[220px] cursor-pointer transition-transform duration-200 group-hover:scale-105"
        />
      </button>
    </div>
  );
}
