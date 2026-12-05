import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type CountdownMood = 'prize' | 'dice-blue' | 'dice-purple' | 'dice-red';
export type DiceFinaleStage = 'idle' | 'converge' | 'implode' | 'explode';

interface PreLaunchDiceCanvasProps {
  mood: CountdownMood;
  finaleStage?: DiceFinaleStage;
}

interface SecondaryDieSpec {
  basePos: THREE.Vector3;
  curPos: THREE.Vector3;
  explodeVel: THREE.Vector3;
  explodeSpin: THREE.Vector3;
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
    finaleCoreColor: number;
    finaleRingColor: number;
    particleHexA: number;
    particleHexB: number;
  }
> = {
  prize: {
    keyColor: 0xf4f6fc,
    rimColor: 0x7c86b8,
    fillColor: 0x757b96,
    groundColor: 0x26141d,
    bodyTint: 0x5c606d,
    accentLightColor: 0xdce2f5,
    finaleCoreColor: 0xd5ccff,
    finaleRingColor: 0x8b6eff,
    particleHexA: 0xffffff,
    particleHexB: 0xb9a7ff,
  },
  'dice-blue': {
    keyColor: 0xf0f6ff,
    rimColor: 0x4f8ef7,
    fillColor: 0x4b74bd,
    groundColor: 0x0e1c42,
    bodyTint: 0x4c5e7d,
    accentLightColor: 0xcfe2ff,
    finaleCoreColor: 0xc2ddff,
    finaleRingColor: 0x4f8ef7,
    particleHexA: 0xffffff,
    particleHexB: 0x7db5ff,
  },
  'dice-purple': {
    keyColor: 0xf6f1ff,
    rimColor: 0xa274f2,
    fillColor: 0x7957b8,
    groundColor: 0x1e1136,
    bodyTint: 0x5d5376,
    accentLightColor: 0xe6d8ff,
    finaleCoreColor: 0xe9d8ff,
    finaleRingColor: 0xa875ff,
    particleHexA: 0xffffff,
    particleHexB: 0xd2a8ff,
  },
  'dice-red': {
    keyColor: 0xfff2f4,
    rimColor: 0xd95870,
    fillColor: 0x944252,
    groundColor: 0x2c0d16,
    bodyTint: 0x6b5059,
    accentLightColor: 0xffd9e1,
    finaleCoreColor: 0xffd1db,
    finaleRingColor: 0xe85a76,
    particleHexA: 0xffffff,
    particleHexB: 0xff8ea6,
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

  const socketsGeo = mergeGeometries(socketParts, false) ?? baseSocketGeo.clone();
  const inlaysGeo = mergeGeometries(inlayParts, false) ?? baseInlayGeo.clone();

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
const _targetCoreColor = new THREE.Color();
const _targetRingColor = new THREE.Color();
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _mixColor = new THREE.Color();
const _ghostTarget = new THREE.Vector3();
const _crystalDir = new THREE.Vector3();
const _rayUp = new THREE.Vector3(0, 1, 0);
const _beamQuat = new THREE.Quaternion();
const _dummy = new THREE.Object3D();

function createGlowParticleTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(242,235,255,0.92)');
  g.addColorStop(0.55, 'rgba(165,142,255,0.34)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const PreLaunchDiceCanvas = memo(function PreLaunchDiceCanvas({
  mood,
  finaleStage = 'idle',
}: PreLaunchDiceCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<CountdownMood>(mood);
  const moodTransitionRef = useRef(0);
  const finaleStageRef = useRef<DiceFinaleStage>(finaleStage);
  const prevFinaleStageRef = useRef<DiceFinaleStage>(finaleStage);
  const finaleTimerRef = useRef(0);
  const explodeInitRef = useRef(false);
  const requestStaticDrawRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (moodRef.current !== mood) {
      moodRef.current = mood;
      moodTransitionRef.current = 1.6;
      requestStaticDrawRef.current?.();
    }
  }, [mood]);

  useEffect(() => {
    if (prevFinaleStageRef.current !== finaleStage) {
      prevFinaleStageRef.current = finaleStage;
      finaleStageRef.current = finaleStage;
      finaleTimerRef.current = 0;
      if (finaleStage !== 'explode') {
        explodeInitRef.current = false;
      }
      requestStaticDrawRef.current?.();
    }
  }, [finaleStage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    const isNarrowMobile = (container.clientWidth || window.innerWidth) < 640;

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
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isNarrowMobile ? 1.5 : 1.75)
    );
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
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    const baseCamPos = new THREE.Vector3(0, 0, 9.4);
    let baseCamFov = 42;
    let sceneSpreadX = 1;
    let sceneSpreadY = 1;
    let heroScaleFactor = 1;
    let heroYOffset = 0;

    const updateCameraForAspect = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;

      if (aspect < 0.65) {
        // Tall narrow phones (e.g. 375x812, 360x800)
        baseCamFov = 54;
        baseCamPos.set(0, -0.1, 13.6);
        sceneSpreadX = 0.64;
        sceneSpreadY = 1.18;
        heroScaleFactor = 0.86;
        heroYOffset = 0.72;
      } else if (aspect < 0.95) {
        // Portrait tablets / foldables / wider phones
        baseCamFov = 49;
        baseCamPos.set(0, -0.05, 11.8);
        sceneSpreadX = 0.78;
        sceneSpreadY = 1.08;
        heroScaleFactor = 0.92;
        heroYOffset = 0.38;
      } else if (aspect < 1.32) {
        // Landscape tablets / 4:3
        baseCamFov = 45;
        baseCamPos.set(0, 0, 10.4);
        sceneSpreadX = 0.92;
        sceneSpreadY = 1.0;
        heroScaleFactor = 0.96;
        heroYOffset = 0.12;
      } else if (aspect > 1.95) {
        // Ultrawide monitors & short landscape mobile
        baseCamFov = 40;
        baseCamPos.set(0, 0, 9.1);
        sceneSpreadX = Math.min(1.36, aspect / 1.75);
        sceneSpreadY = 0.92;
        heroScaleFactor = h < 540 ? 0.82 : 1.02;
        heroYOffset = h < 540 ? 0.25 : 0;
      } else {
        // Standard 16:9 / 16:10 laptops & desktops
        baseCamFov = 42;
        baseCamPos.set(0, 0, 9.4);
        sceneSpreadX = 1.0;
        sceneSpreadY = 1.0;
        heroScaleFactor = 1.0;
        heroYOffset = 0;
      }

      camera.fov = baseCamFov;
      camera.position.copy(baseCamPos);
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

    const sparkleLight = new THREE.PointLight(0xffffff, 1.9, 32);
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

    const pipInlayMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6fa,
      emissive: 0xdce2f0,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.05,
    });

    const diceRoot = new THREE.Group();
    scene.add(diceRoot);

    // 1. Centerpiece Hero Charcoal Die
    const heroGroup = new THREE.Group();
    const heroBasePos = new THREE.Vector3(0.14, 0.34, 1.38);
    const heroCurPos = heroBasePos.clone();
    const heroExplodeVel = new THREE.Vector3();
    const heroRotSpeed = new THREE.Vector3(0.08, 0.13, 0.05);
    heroGroup.position.copy(heroBasePos);
    heroGroup.rotation.set(1.26, -0.34, 0.24);
    heroGroup.scale.setScalar(2.48);

    const heroBody = new THREE.Mesh(heroBoxGeo, heroBodyMat);
    const heroSockets = new THREE.Mesh(heroSocketsGeo, pipSocketMat);
    const heroInlays = new THREE.Mesh(heroInlaysGeo, pipInlayMat);
    heroGroup.add(heroBody, heroSockets, heroInlays);
    diceRoot.add(heroGroup);

    // 2. Semi-translucent foreground accent die
    const ghostGroup = new THREE.Group();
    const ghostBasePos = new THREE.Vector3(1.26, -0.78, 1.72);
    const ghostCurPos = ghostBasePos.clone();
    const ghostExplodeVel = new THREE.Vector3();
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

    // 3. Distributed Charcoal Floating Dice
    const secondaryDefs: Array<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      speed: [number, number, number];
    }> = [
      { pos: [-1.42, 0.88, -0.38], scale: 1.56, rot: [0.46, 0.54, 0.2], speed: [0.1, 0.12, -0.06] },
      { pos: [-1.05, 1.15, -1.7], scale: 0.72, rot: [-0.3, 0.8, 0.3], speed: [-0.14, 0.15, 0.08] },
      { pos: [-5.35, 2.7, -0.35], scale: 0.76, rot: [0.62, 0.44, 0.18], speed: [0.16, 0.14, -0.1] },
      { pos: [-2.45, 2.05, -0.8], scale: 0.62, rot: [-0.4, 0.9, 0.25], speed: [-0.14, 0.18, 0.1] },
      { pos: [4.45, 2.82, -0.45], scale: 0.74, rot: [0.55, -0.45, 0.35], speed: [0.14, -0.15, 0.12] },
      { pos: [0.75, 2.6, -2.5], scale: 0.34, rot: [0.7, 0.2, 1.1], speed: [0.16, 0.2, 0.09] },
      { pos: [0.85, 1.48, -2.8], scale: 0.28, rot: [0.2, -1.1, 0.5], speed: [0.18, -0.16, -0.12] },
      { pos: [-2.35, 1.02, -2.3], scale: 0.26, rot: [0.9, 0.3, -0.4], speed: [-0.16, 0.18, 0.12] },
      { pos: [4.05, 1.32, -0.75], scale: 0.6, rot: [0.32, -0.68, 0.48], speed: [0.12, -0.16, 0.13] },
      { pos: [2.75, 0.05, -0.85], scale: 0.34, rot: [0.4, -0.9, 0.3], speed: [-0.18, 0.14, 0.15] },
      { pos: [2.62, -0.34, -0.55], scale: 0.48, rot: [-0.45, 0.6, 0.35], speed: [0.15, 0.18, -0.1] },
      { pos: [1.85, -0.48, -0.65], scale: 0.44, rot: [0.6, 0.25, -0.4], speed: [-0.16, -0.14, 0.14] },
      { pos: [-4.12, -0.25, -1.1], scale: 0.38, rot: [0.8, -0.35, 0.4], speed: [0.18, -0.2, 0.1] },
      { pos: [-5.7, -0.58, -1.2], scale: 0.42, rot: [-0.7, 0.6, -0.2], speed: [-0.16, 0.17, -0.1] },
      { pos: [-2.42, -0.68, -0.6], scale: 0.56, rot: [0.42, 0.96, -0.2], speed: [0.2, -0.14, 0.16] },
      { pos: [-1.88, -0.48, -0.8], scale: 0.5, rot: [-0.5, 0.4, 0.65], speed: [-0.18, 0.16, 0.11] },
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
      curPos: new THREE.Vector3(...spec.pos),
      explodeVel: new THREE.Vector3(),
      explodeSpin: new THREE.Vector3(
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 24
      ),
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

    // 4. 3D Finale Singularity Core + Dual Intersecting Energy Torus Rings
    const coreTarget = new THREE.Vector3(0, 0, 1.5);
    const singularityGroup = new THREE.Group();
    singularityGroup.position.copy(coreTarget);
    singularityGroup.visible = false;
    scene.add(singularityGroup);

    const singularitySphereGeo = new THREE.SphereGeometry(0.45, 24, 24);
    const singularitySphereMat = new THREE.MeshBasicMaterial({
      color: initialMood.finaleCoreColor,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const singularitySphere = new THREE.Mesh(singularitySphereGeo, singularitySphereMat);
    singularityGroup.add(singularitySphere);

    const torusGeoA = new THREE.TorusGeometry(1.45, 0.028, 12, 72);
    const torusGeoB = new THREE.TorusGeometry(1.95, 0.022, 12, 72);
    const energyRingMatA = new THREE.MeshBasicMaterial({
      color: initialMood.finaleRingColor,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const energyRingMatB = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const energyRingA = new THREE.Mesh(torusGeoA, energyRingMatA);
    const energyRingB = new THREE.Mesh(torusGeoB, energyRingMatB);
    energyRingA.rotation.set(0.85, 0.35, 0);
    energyRingB.rotation.set(-0.7, 0.9, 0.4);
    singularityGroup.add(energyRingA, energyRingB);

    // 5. Ambient Starlight Dust (also gets pulled into vortex during converge/implode)
    const particleCount = isNarrowMobile ? 84 : 120;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleHome = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const px = (Math.random() - 0.5) * 22;
      const py = (Math.random() - 0.5) * 14;
      const pz = -7.5 + Math.random() * 8.5;
      particleHome[i * 3] = px;
      particleHome[i * 3 + 1] = py;
      particleHome[i * 3 + 2] = pz;
      particlePositions[i * 3] = px;
      particlePositions[i * 3 + 1] = py;
      particlePositions[i * 3 + 2] = pz;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.computeBoundingSphere();
    const particleMat = new THREE.PointsMaterial({
      color: 0xe6ecff,
      size: 0.042,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(particleGeo, particleMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    // 6. Adaptive Multi-Wave Supernova Particle Burst (with vertex colors)
    const glowTex = createGlowParticleTexture();
    const burstCount = isSoftwareGl ? 180 : isNarrowMobile ? 280 : 460;
    const burstPositions = new Float32Array(burstCount * 3);
    const burstVelocities = new Float32Array(burstCount * 3);
    const burstColors = new Float32Array(burstCount * 3);
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));
    const burstMat = new THREE.PointsMaterial({
      size: isNarrowMobile ? 0.5 : 0.46,
      map: glowTex ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    burstPoints.frustumCulled = false;
    burstPoints.visible = false;
    scene.add(burstPoints);

    // 7. Post-Explosion Orbiting Celebratory Stardust Halo behind Logo
    const afterglowCount = isNarrowMobile ? 70 : 120;
    const afterglowPos = new Float32Array(afterglowCount * 3);
    const afterglowSeeds = new Float32Array(afterglowCount * 3); // radius, angle, speed
    for (let i = 0; i < afterglowCount; i++) {
      afterglowSeeds[i * 3] = 1.6 + Math.random() * 4.4;
      afterglowSeeds[i * 3 + 1] = Math.random() * Math.PI * 2;
      afterglowSeeds[i * 3 + 2] = (0.18 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1);
      afterglowPos[i * 3] = 0;
      afterglowPos[i * 3 + 1] = 0;
      afterglowPos[i * 3 + 2] = 0;
    }
    const afterglowGeo = new THREE.BufferGeometry();
    afterglowGeo.setAttribute('position', new THREE.BufferAttribute(afterglowPos, 3));
    const afterglowMat = new THREE.PointsMaterial({
      color: initialMood.finaleCoreColor,
      map: glowTex ?? undefined,
      size: 0.24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const afterglowPoints = new THREE.Points(afterglowGeo, afterglowMat);
    afterglowPoints.frustumCulled = false;
    afterglowPoints.visible = false;
    scene.add(afterglowPoints);

    // 8. 3D Iridescent Crystal Prism Shards (converge / implode / supernova explode)
    const crystalCount = isNarrowMobile ? 24 : 36;
    const crystalGeo = new THREE.OctahedronGeometry(0.21, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      flatShading: true,
      roughness: 0.08,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [180, 620],
      emissive: initialMood.finaleRingColor,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0,
      envMapIntensity: 1.85,
      depthWrite: false,
    });
    const crystalInstanced = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalCount);
    crystalInstanced.frustumCulled = false;
    crystalInstanced.visible = false;
    scene.add(crystalInstanced);

    const crystalSpecs = Array.from({ length: crystalCount }, (_, i) => {
      const angle = (i / crystalCount) * Math.PI * 2;
      const phi = ((i * 7) % 11) / 11 * Math.PI - Math.PI * 0.5;
      return {
        angle,
        orbitRadius: 2.2 + (i % 5) * 0.65,
        orbitSpeed: (1.5 + (i % 4) * 0.45) * (i % 2 === 0 ? 1 : -1),
        phi,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(i * 0.5, i * 0.8, i * 0.3),
        spin: new THREE.Vector3(
          (i % 2 === 0 ? 1 : -1) * (2.6 + (i % 4)),
          (i % 3 === 0 ? -1 : 1) * (3.1 + (i % 5)),
          1.8 + (i % 3)
        ),
        scale: 0.72 + (i % 5) * 0.24,
      };
    });

    const prismPalette = [0xffffff, 0xc7e8ff, 0xdfc4ff, 0xffd0e6, initialMood.particleHexB];
    _dummy.position.set(0, 0, 0);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(1);
    _dummy.updateMatrix();
    for (let i = 0; i < crystalCount; i++) {
      crystalInstanced.setMatrixAt(i, _dummy.matrix);
      _tmpColorA.setHex(prismPalette[i % prismPalette.length]);
      crystalInstanced.setColorAt(i, _tmpColorA);
    }
    crystalInstanced.instanceMatrix.needsUpdate = true;
    if (crystalInstanced.instanceColor) crystalInstanced.instanceColor.needsUpdate = true;

    // 9. 3D Volumetric Prism Light Spikes / Refraction Beams
    const spikeCount = isNarrowMobile ? 14 : 22;
    const spikeGeo = new THREE.ConeGeometry(0.082, 3.6, 4, 1, true);
    const spikeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const spikeInstanced = new THREE.InstancedMesh(spikeGeo, spikeMat, spikeCount);
    spikeInstanced.frustumCulled = false;
    spikeInstanced.visible = false;
    scene.add(spikeInstanced);

    const spikeDirs = Array.from({ length: spikeCount }, (_, i) => {
      const theta = (i / spikeCount) * Math.PI * 2 + (i % 3) * 0.14;
      const zTilt = Math.sin(i * 1.9) * 0.48;
      const v = new THREE.Vector3(Math.cos(theta), Math.sin(theta), zTilt).normalize();
      spikeInstanced.setMatrixAt(i, _dummy.matrix);
      _tmpColorA.setHex(prismPalette[(i + 1) % prismPalette.length]);
      spikeInstanced.setColorAt(i, _tmpColorA);
      return v;
    });
    spikeInstanced.instanceMatrix.needsUpdate = true;
    if (spikeInstanced.instanceColor) spikeInstanced.instanceColor.needsUpdate = true;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const nx = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateCameraForAspect(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 1.75)
      );
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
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

      const stage = finaleStageRef.current;
      if (stage !== 'idle') {
        finaleTimerRef.current += dt;
      }

      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.8, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.8, dt);

      const moodSpec = MOOD_LIGHT_CONFIGS[moodRef.current];
      if (moodTransitionRef.current > 0) {
        moodTransitionRef.current = Math.max(0, moodTransitionRef.current - dt);
        const lerpAlpha = Math.min(1, dt * 4.5);
        _targetKeyColor.setHex(moodSpec.keyColor);
        _targetRimColor.setHex(moodSpec.rimColor);
        _targetFillColor.setHex(moodSpec.fillColor);
        _targetGroundColor.setHex(moodSpec.groundColor);
        _targetBodyTint.setHex(moodSpec.bodyTint);
        _targetAccentColor.setHex(moodSpec.accentLightColor);
        _targetCoreColor.setHex(moodSpec.finaleCoreColor);
        _targetRingColor.setHex(moodSpec.finaleRingColor);

        keyLight.color.lerp(_targetKeyColor, lerpAlpha);
        rimLight.color.lerp(_targetRimColor, lerpAlpha);
        hemiLight.color.lerp(_targetFillColor, lerpAlpha);
        hemiLight.groundColor.lerp(_targetGroundColor, lerpAlpha);
        heroBodyMat.color.lerp(_targetBodyTint, lerpAlpha);
        instBodyMat.color.lerp(_targetBodyTint, lerpAlpha);
        softSideLight.color.lerp(_targetAccentColor, lerpAlpha);
        singularitySphereMat.color.lerp(_targetCoreColor, lerpAlpha);
        afterglowMat.color.lerp(_targetCoreColor, lerpAlpha);
        energyRingMatA.color.lerp(_targetRingColor, lerpAlpha);
        crystalMat.emissive.lerp(_targetRingColor, lerpAlpha);
      }

      const ptrX = smoothPointerX * 0.58;
      const ptrY = smoothPointerY * 0.45;
      const dustAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;

      if (stage === 'idle') {
        burstPoints.visible = false;
        afterglowPoints.visible = false;
        afterglowMat.opacity = 0;
        crystalInstanced.visible = false;
        crystalMat.opacity = 0;
        spikeInstanced.visible = false;
        spikeMat.opacity = 0;
        singularityGroup.visible = false;
        energyRingMatA.opacity = 0;
        energyRingMatB.opacity = 0;
        singularitySphereMat.opacity = 0;

        pipInlayMat.emissiveIntensity = THREE.MathUtils.damp(pipInlayMat.emissiveIntensity, 0.28, 6, dt);
        sparkleLight.intensity = THREE.MathUtils.damp(sparkleLight.intensity, 1.9, 6, dt);
        ghostBodyMat.opacity = THREE.MathUtils.damp(ghostBodyMat.opacity, 0.56, 6, dt);
        renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, 1.16, 5, dt);

        camera.position.lerp(baseCamPos, Math.min(1, dt * 5));
        camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, 0, 6, dt);
        if (Math.abs(camera.fov - baseCamFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, baseCamFov, 5, dt);
          camera.updateProjectionMatrix();
        }

        // Restore ambient dust softly
        let dustMoved = false;
        for (let i = 0; i < particleCount; i++) {
          const ix = i * 3;
          const hx = particleHome[ix] * sceneSpreadX;
          const hy = particleHome[ix + 1] * sceneSpreadY;
          const hz = particleHome[ix + 2];
          if (
            Math.abs(particlePositions[ix] - hx) > 0.02 ||
            Math.abs(particlePositions[ix + 1] - hy) > 0.02
          ) {
            particlePositions[ix] = THREE.MathUtils.damp(particlePositions[ix], hx, 4, dt);
            particlePositions[ix + 1] = THREE.MathUtils.damp(particlePositions[ix + 1], hy, 4, dt);
            particlePositions[ix + 2] = THREE.MathUtils.damp(particlePositions[ix + 2], hz, 4, dt);
            dustMoved = true;
          }
        }
        if (dustMoved) dustAttr.needsUpdate = true;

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
        heroCurPos.set(
          heroBasePos.x * sceneSpreadX + heroFloatX + smoothPointerX * 0.25,
          heroBasePos.y + heroYOffset + heroFloatY + smoothPointerY * 0.19,
          heroBasePos.z
        );
        heroGroup.position.copy(heroCurPos);
        heroGroup.scale.setScalar(2.48 * heroScaleFactor);
        heroGroup.visible = true;

        ghostCurPos.set(
          ghostBasePos.x * sceneSpreadX + Math.cos(elapsedTime * 0.48) * 0.06 + smoothPointerX * 0.3,
          ghostBasePos.y + heroYOffset * 0.55 + Math.sin(elapsedTime * 0.62 + 1.1) * 0.11 + smoothPointerY * 0.22,
          ghostBasePos.z
        );
        ghostGroup.position.copy(ghostCurPos);
        ghostGroup.scale.setScalar(1.36 * heroScaleFactor);
        ghostGroup.visible = true;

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

          d.curPos.set(
            d.basePos.x * sceneSpreadX + floatX + ptrX * d.parallaxFactor,
            d.basePos.y * sceneSpreadY + floatY + ptrY * d.parallaxFactor,
            d.basePos.z
          );
          _dummy.position.copy(d.curPos);
          _dummy.rotation.copy(d.rot);
          _dummy.scale.setScalar(d.scale * (0.68 + heroScaleFactor * 0.32));
          _dummy.updateMatrix();

          bodyInstanced.setMatrixAt(i, _dummy.matrix);
          socketsInstanced.setMatrixAt(i, _dummy.matrix);
          inlaysInstanced.setMatrixAt(i, _dummy.matrix);
        }
      } else if (stage === 'converge' || stage === 'implode') {
        const isImplode = stage === 'implode';
        const tFin = finaleTimerRef.current;
        const pullStrength = isImplode ? 15.0 : 2.9 + tFin * 2.8;
        const spinBoost = isImplode ? 18.0 : 3.4 + tFin * 4.8;

        // Show & spin 3D Singularity Core + Dual Intersecting Energy Rings
        singularityGroup.visible = true;
        singularityGroup.position.copy(coreTarget);
        const corePulse = isImplode
          ? 1.0 + Math.sin(tFin * 42) * 0.26
          : 0.35 + Math.min(1.0, tFin * 0.55) * 0.75;
        singularitySphere.scale.setScalar(corePulse);
        singularitySphereMat.opacity = THREE.MathUtils.damp(
          singularitySphereMat.opacity,
          isImplode ? 0.95 : 0.42,
          8,
          dt
        );
        const ringScale = isImplode
          ? Math.max(0.32, 0.85 - tFin * 0.9)
          : Math.max(0.75, 2.25 - tFin * 0.72);
        energyRingA.scale.setScalar(ringScale);
        energyRingB.scale.setScalar(ringScale * 1.18);
        energyRingA.rotation.x += (isImplode ? 9.5 : 2.8) * dt;
        energyRingA.rotation.y += (isImplode ? 7.2 : 2.1) * dt;
        energyRingB.rotation.y -= (isImplode ? 10.4 : 3.2) * dt;
        energyRingB.rotation.z += (isImplode ? 8.1 : 2.5) * dt;
        energyRingMatA.opacity = THREE.MathUtils.damp(
          energyRingMatA.opacity,
          isImplode ? 0.95 : 0.65,
          6,
          dt
        );
        energyRingMatB.opacity = THREE.MathUtils.damp(
          energyRingMatB.opacity,
          isImplode ? 0.9 : 0.48,
          6,
          dt
        );

        // Camera tension push-in + FOV compression + subtle dutch tilt
        const targetFov = isImplode ? baseCamFov - 6 : baseCamFov - 3.5;
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, dt);
        camera.updateProjectionMatrix();
        const shake = isImplode && !prefersReducedMotion ? 0.08 : 0;
        camera.position.set(
          THREE.MathUtils.damp(camera.position.x, (Math.random() - 0.5) * shake, 18, dt),
          THREE.MathUtils.damp(camera.position.y, (Math.random() - 0.5) * shake, 18, dt),
          THREE.MathUtils.damp(camera.position.z, baseCamPos.z - (isImplode ? 1.8 : 1.05), 4, dt)
        );
        if (!prefersReducedMotion) {
          camera.rotation.z = THREE.MathUtils.damp(
            camera.rotation.z,
            isImplode ? Math.sin(tFin * 34) * 0.025 : 0.028,
            6,
            dt
          );
        }

        pipInlayMat.emissiveIntensity = THREE.MathUtils.damp(
          pipInlayMat.emissiveIntensity,
          isImplode ? 7.2 : 2.6,
          5,
          dt
        );
        sparkleLight.intensity = THREE.MathUtils.damp(
          sparkleLight.intensity,
          isImplode ? 28 : 11,
          5,
          dt
        );
        renderer.toneMappingExposure = THREE.MathUtils.damp(
          renderer.toneMappingExposure,
          isImplode ? 1.42 : 1.24,
          5,
          dt
        );

        // Spiral ambient starfield dust into the center singularity
        for (let i = 0; i < particleCount; i++) {
          const ix = i * 3;
          const dx = particlePositions[ix] - coreTarget.x;
          const dy = particlePositions[ix + 1] - coreTarget.y;
          const dz = particlePositions[ix + 2] - coreTarget.z;
          const a = (isImplode ? 6.5 : 2.6) * dt;
          const c = Math.cos(a);
          const s = Math.sin(a);
          const shrink = Math.exp(-(isImplode ? 3.8 : 1.4) * dt);
          particlePositions[ix] = coreTarget.x + (dx * c - dy * s) * shrink;
          particlePositions[ix + 1] = coreTarget.y + (dx * s + dy * c) * shrink;
          particlePositions[ix + 2] = coreTarget.z + dz * shrink;
        }
        dustAttr.needsUpdate = true;

        // Hero converges to exact center core
        heroCurPos.lerp(coreTarget, Math.min(1, dt * pullStrength));
        const jitterX = isImplode && !prefersReducedMotion ? (Math.random() - 0.5) * 0.16 : 0;
        const jitterY = isImplode && !prefersReducedMotion ? (Math.random() - 0.5) * 0.16 : 0;
        heroGroup.position.set(heroCurPos.x + jitterX, heroCurPos.y + jitterY, heroCurPos.z);
        heroGroup.rotation.x += heroRotSpeed.x * spinBoost * dt;
        heroGroup.rotation.y += heroRotSpeed.y * spinBoost * dt;
        heroGroup.rotation.z += heroRotSpeed.z * spinBoost * dt;
        const heroScale = THREE.MathUtils.damp(
          heroGroup.scale.x,
          (isImplode ? 1.42 : 1.92) * heroScaleFactor,
          5,
          dt
        );
        heroGroup.scale.setScalar(heroScale);

        // Ghost spirals tighter into core (zero per-frame allocation)
        const gAngle = tFin * 4.4;
        const ghostOrbit = isImplode ? 0.06 : Math.max(0.12, 0.95 - tFin * 0.45);
        _ghostTarget.set(
          coreTarget.x + Math.cos(gAngle) * ghostOrbit,
          coreTarget.y + Math.sin(gAngle) * ghostOrbit,
          coreTarget.z + 0.15
        );
        ghostCurPos.lerp(_ghostTarget, Math.min(1, dt * pullStrength));
        ghostGroup.position.copy(ghostCurPos);
        ghostGroup.rotation.x += ghostRotSpeed.x * spinBoost * dt;
        ghostGroup.rotation.y += ghostRotSpeed.y * spinBoost * dt;
        ghostGroup.scale.setScalar(
          THREE.MathUtils.damp(ghostGroup.scale.x, (isImplode ? 0.85 : 1.12) * heroScaleFactor, 5, dt)
        );

        // Animate 3D Iridescent Crystal Shards spiraling & stretching toward core
        crystalInstanced.visible = true;
        crystalMat.opacity = THREE.MathUtils.damp(
          crystalMat.opacity,
          isImplode ? 0.96 : 0.78,
          7,
          dt
        );
        crystalMat.emissiveIntensity = isImplode ? 1.45 : 0.7;
        for (let i = 0; i < crystalCount; i++) {
          const cSpec = crystalSpecs[i];
          const a = cSpec.angle + tFin * cSpec.orbitSpeed * (isImplode ? 2.4 : 1.0);
          const rad = isImplode
            ? Math.max(0.45, cSpec.orbitRadius * (0.48 - Math.min(0.36, tFin * 0.65)))
            : Math.max(0.95, cSpec.orbitRadius - tFin * 0.55);
          cSpec.pos.set(
            coreTarget.x + Math.cos(a) * rad * Math.max(0.75, sceneSpreadX),
            coreTarget.y + Math.sin(a) * rad * 0.75 * Math.max(0.75, sceneSpreadY),
            coreTarget.z + Math.sin(a * 1.4 + cSpec.phi) * 1.1
          );
          cSpec.rot.x += cSpec.spin.x * dt;
          cSpec.rot.y += cSpec.spin.y * dt;
          cSpec.rot.z += cSpec.spin.z * dt;
          _dummy.position.copy(cSpec.pos);
          _dummy.rotation.copy(cSpec.rot);
          const stretchY = isImplode ? 3.2 : 2.35;
          _dummy.scale.set(
            cSpec.scale * heroScaleFactor,
            cSpec.scale * stretchY * heroScaleFactor,
            cSpec.scale * 0.82 * heroScaleFactor
          );
          _dummy.updateMatrix();
          crystalInstanced.setMatrixAt(i, _dummy.matrix);
        }
        crystalInstanced.instanceMatrix.needsUpdate = true;

        // Animate 3D Volumetric Prism Spikes around the singularity
        spikeInstanced.visible = true;
        spikeMat.opacity = THREE.MathUtils.damp(
          spikeMat.opacity,
          isImplode ? 0.68 : 0.34,
          7,
          dt
        );
        for (let i = 0; i < spikeCount; i++) {
          const dir = spikeDirs[i];
          const rotSpeed = (i % 2 === 0 ? 1 : -1) * (isImplode ? 2.6 : 0.75) * tFin;
          _crystalDir
            .set(
              dir.x * Math.cos(rotSpeed) - dir.y * Math.sin(rotSpeed),
              dir.x * Math.sin(rotSpeed) + dir.y * Math.cos(rotSpeed),
              dir.z
            )
            .normalize();
          _beamQuat.setFromUnitVectors(_rayUp, _crystalDir);
          const dist = isImplode
            ? 1.15 + Math.sin(tFin * 24 + i) * 0.16
            : Math.max(1.3, 2.3 - tFin * 0.35);
          _dummy.position.copy(coreTarget).addScaledVector(_crystalDir, dist);
          _dummy.quaternion.copy(_beamQuat);
          _dummy.scale.set(
            isImplode ? 1.2 : 0.8,
            isImplode ? 1.45 + Math.sin(tFin * 18 + i) * 0.25 : 0.72 + Math.min(0.45, tFin * 0.25),
            isImplode ? 1.2 : 0.8
          );
          _dummy.updateMatrix();
          spikeInstanced.setMatrixAt(i, _dummy.matrix);
        }
        spikeInstanced.instanceMatrix.needsUpdate = true;

        // All 23 secondary dice accelerate along tightening 3D spiral vortices
        for (let i = 0; i < secondaryCount; i++) {
          const d = secondarySpecs[i];
          const dx = d.curPos.x - coreTarget.x;
          const dy = d.curPos.y - coreTarget.y;
          const dz = d.curPos.z - coreTarget.z;
          const dist = Math.max(0.35, Math.hypot(dx, dy));
          const swirlAngle = ((3.2 + (i % 5) * 0.35) / Math.pow(dist * 0.55, 0.35)) * dt * (isImplode ? 2.2 : 1.0);
          const cosA = Math.cos(swirlAngle);
          const sinA = Math.sin(swirlAngle);
          const rx = dx * cosA - dy * sinA;
          const ry = dx * sinA + dy * cosA;
          const shrink = Math.exp(-pullStrength * dt * 0.78);

          d.curPos.set(
            coreTarget.x + rx * shrink + (isImplode && !prefersReducedMotion ? (Math.random() - 0.5) * 0.2 : 0),
            coreTarget.y + ry * shrink + (isImplode && !prefersReducedMotion ? (Math.random() - 0.5) * 0.2 : 0),
            coreTarget.z + dz * shrink
          );
          d.rot.x += d.rotSpeed.x * spinBoost * dt;
          d.rot.y += d.rotSpeed.y * spinBoost * dt;
          d.rot.z += d.rotSpeed.z * spinBoost * dt;

          const sTarget = (isImplode ? Math.max(0.3, d.scale * 0.62) : d.scale * 0.85) * (0.7 + heroScaleFactor * 0.3);
          _dummy.position.copy(d.curPos);
          _dummy.rotation.copy(d.rot);
          _dummy.scale.setScalar(sTarget);
          _dummy.updateMatrix();

          bodyInstanced.setMatrixAt(i, _dummy.matrix);
          socketsInstanced.setMatrixAt(i, _dummy.matrix);
          inlaysInstanced.setMatrixAt(i, _dummy.matrix);
        }
      } else if (stage === 'explode') {
        const tExp = finaleTimerRef.current;

        if (!explodeInitRef.current) {
          explodeInitRef.current = true;
          sparkleLight.intensity = 68;
          pipInlayMat.emissiveIntensity = 8.0;
          renderer.toneMappingExposure = 1.92;
          if (!prefersReducedMotion) {
            camera.fov = baseCamFov + 14;
            camera.updateProjectionMatrix();
          }

          // Hero & ghost blast toward foreground outer corners
          heroExplodeVel.set(-10.5 * sceneSpreadX, 6.8 * sceneSpreadY, 13.5);
          ghostExplodeVel.set(11.8 * sceneSpreadX, -6.4 * sceneSpreadY, 14.0);

          for (let i = 0; i < secondaryCount; i++) {
            const d = secondarySpecs[i];
            const theta = (i / secondaryCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
            const phi = (Math.random() - 0.5) * Math.PI * 0.88;
            const speed = 16 + Math.random() * 22;
            d.explodeVel.set(
              Math.cos(theta) * Math.cos(phi) * speed * Math.max(0.8, sceneSpreadX),
              Math.sin(theta) * Math.cos(phi) * speed * Math.max(0.85, sceneSpreadY),
              Math.sin(phi) * speed * 0.72 + 5.0
            );
          }

          // Initialize multi-wave radial shockwave particle burst with vertex colors
          const posAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute;
          const colAttr = burstGeo.getAttribute('color') as THREE.BufferAttribute;
          _tmpColorA.setHex(moodSpec.particleHexA);
          _tmpColorB.setHex(moodSpec.particleHexB);

          for (let i = 0; i < burstCount; i++) {
            burstPositions[i * 3] = coreTarget.x + (Math.random() - 0.5) * 0.22;
            burstPositions[i * 3 + 1] = coreTarget.y + (Math.random() - 0.5) * 0.22;
            burstPositions[i * 3 + 2] = coreTarget.z + (Math.random() - 0.5) * 0.22;
            const u = Math.random() * 2 - 1;
            const a = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.max(0, 1 - u * u));
            const waveSpeed = i % 3 === 0 ? 18 + Math.random() * 18 : 6 + Math.random() * 14;
            burstVelocities[i * 3] = r * Math.cos(a) * waveSpeed * Math.max(0.85, sceneSpreadX);
            burstVelocities[i * 3 + 1] = r * Math.sin(a) * waveSpeed * Math.max(0.9, sceneSpreadY);
            burstVelocities[i * 3 + 2] = u * waveSpeed * 0.65;

            _mixColor.copy(_tmpColorA).lerp(_tmpColorB, Math.random());
            burstColors[i * 3] = _mixColor.r;
            burstColors[i * 3 + 1] = _mixColor.g;
            burstColors[i * 3 + 2] = _mixColor.b;
          }
          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          burstMat.opacity = 1.0;
          burstPoints.visible = true;
          afterglowPoints.visible = true;

          // Launch faceted crystal shards radially outward on supernova impact
          for (let i = 0; i < crystalCount; i++) {
            const cSpec = crystalSpecs[i];
            const theta = (i / crystalCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
            const phi = (Math.random() - 0.5) * Math.PI * 0.72;
            const spd = 8.5 + Math.random() * 13.5;
            cSpec.pos.copy(coreTarget);
            cSpec.vel.set(
              Math.cos(theta) * Math.cos(phi) * spd * Math.max(0.85, sceneSpreadX),
              Math.sin(theta) * Math.cos(phi) * spd * Math.max(0.9, sceneSpreadY),
              Math.sin(phi) * spd * 0.55 + 2.2
            );
          }
          crystalMat.opacity = 0.96;
          crystalMat.emissiveIntensity = 1.6;
          crystalInstanced.visible = true;
          spikeMat.opacity = 0.82;
          spikeInstanced.visible = true;
        }

        // Camera FOV warp snapback + damped explosion recoil tremor
        if (Math.abs(camera.fov - baseCamFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, baseCamFov, 4.2, dt);
          camera.updateProjectionMatrix();
        }
        const recoilAmp = prefersReducedMotion ? 0 : Math.max(0, 0.34 * Math.exp(-tExp * 5.0));
        camera.position.set(
          baseCamPos.x + Math.sin(tExp * 62) * recoilAmp,
          baseCamPos.y + Math.cos(tExp * 55) * recoilAmp,
          THREE.MathUtils.damp(camera.position.z, baseCamPos.z + 0.45, 3.6, dt)
        );
        camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, 0, 6, dt);
        renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, 1.18, 3.8, dt);
        sparkleLight.intensity = THREE.MathUtils.damp(sparkleLight.intensity, 2.8, 3.0, dt);
        pipInlayMat.emissiveIntensity = THREE.MathUtils.damp(pipInlayMat.emissiveIntensity, 0.4, 3, dt);

        // Expand 3D shockwave rings & fade core sphere
        if (singularityGroup.visible) {
          const blastScale = 1 + tExp * 9.5;
          singularitySphere.scale.setScalar(1 + tExp * 6.5);
          singularitySphereMat.opacity = Math.max(0, 0.9 - tExp * 2.2);
          energyRingA.scale.setScalar(0.55 + blastScale);
          energyRingB.scale.setScalar(0.75 + blastScale * 1.18);
          energyRingA.rotation.z += 2.2 * dt;
          energyRingB.rotation.x -= 1.8 * dt;
          energyRingMatA.opacity = Math.max(0, 0.95 - tExp * 1.15);
          energyRingMatB.opacity = Math.max(0, 0.85 - tExp * 1.05);
          if (energyRingMatA.opacity <= 0.01 && energyRingMatB.opacity <= 0.01) {
            singularityGroup.visible = false;
          }
        }

        // Blast dice outward & scale out smoothly after clearing viewport
        const diceFade = Math.max(0, 1 - Math.max(0, tExp - 0.32) * 1.18);
        heroCurPos.addScaledVector(heroExplodeVel, dt);
        heroGroup.position.copy(heroCurPos);
        heroGroup.rotation.x += 10.5 * dt;
        heroGroup.rotation.y += 12.2 * dt;
        heroGroup.scale.setScalar(Math.max(0.001, 1.45 * heroScaleFactor * diceFade));
        heroGroup.visible = diceFade > 0.01;

        ghostCurPos.addScaledVector(ghostExplodeVel, dt);
        ghostGroup.position.copy(ghostCurPos);
        ghostGroup.rotation.x -= 11.2 * dt;
        ghostGroup.rotation.y += 9.4 * dt;
        ghostGroup.scale.setScalar(Math.max(0.001, 0.9 * heroScaleFactor * diceFade));
        ghostGroup.visible = diceFade > 0.01;

        for (let i = 0; i < secondaryCount; i++) {
          const d = secondarySpecs[i];
          d.curPos.addScaledVector(d.explodeVel, dt);
          d.rot.x += d.explodeSpin.x * dt;
          d.rot.y += d.explodeSpin.y * dt;
          d.rot.z += d.explodeSpin.z * dt;
          _dummy.position.copy(d.curPos);
          _dummy.rotation.copy(d.rot);
          _dummy.scale.setScalar(Math.max(0.001, d.scale * heroScaleFactor * diceFade));
          _dummy.updateMatrix();

          bodyInstanced.setMatrixAt(i, _dummy.matrix);
          socketsInstanced.setMatrixAt(i, _dummy.matrix);
          inlaysInstanced.setMatrixAt(i, _dummy.matrix);
        }

        // Animate multi-wave shockwave burst particles
        if (burstPoints.visible) {
          const posAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute;
          const drag = Math.exp(-1.28 * dt);
          for (let i = 0; i < burstCount; i++) {
            burstVelocities[i * 3] *= drag;
            burstVelocities[i * 3 + 1] *= drag;
            burstVelocities[i * 3 + 2] *= drag;
            burstPositions[i * 3] += burstVelocities[i * 3] * dt;
            burstPositions[i * 3 + 1] += burstVelocities[i * 3 + 1] * dt;
            burstPositions[i * 3 + 2] += burstVelocities[i * 3 + 2] * dt;
          }
          posAttr.needsUpdate = true;
          burstMat.opacity = Math.max(0, 1 - tExp * 0.45);
          if (burstMat.opacity <= 0.01) {
            burstPoints.visible = false;
          }
        }

        // Orbiting celebratory stardust halo behind the revealed logo (stays vivid across 10s hold)
        if (afterglowPoints.visible) {
          const agAttr = afterglowGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < afterglowCount; i++) {
            const rad = afterglowSeeds[i * 3];
            const ang = afterglowSeeds[i * 3 + 1] + tExp * afterglowSeeds[i * 3 + 2];
            afterglowPos[i * 3] = Math.cos(ang) * rad * sceneSpreadX;
            afterglowPos[i * 3 + 1] = Math.sin(ang) * (rad * 0.65) * sceneSpreadY;
            afterglowPos[i * 3 + 2] = -1.5 + Math.sin(ang * 2 + tExp) * 1.4;
          }
          agAttr.needsUpdate = true;
          afterglowMat.opacity = THREE.MathUtils.damp(
            afterglowMat.opacity,
            tExp > 0.35 ? 0.72 + Math.sin(tExp * 2.2) * 0.08 : 0,
            2.5,
            dt
          );
        }

        // Flying faceted crystal prism shards & volumetric streaks fading gracefully into stardust
        if (crystalInstanced.visible) {
          const cDrag = Math.exp(-0.92 * dt);
          const crystalAlpha = Math.max(0, 0.96 - Math.max(0, tExp - 0.85) * 0.36);
          crystalMat.opacity = crystalAlpha;
          crystalMat.emissiveIntensity = THREE.MathUtils.damp(crystalMat.emissiveIntensity, 0.55, 3, dt);
          for (let i = 0; i < crystalCount; i++) {
            const cSpec = crystalSpecs[i];
            cSpec.vel.multiplyScalar(cDrag);
            cSpec.pos.addScaledVector(cSpec.vel, dt);
            cSpec.rot.x += cSpec.spin.x * 1.8 * dt;
            cSpec.rot.y += cSpec.spin.y * 1.8 * dt;
            cSpec.rot.z += cSpec.spin.z * 1.4 * dt;
            _dummy.position.copy(cSpec.pos);
            _dummy.rotation.copy(cSpec.rot);
            const fadeScale = Math.max(0.01, cSpec.scale * heroScaleFactor * (1 - Math.min(0.65, tExp * 0.14)));
            _dummy.scale.set(fadeScale, fadeScale * 2.25, fadeScale * 0.8);
            _dummy.updateMatrix();
            crystalInstanced.setMatrixAt(i, _dummy.matrix);
          }
          crystalInstanced.instanceMatrix.needsUpdate = true;
          if (crystalAlpha <= 0.01) {
            crystalInstanced.visible = false;
          }
        }

        if (spikeInstanced.visible) {
          const spikeAlpha = Math.max(0, 0.82 - tExp * 0.62);
          spikeMat.opacity = spikeAlpha;
          for (let i = 0; i < spikeCount; i++) {
            const dir = spikeDirs[i];
            _beamQuat.setFromUnitVectors(_rayUp, dir);
            _dummy.position.copy(coreTarget).addScaledVector(dir, 1.4 + tExp * 11.5);
            _dummy.quaternion.copy(_beamQuat);
            _dummy.scale.set(0.65, 1.6 + tExp * 2.4, 0.65);
            _dummy.updateMatrix();
            spikeInstanced.setMatrixAt(i, _dummy.matrix);
          }
          spikeInstanced.instanceMatrix.needsUpdate = true;
          if (spikeAlpha <= 0.01) {
            spikeInstanced.visible = false;
          }
        }
      }

      bodyInstanced.instanceMatrix.needsUpdate = true;
      socketsInstanced.instanceMatrix.needsUpdate = true;
      inlaysInstanced.instanceMatrix.needsUpdate = true;

      diceRoot.rotation.y = stage === 'idle' ? smoothPointerX * 0.04 : 0;
      diceRoot.rotation.x = stage === 'idle' ? -smoothPointerY * 0.03 : 0;
      if (!prefersReducedMotion) {
        dustPoints.rotation.y = elapsedTime * (stage === 'converge' ? 0.35 : 0.015);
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

    requestStaticDrawRef.current = () => {
      if (prefersReducedMotion && !disposed && !isTabHidden) {
        lastTime = performance.now();
        tick();
      }
    };

    if (!isTabHidden) {
      tick();
    }

    return () => {
      disposed = true;
      requestStaticDrawRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      heroBoxGeo.dispose();
      heroSocketsGeo.dispose();
      heroInlaysGeo.dispose();
      instBoxGeo.dispose();
      instSocketsGeo.dispose();
      instInlaysGeo.dispose();
      singularitySphereGeo.dispose();
      torusGeoA.dispose();
      torusGeoB.dispose();
      particleGeo.dispose();
      burstGeo.dispose();
      afterglowGeo.dispose();
      crystalGeo.dispose();
      spikeGeo.dispose();
      glowTex?.dispose();
      heroBodyMat.dispose();
      instBodyMat.dispose();
      ghostBodyMat.dispose();
      pipSocketMat.dispose();
      pipInlayMat.dispose();
      singularitySphereMat.dispose();
      energyRingMatA.dispose();
      energyRingMatB.dispose();
      particleMat.dispose();
      burstMat.dispose();
      afterglowMat.dispose();
      crystalMat.dispose();
      spikeMat.dispose();
      instancedLayers.forEach((im) => im.dispose());
      crystalInstanced.dispose();
      spikeInstanced.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    const isConverging = finaleStage === 'converge' || finaleStage === 'implode';
    const isExploded = finaleStage === 'explode';
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 overflow-hidden transition-all duration-700 ${
          isExploded ? 'opacity-0 scale-150' : isConverging ? 'opacity-95 scale-50' : 'opacity-75 scale-100'
        }`}
      >
        <div className="absolute top-[16%] left-[10%] w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-white/15 bg-[#383A47]/80 rotate-12" />
        <div className="absolute top-[20%] right-[12%] w-20 h-20 sm:w-24 sm:h-24 rounded-3xl border border-white/15 bg-[#464957]/80 -rotate-12" />
        <div className="absolute bottom-[18%] left-[18%] w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-white/15 bg-[#3B3E4B]/80 rotate-45" />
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
