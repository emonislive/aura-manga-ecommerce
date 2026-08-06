import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroCanvas3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth || window.innerWidth;
    const height = mountRef.current.clientHeight || 500;

    // 1. Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 1.5, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    mountRef.current.innerHTML = "";
    mountRef.current.appendChild(renderer.domElement);

    // 2. Dynamic Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const goldLight = new THREE.PointLight(0xd97706, 3, 10);
    goldLight.position.set(3, 4, 3);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight(0x3b82f6, 3, 10);
    blueLight.position.set(-3, -2, 2);
    scene.add(blueLight);

    // 3. Floating 3D Furniture Group
    const heroGroup = new THREE.Group();

    // Floating Chair 3D Specimen
    const seatMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.3,
      metalness: 0.2,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.5,
    });

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.2), seatMat);
    chairSeat.position.set(0, 0, 0);
    heroGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.18), seatMat);
    chairBack.position.set(0, 0.5, -0.5);
    chairBack.rotation.x = -0.1;
    heroGroup.add(chairBack);

    // Legs
    const legPositions = [
      [-0.5, -0.4, 0.45],
      [0.5, -0.4, 0.45],
      [-0.5, -0.4, -0.45],
      [0.5, -0.4, -0.45],
    ];
    legPositions.forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.7), woodMat);
      leg.position.set(x, y, z);
      heroGroup.add(leg);
    });

    // Outer Decorative Ring/Pedestal
    const ringGeo = new THREE.TorusGeometry(2.2, 0.04, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.1 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -0.8;
    heroGroup.add(ringMesh);

    scene.add(heroGroup);

    // 4. Ambient Particle Starfield
    const particlesCount = 80;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 12;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.04,
      color: 0xd97706,
      transparent: true,
      opacity: 0.7,
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);

    // 5. Mouse Interactivity Parallax
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) - 0.5;
      mouseY = (e.clientY / window.innerHeight) - 0.5;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // 6. Animation Loop
    let reqId;
    let clock = new THREE.Clock();
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Floating wave animation
      heroGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.15;
      heroGroup.rotation.y = elapsedTime * 0.4 + mouseX * 0.8;
      heroGroup.rotation.x = mouseY * 0.4;

      ringMesh.rotation.z = elapsedTime * 0.5;
      particlesMesh.rotation.y = elapsedTime * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      scene.clear();
    };
  }, []);

  return (
    <div className="relative w-full h-[450px] md:h-[550px] overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
