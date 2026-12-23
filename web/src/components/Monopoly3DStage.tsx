"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Monopoly3DStage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.1, 9.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    // Spider-Verse Neon Comic Lighting (Crimson, Cyan, Magenta)
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambient);

    const cyanKey = new THREE.DirectionalLight(0x22d3ee, 2.4);
    cyanKey.position.set(-5, 5, 5);
    scene.add(cyanKey);

    const crimsonRim = new THREE.DirectionalLight(0xf43f5e, 2.6);
    crimsonRim.position.set(5, 4, 4);
    scene.add(crimsonRim);

    const magentaFill = new THREE.PointLight(0xd946ef, 3.2, 20);
    magentaFill.position.set(0, -2, 5);
    scene.add(magentaFill);

    const mouseRig = new THREE.Group();
    scene.add(mouseRig);

    const scrollDie = new THREE.Group();
    scrollDie.position.set(0, -0.25, 1.6);
    scrollDie.rotation.set(0.45, 0.65, 0.15);
    scrollDie.scale.setScalar(0.85);
    mouseRig.add(scrollDie);

    const loader = new GLTFLoader();
    let disposed = false;
    let scrollCtx: gsap.Context | null = null;

    loader.load(
      "/models/monopoly-dice.glb",
      (gltf) => {
        if (disposed) return;
        scrollDie.add(gltf.scene);

        scrollCtx = gsap.context(() => {
          // Phase 1: Roll from Hero through #arena and stop centered between #arena and #pieces
          const rollTl = gsap.timeline({
            scrollTrigger: {
              trigger: "#monopoly-landing",
              start: "top top",
              endTrigger: "#pieces",
              end: "top 60%",
              scrub: 1.0,
            },
          });

          rollTl
            .to(scrollDie.position, { x: -1.8, y: 0.2, z: 1.8, duration: 1 }, 0)
            .to(
              scrollDie.rotation,
              { x: Math.PI * 1.3, y: Math.PI * 1.6, z: 0.35, duration: 1 },
              0
            )
            .to(scrollDie.position, { x: 0, y: -0.05, z: 2.1, duration: 1 }, 1)
            .to(
              scrollDie.rotation,
              { x: Math.PI * 2.15, y: Math.PI * 2.25, z: 0.12, duration: 1 },
              1
            )
            .to(scrollDie.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 1 }, 1);

          // Phase 2: Once parked between #arena and #pieces, anchor it in document space as you scroll past
          gsap.fromTo(
            scrollDie.position,
            { y: -0.05 },
            {
              y: 6.5,
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: "#pieces",
                start: "top 60%",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });
      },
      undefined,
      (err) => {
        console.error("Failed to load monopoly-dice.glb:", err);
      }
    );

    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;

      mouseRig.rotation.y = currentMouse.x * 0.1;
      mouseRig.rotation.x = currentMouse.y * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      scrollCtx?.revert();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-20"
      aria-hidden="true"
    />
  );
}
