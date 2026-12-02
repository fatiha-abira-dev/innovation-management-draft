import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function PurposeArtwork() {
  const host = useRef<HTMLDivElement>(null);
  const [pillarHover, setPillarHover] = useState(-1);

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

    const pillarCount = 4;
    const pillars: THREE.Mesh[] = [];
    const pillarGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.2, 16);
    const pillarPositions = [-2.5, -0.8, 0.8, 2.5];

    for (let i = 0; i < pillarCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x76c1f0,
        transparent: true,
        opacity: 0.6,
        wireframe: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(pillarGeo, mat);
      mesh.position.set(pillarPositions[i], 0, 0);
      mesh.userData = { index: i, baseX: pillarPositions[i], baseScale: 1 };
      pillars.push(mesh);
      scene.add(mesh);
    }

    const threadPoints = 200;
    const threadGeometry = new THREE.BufferGeometry();
    const threadPositions = new Float32Array(threadPoints * 3);
    for (let i = 0; i < threadPoints; i++) {
      const t = i / (threadPoints - 1);
      threadPositions[i * 3] = -2.5 + t * 5;
      threadPositions[i * 3 + 1] = 0;
      threadPositions[i * 3 + 2] = 0;
    }
    threadGeometry.setAttribute('position', new THREE.BufferAttribute(threadPositions, 3));
    const threadMaterial = new THREE.LineBasicMaterial({
      color: 0xa9ede0,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const thread = new THREE.Line(threadGeometry, threadMaterial);
    scene.add(thread);

    const particleCount = 80;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particlePhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const t = Math.random();
      particlePositions[i * 3] = -2.5 + t * 5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
      particleSpeeds[i] = 0.3 + Math.random() * 0.4;
      particlePhases[i] = Math.random() * Math.PI * 2;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(particleSpeeds, 1));
    particleGeometry.setAttribute('aPhase', new THREE.BufferAttribute(particlePhases, 1));
    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSpeed;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 5.0 + aPhase) * 0.15;
          pos.y += cos(uTime * aSpeed * 3.0 + aPhase) * 0.08;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.4 + sin(uTime * 2.0 + aPhase) * 0.3;
          gl_PointSize = 2.5 * uPixelRatio * (5.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
          vec3 color = vec3(0.66, 0.93, 0.88);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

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
      particleMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
    };

    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = host.current!.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width - 0.5) * 2, -((event.clientY - rect.top) / rect.height - 0.5) * 2);
      hovered = true;
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
      let closest = -1;
      let minDist = Infinity;
      pillars.forEach((p, i) => {
        const d = Math.abs(p.position.x - x);
        if (d < minDist) { minDist = d; closest = i; }
      });
      if (minDist < 1.2) setPillarHover(closest); else setPillarHover(-1);
    };

    const pointerLeave = () => {
      hovered = false;
      pointer.set(0, 0);
      setPillarHover(-1);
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
        .from(pillars.map(p => p.scale), { x: 0.2, y: 0, z: 0.2, duration: 1, stagger: 0.1, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(pillars.map(p => p.material), { opacity: 0, duration: 0.8, stagger: 0.1 }, 0.1)
        .from(threadMaterial, { opacity: 0, duration: 1 }, 0.3)
        .from(particleMaterial, { opacity: 0, duration: 1 }, 0.4);
    } else {
      pillars.forEach(p => { p.scale.set(1, 1, 1); (p.material as THREE.MeshBasicMaterial).opacity = 0.6; });
      threadMaterial.opacity = 0.8;
      particleMaterial.opacity = 1;
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      particleMaterial.uniforms.uTime.value = elapsed;

      pillars.forEach((p, i) => {
        const isHovered = pillarHover === i;
        const targetScale = isHovered ? 1.4 : 1;
        p.scale.y = gsap.utils.interpolate(p.scale.y, targetScale, 0.1);
        p.scale.x = gsap.utils.interpolate(p.scale.x, targetScale, 0.1);
        p.scale.z = gsap.utils.interpolate(p.scale.z, targetScale, 0.1);
        const mat = p.material as THREE.MeshBasicMaterial;
        mat.opacity = gsap.utils.interpolate(mat.opacity, isHovered ? 1 : 0.6, 0.1);
        p.rotation.y = elapsed * 0.02;
      });

      const threadPos = thread.geometry.attributes.position;
      for (let i = 0; i < threadPoints; i++) {
        const t = i / (threadPoints - 1);
        const x = -2.5 + t * 5;
        let y = 0;
        pillars.forEach((p, pi) => {
          const dist = Math.abs(x - p.position.x);
          const influence = Math.exp(-dist * 2) * (pillarHover === pi ? 0.3 : 0.1);
          y += Math.sin(elapsed * 2 + pi) * influence;
        });
        y += Math.sin(elapsed * 1.5 + t * Math.PI * 4) * 0.05;
        if (hovered) {
          y += Math.exp(-Math.pow(t - (0.5 + pointer.x * 0.5), 2) / 0.1) * pointer.y * 0.4;
        }
        threadPos.setX(i, x);
        threadPos.setY(i, y);
      }
      threadPos.needsUpdate = true;

      const partPos = particleGeometry.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const speed = particleSpeeds[i];
        const phase = particlePhases[i];
        partPos.setX(i, -2.5 + ((elapsed * speed + phase) % 1) * 5);
      }
      partPos.needsUpdate = true;

      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerleave', pointerLeave);
      introTimeline?.kill();
      pillarGeo.dispose();
      pillars.forEach(p => (p.material as THREE.Material).dispose());
      threadGeometry.dispose(); threadMaterial.dispose();
      particleGeometry.dispose(); particleMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, [pillarHover]);

  return <div ref={host} className="purpose-art-canvas" aria-hidden="true" />;
}