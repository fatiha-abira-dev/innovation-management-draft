import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function IntelligenceArtwork() {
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

    const radarCount = 3;
    const radars: THREE.Group[] = [];
    const radarPositions = [-2.5, 0, 2.5];

    for (let r = 0; r < radarCount; r++) {
      const group = new THREE.Group();
      group.position.set(radarPositions[r], 0, 0);

      const ringCount = 4;
      for (let i = 0; i < ringCount; i++) {
        const ringGeo = new THREE.RingGeometry(0.3 + i * 0.25, 0.32 + i * 0.25, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x76c1f0 : 0xa9ede0,
          transparent: true,
          opacity: 0.2,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.userData = { index: i, baseOpacity: i % 2 === 0 ? 0.2 : 0.15 };
        group.add(ring);
      }

      const sweepGeo = new THREE.BufferGeometry();
      const sweepPositions = new Float32Array(3 * 3);
      sweepPositions.set([0, 0, 0, 0.9, 0, 0, 0.7, 0.4, 0]);
      sweepGeo.setAttribute('position', new THREE.BufferAttribute(sweepPositions, 3));
      const sweepMat = new THREE.MeshBasicMaterial({
        color: 0xccfaef,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sweep = new THREE.Mesh(sweepGeo, sweepMat);
      sweep.rotation.x = -Math.PI / 2;
      sweep.userData = { angle: r * Math.PI * 2 / radarCount };
      group.add(sweep);

      const pulseGeo = new THREE.CircleGeometry(0.95, 64);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0x147efb,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      });
      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      pulse.rotation.x = -Math.PI / 2;
      pulse.scale.setScalar(0);
      group.add(pulse);

      radars.push(group);
      scene.add(group);
    }

    const nodeCount = 120;
    const nodeGeometry = new THREE.BufferGeometry();
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodeSizes = new Float32Array(nodeCount);
    const nodePhases = new Float32Array(nodeCount);
    for (let i = 0; i < nodeCount; i++) {
      const radius = 0.8 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      nodePositions[i * 3] = Math.cos(theta) * radius + (Math.random() - 0.5) * 5;
      nodePositions[i * 3 + 1] = Math.sin(theta) * radius + (Math.random() - 0.5) * 1.5;
      nodePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      nodeSizes[i] = 0.5 + Math.random() * 1.5;
      nodePhases[i] = Math.random() * Math.PI * 2;
    }
    nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    nodeGeometry.setAttribute('aSize', new THREE.BufferAttribute(nodeSizes, 1));
    nodeGeometry.setAttribute('aPhase', new THREE.BufferAttribute(nodePhases, 1));
    const nodeMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.3 + aPhase) * 0.05;
          pos.y += cos(uTime * 0.25 + aPhase) * 0.03;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = 0.3 + sin(uTime * 1.5 + aPhase) * 0.2;
          gl_PointSize = aSize * uPixelRatio * (5.0 / -mv.z);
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
    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(nodes);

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
      nodeMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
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
        .from(radars.map(g => g.scale), { x: 0.3, y: 0.3, z: 0.3, duration: 1, stagger: 0.1, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(nodes.material, { opacity: 0, duration: 1 }, 0.2);
    } else {
      radars.forEach(g => g.scale.set(1, 1, 1));
      nodeMaterial.opacity = 1;
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      nodeMaterial.uniforms.uTime.value = elapsed;

      radars.forEach((group, r) => {
        (group.children as THREE.Mesh[]).forEach((child, i) => {
          if (child instanceof THREE.Mesh && child.geometry instanceof THREE.RingGeometry) {
            child.rotation.z = elapsed * (0.05 + i * 0.01) * (r % 2 === 0 ? 1 : -1);
          } else if (child.userData.angle !== undefined) {
            child.userData.angle += (reduced ? 0.02 : 0.035);
            child.rotation.z = child.userData.angle;
            const mat = child.material as THREE.MeshBasicMaterial;
            mat.opacity = 0.3 + Math.sin(elapsed * 4 + r) * 0.3;
          } else if (child.geometry instanceof THREE.CircleGeometry) {
            child.scale.setScalar(0.5 + Math.sin(elapsed * 0.8 + r) * 0.5);
            (child.material as THREE.MeshBasicMaterial).opacity = 0.05 + Math.sin(elapsed * 0.8 + r) * 0.1;
          }
        });
        if (hovered) {
          const targetX = pointer.x * 0.8;
          group.position.x = gsap.utils.interpolate(group.position.x, radarPositions[r] + targetX, 0.05);
        } else {
          group.position.x = gsap.utils.interpolate(group.position.x, radarPositions[r], 0.05);
        }
      });

      nodes.rotation.y = elapsed * 0.003;
      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerleave', pointerLeave);
      introTimeline?.kill();
      radars.forEach(g => {
        (g.children as THREE.Mesh[]).forEach(c => { c.geometry.dispose(); (c.material as THREE.Material).dispose(); });
      });
      nodeGeometry.dispose(); nodeMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="intelligence-art-canvas" aria-hidden="true" />;
}