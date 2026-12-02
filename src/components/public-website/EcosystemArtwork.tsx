import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function EcosystemArtwork() {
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

    const nodeCount = 35;
    const nodeGeometry = new THREE.BufferGeometry();
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodeSizes = new Float32Array(nodeCount);
    const nodeTypes = new Float32Array(nodeCount);
    for (let i = 0; i < nodeCount; i++) {
      const radius = 0.3 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      nodePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      nodePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      nodePositions[i * 3 + 2] = radius * Math.cos(phi);
      nodeSizes[i] = 0.8 + Math.random() * 2;
      nodeTypes[i] = Math.random() < 0.3 ? 1 : 0;
    }
    nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    nodeGeometry.setAttribute('aSize', new THREE.BufferAttribute(nodeSizes, 1));
    nodeGeometry.setAttribute('aType', new THREE.BufferAttribute(nodeTypes, 1));

    const nodeMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        attribute float aType;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vType;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.4 + position.y * 3.0) * 0.02;
          pos.y += cos(uTime * 0.35 + position.x * 3.0) * 0.02;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vType = aType;
          vAlpha = 0.5 + sin(uTime * 1.0 + position.x * 5.0) * 0.3;
          gl_PointSize = aSize * uPixelRatio * (5.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vType;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
          vec3 color = vType > 0.5 ? vec3(0.66, 0.93, 0.88) : vec3(0.46, 0.76, 0.94);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    });
    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(nodes);

    const maxConnections = 200;
    const connectionGeometry = new THREE.BufferGeometry();
    const connectionPositions = new Float32Array(maxConnections * 2 * 3);
    const connectionAlphas = new Float32Array(maxConnections * 2);
    connectionGeometry.setAttribute('position', new THREE.BufferAttribute(connectionPositions, 3));
    connectionGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(connectionAlphas, 1));
    const connectionMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aAlpha;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          vec3 color = mix(vec3(0.46, 0.76, 0.94), vec3(0.66, 0.93, 0.88), 0.5);
          gl_FragColor = vec4(color, vAlpha * 0.3);
        }
      `,
      uniforms: { uPixelRatio: { value: renderer.getPixelRatio() } },
    });
    const connections = new THREE.LineSegments(connectionGeometry, connectionMaterial);
    scene.add(connections);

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
      connectionMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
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
        .from(nodes.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 1, ease: 'elastic.out(1, 0.5)' }, 0)
        .from(nodes.material, { opacity: 0, duration: 1 }, 0.1)
        .from(connections.material, { opacity: 0, duration: 1 }, 0.2);
    } else {
      nodes.scale.set(1, 1, 1);
      nodeMaterial.opacity = 1;
      connectionMaterial.opacity = 1;
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      nodeMaterial.uniforms.uTime.value = elapsed;

      nodes.rotation.y = elapsed * (reduced ? 0.005 : 0.01);
      nodes.rotation.x = elapsed * (reduced ? 0.002 : 0.005);

      const pos = nodeGeometry.attributes.position;
      const connPos = connectionGeometry.attributes.position;
      const connAlpha = connectionGeometry.attributes.aAlpha;
      let connIdx = 0;
      for (let i = 0; i < nodeCount; i++) {
        const p1 = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
        for (let j = i + 1; j < nodeCount && connIdx < maxConnections; j++) {
          const p2 = new THREE.Vector3(pos.getX(j), pos.getY(j), pos.getZ(j));
          const dist = p1.distanceTo(p2);
          if (dist < 1.2) {
            connPos.setXYZ(connIdx * 2, p1.x, p1.y, p1.z);
            connPos.setXYZ(connIdx * 2 + 1, p2.x, p2.y, p2.z);
            const alpha = Math.max(0, 1 - dist / 1.2) * 0.4;
            connAlpha.setX(connIdx * 2, alpha);
            connAlpha.setX(connIdx * 2 + 1, alpha);
            connIdx++;
          }
        }
      }
      for (let i = connIdx * 2; i < maxConnections * 2; i++) {
        connAlpha.setX(i, 0);
      }
      connPos.needsUpdate = true;
      connAlpha.needsUpdate = true;

      if (hovered) {
        nodes.rotation.y += pointer.x * 0.02;
        nodes.rotation.x += pointer.y * 0.02;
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
      nodeGeometry.dispose(); nodeMaterial.dispose();
      connectionGeometry.dispose(); connectionMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, []);
  return <div ref={host} className="ecosystem-art-canvas" aria-hidden="true" />;
}