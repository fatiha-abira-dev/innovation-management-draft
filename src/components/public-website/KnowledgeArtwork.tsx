import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function KnowledgeArtwork() {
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

    const bookCount = 12;
    const books: THREE.Group[] = [];
    for (let i = 0; i < bookCount; i++) {
      const group = new THREE.Group();
      const angle = (i / bookCount) * Math.PI * 2;
      const radius = 1.5;
      group.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.5, Math.sin(angle) * 0.3);
      group.rotation.y = angle;

      const coverGeo = new THREE.BoxGeometry(0.6, 0.9, 0.08);
      const coverMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x147efb : i % 3 === 1 ? 0x76c1f0 : 0xa9ede0,
        transparent: true,
        opacity: 0.5,
        wireframe: true,
        depthWrite: false,
      });
      const cover = new THREE.Mesh(coverGeo, coverMat);
      group.add(cover);

      const pagesGeo = new THREE.BoxGeometry(0.58, 0.88, 0.1);
      const pagesMat = new THREE.MeshBasicMaterial({
        color: 0xccfaef,
        transparent: true,
        opacity: 0.15,
        wireframe: true,
        depthWrite: false,
      });
      const pages = new THREE.Mesh(pagesGeo, pagesMat);
      pages.position.z = 0.09;
      group.add(pages);

      group.userData = { baseAngle: angle, baseRadius: radius, baseY: Math.sin(angle) * radius * 0.5, index: i };
      books.push(group);
      scene.add(group);
    }

    const particleCount = 150;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particlePhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.2 + Math.random() * 1.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.5;
      particlePositions[i * 3 + 2] = radius * Math.cos(phi) * 0.3;
      particleSpeeds[i] = 0.15 + Math.random() * 0.3;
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
          pos.x += sin(uTime * aSpeed * 2.0 + aPhase) * 0.05;
          pos.y += cos(uTime * aSpeed * 1.5 + aPhase) * 0.03;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.3 + sin(uTime * 1.0 + aPhase) * 0.2;
          gl_PointSize = 1.5 * uPixelRatio * (5.0 / -mv.z);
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
          vec3 color = mix(vec3(0.46, 0.76, 0.94), vec3(0.66, 0.93, 0.88), 0.5);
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
        .from(books.map(b => b.scale), { x: 0.2, y: 0, z: 0.2, duration: 1, stagger: 0.05, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(books.map(b => (b.children[0] as THREE.Mesh).material), { opacity: 0, duration: 0.8, stagger: 0.05 }, 0.1)
        .from(particleMaterial, { opacity: 0, duration: 1 }, 0.3);
    } else {
      books.forEach(b => b.scale.set(1, 1, 1));
      books.forEach(b => { const mat = (b.children[0] as THREE.Mesh).material; if (Array.isArray(mat)) mat.forEach(m => m.opacity = 0.5); else mat.opacity = 0.5; });
      particleMaterial.opacity = 1;
    }

    const startedAt = performance.now();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = (performance.now() - startedAt) * 0.001;
      particleMaterial.uniforms.uTime.value = elapsed;

      books.forEach((group, i) => {
        const data = group.userData;
        const hoverInfluence = hovered ? Math.exp(-Math.pow(i / bookCount - (0.5 + pointer.x * 0.5 / bookCount), 2) / 0.05) * 0.5 : 0;
        const angle = data.baseAngle + elapsed * (0.01 + i * 0.002) + hoverInfluence;
        group.position.x = Math.cos(angle) * data.baseRadius;
        group.position.y = Math.sin(angle) * data.baseRadius * 0.5 + hoverInfluence * 0.5;
        group.rotation.y = angle;
        (group.children as THREE.Mesh[]).forEach((child, ci) => {
          child.rotation.z = Math.sin(elapsed * 0.5 + i + ci) * 0.02;
        });
      });

      particles.rotation.y = elapsed * 0.002;
      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerleave', pointerLeave);
      introTimeline?.kill();
      books.forEach(b => {
        (b.children as THREE.Mesh[]).forEach(c => { c.geometry.dispose(); (c.material as THREE.Material).dispose(); });
      });
      particleGeometry.dispose(); particleMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="knowledge-art-canvas" aria-hidden="true" />;
}