import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export function HeroScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    host.current.appendChild(canvas);

    let renderer: THREE.WebGLRenderer | null = null;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { canvas.remove(); host.current.classList.add('webgl-fallback'); return; }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.z = 7;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x080e19, 0);

    const isMobile = window.matchMedia('(max-width: 760px)').matches;
    const lowPerf = (navigator.hardwareConcurrency ?? 8) <= 4;
    const sphereParticleCount = isMobile ? 3000 : lowPerf ? 6000 : 12000;
    const sphereRadius = 1.7;

    const spherePositions = new Float32Array(sphereParticleCount * 3);
    const sphereSeeds = new Float32Array(sphereParticleCount);
    const sphereSizes = new Float32Array(sphereParticleCount);
    const spherePhases = new Float32Array(sphereParticleCount);
    const golden = 2.399963;
    for (let i = 0; i < sphereParticleCount; i++) {
      const y = 1 - (i / (sphereParticleCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      spherePositions[i * 3] = Math.cos(theta) * r * sphereRadius;
      spherePositions[i * 3 + 1] = y * sphereRadius;
      spherePositions[i * 3 + 2] = Math.sin(theta) * r * sphereRadius;
      sphereSeeds[i] = Math.random();
      sphereSizes[i] = 0.8 + Math.random() * 1.2;
      spherePhases[i] = Math.random() * Math.PI * 2;
    }
    const spherePointsGeometry = new THREE.BufferGeometry();
    spherePointsGeometry.setAttribute('position', new THREE.BufferAttribute(spherePositions, 3));
    spherePointsGeometry.setAttribute('aSeed', new THREE.BufferAttribute(sphereSeeds, 1));
    spherePointsGeometry.setAttribute('aSize', new THREE.BufferAttribute(sphereSizes, 1));
    spherePointsGeometry.setAttribute('aPhase', new THREE.BufferAttribute(spherePhases, 1));

    const sphereMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uIntroProgress: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uClickRipple: { value: new THREE.Vector3(-100, 0, 0) },
        uClickProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uColorCore: { value: new THREE.Color(0x147efb) },
        uColorMid: { value: new THREE.Color(0x76c1f0) },
        uColorEdge: { value: new THREE.Color(0xa9ede0) },
        uColorHighlight: { value: new THREE.Color(0xccfaef) },
        uColorRipple: { value: new THREE.Color(0xccfaef) },
      },
      vertexShader: `
        attribute float aSeed;
        attribute float aSize;
        attribute float aPhase;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        varying float vDepth;
        varying float vSeed;
        varying float vSize;
        varying float vPhase;
        uniform float uIntroProgress;
        uniform vec3 uClickRipple;
        uniform float uClickProgress;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vDepth = clamp((mv.z + 5.0) / 7.0, 0.0, 1.0);
          vSeed = aSeed;
          vSize = aSize;
          vPhase = aPhase;
          float introScale = mix(1.8, 1.0, uIntroProgress);
          vec3 pos = position * introScale;
          float clickDist = distance(pos, uClickRipple);
          float rippleWave = smoothstep(0.0, 1.5, uClickProgress * 3.0 - clickDist);
          pos += normalize(pos) * rippleWave * 0.3 * (1.0 - uClickProgress);
          vec4 mvIntro = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = vSize * uPixelRatio * (10.0 / -mvIntro.z);
          gl_Position = projectionMatrix * mvIntro;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        varying float vDepth;
        varying float vSeed;
        varying float vSize;
        varying float vPhase;
        uniform float uTime;
        uniform float uProgress;
        uniform float uIntroProgress;
        uniform vec2 uPointer;
        uniform vec3 uClickRipple;
        uniform float uClickProgress;
        uniform vec3 uColorCore;
        uniform vec3 uColorMid;
        uniform vec3 uColorEdge;
        uniform vec3 uColorHighlight;
        uniform vec3 uColorRipple;
        uniform float uPixelRatio;

        float noise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n = i.x + i.y * 57.0 + 113.0 * i.z;
          vec3 u = vec3(n, n + 1.0, n + 57.0);
          u = fract(u * 0.0243902439);
          u += dot(u, u.yzx + 19.19) * u.zxy;
          u = fract((u.x + u.y) * u.z);
          return u.x;
        }

        float fbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.0;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 n = normalize(vNormal);
          vec3 viewDir = normalize(-vWorldPos);

          float rim = 1.0 - max(dot(n, viewDir), 0.0);
          rim = pow(rim, 2.5);

          float fresnel = pow(1.0 - dot(n, viewDir), 3.0);

          float pulse = sin(uTime * 0.7 + vPhase) * 0.1 + 0.9;
          float breathe = 1.0 + sin(uTime * 0.5 + vPhase) * 0.015;

          vec3 p = vWorldPos * breathe;
          float distortion = fbm(p * 1.3 + uTime * 0.12) * 0.08;
          float nDist = fbm(p * 1.8 - uTime * 0.08) * 0.05;

          float core = smoothstep(0.55, 0.35, dot(n, viewDir));
          float mid = smoothstep(0.75, 0.5, dot(n, viewDir));
          float edge = smoothstep(0.95, 0.75, dot(n, viewDir));

          vec3 color = mix(uColorCore, uColorMid, mid) * (core + mid * 0.6);
          color += uColorEdge * edge * (rim + fresnel * 0.4);
          color += uColorHighlight * fresnel * 0.15;

          color += vec3(0.15, 0.35, 0.55) * distortion;
          color *= pulse;

          float pointerDist = length(vWorldPos.xy - uPointer * 2.0);
          float pointerInfluence = smoothstep(1.5, 0.5, pointerDist) * 0.3;
          color += uColorHighlight * pointerInfluence;

          float clickDist = distance(vWorldPos, uClickRipple);
          float clickWave = smoothstep(0.0, 1.0, uClickProgress * 3.0 - clickDist);
          color += uColorRipple * clickWave * (1.0 - uClickProgress);

          float introAlpha = smoothstep(0.0, 0.3, uIntroProgress);
          float alpha = (core * 0.85 + mid * 0.45 + edge * 0.3) * (0.75 + vDepth * 0.25);
          alpha *= (0.9 + nDist);
          alpha *= introAlpha;
          alpha *= (1.0 + clickWave * 0.5);

          if (alpha < 0.01) discard;

          gl_FragColor = vec4(color, alpha);
        }
      `
    });

    const sphere = new THREE.Points(spherePointsGeometry, sphereMaterial);
    scene.add(sphere);

    const glowGeometry = new THREE.SphereGeometry(sphereRadius * 1.15, 32, 32);
    const glowMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uIntroProgress: { value: 0 },
        uClickRipple: { value: new THREE.Vector3(-100, 0, 0) },
        uClickProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying float vDepth;
        uniform float uIntroProgress;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vDepth = clamp((mv.z + 5.0) / 7.0, 0.0, 1.0);
          float introScale = mix(1.8, 1.0, uIntroProgress);
          vec3 pos = position * introScale;
          vec4 mvIntro = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvIntro;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying float vDepth;
        uniform float uTime;
        uniform float uProgress;
        uniform float uIntroProgress;
        uniform vec3 uClickRipple;
        uniform float uClickProgress;
        uniform float uPixelRatio;

        void main() {
          float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
          rim = pow(rim, 2.2);
          float pulse = 0.5 + sin(uTime * 0.6) * 0.12;
          float introAlpha = smoothstep(0.1, 0.4, uIntroProgress);
          float clickDist = distance(vNormal * 1.15, uClickRipple);
          float clickWave = smoothstep(0.0, 1.5, uClickProgress * 3.0 - clickDist);
          float alpha = rim * pulse * (0.15 + vDepth * 0.1) * (1.0 - uProgress * 0.4) * introAlpha;
          alpha += clickWave * 0.2 * (1.0 - uClickProgress);
          if (alpha < 0.008) discard;
          vec3 color = mix(vec3(0.15, 0.4, 0.65), vec3(0.4, 0.8, 0.9), rim);
          color += vec3(0.8, 0.95, 0.95) * clickWave * (1.0 - uClickProgress);
          gl_FragColor = vec4(color, alpha);
        }
      `
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);

    const rings: THREE.Mesh[] = [];
    const ringCount = 5;
    for (let i = 0; i < ringCount; i++) {
      const ringRadius = sphereRadius * (1.08 + i * 0.035);
      const ringGeo = new THREE.TorusGeometry(ringRadius, 0.003, 8, 120);
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x76c1f0 : 0xa9ede0,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * (0.35 + i * 0.12);
      ring.rotation.y = i * 0.4;
      ring.scale.set(1.3, 1.3, 1.3);
      ring.userData = { baseRadius: ringRadius, index: i, initialScale: 1.3, speed: 0.015 + i * 0.004 };
      rings.push(ring);
      scene.add(ring);
    }

    const threadGeometry = new THREE.BufferGeometry();
    const threadPoints = 200;
    const threadPositions = new Float32Array(threadPoints * 3);
    for (let i = 0; i < threadPoints; i++) {
      const t = i / (threadPoints - 1);
      threadPositions[i * 3] = 0;
      threadPositions[i * 3 + 1] = -1.5 + t * 4.5;
      threadPositions[i * 3 + 2] = 0;
    }
    threadGeometry.setAttribute('position', new THREE.BufferAttribute(threadPositions, 3));
    const threadMaterial = new THREE.LineBasicMaterial({
      color: 0xa9ede0,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const thread = new THREE.Line(threadGeometry, threadMaterial);
    thread.visible = false;
    scene.add(thread);

    const ambientParticlesGeometry = new THREE.BufferGeometry();
    const ambientCount = 300;
    const ambientPositions = new Float32Array(ambientCount * 3);
    const ambientScales = new Float32Array(ambientCount);
    const ambientAlphas = new Float32Array(ambientCount);
    const ambientSpeeds = new Float32Array(ambientCount);
    for (let i = 0; i < ambientCount; i++) {
      const radius = sphereRadius * (1.25 + Math.random() * 0.6);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      ambientPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      ambientPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      ambientPositions[i * 3 + 2] = radius * Math.cos(phi);
      ambientScales[i] = 0.4 + Math.random() * 0.8;
      ambientAlphas[i] = 0.08 + Math.random() * 0.2;
      ambientSpeeds[i] = 0.02 + Math.random() * 0.04;
    }
    ambientParticlesGeometry.setAttribute('position', new THREE.BufferAttribute(ambientPositions, 3));
    ambientParticlesGeometry.setAttribute('aScale', new THREE.BufferAttribute(ambientScales, 1));
    ambientParticlesGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(ambientAlphas, 1));
    ambientParticlesGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(ambientSpeeds, 1));

    const ambientMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aScale;
        attribute float aAlpha;
        attribute float aSpeed;
        uniform float uTime;
        uniform float uProgress;
        uniform float uIntroProgress;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 10.0 + position.y * 5.0) * 0.02;
          pos.y += cos(uTime * aSpeed * 8.0 + position.x * 5.0) * 0.015;
          float introScale = mix(1.8, 1.0, uIntroProgress);
          pos *= introScale;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * smoothstep(0.2, 0.5, uIntroProgress) * (1.0 - uProgress * 0.6);
          gl_PointSize = aScale * uPixelRatio * (8.0 / -mv.z);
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
          vec3 color = mix(vec3(0.46, 0.76, 0.94), vec3(0.72, 1.0, 0.86), 0.5);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uIntroProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
    });
    const ambientParticles = new THREE.Points(ambientParticlesGeometry, ambientMaterial);
    scene.add(ambientParticles);

    const pointer = new THREE.Vector2();
    let frame = 0;
    let visible = true;
    let introTimeline: gsap.core.Timeline | null = null;
    let clickRippleActive = false;

    const resize = () => {
      if (!host.current) return;
      const { width, height } = host.current.getBoundingClientRect();
      renderer!.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      sphereMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
      glowMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
      ambientMaterial.uniforms.uPixelRatio.value = renderer!.getPixelRatio();
    };

    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = host.current!.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width - 0.5) * 2, -((event.clientY - rect.top) / rect.height - 0.5) * 2);
    };

    const pointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || clickRippleActive) return;
      const rect = host.current!.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
      const dir = new THREE.Vector3(x, y, -1).normalize();
      const rayOrigin = new THREE.Vector3(0, 0, camera.position.z);
      const rayDir = dir.clone().applyMatrix4(camera.matrixWorldInverse).normalize();
      const t = -rayOrigin.z / rayDir.z;
      const hitPoint = rayOrigin.clone().add(rayDir.multiplyScalar(t));
      if (hitPoint.length() < sphereRadius * 1.5) {
        clickRippleActive = true;
        sphereMaterial.uniforms.uClickRipple.value.copy(hitPoint);
        glowMaterial.uniforms.uClickRipple.value.copy(hitPoint);
        gsap.to(sphereMaterial.uniforms.uClickProgress, { value: 1, duration: 1.2, ease: 'power2.out' });
        gsap.to(glowMaterial.uniforms.uClickProgress, { value: 1, duration: 1.2, ease: 'power2.out' });
        gsap.delayedCall(1.2, () => {
          clickRippleActive = false;
          sphereMaterial.uniforms.uClickProgress.value = 0;
          glowMaterial.uniforms.uClickProgress.value = 0;
          sphereMaterial.uniforms.uClickRipple.value.set(-100, 0, 0);
          glowMaterial.uniforms.uClickRipple.value.set(-100, 0, 0);
        });
      }
    };

    const onScroll = () => {
      const rect = host.current!.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      sphereMaterial.uniforms.uProgress.value = progress;
      glowMaterial.uniforms.uProgress.value = progress;
      ambientMaterial.uniforms.uProgress.value = progress;
      rings.forEach(ring => {
        const mat = ring.material as THREE.MeshBasicMaterial;
        const baseOpacity = ring.userData.index % 2 === 0 ? 0.15 : 0.12;
        mat.opacity = baseOpacity * (1.0 + progress * 0.2);
        ring.scale.setScalar(ring.userData.initialScale * (1.0 + progress * 0.08));
      });
      if (progress > 0.3) {
        thread.visible = true;
        threadMaterial.opacity = Math.min(0.8, (progress - 0.3) * 2.5);
        const threadPos = thread.geometry.attributes.position;
        for (let i = 0; i < threadPoints; i++) {
          const t = i / (threadPoints - 1);
          const y = -1.5 + t * 4.5;
          const wave = Math.sin(t * Math.PI * 4 + progress * 5) * 0.15 * (1.0 - t) * (1.0 - progress);
          threadPos.setX(i, wave);
          threadPos.setY(i, y - progress * 8);
        }
        threadPos.needsUpdate = true;
      } else {
        thread.visible = false;
      }
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
    observer.observe(host.current);
    window.addEventListener('resize', resize);
    host.current.addEventListener('pointermove', pointerMove);
    host.current.addEventListener('pointerdown', pointerDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    resize();

    introTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (!reduced) {
      introTimeline
        .to(sphereMaterial.uniforms.uIntroProgress, { value: 1, duration: 1.2, ease: 'power2.out' }, 0)
        .to(glowMaterial.uniforms.uIntroProgress, { value: 1, duration: 1.2, ease: 'power2.out' }, 0)
        .to(ambientMaterial.uniforms.uIntroProgress, { value: 1, duration: 1.4, ease: 'power2.out' }, 0.1)
        .to(rings.map(r => r.scale), { x: 1, y: 1, z: 1, duration: 1.2, stagger: 0.06, ease: 'elastic.out(1, 0.6)' }, 0.2)
        .to(rings.map(r => (r.material as THREE.MeshBasicMaterial)), { opacity: i => i % 2 === 0 ? 0.15 : 0.12, duration: 0.8, stagger: 0.05 }, 0.4);
    } else {
      sphereMaterial.uniforms.uIntroProgress.value = 1;
      glowMaterial.uniforms.uIntroProgress.value = 1;
      ambientMaterial.uniforms.uIntroProgress.value = 1;
      rings.forEach(r => { r.scale.setScalar(1); (r.material as THREE.MeshBasicMaterial).opacity = r.userData.index % 2 === 0 ? 0.15 : 0.12; });
    }

    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const elapsed = clock.getElapsedTime();
      sphereMaterial.uniforms.uTime.value = elapsed;
      glowMaterial.uniforms.uTime.value = elapsed;
      ambientMaterial.uniforms.uTime.value = elapsed;
      sphereMaterial.uniforms.uPointer.value.lerp(pointer, reduced ? 1 : 0.035);
      sphere.rotation.y = elapsed * (reduced ? 0.008 : 0.018);
      sphere.rotation.x = elapsed * (reduced ? 0.004 : 0.009);
      glow.rotation.y = -elapsed * 0.006;
      glow.rotation.x = elapsed * 0.003;
      rings.forEach((ring, i) => {
        ring.rotation.z = elapsed * ring.userData.speed * (i % 2 === 0 ? 1 : -1);
        ring.rotation.x += 0.0002 * (i % 2 === 0 ? 1 : -1);
      });
      ambientParticles.rotation.y = elapsed * 0.003;
      ambientParticles.rotation.x = elapsed * 0.0015;
      camera.position.z = 7 - sphereMaterial.uniforms.uProgress.value * 0.3;
      renderer!.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('scroll', onScroll);
      host.current?.removeEventListener('pointermove', pointerMove);
      host.current?.removeEventListener('pointerdown', pointerDown);
      introTimeline?.kill();
      spherePointsGeometry.dispose(); sphereMaterial.dispose();
      glowGeometry.dispose(); glowMaterial.dispose();
      rings.forEach(r => { r.geometry.dispose(); (r.material as THREE.Material).dispose(); });
      threadGeometry.dispose(); threadMaterial.dispose();
      ambientParticlesGeometry.dispose(); ambientMaterial.dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, []);

  return <div ref={host} className="hero-canvas" aria-hidden="true" />;
}