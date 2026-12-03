import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneContext, SceneController, CreateSceneFn } from '@/animation/engine';

gsap.registerPlugin(ScrollTrigger);

interface PillarData {
  mesh: THREE.Group;
  edges: THREE.LineSegments;
  slices: THREE.LineSegments[];
  baseColor: THREE.Color;
  highlightColor: THREE.Color;
  index: number;
  isHighlighted: boolean;
  targetScale: number;
  targetOpacity: number;
}

export function createPurposeScene(context: SceneContext): SceneController {
  const { scene, camera, clock, config, mouse } = context;

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 760;

  const royalBlue = new THREE.Color(config.colors.royalBlue);
  const wireframeSkyBlue = new THREE.Color(config.colors.wireframeSkyBlue);
  const glowBlue = new THREE.Color(config.colors.glowBlue);
  const glowMint = new THREE.Color(config.colors.mintAccent);

  const pillarGroup = new THREE.Group();
  const pillars: PillarData[] = [];
  const pillarCount = 4;

  const pillarWidth = 0.35;
  const pillarHeight = 3.5;
  const pillarDepth = 0.35;
  const sliceCount = 4;
  const spacing = 2.8;

  for (let i = 0; i < pillarCount; i++) {
    const pillarMesh = new THREE.Group();

    const boxGeometry = new THREE.BoxGeometry(pillarWidth, pillarHeight, pillarDepth);
    const edgesGeometry = new THREE.EdgesGeometry(boxGeometry);
    const edgesMaterial = new THREE.LineBasicMaterial({
      color: wireframeSkyBlue,
      transparent: true,
      opacity: 0.6,
      linewidth: 1,
    });
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    pillarMesh.add(edges);

    const slices: THREE.LineSegments[] = [];
    for (let s = 1; s < sliceCount; s++) {
      const y = -pillarHeight / 2 + (pillarHeight / sliceCount) * s;
      const sliceGeometry = new THREE.PlaneGeometry(pillarWidth * 0.9, pillarDepth * 0.9);
      sliceGeometry.deleteAttribute('uv');
      const sliceEdges = new THREE.EdgesGeometry(sliceGeometry);
      const sliceMaterial = new THREE.LineBasicMaterial({
        color: royalBlue,
        transparent: true,
        opacity: 0.35,
        linewidth: 1,
      });
      const sliceMesh = new THREE.LineSegments(sliceEdges, sliceMaterial);
      sliceMesh.rotation.x = -Math.PI / 2;
      sliceMesh.position.y = y;
      pillarMesh.add(sliceMesh);
      slices.push(sliceMesh);
    }

    const xPos = (i - (pillarCount - 1) / 2) * spacing;
    pillarMesh.position.set(xPos, -pillarHeight / 2 - 2, -6);
    pillarMesh.scale.setScalar(0.01);
    pillarMesh.rotation.y = Math.PI * 0.25;

    pillarGroup.add(pillarMesh);

    pillars.push({
      mesh: pillarMesh,
      edges,
      slices,
      baseColor: wireframeSkyBlue.clone(),
      highlightColor: glowBlue.clone(),
      index: i,
      isHighlighted: false,
      targetScale: 1,
      targetOpacity: 1,
    });
  }

  scene.add(pillarGroup);

  const connectorGroup = new THREE.Group();
  const connectorPoints = pillarCount * 20;
  const connectorGeometry = new THREE.BufferGeometry();
  const connectorPositions = new Float32Array(connectorPoints * 3);
  const connectorColors = new Float32Array(connectorPoints * 3);
  const connectorAlphas = new Float32Array(connectorPoints);

  for (let i = 0; i < connectorPoints; i++) {
    const t = i / (connectorPoints - 1);
    const x = THREE.MathUtils.lerp(-spacing * (pillarCount - 1) / 2, spacing * (pillarCount - 1) / 2, t);
    connectorPositions[i * 3] = x;
    connectorPositions[i * 3 + 1] = 0;
    connectorPositions[i * 3 + 2] = -6;
    connectorColors[i * 3] = royalBlue.r;
    connectorColors[i * 3 + 1] = royalBlue.g;
    connectorColors[i * 3 + 2] = royalBlue.b;
    connectorAlphas[i] = 0;
  }

  connectorGeometry.setAttribute('position', new THREE.BufferAttribute(connectorPositions, 3));
  connectorGeometry.setAttribute('color', new THREE.BufferAttribute(connectorColors, 3));
  connectorGeometry.setAttribute('alpha', new THREE.BufferAttribute(connectorAlphas, 1));
  connectorGeometry.setDrawRange(0, 0);

  const connectorMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    linewidth: 1,
  });

  const connectorLine = new THREE.Line(connectorGeometry, connectorMaterial);
  connectorGroup.add(connectorLine);

  const pulseGeometry = new THREE.SphereGeometry(0.08, 8, 8);
  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: glowMint,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
  connectorGroup.add(pulse);

  scene.add(connectorGroup);

  let entranceProgress = 0;
  let isEntranceComplete = false;
  let connectorDrawProgress = 0;
  let pulseProgress = 0;
  let highlightedIndex = -1;

  const entranceDuration = 1.2;
  let entranceStartTime = clock.getElapsedTime();

  function updateEntrance(_delta: number) {
    const elapsed = clock.getElapsedTime() - entranceStartTime;
    entranceProgress = Math.min(1, elapsed / entranceDuration);

    const eased = 1 - Math.pow(1 - entranceProgress, 3);

    pillars.forEach((pillar, i) => {
      const delay = i * 0.1;
      const pillarProgress = Math.max(0, (eased - delay) / (1 - delay));
      const scaleEased = 1 - Math.pow(1 - pillarProgress, 4);

      pillar.mesh.scale.setScalar(Math.max(0.01, scaleEased));
      pillar.mesh.position.y = THREE.MathUtils.lerp(-pillarHeight / 2 - 2, -pillarHeight / 2, scaleEased);
      pillar.mesh.rotation.y = Math.PI * 0.25 * (1 - scaleEased);

      const opacity = 0.6 * scaleEased;
      (pillar.edges.material as THREE.LineBasicMaterial).opacity = opacity;
      pillar.slices.forEach((slice) => {
        (slice.material as THREE.LineBasicMaterial).opacity = 0.35 * scaleEased;
      });
    });

    if (entranceProgress >= 0.6) {
      connectorDrawProgress = Math.min(1, (entranceProgress - 0.6) / 0.4);
      connectorGeometry.setDrawRange(0, Math.floor(connectorDrawProgress * connectorPoints));
    }

    if (entranceProgress >= 1) {
      isEntranceComplete = true;
    }
  }

  function updateIdle(delta: number) {
    if (isReducedMotion) return;

    const time = clock.getElapsedTime();

    pillars.forEach((pillar, i) => {
      if (!pillar.isHighlighted) {
        pillar.mesh.rotation.y = Math.PI * 0.25 + Math.sin(time * 0.4 + i * 0.8) * 0.05;
        pillar.mesh.position.y = -pillarHeight / 2 + Math.sin(time * 0.6 + i * 1.2) * 0.02;
      }

      const targetScale = pillar.isHighlighted ? 1.08 : 1;
      const targetOpacity = pillar.isHighlighted ? 1 : 0.6;
      pillar.mesh.scale.x += (targetScale - pillar.mesh.scale.x) * 0.08;
      pillar.mesh.scale.y += (targetScale - pillar.mesh.scale.y) * 0.08;
      pillar.mesh.scale.z += (targetScale - pillar.mesh.scale.z) * 0.08;

      const edgeMat = pillar.edges.material as THREE.LineBasicMaterial;
      edgeMat.opacity += (targetOpacity - edgeMat.opacity) * 0.1;
      edgeMat.color.lerp(pillar.isHighlighted ? pillar.highlightColor : pillar.baseColor, 0.1);

      pillar.slices.forEach((slice) => {
        const sliceMat = slice.material as THREE.LineBasicMaterial;
        sliceMat.opacity += ((pillar.isHighlighted ? 0.6 : 0.35) - sliceMat.opacity) * 0.1;
      });
    });

    if (isEntranceComplete) {
      pulseProgress += delta * 0.8;
      if (pulseProgress > 1) pulseProgress = 0;

      const pulseX = THREE.MathUtils.lerp(
        -spacing * (pillarCount - 1) / 2,
        spacing * (pillarCount - 1) / 2,
        pulseProgress
      );
      pulse.position.set(pulseX, 0, -6);
      pulseMaterial.opacity = Math.sin(pulseProgress * Math.PI) * 0.8;
      pulse.scale.setScalar(0.8 + Math.sin(pulseProgress * Math.PI) * 0.4);
    }

    connectorGeometry.attributes.position.needsUpdate = true;
  }

  function updateMobileCycle(_delta: number) {
    if (!isMobile) return;
    if (isReducedMotion) return;

    const time = clock.getElapsedTime();
    const cycleSpeed = 0.15;
    const cycleIndex = Math.floor(time * cycleSpeed) % pillarCount;

    pillars.forEach((pillar, i) => {
      const isActive = i === cycleIndex;
      const targetScale = isActive ? 1.1 : 1;
      const targetOpacity = isActive ? 1 : 0.5;

      pillar.mesh.scale.x += (targetScale - pillar.mesh.scale.x) * 0.05;
      pillar.mesh.scale.y += (targetScale - pillar.mesh.scale.y) * 0.05;
      pillar.mesh.scale.z += (targetScale - pillar.mesh.scale.z) * 0.05;

      const edgeMat = pillar.edges.material as THREE.LineBasicMaterial;
      edgeMat.opacity += (targetOpacity - edgeMat.opacity) * 0.05;
      edgeMat.color.lerp(isActive ? pillar.highlightColor : pillar.baseColor, 0.05);

      pillar.slices.forEach((slice) => {
        const sliceMat = slice.material as THREE.LineBasicMaterial;
        sliceMat.opacity += ((isActive ? 0.7 : 0.3) - sliceMat.opacity) * 0.05;
      });
    });
  }

  const pillarDOMElements: HTMLElement[] = [];

  function setupInteraction() {
    const purposeSection = document.getElementById('purpose');
    if (!purposeSection) return;

    const columnElements = purposeSection.querySelectorAll('.purpose-pillar');
    columnElements.forEach((el, i) => {
      const htmlEl = el as HTMLElement;
      pillarDOMElements[i] = htmlEl;

      htmlEl.addEventListener('mouseenter', () => {
        if (isMobile) return;
        highlightedIndex = i;
        pillars.forEach((p, idx) => {
          p.isHighlighted = idx === i;
        });
      });

      htmlEl.addEventListener('mouseleave', () => {
        if (isMobile) return;
        highlightedIndex = -1;
        pillars.forEach((p) => {
          p.isHighlighted = false;
        });
      });
    });

    const artWrap = purposeSection.querySelector('.purpose-art-wrap');
    if (artWrap) {
      const placeholder = artWrap.querySelector('[data-animation-id="purpose"]');
      if (placeholder) {
        const rect = placeholder.getBoundingClientRect();
        const handleMove = (e: Event) => {
          if (isMobile) return;
          const me = e as MouseEvent;
          const relX = me.clientX - rect.left;
          const pillarWidth = rect.width / pillarCount;
          const index = Math.floor(relX / pillarWidth);
          if (index >= 0 && index < pillarCount && index !== highlightedIndex) {
            highlightedIndex = index;
            pillars.forEach((p, idx) => {
              p.isHighlighted = idx === index;
            });
          }
        };
        const handleLeave = () => {
          if (isMobile) return;
          highlightedIndex = -1;
          pillars.forEach((p) => {
            p.isHighlighted = false;
          });
        };
        placeholder.addEventListener('mousemove', handleMove);
        placeholder.addEventListener('mouseleave', handleLeave);
      }
    }
  }

  const scrollTrigger = ScrollTrigger.create({
    trigger: '#purpose',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      if (self.isActive && !entranceStartTime) {
        entranceStartTime = clock.getElapsedTime();
      }
    },
    onUpdate: (self) => {
      if (!isMobile && !isReducedMotion) {
        const progress = self.progress;
        if (progress > 0.2 && progress < 0.8) {
          camera.position.x += (mouse.x * 0.15 - camera.position.x) * 0.02;
        }
      }
    },
  });

  function onResize(width: number, height: number) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function update(delta: number) {
    if (!isEntranceComplete) {
      updateEntrance(delta);
    } else {
      updateIdle(delta);
      updateMobileCycle(delta);
    }
  }

  function dispose() {
    scrollTrigger.kill();
    pillarGroup.clear();
    connectorGroup.clear();
    scene.remove(pillarGroup);
    scene.remove(connectorGroup);

    pillars.forEach((pillar) => {
      pillar.edges.geometry.dispose();
      (pillar.edges.material as THREE.Material).dispose();
      pillar.slices.forEach((slice) => {
        slice.geometry.dispose();
        (slice.material as THREE.Material).dispose();
      });
    });
    connectorGeometry.dispose();
    connectorMaterial.dispose();
    pulseGeometry.dispose();
    pulseMaterial.dispose();
  }

  setTimeout(setupInteraction, 100);

  return { update, dispose, onResize };
}

export const purposeSceneFn: CreateSceneFn = createPurposeScene;