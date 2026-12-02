import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function LearningArtwork() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    host.current.appendChild(canvas);
    let renderer: THREE.WebGLRenderer | null = null;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { canvas.remove(); return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0b1526, 0);

    const frameCount = 18;
    const frames: THREE.Mesh[] = [];
    for (let i = 0; i < frameCount; i++) {
      const size = 1.8 - i * 0.06;
      const geo = new THREE.BoxGeometry(size, size * 0.48, size * 0.04);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x76c1f0,
        transparent: true,
        opacity: 0.15,
        wireframe: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = i * 0.12;
      mesh.rotation.x = -0.15;
      mesh.userData = { baseRotY: i * 0.12, baseRotX: -0.15, index: i };
      frames.push(mesh);
      scene.add(mesh);
    }

    const pointer = new THREE.Vector2();
    let frame = 0;
    let visible = true;
    let introTimeline: gsap.core.Timeline | null = null;
    let hovered = false;

    const resize = () => {
      if (!host.current) return;
      const { width, height } = host.current.getBoundingClientRect();
      renderer!.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };

    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = host.current!.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width - 0.5) * 2, -((event.clientY - rect.top) / rect.height - 0.5) * 2);
      hovered = true;
    };

    const pointerLeave = () => {
      hovered = false;
      pointer.set(0, 0);
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.1 });
    observer.observe(host.current);
    host.current.addEventListener('pointermove', pointerMove);
    host.current.addEventListener('pointerleave', pointerLeave);
    window.addEventListener('resize', resize);
    resize();

    introTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (!reduced) {
      introTimeline
        .from(frames.map(f => f.scale), { x: 0.5, y: 0.5, z: 0.5, duration: 1, stagger: 0.04, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(frames.map(f => f.material), { opacity: 0, duration: 0.8, stagger: 0.04 }, 0.1);
    } else {
      frames.forEach(f => { f.scale.set(1, 1, 1); (f.material as THREE.MeshBasicMaterial).opacity = 0.15; });
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      frames.forEach((mesh, i) => {
        const rotSpeed = 0.008 + i * 0.001;
        mesh.rotation.y = mesh.userData.baseRotY + elapsed * rotSpeed;
        mesh.rotation.x = mesh.userData.baseRotX + Math.sin(elapsed * 0.5 + i) * 0.03;
        if (hovered) {
          mesh.rotation.y += pointer.x * 0.3;
          mesh.rotation.x += pointer.y * 0.2;
          mesh.scale.setScalar(1 + 0.15 * (1 - i / frameCount));
        } else {
          mesh.scale.setScalar(1);
        }
      });
      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerleave', pointerLeave);
      introTimeline?.kill();
      frames.forEach(f => { f.geometry.dispose(); (f.material as THREE.Material).dispose(); });
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="challenge-art-canvas" aria-hidden="true" />;
}