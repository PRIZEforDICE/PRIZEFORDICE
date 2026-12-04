import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type CountdownMood = 'prize' | 'dice-blue' | 'dice-purple' | 'dice-red';

interface PreLaunchDiceCanvasProps {
  mood: CountdownMood;
}

interface SecondaryDieSpec {
  basePos: THREE.Vector3;
  scale: number;
  rot: THREE.Euler;
  rotSpeed: THREE.Vector3;
  floatAmp: number;
  floatFreq: number;
  floatPhase: number;
  parallaxFactor: number;
}

const MOOD_LIGHT_CONFIGS: Record<
  CountdownMood,
  {
    keyColor: number;
    rimColor: number;
    fillColor: number;
    groundColor: number;
    bodyTint: number;
    accentLightColor: number;
  }
> = {
  prize: {
    keyColor: 0xf4f6fc,
    rimColor: 0x7c86b8,
    fillColor: 0x757b96,
    groundColor: 0x26141d,
    bodyTint: 0x5c606d,
    accentLightColor: 0xdce2f5,
  },
  'dice-blue': {
    keyColor: 0xf0f6ff,
    rimColor: 0x4f8ef7,
    fillColor: 0x4b74bd,
    groundColor: 0x0e1c42,
    bodyTint: 0x4c5e7d,
    accentLightColor: 0xcfe2ff,
  },
  'dice-purple': {
    keyColor: 0xf6f1ff,
    rimColor: 0xa274f2,
    fillColor: 0x7957b8,
    groundColor: 0x1e1136,
    bodyTint: 0x5d5376,
    accentLightColor: 0xe6d8ff,
  },
  'dice-red': {
    keyColor: 0xfff2f4,
    rimColor: 0xd95870,
    fillColor: 0x944252,
    groundColor: 0x2c0d16,
    bodyTint: 0x6b5059,
    accentLightColor: 0xffd9e1,
  },
};

// Standard right-handed die pip layout (opposite faces sum to 7)
const FACE_SPECS: Array<{
  value: number;
  axis: 'x' | 'y' | 'z';
  sign: 1 | -1;
}> = [
  { value: 1, axis: 'z', sign: 1 },
  { value: 6, axis: 'z', sign: -1 },
  { value: 2, axis: 'y', sign: 1 },
  { value: 5, axis: 'y', sign: -1 },
  { value: 3, axis: 'x', sign: 1 },
  { value: 4, axis: 'x', sign: -1 },
];

const FACE_PIP_COORDS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-0.235, 0.235],
    [0.235, -0.235],
  ],
  3: [
    [-0.24, 0.24],
    [0, 0],
    [0.24, -0.24],
  ],
  4: [
    [-0.235, 0.235],
    [0.235, 0.235],
    [-0.235, -0.235],
    [0.235, -0.235],
  ],
  5: [
    [-0.24, 0.24],
    [0.24, 0.24],
    [0, 0],
    [-0.24, -0.24],
    [0.24, -0.24],
  ],
  6: [
    [-0.228, 0.252],
    [0.228, 0.252],
    [-0.228, 0],
    [0.228, 0],
    [-0.228, -0.252],
    [0.228, -0.252],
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

/**
 * Builds crisp flush-mounted circular pip inlays seated cleanly slightly proud of the outer shell
 * so solid satin charcoal dice show sharp, unmistakable white pips at every angle (just like the reference design).
 */
function buildMergedDiePipGeometries(
  latheSegments: number,
  discSegments: number
): {
  socketsGeo: THREE.BufferGeometry;
  inlaysGeo: THREE.BufferGeometry;
} {
  const socketProfile = [
    new THREE.Vector2(0.088, 0.002),
    new THREE.Vector2(0.084, -0.004),
    new THREE.Vector2(0.072, -0.01),
    new THREE.Vector2(0.0, -0.012),
  ];
  const baseSocketGeo = new THREE.LatheGeometry(socketProfile, latheSegments);
  const baseInlayGeo = new THREE.CylinderGeometry(0.074, 0.076, 0.014, discSegments, 1);

  const socketParts: THREE.BufferGeometry[] = [];
  const inlayParts: THREE.BufferGeometry[] = [];

  const faceOffset = 0.499;
  const inlayOffset = 0.501;
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const mat = new THREE.Matrix4();

  for (const face of FACE_SPECS) {
    const coords = FACE_PIP_COORDS[face.value];
    const pipScale = face.value === 1 ? 1.15 : 1.0;

    if (face.axis === 'y') {
      euler.set(face.sign === 1 ? 0 : Math.PI, 0, 0);
    } else if (face.axis === 'z') {
      euler.set(face.sign === 1 ? Math.PI / 2 : -Math.PI / 2, 0, 0);
    } else {
      euler.set(0, 0, face.sign === 1 ? -Math.PI / 2 : Math.PI / 2);
    }
    quat.setFromEuler(euler);
    scl.set(pipScale, pipScale, pipScale);

    for (const [u, v] of coords) {
      if (face.axis === 'y') {
        pos.set(u, face.sign * faceOffset, v);
      } else if (face.axis === 'z') {
        pos.set(u, v, face.sign * faceOffset);
      } else {
        pos.set(face.sign * faceOffset, v, u);
      }
      mat.compose(pos, quat, scl);
      const sClone = baseSocketGeo.clone();
      sClone.applyMatrix4(mat);
      socketParts.push(sClone);

      if (face.axis === 'y') {
        pos.set(u, face.sign * inlayOffset, v);
      } else if (face.axis === 'z') {
        pos.set(u, v, face.sign * inlayOffset);
      } else {
        pos.set(face.sign * inlayOffset, v, u);
      }
      mat.compose(pos, quat, scl);
      const iClone = baseInlayGeo.clone();
      iClone.applyMatrix4(mat);
      inlayParts.push(iClone);
    }
  }

  const socketsGeo = mergeGeometries(socketParts, false);
  const inlaysGeo = mergeGeometries(inlayParts, false);

  baseSocketGeo.dispose();
  baseInlayGeo.dispose();
  socketParts.forEach((g) => g.dispose());
  inlayParts.forEach((g) => g.dispose());

  socketsGeo.computeBoundingSphere();
  inlaysGeo.computeBoundingSphere();

  return { socketsGeo, inlaysGeo };
}

const _targetKeyColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetFillColor = new THREE.Color();
const _targetGroundColor = new THREE.Color();
const _targetBodyTint = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _dummy = new THREE.Object3D();

export const PreLaunchDiceCanvas = memo(function PreLaunchDiceCanvas({
  mood,
}: PreLaunchDiceCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<CountdownMood>(mood);
  const moodTransitionRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (moodRef.current !== mood) {
      moodRef.current = mood;
      moodTransitionRef.current = 1.6;
    }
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
        stencil: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 60);
    const updateCameraForAspect = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      if (aspect < 0.72) {
        camera.fov = 52;
        camera.position.set(0, -0.15, 13.4);
      } else if (aspect < 1.1) {
        camera.fov = 46;
        camera.position.set(0, -0.05, 11.0);
      } else {
        camera.fov = 42;
        camera.position.set(0, 0, 9.4);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraForAspect(width, height);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.045);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const initialMood = MOOD_LIGHT_CONFIGS[moodRef.current];
    const hemiLight = new THREE.HemisphereLight(
      initialMood.fillColor,
      initialMood.groundColor,
      1.35
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, 2.45);
    keyLight.position.set(4.5, 6.2, 7.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimColor, 1.9);
    rimLight.position.set(-5.8, -3.2, -4.8);
    scene.add(rimLight);

    const softSideLight = new THREE.DirectionalLight(initialMood.accentLightColor, 1.35);
    softSideLight.position.set(-6.0, 2.8, 5.8);
    scene.add(softSideLight);

    const sparkleLight = new THREE.PointLight(0xffffff, 1.9, 26);
    sparkleLight.position.set(-2.2, 4.2, 6.0);
    scene.add(sparkleLight);

    // Tier 1: Hero & Ghost Foreground Dice
    const heroBoxGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.165);
    const { socketsGeo: heroSocketsGeo, inlaysGeo: heroInlaysGeo } = buildMergedDiePipGeometries(
      18,
      20
    );

    // Tier 2: Background scattered dice
    const instBoxGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.165);
    const { socketsGeo: instSocketsGeo, inlaysGeo: instInlaysGeo } = buildMergedDiePipGeometries(
      10,
      12
    );

    // Smooth satin charcoal-slate die body matching the reference screenshot
    const heroBodyMat = new THREE.MeshPhysicalMaterial({
      color: initialMood.bodyTint,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.42,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.15,
    });

    const instBodyMat = new THREE.MeshStandardMaterial({
      color: initialMood.bodyTint,
      roughness: 0.38,
      metalness: 0.14,
      envMapIntensity: 1.05,
    });

    // Translucent smoky-glass accent die overlapping the upper-right edge of countdown card
    const ghostBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x707585,
      roughness: 0.22,
      metalness: 0.08,
      transparent: true,
      opacity: 0.56,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      depthWrite: false,
    });

    const pipSocketMat = new THREE.MeshStandardMaterial({
      color: 0x222530,
      roughness: 0.55,
      metalness: 0.2,
    });

    // Crisp opaque ivory-white pips so every dot reads unmistakably
    const pipInlayMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6fa,
      emissive: 0xdce2f0,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.05,
    });

    const diceRoot = new THREE.Group();
    scene.add(diceRoot);

    // 1. Centerpiece Hero Charcoal Die (above center-top of the countdown box, showing 2 pips clearly)
    const heroGroup = new THREE.Group();
    const heroBasePos = new THREE.Vector3(0.14, 0.34, 1.38);
    const heroRotSpeed = new THREE.Vector3(0.08, 0.13, 0.05);
    heroGroup.position.copy(heroBasePos);
    heroGroup.rotation.set(1.26, -0.34, 0.24);
    heroGroup.scale.setScalar(2.48);

    const heroBody = new THREE.Mesh(heroBoxGeo, heroBodyMat);
    const heroSockets = new THREE.Mesh(heroSocketsGeo, pipSocketMat);
    const heroInlays = new THREE.Mesh(heroInlaysGeo, pipInlayMat);
    heroGroup.add(heroBody, heroSockets, heroInlays);
    diceRoot.add(heroGroup);

    // 2. Semi-translucent foreground accent die overlapping right shoulder of hero & countdown edge
    const ghostGroup = new THREE.Group();
    const ghostBasePos = new THREE.Vector3(1.26, -0.78, 1.72);
    const ghostRotSpeed = new THREE.Vector3(-0.09, 0.11, 0.07);
    ghostGroup.position.copy(ghostBasePos);
    ghostGroup.rotation.set(-0.38, 0.78, 0.42);
    ghostGroup.scale.setScalar(1.36);

    const ghostBody = new THREE.Mesh(heroBoxGeo, ghostBodyMat);
    ghostBody.renderOrder = 3;
    const ghostSockets = new THREE.Mesh(heroSocketsGeo, pipSocketMat);
    ghostSockets.renderOrder = 2;
    const ghostInlays = new THREE.Mesh(heroInlaysGeo, pipInlayMat);
    ghostInlays.renderOrder = 4;
    ghostGroup.add(ghostBody, ghostSockets, ghostInlays);
    diceRoot.add(ghostGroup);

    // 3. Distributed Charcoal Floating Dice matching the balanced framing of the reference image
    const secondaryDefs: Array<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      speed: [number, number, number];
    }> = [
      // Behind NEW/WEBSITE left shoulder + upper background
      { pos: [-1.42, 0.88, -0.38], scale: 1.56, rot: [0.46, 0.54, 0.2], speed: [0.1, 0.12, -0.06] },
      { pos: [-1.05, 1.15, -1.7], scale: 0.72, rot: [-0.3, 0.8, 0.3], speed: [-0.14, 0.15, 0.08] },
      // Far upper corners
      { pos: [-5.35, 2.7, -0.35], scale: 0.76, rot: [0.62, 0.44, 0.18], speed: [0.16, 0.14, -0.1] },
      { pos: [-2.45, 2.05, -0.8], scale: 0.62, rot: [-0.4, 0.9, 0.25], speed: [-0.14, 0.18, 0.1] },
      { pos: [4.45, 2.82, -0.45], scale: 0.74, rot: [0.55, -0.45, 0.35], speed: [0.14, -0.15, 0.12] },
      { pos: [0.75, 2.6, -2.5], scale: 0.34, rot: [0.7, 0.2, 1.1], speed: [0.16, 0.2, 0.09] },
      { pos: [0.85, 1.48, -2.8], scale: 0.28, rot: [0.2, -1.1, 0.5], speed: [0.18, -0.16, -0.12] },
      { pos: [-2.35, 1.02, -2.3], scale: 0.26, rot: [0.9, 0.3, -0.4], speed: [-0.16, 0.18, 0.12] },
      // Right & left mid perimeter
      { pos: [4.05, 1.32, -0.75], scale: 0.6, rot: [0.32, -0.68, 0.48], speed: [0.12, -0.16, 0.13] },
      { pos: [2.75, 0.05, -0.85], scale: 0.34, rot: [0.4, -0.9, 0.3], speed: [-0.18, 0.14, 0.15] },
      { pos: [2.62, -0.34, -0.55], scale: 0.48, rot: [-0.45, 0.6, 0.35], speed: [0.15, 0.18, -0.1] },
      { pos: [1.85, -0.48, -0.65], scale: 0.44, rot: [0.6, 0.25, -0.4], speed: [-0.16, -0.14, 0.14] },
      { pos: [-4.12, -0.25, -1.1], scale: 0.38, rot: [0.8, -0.35, 0.4], speed: [0.18, -0.2, 0.1] },
      { pos: [-5.7, -0.58, -1.2], scale: 0.42, rot: [-0.7, 0.6, -0.2], speed: [-0.16, 0.17, -0.1] },
      { pos: [-2.42, -0.68, -0.6], scale: 0.56, rot: [0.42, 0.96, -0.2], speed: [0.2, -0.14, 0.16] },
      { pos: [-1.88, -0.48, -0.8], scale: 0.5, rot: [-0.5, 0.4, 0.65], speed: [-0.18, 0.16, 0.11] },
      // Lower corners + subtle behind countdown
      { pos: [4.02, -1.2, -0.25], scale: 0.72, rot: [-0.52, 0.34, 0.68], speed: [-0.18, 0.15, 0.12] },
      { pos: [4.05, -0.52, -1.9], scale: 0.26, rot: [0.5, -0.6, 0.4], speed: [0.2, -0.16, 0.14] },
      { pos: [-0.42, -1.58, -1.6], scale: 0.3, rot: [0.3, 0.6, 0.85], speed: [0.22, 0.18, -0.15] },
      { pos: [1.92, -2.06, -1.1], scale: 0.48, rot: [-0.32, -0.78, 0.58], speed: [-0.2, 0.19, -0.13] },
      { pos: [0.92, -2.18, -1.2], scale: 0.36, rot: [0.7, -0.4, 0.3], speed: [0.18, -0.19, 0.14] },
      { pos: [-1.85, -1.85, -1.8], scale: 0.28, rot: [-0.85, 0.5, 0.78], speed: [0.22, 0.18, -0.12] },
      { pos: [-3.12, -2.65, 0.25], scale: 0.78, rot: [0.24, 0.52, 0.78], speed: [0.19, 0.16, -0.14] },
    ];

    const secondaryCount = secondaryDefs.length;
    const secondarySpecs: SecondaryDieSpec[] = secondaryDefs.map((spec, idx) => ({
      basePos: new THREE.Vector3(...spec.pos),
      scale: spec.scale,
      rot: new THREE.Euler(...spec.rot),
      rotSpeed: new THREE.Vector3(...spec.speed),
      floatAmp: 0.1 + (idx % 4) * 0.03,
      floatFreq: 0.52 + (idx % 5) * 0.1,
      floatPhase: idx * 0.73,
      parallaxFactor: 0.16 + (spec.pos[2] + 4.5) * 0.04,
    }));

    const bodyInstanced = new THREE.InstancedMesh(instBoxGeo, instBodyMat, secondaryCount);
    const socketsInstanced = new THREE.InstancedMesh(instSocketsGeo, pipSocketMat, secondaryCount);
    const inlaysInstanced = new THREE.InstancedMesh(instInlaysGeo, pipInlayMat, secondaryCount);

    const instancedLayers = [bodyInstanced, socketsInstanced, inlaysInstanced];
    instancedLayers.forEach((im) => {
      im.frustumCulled = false;
      diceRoot.add(im);
    });

    // Subtle crisp starlight dust
    const particleCount = 88;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 20;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = -7.5 + Math.random() * 8.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.computeBoundingSphere();
    const particleMat = new THREE.PointsMaterial({
      color: 0xe6ecff,
      size: 0.036,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(particleGeo, particleMat);
    dustPoints.frustumCulled = false;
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
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    let disposed = false;
    let contextLost = false;
    let isTabHidden =
      typeof document !== 'undefined' && document.visibilityState === 'hidden';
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
        if (disposed || isTabHidden) {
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
      if (disposed || isTabHidden) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsedTime += dt;
      }

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.8, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.8, dt);

      if (moodTransitionRef.current > 0) {
        moodTransitionRef.current = Math.max(0, moodTransitionRef.current - dt);
        const moodSpec = MOOD_LIGHT_CONFIGS[moodRef.current];
        const lerpAlpha = Math.min(1, dt * 4.5);
        _targetKeyColor.setHex(moodSpec.keyColor);
        _targetRimColor.setHex(moodSpec.rimColor);
        _targetFillColor.setHex(moodSpec.fillColor);
        _targetGroundColor.setHex(moodSpec.groundColor);
        _targetBodyTint.setHex(moodSpec.bodyTint);
        _targetAccentColor.setHex(moodSpec.accentLightColor);

        keyLight.color.lerp(_targetKeyColor, lerpAlpha);
        rimLight.color.lerp(_targetRimColor, lerpAlpha);
        hemiLight.color.lerp(_targetFillColor, lerpAlpha);
        hemiLight.groundColor.lerp(_targetGroundColor, lerpAlpha);
        heroBodyMat.color.lerp(_targetBodyTint, lerpAlpha);
        instBodyMat.color.lerp(_targetBodyTint, lerpAlpha);
        softSideLight.color.lerp(_targetAccentColor, lerpAlpha);
      }

      // Update Hero Die
      if (!prefersReducedMotion) {
        heroGroup.rotation.x += heroRotSpeed.x * dt;
        heroGroup.rotation.y += heroRotSpeed.y * dt;
        heroGroup.rotation.z += heroRotSpeed.z * dt;
        ghostGroup.rotation.x += ghostRotSpeed.x * dt;
        ghostGroup.rotation.y += ghostRotSpeed.y * dt;
        ghostGroup.rotation.z += ghostRotSpeed.z * dt;
      }
      const heroFloatY = Math.sin(elapsedTime * 0.58 + 0.2) * 0.14;
      const heroFloatX = Math.cos(elapsedTime * 0.42 + 0.2) * 0.05;
      heroGroup.position.set(
        heroBasePos.x + heroFloatX + smoothPointerX * 0.25,
        heroBasePos.y + heroFloatY + smoothPointerY * 0.19,
        heroBasePos.z
      );

      ghostGroup.position.set(
        ghostBasePos.x + Math.cos(elapsedTime * 0.48) * 0.06 + smoothPointerX * 0.3,
        ghostBasePos.y + Math.sin(elapsedTime * 0.62 + 1.1) * 0.11 + smoothPointerY * 0.22,
        ghostBasePos.z
      );

      // Update scattered instanced charcoal dice
      const ptrX = smoothPointerX * 0.58;
      const ptrY = smoothPointerY * 0.45;
      for (let i = 0; i < secondaryCount; i++) {
        const d = secondarySpecs[i];
        if (!prefersReducedMotion) {
          d.rot.x += d.rotSpeed.x * dt;
          d.rot.y += d.rotSpeed.y * dt;
          d.rot.z += d.rotSpeed.z * dt;
        }
        const phase = elapsedTime * d.floatFreq + d.floatPhase;
        const floatY = Math.sin(phase) * d.floatAmp;
        const floatX =
          Math.cos(elapsedTime * (d.floatFreq * 0.7) + d.floatPhase) * (d.floatAmp * 0.35);

        _dummy.position.set(
          d.basePos.x + floatX + ptrX * d.parallaxFactor,
          d.basePos.y + floatY + ptrY * d.parallaxFactor,
          d.basePos.z
        );
        _dummy.rotation.copy(d.rot);
        _dummy.scale.setScalar(d.scale);
        _dummy.updateMatrix();

        bodyInstanced.setMatrixAt(i, _dummy.matrix);
        socketsInstanced.setMatrixAt(i, _dummy.matrix);
        inlaysInstanced.setMatrixAt(i, _dummy.matrix);
      }

      bodyInstanced.instanceMatrix.needsUpdate = true;
      socketsInstanced.instanceMatrix.needsUpdate = true;
      inlaysInstanced.instanceMatrix.needsUpdate = true;

      diceRoot.rotation.y = smoothPointerX * 0.04;
      diceRoot.rotation.x = -smoothPointerY * 0.03;
      if (!prefersReducedMotion) {
        dustPoints.rotation.y = elapsedTime * 0.015;
      }

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion || isTabHidden) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.visibilityState === 'hidden';
      if (isTabHidden) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      } else if (!disposed) {
        lastTime = performance.now();
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!isTabHidden) {
      tick();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      heroBoxGeo.dispose();
      heroSocketsGeo.dispose();
      heroInlaysGeo.dispose();
      instBoxGeo.dispose();
      instSocketsGeo.dispose();
      instInlaysGeo.dispose();
      particleGeo.dispose();
      heroBodyMat.dispose();
      instBodyMat.dispose();
      ghostBodyMat.dispose();
      pipSocketMat.dispose();
      pipInlayMat.dispose();
      particleMat.dispose();
      instancedLayers.forEach((im) => im.dispose());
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
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-75"
      >
        <div className="absolute top-[16%] left-[10%] w-20 h-20 rounded-2xl border border-white/15 bg-[#383A47]/80 rotate-12" />
        <div className="absolute top-[20%] right-[12%] w-24 h-24 rounded-3xl border border-white/15 bg-[#464957]/80 -rotate-12" />
        <div className="absolute bottom-[18%] left-[18%] w-16 h-16 rounded-2xl border border-white/15 bg-[#3B3E4B]/80 rotate-45" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden will-change-transform [transform:translateZ(0)]"
    />
  );
});
