import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function HeritageArtwork() {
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

    const chainCount = 10;
    const linksPerChain = 16;
    const chains: THREE.Line[] = [];
    const chainData: { phase: number; baseY: number; speed: number }[] = [];

    for (let i = 0; i < chainCount; i++) {
      const positions = new Float32Array(linksPerChain * 3);
      for (let j = 0; j < linksPerChain; j++) {
        const t = j / (linksPerChain - 1);
        positions[j * 3] = -2.5 + t * 5;
        positions[j * 3 + 1] = (i - chainCount / 2) * 0.28;
        positions[j * 3 + 2] = 0;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0xa9ede0,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      chainData.push({ phase: i * 0.7, baseY: (i - chainCount / 2) * 0.28, speed: 0.5 + Math.random() * 0.3 });
      chains.push(line);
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
        .from(chains.map(c => c.scale), { x: 0.4, y: 0.4, z: 0.4, duration: 1, stagger: 0.06, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(chains.map(c => c.material), { opacity: 0, duration: 0.8, stagger: 0.06 }, 0.1);
    } else {
      chains.forEach(c => { c.scale.set(1, 1, 1); (c.material as THREE.LineBasicMaterial).opacity = 0.5; });
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      chains.forEach((line, i) => {
        const data = chainData[i];
        const pos = line.geometry.attributes.position as THREE.BufferAttribute;
        for (let j = 0; j < linksPerChain; j++) {
          const t = j / (linksPerChain - 1);
          const wave = Math.sin(elapsed * data.speed + t * Math.PI * 6 + data.phase) * 0.08;
          const pull = hovered ? Math.exp(-Math.pow(t - (0.5 + pointer.x * 0.3), 2) / 0.08) * 0.25 * (pointer.y > 0 ? 1 : -1) : 0;
          pos.setY(j, data.baseY + wave + pull);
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
      chains.forEach(c => { c.geometry.dispose(); (c.material as THREE.Material).dispose(); });
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="challenge-art-canvas" aria-hidden="true" />;
}