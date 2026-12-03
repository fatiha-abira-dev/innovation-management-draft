import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneContext, SceneController, CreateSceneFn } from '@/animation/engine';
import { getParticleCount } from '@/animation/config';

gsap.registerPlugin(ScrollTrigger);

export function createHeroScene(context: SceneContext): SceneController {
  const { scene, camera, clock, config, mouse } = context;

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wireframeBlue = new THREE.Color(config.colors.wireframeSkyBlue);
  const glowBlue = new THREE.Color(config.colors.glowBlue);
  const glowMint = new THREE.Color(config.colors.glowMint);

  const tunnelFrames = 14;
  const frameDepth = 2.5;
  const totalDepth = tunnelFrames * frameDepth;
  const initialFrameSize = 6;
  const twistPerFrame = 0.08;

  const tunnelGroup = new THREE.Group();
  const frameMeshes: THREE.Mesh[] = [];
  const frameMaterials: THREE.MeshBasicMaterial[] = [];

  for (let i = 0; i < tunnelFrames; i++) {
    const progress = i / (tunnelFrames - 1);
    const size = initialFrameSize * (1 - progress * 0.6);
    const geometry = new THREE.PlaneGeometry(size, size, 1, 1);
    geometry.deleteAttribute('uv');

    const edges = new THREE.EdgesGeometry(geometry);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', edges.getAttribute('position')!);
    lineGeometry.setDrawRange(0, 0);

    const material = new THREE.MeshBasicMaterial({
      color: wireframeBlue,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(lineGeometry, material);
    mesh.position.z = -i * frameDepth;
    mesh.rotation.z = i * twistPerFrame;
    mesh.userData = { index: i, baseRotationZ: i * twistPerFrame, baseOpacity: 0.8 };
    tunnelGroup.add(mesh);
    frameMeshes.push(mesh);
    frameMaterials.push(material);
  }

  scene.add(tunnelGroup);

  const waveRibbons = 8;
  const wavePoints = 120;
  const waveGroup = new THREE.Group();
  const waveMeshes: THREE.Line[] = [];
  const waveBaseData: { phase: number; amplitude: number; frequency: number; speed: number; color: THREE.Color; baseOpacity: number }[] = [];

  for (let i = 0; i < waveRibbons; i++) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(wavePoints * 3);
    const colors = new Float32Array(wavePoints * 3);

    const progress = i / (waveRibbons - 1);
    const amplitude = 0.8 + progress * 1.2;
    const frequency = 0.5 + progress * 0.8;
    const speed = 0.15 + progress * 0.1;
    const phase = progress * Math.PI * 2;
    const color = progress < 0.5
      ? new THREE.Color().lerpColors(glowBlue, glowMint, progress * 2)
      : new THREE.Color().lerpColors(glowMint, glowBlue, (progress - 0.5) * 2);
    const opacity = 0.12 + progress * 0.08;

    for (let j = 0; j < wavePoints; j++) {
      const t = j / (wavePoints - 1);
      const z = -t * totalDepth * 1.2;
      const x = Math.sin(t * Math.PI * 4 + phase) * amplitude;
      const y = Math.cos(t * Math.PI * 3 + phase) * amplitude * 0.6;

      positions[j * 3] = x;
      positions[j * 3 + 1] = y;
      positions[j * 3 + 2] = z;

      colors[j * 3] = color.r;
      colors[j * 3 + 1] = color.g;
      colors[j * 3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      linewidth: 1,
    });

    const line = new THREE.Line(geometry, material);
    line.userData = { phase, amplitude, frequency, speed, baseOpacity: opacity };
    waveGroup.add(line);
    waveMeshes.push(line);
    waveBaseData.push({ phase, amplitude, frequency, speed, color, baseOpacity: opacity });
  }

  scene.add(waveGroup);

  const ambientParticles = getParticleCount('ambient');
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(ambientParticles * 3);
  const particleSizes = new Float32Array(ambientParticles);
  const particleAlphas = new Float32Array(ambientParticles);
  const particleSpeeds = new Float32Array(ambientParticles);

  for (let i = 0; i < ambientParticles; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 12 + Math.random() * 8;
    particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    particlePositions[i * 3 + 2] = -Math.random() * totalDepth * 1.5;
    particleSizes[i] = 0.5 + Math.random() * 1.5;
    particleAlphas[i] = 0.1 + Math.random() * 0.3;
    particleSpeeds[i] = 0.05 + Math.random() * 0.15;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
  particleGeometry.setAttribute('alpha', new THREE.BufferAttribute(particleAlphas, 1));

  const particleMaterial = new THREE.PointsMaterial({
    color: wireframeBlue,
    size: 1,
    transparent: true,
    opacity: 1,
    vertexColors: false,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  let introProgress = 0;
  let isIntroComplete = false;
  let targetCameraZ = config.camera.hero.startZ as number;
  let currentCameraZ = config.camera.hero.startZ as number;
  let tunnelOpacity = 1;
  let waveOpacity = 1;

  const introDuration = 2.0;
  const introStartTime = clock.getElapsedTime();

  function updateIntro(_delta: number) {
    const elapsed = clock.getElapsedTime() - introStartTime;
    introProgress = Math.min(1, elapsed / introDuration);

    const easedProgress = 1 - Math.pow(1 - introProgress, 4);

    frameMeshes.forEach((mesh, i) => {
      const frameProgress = Math.max(0, (easedProgress - i * 0.05) / (1 - i * 0.05));
      const drawCount = Math.floor(frameProgress * (mesh.geometry.getAttribute('position').count / 3) * 3);
      mesh.geometry.setDrawRange(0, Math.max(0, drawCount));
      (mesh.material as THREE.MeshBasicMaterial).opacity = mesh.userData.baseOpacity * easedProgress;
    });

    waveMeshes.forEach((line, i) => {
      const delay = i * 0.1;
      const frameProgress = Math.max(0, (easedProgress - delay) / (1 - delay));
      (line.material as THREE.LineBasicMaterial).opacity = waveBaseData[i].baseOpacity * frameProgress;
    });

    particleMaterial.opacity = easedProgress * 0.4;

    if (introProgress >= 1) {
      isIntroComplete = true;
    }
  }

  function updateTunnel(delta: number) {
    if (isReducedMotion) return;

    const time = clock.getElapsedTime();

    frameMeshes.forEach((mesh, i) => {
      const breath = Math.sin(time * 0.8 + i * 0.3) * 0.003;
      mesh.scale.setScalar(1 + breath);
      mesh.rotation.z = mesh.userData.baseRotationZ + Math.sin(time * 0.3 + i * 0.2) * 0.008;
      mesh.position.z = -i * frameDepth + Math.sin(time * 0.5 + i * 0.4) * 0.02;
    });

    waveMeshes.forEach((line, i) => {
      const data = waveBaseData[i];
      const positions = line.geometry.getAttribute('position').array as Float32Array;
      for (let j = 0; j < wavePoints; j++) {
        const t = j / (wavePoints - 1);
        positions[j * 3] = Math.sin(t * Math.PI * 4 + data.phase + time * data.speed) * data.amplitude;
        positions[j * 3 + 1] = Math.cos(t * Math.PI * 3 + data.phase + time * data.speed * 0.7) * data.amplitude * 0.6;
      }
      line.geometry.attributes.position.needsUpdate = true;
    });

    const particlePositions = particles.geometry.getAttribute('position').array as Float32Array;
    for (let i = 0; i < ambientParticles; i++) {
      particlePositions[i * 3 + 2] += particleSpeeds[i] * delta * 10;
      if (particlePositions[i * 3 + 2] > 5) {
        particlePositions[i * 3 + 2] = -totalDepth * 1.5;
        particlePositions[i * 3] = (Math.random() - 0.5) * 20;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      }
    }
    particles.geometry.attributes.position.needsUpdate = true;
  }

  function updateCamera(_delta: number) {
    if (isReducedMotion) return;

    const mouseX = mouse.x * 0.3;
    const mouseY = mouse.y * 0.3;

    camera.position.x += (mouseX - camera.position.x) * 0.02;
    camera.position.y += (mouseY - camera.position.y) * 0.02;

    currentCameraZ += (targetCameraZ - currentCameraZ) * 0.05;
    camera.position.z = currentCameraZ;
  }

  const scrollTrigger = ScrollTrigger.create({
    trigger: '#top',
    start: 'top top',
    end: 'bottom top',
    scrub: 0.5,
    onUpdate: (self) => {
      const progress = self.progress;

      if (!isReducedMotion) {
        targetCameraZ = THREE.MathUtils.lerp(config.camera.hero.startZ as number, -totalDepth * 0.6, progress);
        tunnelOpacity = 1 - progress * 1.2;
        waveOpacity = 1 - progress * 1.2;

        frameMeshes.forEach((mesh) => {
          (mesh.material as THREE.MeshBasicMaterial).opacity = mesh.userData.baseOpacity * Math.max(0, tunnelOpacity);
        });
        waveMeshes.forEach((line, i) => {
          (line.material as THREE.LineBasicMaterial).opacity = waveBaseData[i].baseOpacity * Math.max(0, waveOpacity);
        });
        particleMaterial.opacity = 0.4 * Math.max(0, tunnelOpacity);

        const fadeStart = 0.6;
        if (progress > fadeStart) {
          const fadeProgress = (progress - fadeStart) / (1 - fadeStart);
          tunnelGroup.position.z = THREE.MathUtils.lerp(0, totalDepth * 0.3, fadeProgress);
        }
      }
    },
  });

  function onResize(width: number, height: number) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function update(delta: number) {
    if (!isIntroComplete) {
      updateIntro(delta);
    } else {
      updateTunnel(delta);
    }
    updateCamera(delta);
  }

  function dispose() {
    scrollTrigger.kill();
    tunnelGroup.clear();
    waveGroup.clear();
    scene.remove(tunnelGroup);
    scene.remove(waveGroup);
    scene.remove(particles);

    frameMaterials.forEach((m) => m.dispose());
    waveMeshes.forEach((line) => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    });
    particles.geometry.dispose();
    particleMaterial.dispose();
  }

  return { update, dispose, onResize };
}

export const heroSceneFn: CreateSceneFn = createHeroScene;