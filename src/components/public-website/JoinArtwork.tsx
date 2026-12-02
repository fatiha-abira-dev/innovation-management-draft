import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function JoinArtwork() {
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

    const infinityPoints = 200;
    const infinityGeometry = new THREE.BufferGeometry();
    const infinityPositions = new Float32Array(infinityPoints * 3);
    const infinityBaseY = new Float32Array(infinityPoints);
    for (let i = 0; i < infinityPoints; i++) {
      const t = i / (infinityPoints - 1) * Math.PI * 4;
      const x = 1.5 * Math.sin(t) / (1 + Math.cos(t) * Math.cos(t));
      const y = 1.5 * Math.sin(t) * Math.cos(t) / (1 + Math.cos(t) * Math.cos(t));
      infinityPositions[i * 3] = x;
      infinityPositions[i * 3 + 1] = y;
      infinityPositions[i * 3 + 2] = 0;
      infinityBaseY[i] = y;
    }
    infinityGeometry.setAttribute('position', new THREE.BufferAttribute(infinityPositions, 3));
    infinityGeometry.setAttribute('aBaseY', new THREE.BufferAttribute(infinityBaseY, 1));
    const infinityMaterial = new THREE.LineBasicMaterial({
      color: 0xa9ede0,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const infinity = new THREE.Line(infinityGeometry, infinityMaterial);
    scene.add(infinity);

    const glowGeometry = new THREE.BufferGeometry();
    const glowPositions = new Float32Array(infinityPoints * 3);
    for (let i = 0; i < infinityPoints; i++) {
      glowPositions[i * 3] = infinityPositions[i * 3];
      glowPositions[i * 3 + 1] = infinityPositions[i * 3 + 1];
      glowPositions[i * 3 + 2] = infinityPositions[i * 3 + 2];
    }
    glowGeometry.setAttribute('position', new THREE.BufferAttribute(glowPositions, 3));
    const glowMaterial = new THREE.LineBasicMaterial({
      color: 0x76c1f0,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
    const glow = new THREE.Line(glowGeometry, glowMaterial);
    scene.add(glow);

    const particleCount = 80;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleIndices = new Float32Array(particleCount);
    const particleSpeeds = new Float32Array(particleCount);
    const particlePhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const idx = Math.floor(Math.random() * infinityPoints);
      particleIndices[i] = idx;
      particlePositions[i * 3] = infinityPositions[idx * 3] + (Math.random() - 0.5) * 0.15;
      particlePositions[i * 3 + 1] = infinityPositions[idx * 3 + 1] + (Math.random() - 0.5) * 0.15;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
      particleSpeeds[i] = 0.3 + Math.random() * 0.5;
      particlePhases[i] = Math.random() * Math.PI * 2;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('aIndex', new THREE.BufferAttribute(particleIndices, 1));
    particleGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(particleSpeeds, 1));
    particleGeometry.setAttribute('aPhase', new THREE.BufferAttribute(particlePhases, 1));
    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aIndex;
        attribute float aSpeed;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        attribute vec3 aBasePos;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float t = aIndex / 199.0 * 4.0 * 3.14159;
          float baseX = 1.5 * sin(t) / (1.0 + cos(t) * cos(t));
          float baseY = 1.5 * sin(t) * cos(t) / (1.0 + cos(t) * cos(t));
          float progress = fract(uTime * aSpeed * 0.5 + aPhase);
          float pathT = progress * 4.0 * 3.14159;
          float nextX = 1.5 * sin(pathT) / (1.0 + cos(pathT) * cos(pathT));
          float nextY = 1.5 * sin(pathT) * cos(pathT) / (1.0 + cos(pathT) * cos(pathT));
          pos.x = mix(baseX, nextX, 0.1) + sin(uTime * 2.0 + aPhase) * 0.05;
          pos.y = mix(baseY, nextY, 0.1) + cos(uTime * 1.5 + aPhase) * 0.05;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.5 + sin(uTime * 3.0 + aPhase) * 0.3;
          gl_PointSize = 3.0 * uPixelRatio * (5.0 / -mv.z);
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
          vec3 color = mix(vec3(0.46, 0.76, 0.94), vec3(0.8, 0.98, 0.94), 0.5);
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
        .from(infinity.scale, { x: 0.3, y: 0.3, z: 0.3, duration: 1.2, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(infinityMaterial, { opacity: 0, duration: 1 }, 0.1)
        .from(glowMaterial, { opacity: 0, duration: 1 }, 0.1)
        .from(particleMaterial, { opacity: 0, duration: 1 }, 0.3);
    } else {
      infinity.scale.set(1, 1, 1);
      infinityMaterial.opacity = 0.8;
      glowMaterial.opacity = 0.3;
      particleMaterial.opacity = 1;
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      particleMaterial.uniforms.uTime.value = elapsed;

      const infPos = infinity.geometry.attributes.position;
      const glowPos = glow.geometry.attributes.position;
      for (let i = 0; i < infinityPoints; i++) {
        const t = i / (infinityPoints - 1) * Math.PI * 4;
        const wave = Math.sin(elapsed * 2 + t) * 0.08;
        const x = 1.5 * Math.sin(t) / (1 + Math.cos(t) * Math.cos(t));
        const y = 1.5 * Math.sin(t) * Math.cos(t) / (1 + Math.cos(t) * Math.cos(t)) + wave;
        infPos.setXYZ(i, x, y, 0);
        glowPos.setXYZ(i, x, y, 0);
      }
      infPos.needsUpdate = true;
      glowPos.needsUpdate = true;

      infinity.rotation.z = elapsed * (reduced ? 0.005 : 0.012);
      glow.rotation.z = -elapsed * (reduced ? 0.003 : 0.008);

      if (hovered) {
        infinity.rotation.x = pointer.y * 0.2;
        infinity.rotation.y = pointer.x * 0.2;
        glow.rotation.x = pointer.y * 0.2;
        glow.rotation.y = pointer.x * 0.2;
      } else {
        infinity.rotation.x = gsap.utils.interpolate(infinity.rotation.x, 0, 0.05);
        infinity.rotation.y = gsap.utils.interpolate(infinity.rotation.y, 0, 0.05);
        glow.rotation.x = gsap.utils.interpolate(glow.rotation.x, 0, 0.05);
        glow.rotation.y = gsap.utils.interpolate(glow.rotation.y, 0, 0.05);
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
      infinityGeometry.dispose(); infinityMaterial.dispose();
      glowGeometry.dispose(); glowMaterial.dispose();
      particleGeometry.dispose(); particleMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="join-art-canvas" aria-hidden="true" />;
}