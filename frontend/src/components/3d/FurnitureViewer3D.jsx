import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function FurnitureViewer3D({
  modelType = "chair_lounge",
  primaryColor = "#d97706",
  selectedMaterial = "Oak Wood",
  autoRotate = true,
  interactive = true,
}) {
  const containerRef = useRef(null);
  const [currentColor, setCurrentColor] = useState(primaryColor);
  const [isRotating, setIsRotating] = useState(autoRotate);
  const meshGroupRef = useRef(null);
  const materialsRef = useRef({});

  useEffect(() => {
    setCurrentColor(primaryColor);
  }, [primaryColor]);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 500;
    const height = containerRef.current.clientHeight || 400;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    // Soft studio background color
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2.5, 4.5);
    camera.lookAt(0, 0.8, 0);

    // 2. WebGL Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Clear previous canvas
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);

    // 3. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xfff5ea, 1.8);
    mainLight.position.set(4, 8, 4);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.6);
    fillLight.position.set(-4, 3, -2);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xfef08a, 1.2, 10);
    rimLight.position.set(0, 4, -3);
    scene.add(rimLight);

    // 4. Ground Shadow Plane
    const shadowGeo = new THREE.PlaneGeometry(8, 8);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0;
    shadowMesh.receiveShadow = true;
    scene.add(shadowMesh);

    // Grid Floor Accents
    const gridHelper = new THREE.GridHelper(6, 12, 0xd97706, 0x374151);
    gridHelper.position.y = 0.01;
    gridHelper.material.opacity = 0.15;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // 5. Build Procedural 3D Furniture Models
    const furnitureGroup = new THREE.Group();
    meshGroupRef.current = furnitureGroup;

    // Materials creation
    const parseColor = (colHex) => new THREE.Color(colHex);
    const primaryMat = new THREE.MeshStandardMaterial({
      color: parseColor(currentColor),
      roughness: selectedMaterial.includes("Velvet") ? 0.8 : selectedMaterial.includes("Leather") ? 0.3 : 0.5,
      metalness: selectedMaterial.includes("Metal") || selectedMaterial.includes("Chrome") ? 0.8 : 0.1,
    });
    materialsRef.current.primaryMat = primaryMat;

    const woodMat = new THREE.MeshStandardMaterial({
      color: parseColor("#78350f"),
      roughness: 0.6,
      metalness: 0.05,
    });

    const metalMat = new THREE.MeshStandardMaterial({
      color: parseColor("#1e293b"),
      roughness: 0.2,
      metalness: 0.85,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: parseColor("#d97706"),
      roughness: 0.3,
      metalness: 0.9,
    });

    // Model Generators
    if (modelType.includes("chair")) {
      // Chair Seat Cushion
      const seatGeo = new THREE.BoxGeometry(1.2, 0.25, 1.2);
      const seatMesh = new THREE.Mesh(seatGeo, primaryMat);
      seatMesh.position.set(0, 0.8, 0);
      seatMesh.castShadow = true;
      furnitureGroup.add(seatMesh);

      // Chair Backrest
      const backGeo = new THREE.BoxGeometry(1.2, 1.0, 0.2);
      const backMesh = new THREE.Mesh(backGeo, primaryMat);
      backMesh.position.set(0, 1.4, -0.5);
      backMesh.rotation.x = -0.1;
      backMesh.castShadow = true;
      furnitureGroup.add(backMesh);

      // Ergonomic Armrests
      const armLeftGeo = new THREE.BoxGeometry(0.15, 0.4, 1.1);
      const armLeft = new THREE.Mesh(armLeftGeo, primaryMat);
      armLeft.position.set(-0.62, 1.1, -0.05);
      armLeft.castShadow = true;
      furnitureGroup.add(armLeft);

      const armRight = new THREE.Mesh(armLeftGeo, primaryMat);
      armRight.position.set(0.62, 1.1, -0.05);
      armRight.castShadow = true;
      furnitureGroup.add(armRight);

      // 4 Wooden / Metallic Legs
      const legGeo = new THREE.CylinderGeometry(0.04, 0.025, 0.8);
      const legPositions = [
        [-0.5, 0.4, 0.45],
        [0.5, 0.4, 0.45],
        [-0.5, 0.4, -0.45],
        [0.5, 0.4, -0.45],
      ];
      legPositions.forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(legGeo, woodMat);
        leg.position.set(x, y, z);
        leg.rotation.z = x > 0 ? -0.1 : 0.1;
        leg.castShadow = true;
        furnitureGroup.add(leg);
      });
    } else if (modelType.includes("sofa")) {
      // Main Base
      const baseGeo = new THREE.BoxGeometry(2.4, 0.4, 1.2);
      const baseMesh = new THREE.Mesh(baseGeo, primaryMat);
      baseMesh.position.set(0, 0.5, 0);
      baseMesh.castShadow = true;
      furnitureGroup.add(baseMesh);

      // Curved Backrest
      const backGeo = new THREE.BoxGeometry(2.4, 0.9, 0.3);
      const backMesh = new THREE.Mesh(backGeo, primaryMat);
      backMesh.position.set(0, 1.1, -0.45);
      backMesh.castShadow = true;
      furnitureGroup.add(backMesh);

      // Cushions (2 Plush Cushions)
      const cushGeo = new THREE.BoxGeometry(1.15, 0.25, 1.0);
      const cush1 = new THREE.Mesh(cushGeo, primaryMat);
      cush1.position.set(-0.58, 0.8, 0.05);
      cush1.castShadow = true;
      furnitureGroup.add(cush1);

      const cush2 = new THREE.Mesh(cushGeo, primaryMat);
      cush2.position.set(0.58, 0.8, 0.05);
      cush2.castShadow = true;
      furnitureGroup.add(cush2);

      // Sleek Legs
      const sofaLegGeo = new THREE.CylinderGeometry(0.03, 0.02, 0.3);
      const sofaLegs = [
        [-1.1, 0.15, 0.5],
        [1.1, 0.15, 0.5],
        [-1.1, 0.15, -0.5],
        [1.1, 0.15, -0.5],
      ];
      sofaLegs.forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(sofaLegGeo, brassMat);
        leg.position.set(x, y, z);
        leg.castShadow = true;
        furnitureGroup.add(leg);
      });
    } else if (modelType.includes("table")) {
      // Table Top Surface
      const topGeo = new THREE.CylinderGeometry(1.3, 1.3, 0.12, 32);
      const topMesh = new THREE.Mesh(topGeo, primaryMat);
      topMesh.position.set(0, 1.2, 0);
      topMesh.castShadow = true;
      furnitureGroup.add(topMesh);

      // Pedestal Center Column
      const colGeo = new THREE.CylinderGeometry(0.12, 0.2, 1.1);
      const colMesh = new THREE.Mesh(colGeo, woodMat);
      colMesh.position.set(0, 0.6, 0);
      colMesh.castShadow = true;
      furnitureGroup.add(colMesh);

      // Base Plate
      const baseGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.06, 32);
      const baseMesh = new THREE.Mesh(baseGeo, metalMat);
      baseMesh.position.set(0, 0.03, 0);
      baseMesh.castShadow = true;
      furnitureGroup.add(baseMesh);
    } else if (modelType.includes("lamp")) {
      // Marble Base
      const baseGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 32);
      const baseMesh = new THREE.Mesh(baseGeo, metalMat);
      baseMesh.position.set(0, 0.05, 0);
      baseMesh.castShadow = true;
      furnitureGroup.add(baseMesh);

      // Curved Arc Pole
      const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.8);
      const poleMesh = new THREE.Mesh(poleGeo, brassMat);
      poleMesh.position.set(0, 0.95, 0);
      poleMesh.castShadow = true;
      furnitureGroup.add(poleMesh);

      // Shade Cone
      const shadeGeo = new THREE.ConeGeometry(0.4, 0.45, 32);
      const shadeMesh = new THREE.Mesh(shadeGeo, primaryMat);
      shadeMesh.position.set(0, 1.7, 0);
      shadeMesh.rotation.x = Math.PI;
      shadeMesh.castShadow = true;
      furnitureGroup.add(shadeMesh);

      // Glowing Light Bulb
      const bulbGeo = new THREE.SphereGeometry(0.12, 16, 16);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
      bulbMesh.position.set(0, 1.55, 0);
      furnitureGroup.add(bulbMesh);
    } else {
      // Bookshelf / Storage
      const frameGeo = new THREE.BoxGeometry(1.4, 1.8, 0.5);
      const frameMesh = new THREE.Mesh(frameGeo, woodMat);
      frameMesh.position.set(0, 0.9, 0);
      frameMesh.castShadow = true;
      furnitureGroup.add(frameMesh);

      // Shelves
      for (let i = 0; i < 3; i++) {
        const shelfGeo = new THREE.BoxGeometry(1.3, 0.05, 0.45);
        const shelfMesh = new THREE.Mesh(shelfGeo, primaryMat);
        shelfMesh.position.set(0, 0.4 + i * 0.5, 0);
        shelfMesh.castShadow = true;
        furnitureGroup.add(shelfMesh);
      }
    }

    scene.add(furnitureGroup);

    // 6. Interactive Drag & Spin Controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDragging || !interactive) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      furnitureGroup.rotation.y += deltaX * 0.008;
      furnitureGroup.rotation.x += deltaY * 0.004;

      // Clamp vertical rotation
      furnitureGroup.rotation.x = Math.max(-0.4, Math.min(0.4, furnitureGroup.rotation.x));
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const domElement = renderer.domElement;
    if (interactive) {
      domElement.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    }

    // 7. Animation Loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (autoRotate && !isDragging && furnitureGroup) {
        furnitureGroup.rotation.y += 0.005;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (interactive) {
        domElement.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [modelType, selectedMaterial]);

  // Update primary color in real time
  useEffect(() => {
    if (materialsRef.current.primaryMat) {
      materialsRef.current.primaryMat.color.set(currentColor);
    }
  }, [currentColor]);

  return (
    <div className="relative w-full h-full min-h-[380px] bg-gradient-to-b from-slate-900/60 via-slate-900/30 to-slate-950 rounded-3xl border border-amber-500/20 backdrop-blur-xl shadow-2xl overflow-hidden group">
      {/* 3D Canvas Mount point */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating 3D Controls overlay */}
      {interactive && (
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-xs font-semibold text-amber-400 backdrop-blur-md">
            Interactive 3D WebGL
          </span>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => setIsRotating(!isRotating)}
              className="px-3 py-1.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs text-slate-300 transition-all shadow-lg"
            >
              {isRotating ? "Pause Spin" : "Auto Spin"}
            </button>
          </div>
        </div>
      )}

      {/* Interactive Drag Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-slate-900/80 border border-slate-800 rounded-full text-xs text-slate-400 pointer-events-none transition-opacity duration-300 opacity-80 group-hover:opacity-100 shadow-xl flex items-center gap-2">
        <svg className="w-4 h-4 text-amber-400 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Drag to rotate 360° in 3D
      </div>
    </div>
  );
}
