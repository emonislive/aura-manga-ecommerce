import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function RoomStudio3D() {
  const containerRef = useRef(null);
  const [wallColor, setWallColor] = useState("#1e293b");
  const [floorFinish, setFloorFinish] = useState("#78350f");
  const [selectedFurniture, setSelectedFurniture] = useState("chair");
  const sceneRef = useRef(null);
  const wallMatRef = useRef(null);
  const floorMatRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(4, 3.5, 6);
    camera.lookAt(0, 0.8, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);

    // Room Environment Materials
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(wallColor),
      roughness: 0.8,
    });
    wallMatRef.current = wallMat;

    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(floorFinish),
      roughness: 0.4,
      metalness: 0.1,
    });
    floorMatRef.current = floorMat;

    // Floor
    const floorGeo = new THREE.PlaneGeometry(8, 8);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Back Wall
    const wallGeo = new THREE.PlaneGeometry(8, 5);
    const backWall = new THREE.Mesh(wallGeo, wallMat);
    backWall.position.set(0, 2.5, -4);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Left Wall
    const leftWall = new THREE.Mesh(wallGeo, wallMat);
    leftWall.position.set(-4, 2.5, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Ambient & Studio Spotlights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainSpot = new THREE.SpotLight(0xfff5ea, 2.5);
    mainSpot.position.set(3, 6, 4);
    mainSpot.castShadow = true;
    mainSpot.angle = Math.PI / 3;
    mainSpot.penumbra = 0.5;
    scene.add(mainSpot);

    const warmLamp = new THREE.PointLight(0xfbbf24, 2, 8);
    warmLamp.position.set(-2, 3, -2);
    scene.add(warmLamp);

    // Placeable Furniture Group
    const furnitureGroup = new THREE.Group();

    // 1. Lounge Chair
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
    const chairMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 1.2), seatMat);
    chairMesh.position.set(0, 0.5, 0);
    chairMesh.castShadow = true;
    furnitureGroup.add(chairMesh);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.2), seatMat);
    chairBack.position.set(0, 1.1, -0.5);
    chairBack.castShadow = true;
    furnitureGroup.add(chairBack);

    // 2. Coffee Table
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 32), tableMat);
    tableTop.position.set(1.6, 0.45, 1.2);
    tableTop.castShadow = true;
    furnitureGroup.add(tableTop);

    // 3. Floor Rug Accent
    const rugGeo = new THREE.PlaneGeometry(3.5, 3.5);
    const rugMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
    const rugMesh = new THREE.Mesh(rugGeo, rugMat);
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(0, 0.01, 0);
    rugMesh.receiveShadow = true;
    furnitureGroup.add(rugMesh);

    scene.add(furnitureGroup);

    // Orbit Drag Rotation
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };
    const onMouseDown = (e) => {
      isDragging = true;
      prevPos = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPos.x;
      const dy = e.clientY - prevPos.y;

      scene.rotation.y += dx * 0.005;
      prevPos = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const el = renderer.domElement;
    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    let reqId;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(reqId);
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      renderer.dispose();
      scene.clear();
    };
  }, []);

  useEffect(() => {
    if (wallMatRef.current) wallMatRef.current.color.set(wallColor);
  }, [wallColor]);

  useEffect(() => {
    if (floorMatRef.current) floorMatRef.current.color.set(floorFinish);
  }, [floorFinish]);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 animate-ping"></span>
            3D Interactive Room Studio
          </h2>
          <p className="text-sm text-slate-400">
            Preview luxury furniture inside customizable 3D living space environments.
          </p>
        </div>

        {/* Customizer Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400 font-medium">Wall Color:</span>
            {["#1e293b", "#0f172a", "#334155", "#475569", "#701a75"].map((col) => (
              <button
                key={col}
                onClick={() => setWallColor(col)}
                style={{ backgroundColor: col }}
                className={`w-5 h-5 rounded-full border-2 transition-transform ${
                  wallColor === col ? "scale-125 border-amber-400" : "border-slate-600 hover:scale-110"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
            <span className="text-xs text-slate-400 font-medium">Floor Finish:</span>
            {[
              { name: "Walnut", hex: "#78350f" },
              { name: "Oak", hex: "#d97706" },
              { name: "Marble", hex: "#e2e8f0" },
              { name: "Slate", hex: "#334155" },
            ].map((fl) => (
              <button
                key={fl.hex}
                onClick={() => setFloorFinish(fl.hex)}
                style={{ backgroundColor: fl.hex }}
                title={fl.name}
                className={`w-5 h-5 rounded-full border-2 transition-transform ${
                  floorFinish === fl.hex ? "scale-125 border-amber-400" : "border-slate-600 hover:scale-110"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3D Room WebGL Canvas */}
      <div className="relative w-full h-[450px] rounded-2xl overflow-hidden border border-slate-800">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        <div className="absolute top-4 left-4 px-3 py-1 bg-slate-900/90 border border-slate-700 rounded-lg text-xs text-amber-400 backdrop-blur-md">
          3D Studio Environment
        </div>
      </div>
    </div>
  );
}
