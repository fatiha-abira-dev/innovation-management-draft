import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function ProgramsArtwork() {
  const host = useRef<HTMLDivElement>(null);
  const [cardHover, setCardHover] = useState(-1);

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

    const cardCount = 5;
    const cards: THREE.Mesh[] = [];
    const cardPositions = [-2.5, -1.25, 0, 1.25, 2.5];

    for (let i = 0; i < cardCount; i++) {
      const geo = new THREE.PlaneGeometry(0.8, 1.1);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x76c1f0 : 0x147efb,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
        wireframe: true,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cardPositions[i], 0, 0);
      mesh.userData = { index: i, baseX: cardPositions[i], baseScale: 1 };
      cards.push(mesh);
      scene.add(mesh);
    }

    const particleCount = 100;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particlePhases = new Float32Array(particleCount);
    const particleCardIndex = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const cardIdx = Math.floor(Math.random() * cardCount);
      particleCardIndex[i] = cardIdx;
      particlePositions[i * 3] = cardPositions[cardIdx] + (Math.random() - 0.5) * 0.6;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 0.9;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
      particleSpeeds[i] = 0.2 + Math.random() * 0.4;
      particlePhases[i] = Math.random() * Math.PI * 2;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(particleSpeeds, 1));
    particleGeometry.setAttribute('aPhase', new THREE.BufferAttribute(particlePhases, 1));
    particleGeometry.setAttribute('aCardIndex', new THREE.BufferAttribute(particleCardIndex, 1));
    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aCardIndex;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        varying float vCardIndex;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 3.0 + aPhase) * 0.1;
          pos.y += cos(uTime * aSpeed * 2.5 + aPhase) * 0.08;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.4 + sin(uTime * 1.5 + aPhase) * 0.3;
          vCardIndex = aCardIndex;
          gl_PointSize = 2.0 * uPixelRatio * (5.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vCardIndex;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
          vec3 color = vCardIndex < 2.5 ? vec3(0.46, 0.76, 0.94) : vec3(0.66, 0.93, 0.88);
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
      cards.forEach((c, i) => {
        const d = Math.abs(c.position.x - x);
        if (d < minDist) { minDist = d; closest = i; }
      });
      if (minDist < 0.7) {
        setCardHover(closest);
      } else {
        setCardHover(-1);
      }
    };

    const pointerLeave = () => {
      hovered = false;
      pointer.set(0, 0);
      setCardHover(-1);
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
        .from(cards.map(c => c.scale), { x: 0.3, y: 0.3, z: 0.3, duration: 1, stagger: 0.1, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(cards.map(c => c.material), { opacity: 0, duration: 0.8, stagger: 0.1 }, 0.1)
        .from(particleMaterial, { opacity: 0, duration: 1 }, 0.3);
    } else {
      cards.forEach(c => { c.scale.set(1, 1, 1); (c.material as THREE.MeshBasicMaterial).opacity = 0.2; });
      particleMaterial.opacity = 1;
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      particleMaterial.uniforms.uTime.value = elapsed;

      cards.forEach((c, i) => {
        const isHovered = cardHover === i;
        const targetScale = isHovered ? 1.3 : 1;
        c.scale.x = gsap.utils.interpolate(c.scale.x, targetScale, 0.1);
        c.scale.y = gsap.utils.interpolate(c.scale.y, targetScale, 0.1);
        const mat = c.material as THREE.MeshBasicMaterial;
        mat.opacity = gsap.utils.interpolate(mat.opacity, isHovered ? 0.5 : 0.2, 0.1);
        c.rotation.y = Math.sin(elapsed * 0.8 + i) * 0.05;
      });

      const partPos = particleGeometry.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const speed = particleSpeeds[i];
        const phase = particlePhases[i];
        const cardIdx = particleCardIndex[i];
        const cardX = cardPositions[cardIdx];
        const isCardHovered = cardHover === cardIdx;
        const orbitRadius = isCardHovered ? 0.4 : 0.3;
        partPos.setX(i, cardX + Math.sin(elapsed * speed + phase) * orbitRadius);
        partPos.setY(i, Math.cos(elapsed * speed * 0.8 + phase) * orbitRadius * 0.8);
      }
      partPos.needsUpdate = true;

      if (hovered) {
        scene.rotation.y = pointer.x * 0.05;
        scene.rotation.x = pointer.y * 0.05;
      } else {
        scene.rotation.y = gsap.utils.interpolate(scene.rotation.y, 0, 0.05);
        scene.rotation.x = gsap.utils.interpolate(scene.rotation.x, 0, 0.05);
      }

      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerleave', pointerLeave);
      introTimeline?.kill();
      cards.forEach(c => { c.geometry.dispose(); (c.material as THREE.Material).dispose(); });
      particleGeometry.dispose(); particleMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, [cardHover]);

  return <div ref={host} className="programs-art-canvas" aria-hidden="true" />;
}