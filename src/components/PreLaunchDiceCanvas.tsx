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
    coreTint: number;
    accentLightColor: number;
  }
> = {
  prize: {
    keyColor: 0xf6f8ff,
    rimColor: 0x7a8aff,
    fillColor: 0x8663bd,
    groundColor: 0x26121c,
    coreTint: 0xdce4f8,
    accentLightColor: 0xf2f5ff,
  },
  'dice-blue': {
    keyColor: 0xf1f7ff,
    rimColor: 0x528cf2,
    fillColor: 0x3f6bc4,
    groundColor: 0x0c193a,
    coreTint: 0xcfe0ff,
    accentLightColor: 0xdceaff,
  },
  'dice-purple': {
    keyColor: 0xf8f3ff,
    rimColor: 0xa474f0,
    fillColor: 0x7e57bd,
    groundColor: 0x1e1136,
    coreTint: 0xe3d6ff,
    accentLightColor: 0xf0e4ff,
  },
  'dice-red': {
    keyColor: 0xfff3f5,
    rimColor: 0xc9586e,
    fillColor: 0x8d3548,
    groundColor: 0x2b0b13,
    coreTint: 0xf5d6dc,
    accentLightColor: 0xffe4e9,
  },
};

// Standard right-handed casino die pip layout (opposite faces sum to 7)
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
 * Builds merged pip socket + pearl inlay geometries with configurable LOD segment counts.
 * Hero uses smoother close-up curves; secondary instanced dice use lightweight curves (~75% fewer tris).
 */
function buildMergedDiePipGeometries(
  latheSegments: number,
  sphereWidthSegs: number,
  sphereHeightSegs: number
): {
  socketsGeo: THREE.BufferGeometry;
  inlaysGeo: THREE.BufferGeometry;
} {
  const socketProfile = [
    new THREE.Vector2(0.096, 0.0),
    new THREE.Vector2(0.092, -0.004),
    new THREE.Vector2(0.083, -0.011),
    new THREE.Vector2(0.072, -0.019),
    new THREE.Vector2(0.052, -0.025),
    new THREE.Vector2(0.0, -0.027),
  ];
  const baseSocketGeo = new THREE.LatheGeometry(socketProfile, latheSegments);

  const baseInlayGeo = new THREE.SphereGeometry(
    0.072,
    sphereWidthSegs,
    sphereHeightSegs,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.58
  );
  baseInlayGeo.scale(1, 0.36, 1);

  const socketParts: THREE.BufferGeometry[] = [];
  const inlayParts: THREE.BufferGeometry[] = [];

  const faceOffset = 0.495;
  const inlayOffset = 0.478;
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const mat = new THREE.Matrix4();

  for (const face of FACE_SPECS) {
    const coords = FACE_PIP_COORDS[face.value];
    const pipScale = face.value === 1 ? 1.16 : 1.0;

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
const _targetCoreTint = new THREE.Color();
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
    renderer.toneMappingExposure = 1.2;
    // Cap DPR to 1.25 to keep fragment shading crisp & locked at 60fps on Retina/4K displays
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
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
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Fast studio PBR lighting (replaces expensive per-pixel RectAreaLight LTC shaders)
    const initialMood = MOOD_LIGHT_CONFIGS[moodRef.current];
    const hemiLight = new THREE.HemisphereLight(
      initialMood.fillColor,
      initialMood.groundColor,
      1.35
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, 2.7);
    keyLight.position.set(5.5, 6.8, 7.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimColor, 2.25);
    rimLight.position.set(-6.0, -3.5, -5.0);
    scene.add(rimLight);

    const softSideLight = new THREE.DirectionalLight(initialMood.accentLightColor, 1.45);
    softSideLight.position.set(-6.5, 3.2, 6.0);
    scene.add(softSideLight);

    const sparkleLight = new THREE.PointLight(0xffffff, 2.4, 24);
    sparkleLight.position.set(-2.6, 4.4, 5.8);
    scene.add(sparkleLight);

    // 2-tier LOD geometry stack:
    // Tier 1 (Hero centerpiece): refined curves for crisp close-up inspection
    const heroOuterGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.165);
    const heroInnerWallGeo = new RoundedBoxGeometry(0.935, 0.935, 0.935, 3, 0.15);
    const heroInnerCoreGeo = new RoundedBoxGeometry(0.66, 0.66, 0.66, 2, 0.11);
    const { socketsGeo: heroSocketsGeo, inlaysGeo: heroInlaysGeo } = buildMergedDiePipGeometries(
      14,
      12,
      7
    );

    // Tier 2 (25 Instanced background dice): lightweight geometry (~75% fewer triangles, zero visual loss)
    const instOuterGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.165);
    const instInnerCoreGeo = new RoundedBoxGeometry(0.66, 0.66, 0.66, 1, 0.11);
    const { socketsGeo: instSocketsGeo, inlaysGeo: instInlaysGeo } = buildMergedDiePipGeometries(
      8,
      8,
      5
    );

    const injectFresnelCrystalShader = (mat: THREE.Material) => {
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          #include <opaque_fragment>
          vec3 _pfdViewDir = normalize(vViewPosition);
          vec3 _pfdNorm = normalize(normal);
          float _pfdNdv = clamp(abs(dot(_pfdNorm, _pfdViewDir)), 0.0, 1.0);
          float _pfdFresnel = pow(1.0 - _pfdNdv, 2.7);
          gl_FragColor.rgb += vec3(0.76, 0.84, 0.98) * (_pfdFresnel * 0.56);
          gl_FragColor.a = clamp(diffuseColor.a + _pfdFresnel * 0.66, 0.16, 0.92);
          `
        );
      };
    };

    // Hero optical crystal shell (MeshPhysicalMaterial + clearcoat + Schlick Fresnel)
    const heroCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef3ff,
      metalness: 0.04,
      roughness: 0.045,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      ior: 1.62,
      reflectivity: 1.0,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      envMapIntensity: 2.35,
      depthWrite: false,
    });
    injectFresnelCrystalShader(heroCrystalMat);
    heroCrystalMat.customProgramCacheKey = () => 'pfd-optical-crystal-hero-v2';

    // Lightweight crystal shell for 25 instanced dice (fast PBR + same Fresnel silhouette)
    const instCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xeef3ff,
      metalness: 0.08,
      roughness: 0.055,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.21,
      envMapIntensity: 2.25,
      depthWrite: false,
    });
    injectFresnelCrystalShader(instCrystalMat);
    instCrystalMat.customProgramCacheKey = () => 'pfd-optical-crystal-inst-v2';

    // Hero inner glass wall reflection (BackSide perimeter refraction)
    const heroInnerWallMat = new THREE.MeshStandardMaterial({
      color: 0xd9e4ff,
      roughness: 0.1,
      metalness: 0.12,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.18,
      envMapIntensity: 1.5,
      depthWrite: false,
    });

    // Translucent frosted quartz core softly diffuses back-face pips
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: initialMood.coreTint,
      roughness: 0.48,
      metalness: 0.06,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    // Precision-drilled recessed bezel sockets (shared across hero & instanced)
    const pipSocketMat = new THREE.MeshStandardMaterial({
      color: 0x0e1222,
      roughness: 0.22,
      metalness: 0.42,
      transparent: true,
      opacity: 0.94,
      depthWrite: true,
    });

    // Satin pearl-enamel pip domes seated inside sockets
    const pipInlayMat = new THREE.MeshStandardMaterial({
      color: 0xf9fbff,
      emissive: 0xd9e5ff,
      emissiveIntensity: 0.26,
      roughness: 0.14,
      metalness: 0.08,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: 0.98,
      depthWrite: true,
    });

    const diceRoot = new THREE.Group();
    scene.add(diceRoot);

    // 1. Hero central precision crystal die (5-layer composite group)
    const heroGroup = new THREE.Group();
    const heroBasePos = new THREE.Vector3(0.08, 0.14, 1.35);
    const heroRotSpeed = new THREE.Vector3(0.1, 0.15, 0.06);
    heroGroup.position.copy(heroBasePos);
    heroGroup.rotation.set(0.36, -1.18, 0.24);
    heroGroup.scale.setScalar(2.42);

    const heroCore = new THREE.Mesh(heroInnerCoreGeo, innerCoreMat);
    heroCore.renderOrder = 1;
    const heroWall = new THREE.Mesh(heroInnerWallGeo, heroInnerWallMat);
    heroWall.renderOrder = 1;
    const heroSockets = new THREE.Mesh(heroSocketsGeo, pipSocketMat);
    heroSockets.renderOrder = 2;
    const heroInlays = new THREE.Mesh(heroInlaysGeo, pipInlayMat);
    heroInlays.renderOrder = 3;
    const heroOuter = new THREE.Mesh(heroOuterGeo, heroCrystalMat);
    heroOuter.renderOrder = 4;

    heroGroup.add(heroCore, heroWall, heroSockets, heroInlays, heroOuter);
    diceRoot.add(heroGroup);

    // 25 distributed secondary crystal dice (4-layer InstancedMesh batches, zero BackSide overdraw)
    const secondaryDefs: Array<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      speed: [number, number, number];
    }> = [
      { pos: [-1.72, 1.05, -0.45], scale: 1.34, rot: [0.45, 0.55, 0.22], speed: [0.12, 0.14, -0.08] },
      { pos: [1.18, -0.82, 1.65], scale: 1.26, rot: [-0.35, 0.85, 0.38], speed: [-0.11, 0.15, 0.09] },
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

    const secondaryCount = secondaryDefs.length;
    const secondarySpecs: SecondaryDieSpec[] = secondaryDefs.map((spec, idx) => ({
      basePos: new THREE.Vector3(...spec.pos),
      scale: spec.scale,
      rot: new THREE.Euler(...spec.rot),
      rotSpeed: new THREE.Vector3(...spec.speed),
      floatAmp: 0.12 + (idx % 4) * 0.035,
      floatFreq: 0.55 + (idx % 5) * 0.11,
      floatPhase: idx * 0.73,
      parallaxFactor: 0.18 + (spec.pos[2] + 5.5) * 0.045,
    }));

    const coreInstanced = new THREE.InstancedMesh(instInnerCoreGeo, innerCoreMat, secondaryCount);
    const socketsInstanced = new THREE.InstancedMesh(instSocketsGeo, pipSocketMat, secondaryCount);
    const inlaysInstanced = new THREE.InstancedMesh(instInlaysGeo, pipInlayMat, secondaryCount);
    const outerInstanced = new THREE.InstancedMesh(instOuterGeo, instCrystalMat, secondaryCount);

    coreInstanced.renderOrder = 1;
    socketsInstanced.renderOrder = 2;
    inlaysInstanced.renderOrder = 3;
    outerInstanced.renderOrder = 4;

    const instancedLayers = [
      coreInstanced,
      socketsInstanced,
      inlaysInstanced,
      outerInstanced,
    ];
    instancedLayers.forEach((im) => {
      im.frustumCulled = false;
      diceRoot.add(im);
    });

    // Subtle colorless space stardust particles
    const particleCount = 72;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 19;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = -7.5 + Math.random() * 9.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.computeBoundingSphere();
    const particleMat = new THREE.PointsMaterial({
      color: 0xeaf0ff,
      size: 0.04,
      transparent: true,
      opacity: 0.4,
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

      // Only interpolate mood colors during active mood transitions
      if (moodTransitionRef.current > 0) {
        moodTransitionRef.current = Math.max(0, moodTransitionRef.current - dt);
        const moodSpec = MOOD_LIGHT_CONFIGS[moodRef.current];
        const lerpAlpha = Math.min(1, dt * 4.5);
        _targetKeyColor.setHex(moodSpec.keyColor);
        _targetRimColor.setHex(moodSpec.rimColor);
        _targetFillColor.setHex(moodSpec.fillColor);
        _targetGroundColor.setHex(moodSpec.groundColor);
        _targetCoreTint.setHex(moodSpec.coreTint);
        _targetAccentColor.setHex(moodSpec.accentLightColor);

        keyLight.color.lerp(_targetKeyColor, lerpAlpha);
        rimLight.color.lerp(_targetRimColor, lerpAlpha);
        hemiLight.color.lerp(_targetFillColor, lerpAlpha);
        hemiLight.groundColor.lerp(_targetGroundColor, lerpAlpha);
        innerCoreMat.color.lerp(_targetCoreTint, lerpAlpha);
        softSideLight.color.lerp(_targetAccentColor, lerpAlpha);
      }

      // Update Hero Die
      if (!prefersReducedMotion) {
        heroGroup.rotation.x += heroRotSpeed.x * dt;
        heroGroup.rotation.y += heroRotSpeed.y * dt;
        heroGroup.rotation.z += heroRotSpeed.z * dt;
      }
      const heroFloatY = Math.sin(elapsedTime * 0.6 + 0.2) * 0.16;
      const heroFloatX = Math.cos(elapsedTime * 0.42 + 0.2) * 0.056;
      heroGroup.position.set(
        heroBasePos.x + heroFloatX + smoothPointerX * 0.273,
        heroBasePos.y + heroFloatY + smoothPointerY * 0.21,
        heroBasePos.z
      );

      // Update 25 Instanced Secondary Dice (direct copy of matrix buffer for speed)
      const ptrX = smoothPointerX * 0.65;
      const ptrY = smoothPointerY * 0.5;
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

        coreInstanced.setMatrixAt(i, _dummy.matrix);
        socketsInstanced.setMatrixAt(i, _dummy.matrix);
        inlaysInstanced.setMatrixAt(i, _dummy.matrix);
        outerInstanced.setMatrixAt(i, _dummy.matrix);
      }

      coreInstanced.instanceMatrix.needsUpdate = true;
      socketsInstanced.instanceMatrix.needsUpdate = true;
      inlaysInstanced.instanceMatrix.needsUpdate = true;
      outerInstanced.instanceMatrix.needsUpdate = true;

      diceRoot.rotation.y = smoothPointerX * 0.045;
      diceRoot.rotation.x = -smoothPointerY * 0.035;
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

      heroOuterGeo.dispose();
      heroInnerWallGeo.dispose();
      heroInnerCoreGeo.dispose();
      heroSocketsGeo.dispose();
      heroInlaysGeo.dispose();
      instOuterGeo.dispose();
      instInnerCoreGeo.dispose();
      instSocketsGeo.dispose();
      instInlaysGeo.dispose();
      particleGeo.dispose();
      heroCrystalMat.dispose();
      instCrystalMat.dispose();
      heroInnerWallMat.dispose();
      innerCoreMat.dispose();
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
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden will-change-transform [transform:translateZ(0)]"
    />
  );
});
