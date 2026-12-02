import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function ClimateArtwork() {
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

    const ribbonCount = 12;
    const pointsPerRibbon = 80;
    const ribbons: THREE.Line[] = [];
    const ribbonData: { phase: number; amplitude: number; speed: number }[] = [];

    for (let i = 0; i < ribbonCount; i++) {
      const positions = new Float32Array(pointsPerRibbon * 3);
      for (let j = 0; j < pointsPerRibbon; j++) {
        const t = j / (pointsPerRibbon - 1);
        positions[j * 3] = -2.5 + t * 5;
        positions[j * 3 + 1] = (i - ribbonCount / 2) * 0.22;
        positions[j * 3 + 2] = 0;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x76c1f0 : 0xa9ede0,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      ribbonData.push({ phase: i * 0.5, amplitude: 0.15 + Math.random() * 0.1, speed: 0.8 + Math.random() * 0.4 });
      ribbons.push(line);
      scene.add(line);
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
        .from(ribbons.map(r => r.scale), { x: 0.3, y: 0.3, z: 0.3, duration: 1, stagger: 0.05, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(ribbons.map(r => r.material), { opacity: 0, duration: 0.8, stagger: 0.05 }, 0.1);
    } else {
      ribbons.forEach(r => { r.scale.set(1, 1, 1); (r.material as THREE.LineBasicMaterial).opacity = 0.4; });
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      ribbons.forEach((line, i) => {
        const data = ribbonData[i];
        const pos = line.geometry.attributes.position as THREE.BufferAttribute;
        for (let j = 0; j < pointsPerRibbon; j++) {
          const t = j / (pointsPerRibbon - 1);
          const wave = Math.sin(elapsed * data.speed + t * Math.PI * 4 + data.phase) * data.amplitude;
          const ripple = hovered ? Math.exp(-Math.pow(t - (0.5 + pointer.x * 0.3), 2) / 0.05) * 0.3 * Math.sin(elapsed * 8) : 0;
          pos.setY(j, (i - ribbonCount / 2) * 0.22 + wave + ripple);
        }
        pos.needsUpdate = true;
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
      ribbons.forEach(r => { r.geometry.dispose(); (r.material as THREE.Material).dispose(); });
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="challenge-art-canvas" aria-hidden="true" />;
}