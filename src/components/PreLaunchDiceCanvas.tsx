import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type CountdownMood = 'prize' | 'dice-blue' | 'dice-purple' | 'dice-red';

interface PreLaunchDiceCanvasProps {
  mood: CountdownMood;
}

interface DiceOrbitConfig {
  group: THREE.Group;
  basePos: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  floatAmp: number;
  floatFreq: number;
  floatPhase: number;
  parallaxFactor: number;
  isHero: boolean;
}

const MOOD_LIGHT_CONFIGS: Record<
  CountdownMood,
  { keyColor: number; rimColor: number; fillColor: number; groundColor: number }
> = {
  prize: {
    keyColor: 0xf4f6ff,
    rimColor: 0x6f7dff,
    fillColor: 0x7b56b3,
    groundColor: 0x26121b,
  },
  'dice-blue': {
    keyColor: 0xf0f6ff,
    rimColor: 0x4f84eb,
    fillColor: 0x3b63b8,
    groundColor: 0x0c1736,
  },
  'dice-purple': {
    keyColor: 0xf7f2ff,
    rimColor: 0x9b6be8,
    fillColor: 0x7952b3,
    groundColor: 0x1d1132,
  },
  'dice-red': {
    keyColor: 0xfff3f5,
    rimColor: 0xc2546a,
    fillColor: 0x873244,
    groundColor: 0x290b12,
  },
};

const FACE_PIP_COORDS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-0.23, 0.23],
    [0.23, -0.23],
  ],
  3: [
    [-0.24, 0.24],
    [0, 0],
    [0.24, -0.24],
  ],
  4: [
    [-0.23, 0.23],
    [0.23, 0.23],
    [-0.23, -0.23],
    [0.23, -0.23],
  ],
  5: [
    [-0.24, 0.24],
    [0.24, 0.24],
    [0, 0],
    [-0.24, -0.24],
    [0.24, -0.24],
  ],
  6: [
    [-0.23, 0.25],
    [0.23, 0.25],
    [-0.23, 0],
    [0.23, 0],
    [-0.23, -0.25],
    [0.23, -0.25],
  ],
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function addFacePips(
  parent: THREE.Group,
  pipGeo: THREE.BufferGeometry,
  pipMat: THREE.Material,
  value: number,
  normalAxis: 'x' | 'y' | 'z',
  sign: 1 | -1
) {
  const coords = FACE_PIP_COORDS[value] || FACE_PIP_COORDS[1];
  const offset = 0.494;
  coords.forEach(([u, v]) => {
    const pip = new THREE.Mesh(pipGeo, pipMat);
    if (normalAxis === 'z') {
      pip.position.set(u, v, sign * offset);
      pip.rotation.x = Math.PI / 2;
    } else if (normalAxis === 'y') {
      pip.position.set(u, sign * offset, v);
    } else {
      pip.position.set(sign * offset, v, u);
      pip.rotation.z = Math.PI / 2;
    }
    parent.add(pip);
  });
}

function createCrystalDieGroup(
  outerGeo: THREE.BufferGeometry,
  innerGeo: THREE.BufferGeometry,
  pipGeo: THREE.BufferGeometry,
  crystalMat: THREE.Material,
  innerMat: THREE.Material,
  pipMat: THREE.Material,
  scale: number
): THREE.Group {
  const group = new THREE.Group();

  const innerPrism = new THREE.Mesh(innerGeo, innerMat);
  innerPrism.renderOrder = 1;
  group.add(innerPrism);

  const outerBody = new THREE.Mesh(outerGeo, crystalMat);
  outerBody.renderOrder = 2;
  group.add(outerBody);

  // Opposite faces sum to 7: (+Z:1, -Z:6), (+Y:2, -Y:5), (+X:3, -X:4)
  addFacePips(group, pipGeo, pipMat, 1, 'z', 1);
  addFacePips(group, pipGeo, pipMat, 6, 'z', -1);
  addFacePips(group, pipGeo, pipMat, 2, 'y', 1);
  addFacePips(group, pipGeo, pipMat, 5, 'y', -1);
  addFacePips(group, pipGeo, pipMat, 3, 'x', 1);
  addFacePips(group, pipGeo, pipMat, 4, 'x', -1);

  group.scale.setScalar(scale);
  return group;
}

const _targetKeyColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetFillColor = new THREE.Color();
const _targetGroundColor = new THREE.Color();

export function PreLaunchDiceCanvas({ mood }: PreLaunchDiceCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<CountdownMood>(mood);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    const updateCameraForAspect = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      if (aspect < 0.75) {
        camera.fov = 52;
        camera.position.set(0, 0, 12.6);
      } else if (aspect < 1.1) {
        camera.fov = 46;
        camera.position.set(0, 0, 10.6);
      } else {
        camera.fov = 42;
        camera.position.set(0, 0, 9.2);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraForAspect(width, height);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const initialMood = MOOD_LIGHT_CONFIGS[moodRef.current];
    const hemiLight = new THREE.HemisphereLight(
      initialMood.fillColor,
      initialMood.groundColor,
      1.15
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, 2.2);
    keyLight.position.set(5.5, 6.5, 7.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimColor, 1.85);
    rimLight.position.set(-6.0, -3.5, -5.0);
    scene.add(rimLight);

    const sparkleLight = new THREE.PointLight(0xffffff, 2.4, 24);
    sparkleLight.position.set(-2.5, 4.2, 5.5);
    scene.add(sparkleLight);

    // Shared geometries for colorless clear rounded crystal dice
    const outerGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.17);
    const innerGeo = new RoundedBoxGeometry(0.74, 0.74, 0.74, 2, 0.1);
    const pipGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.02, 16);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xeff3fb,
      metalness: 0.06,
      roughness: 0.09,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.36,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      envMapIntensity: 1.7,
      depthWrite: false,
    });

    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.1 : 0.06,
      depthWrite: false,
    });

    const pipMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6fc,
      roughness: 0.32,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.68 : 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const diceRoot = new THREE.Group();
    scene.add(diceRoot);

    const diceConfigs: DiceOrbitConfig[] = [];

    // 1. Hero central crystal die positioned behind the upper edge of the countdown box & bridging NEW WEBSITE / SOON
    const heroDie = createCrystalDieGroup(
      outerGeo,
      innerGeo,
      pipGeo,
      crystalMat,
      innerMat,
      pipMat,
      2.38
    );
    const heroBasePos = new THREE.Vector3(0.08, 0.12, 1.35);
    heroDie.position.copy(heroBasePos);
    heroDie.rotation.set(0.32, -1.25, 0.22);
    diceRoot.add(heroDie);
    diceConfigs.push({
      group: heroDie,
      basePos: heroBasePos,
      rotSpeed: new THREE.Vector3(0.1, 0.16, 0.06),
      floatAmp: 0.16,
      floatFreq: 0.6,
      floatPhase: 0.2,
      parallaxFactor: 0.42,
      isHero: true,
    });

    // 25 distributed smaller & medium colorless crystal dice (total 26 dice)
    const secondarySpecs: Array<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      speed: [number, number, number];
    }> = [
      // Cluster framing hero & behind NEW WEBSITE / bottom-right corner like reference
      { pos: [-1.72, 1.05, -0.45], scale: 1.34, rot: [0.45, 0.55, 0.22], speed: [0.12, 0.14, -0.08] },
      { pos: [1.18, -0.82, 1.65], scale: 1.26, rot: [-0.35, 0.85, 0.38], speed: [-0.11, 0.15, 0.09] },
      // Outer crisp floating crystal dice across cosmic canvas
      { pos: [-5.4, 2.55, -0.35], scale: 0.78, rot: [0.6, 0.4, 0.2], speed: [0.18, 0.14, -0.1] },
      { pos: [-3.25, 1.68, -0.85], scale: 0.86, rot: [-0.4, 0.9, 0.3], speed: [-0.15, 0.2, 0.11] },
      { pos: [4.55, 1.25, -0.8], scale: 0.68, rot: [0.3, -0.7, 0.5], speed: [0.12, -0.17, 0.14] },
      { pos: [5.95, 2.75, -0.6], scale: 0.58, rot: [0.9, 0.2, -0.4], speed: [-0.14, -0.16, 0.18] },
      { pos: [-3.15, -2.55, 0.25], scale: 0.82, rot: [0.2, 0.5, 0.8], speed: [0.22, 0.18, -0.15] },
      { pos: [4.35, -1.85, -0.25], scale: 0.78, rot: [-0.5, 0.3, 0.7], speed: [-0.2, 0.16, 0.13] },
      { pos: [-5.8, -0.25, -2.1], scale: 0.54, rot: [1.1, -0.3, 0.4], speed: [0.16, -0.22, 0.09] },
      { pos: [5.65, -0.65, -2.0], scale: 0.48, rot: [-0.8, 0.6, -0.3], speed: [-0.18, 0.19, -0.12] },
      { pos: [-3.3, -0.85, -1.7], scale: 0.72, rot: [0.4, 1.0, -0.2], speed: [0.25, -0.14, 0.19] },
      { pos: [2.35, -2.35, -1.5], scale: 0.52, rot: [-0.3, -0.8, 0.6], speed: [-0.22, 0.21, -0.14] },
      { pos: [0.65, 2.38, -2.6], scale: 0.44, rot: [0.7, 0.2, 1.1], speed: [0.15, 0.25, 0.1] },
      { pos: [-0.85, 2.95, -3.2], scale: 0.38, rot: [-0.6, 0.8, -0.9], speed: [-0.19, -0.2, 0.17] },
      { pos: [1.05, 1.38, -3.4], scale: 0.36, rot: [0.2, -1.1, 0.5], speed: [0.21, -0.18, -0.16] },
      { pos: [3.2, -0.2, -3.1], scale: 0.44, rot: [1.0, 0.4, -0.5], speed: [-0.24, 0.15, 0.2] },
      { pos: [-1.8, -2.05, -2.8], scale: 0.42, rot: [-0.9, 0.5, 0.8], speed: [0.26, 0.22, -0.12] },
      { pos: [-6.1, -2.4, -3.1], scale: 0.48, rot: [0.5, -0.9, 0.4], speed: [-0.21, 0.24, 0.16] },
      { pos: [6.2, -2.3, -3.2], scale: 0.46, rot: [0.8, 0.7, -0.6], speed: [0.2, -0.26, 0.14] },
      { pos: [-2.45, 2.8, -4.1], scale: 0.38, rot: [-0.7, -0.4, 0.9], speed: [-0.25, 0.2, -0.18] },
      { pos: [2.5, 2.75, -4.0], scale: 0.4, rot: [0.6, 0.9, -0.3], speed: [0.16, 0.22, -0.14] },
      { pos: [-4.6, 0.9, -3.8], scale: 0.36, rot: [1.2, -0.2, 0.7], speed: [-0.18, 0.27, 0.11] },
      { pos: [4.85, -0.25, -4.1], scale: 0.34, rot: [-0.4, 1.1, -0.8], speed: [0.23, -0.21, 0.15] },
      { pos: [-0.65, -2.85, -3.6], scale: 0.4, rot: [0.3, 0.6, 0.9], speed: [0.28, 0.19, -0.2] },
      { pos: [1.85, 0.15, -4.8], scale: 0.32, rot: [-0.8, 0.3, -0.7], speed: [-0.24, -0.23, 0.18] },
    ];

    secondarySpecs.forEach((spec, idx) => {
      const die = createCrystalDieGroup(
        outerGeo,
        innerGeo,
        pipGeo,
        crystalMat,
        innerMat,
        pipMat,
        spec.scale
      );
      const basePos = new THREE.Vector3(...spec.pos);
      die.position.copy(basePos);
      die.rotation.set(...spec.rot);
      diceRoot.add(die);
      diceConfigs.push({
        group: die,
        basePos,
        rotSpeed: new THREE.Vector3(...spec.speed),
        floatAmp: 0.12 + (idx % 4) * 0.035,
        floatFreq: 0.55 + (idx % 5) * 0.11,
        floatPhase: idx * 0.73,
        parallaxFactor: 0.18 + (spec.pos[2] + 5.5) * 0.045,
        isHero: false,
      });
    });

    // Subtle colorless space stardust particles
    const particleCount = 150;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 19;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = -7.5 + Math.random() * 9.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xeaf0ff,
      size: 0.042,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(particleGeo, particleMat);
    scene.add(dustPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateCameraForAspect(w, h);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    let disposed = false;
    let contextLost = false;
    let frameId = 0;
    let elapsedTime = 0;
    let lastTime = performance.now();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsedTime += dt;
      }

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.8, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.8, dt);

      // Smoothly transition studio atmosphere tint based on active theme swatch
      const moodSpec = MOOD_LIGHT_CONFIGS[moodRef.current];
      _targetKeyColor.setHex(moodSpec.keyColor);
      _targetRimColor.setHex(moodSpec.rimColor);
      _targetFillColor.setHex(moodSpec.fillColor);
      _targetGroundColor.setHex(moodSpec.groundColor);
      keyLight.color.lerp(_targetKeyColor, Math.min(1, dt * 4));
      rimLight.color.lerp(_targetRimColor, Math.min(1, dt * 4));
      hemiLight.color.lerp(_targetFillColor, Math.min(1, dt * 4));
      hemiLight.groundColor.lerp(_targetGroundColor, Math.min(1, dt * 4));

      for (let i = 0; i < diceConfigs.length; i++) {
        const d = diceConfigs[i];
        if (!prefersReducedMotion) {
          d.group.rotation.x += d.rotSpeed.x * dt;
          d.group.rotation.y += d.rotSpeed.y * dt;
          d.group.rotation.z += d.rotSpeed.z * dt;
        }
        const floatY = Math.sin(elapsedTime * d.floatFreq + d.floatPhase) * d.floatAmp;
        const floatX = Math.cos(elapsedTime * (d.floatFreq * 0.7) + d.floatPhase) * (d.floatAmp * 0.35);
        d.group.position.set(
          d.basePos.x + floatX + smoothPointerX * d.parallaxFactor * 0.65,
          d.basePos.y + floatY + smoothPointerY * d.parallaxFactor * 0.5,
          d.basePos.z
        );
      }

      diceRoot.rotation.y = smoothPointerX * 0.045;
      diceRoot.rotation.x = -smoothPointerY * 0.035;
      if (!prefersReducedMotion) {
        dustPoints.rotation.y = elapsedTime * 0.015;
      }

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      outerGeo.dispose();
      innerGeo.dispose();
      pipGeo.dispose();
      particleGeo.dispose();
      crystalMat.dispose();
      innerMat.dispose();
      pipMat.dispose();
      particleMat.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-70"
      >
        <div className="absolute top-[18%] left-[12%] w-20 h-20 rounded-2xl border border-white/25 bg-white/[0.04] rotate-12" />
        <div className="absolute top-[22%] right-[14%] w-24 h-24 rounded-3xl border border-white/30 bg-white/[0.05] -rotate-12" />
        <div className="absolute bottom-[20%] left-[20%] w-16 h-16 rounded-2xl border border-white/20 bg-white/[0.03] rotate-45" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    />
  );
}
