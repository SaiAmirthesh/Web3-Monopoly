"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface Sprite3DViewerProps {
  modelUrl: string;
  size?: number;
  spinSpeed?: number;
}

export function Sprite3DViewer({
  modelUrl,
  size = 112,
  spinSpeed = 0.008,
}: Sprite3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0.65, 3.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.95));

    const cyanLight = new THREE.DirectionalLight(0x22d3ee, 2.2);
    cyanLight.position.set(-4, 5, 4);
    scene.add(cyanLight);

    const crimsonLight = new THREE.DirectionalLight(0xf43f5e, 2.3);
    crimsonLight.position.set(4, 3, 4);
    scene.add(crimsonLight);

    const goldFill = new THREE.PointLight(0xfbbf24, 1.8, 12);
    goldFill.position.set(0, -2, 3);
    scene.add(goldFill);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const loader = new GLTFLoader();
    let disposed = false;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        // Sculta exports Z-up -> convert to Three.js Y-up
        model.rotation.x = -Math.PI / 2;

        // Auto-center and normalize scale to fit viewer
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const dim = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(dim.x, dim.y, dim.z) || 1;
        const scale = 1.65 / maxDim;

        model.scale.setScalar(scale);
        model.position.set(
          -center.x * scale,
          -center.y * scale,
          -center.z * scale
        );

        pivot.add(model);
      },
      undefined,
      (err) => console.error(`Failed to load ${modelUrl}:`, err)
    );

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      pivot.rotation.y += hoveredRef.current ? spinSpeed * 2.5 : spinSpeed;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl, size, spinSpeed]);

  return (
    <div
      ref={mountRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      style={{ width: size, height: size }}
      className="flex items-center justify-center"
    />
  );
}
