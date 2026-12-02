import { ExternalLink } from 'lucide-react';
import { useEffect, useRef } from 'react';
import sanctuaryBackdropImg from '../assets/images/ancient_sanctuary_backdrop_1796202596964.jpg';
import ancientLeatherTomeImg from '../assets/images/ancient_leather_tome_1796202595055.jpg';
import { resolveAppAssetUrl } from '../utils/assetUrl';

interface AncientTomeDocumentaryProps {
  standalone?: boolean;
}

type DiceMaterial = 'aged-bone' | 'tarnished-bronze' | 'dark-obsidian';

interface OrbitDiceSpec {
  id: number;
  material: DiceMaterial;
  size: number;
  xPercent: number;
  yPercent: number;
  depth: number;
  tumble: 'a' | 'b' | 'c';
  delaySec: number;
  blurPx: number;
  opacity: number;
}

const ORBIT_DICE: OrbitDiceSpec[] = [
  { id: 1, material: 'aged-bone', size: 42, xPercent: 49, yPercent: 8, depth: 22, tumble: 'a', delaySec: -2, blurPx: 0, opacity: 1 },
  { id: 2, material: 'tarnished-bronze', size: 40, xPercent: 25, yPercent: 14, depth: 28, tumble: 'b', delaySec: -5, blurPx: 0, opacity: 1 },
  { id: 3, material: 'dark-obsidian', size: 38, xPercent: 72, yPercent: 14, depth: 26, tumble: 'c', delaySec: -8, blurPx: 0, opacity: 1 },
  { id: 4, material: 'dark-obsidian', size: 30, xPercent: 20, yPercent: 36, depth: 12, tumble: 'c', delaySec: -4, blurPx: 0.9, opacity: 0.85 },
  { id: 5, material: 'aged-bone', size: 32, xPercent: 77, yPercent: 34, depth: 14, tumble: 'a', delaySec: -11, blurPx: 0.8, opacity: 0.88 },
  { id: 6, material: 'aged-bone', size: 44, xPercent: 22, yPercent: 58, depth: 34, tumble: 'b', delaySec: -6, blurPx: 0, opacity: 1 },
  { id: 7, material: 'tarnished-bronze', size: 44, xPercent: 75, yPercent: 56, depth: 32, tumble: 'a', delaySec: -3, blurPx: 0, opacity: 1 },
  { id: 8, material: 'tarnished-bronze', size: 34, xPercent: 24, yPercent: 77, depth: 18, tumble: 'c', delaySec: -9, blurPx: 0.4, opacity: 0.94 },
  { id: 9, material: 'aged-bone', size: 36, xPercent: 73, yPercent: 79, depth: 24, tumble: 'b', delaySec: -1, blurPx: 0, opacity: 0.98 },
  { id: 10, material: 'dark-obsidian', size: 35, xPercent: 49, yPercent: 90, depth: 30, tumble: 'a', delaySec: -7, blurPx: 0, opacity: 0.98 },
];

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function getDiceSurfaceClasses(material: DiceMaterial): {
  face: string;
  pip: string;
} {
  switch (material) {
    case 'tarnished-bronze':
      return {
        face: 'bg-[radial-gradient(circle_at_30%_28%,#D9B468_0%,#8A6529_54%,#4A3211_100%)] border border-[#E8CA7A]/45 shadow-[inset_0_0_8px_rgba(25,14,4,0.65)]',
        pip: 'bg-[#FFF3C4] shadow-[0_0_6px_rgba(253,224,71,0.9),inset_0_1px_1px_rgba(120,78,20,0.8)]',
      };
    case 'dark-obsidian':
      return {
        face: 'bg-[radial-gradient(circle_at_28%_24%,#37312B_0%,#191512_58%,#090706_100%)] border border-[#B89242]/45 shadow-[inset_0_0_9px_rgba(0,0,0,0.85)]',
        pip: 'bg-[#FDE047] shadow-[0_0_7px_rgba(253,224,71,0.95),inset_0_1px_1px_rgba(90,62,10,0.9)]',
      };
    case 'aged-bone':
    default:
      return {
        face: 'bg-[radial-gradient(circle_at_30%_26%,#F3E7C9_0%,#C8B085_62%,#8C724A_100%)] border border-[#FFF4D4]/55 shadow-[inset_0_0_8px_rgba(62,43,20,0.45)]',
        pip: 'bg-[#291B0E] shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,244,214,0.45)]',
      };
  }
}

function DiceFace({
  pips,
  size,
  transform,
  material,
}: {
  pips: number;
  size: number;
  transform: string;
  material: DiceMaterial;
}) {
  const { face, pip } = getDiceSurfaceClasses(material);
  const activeIndices = PIP_LAYOUTS[pips] || PIP_LAYOUTS[1];
  const pipSize = Math.max(4, Math.round(size * 0.155));

  return (
    <div
      className={`absolute inset-0 rounded-[20%] grid grid-cols-3 grid-rows-3 p-[18%] place-items-center backface-visible ${face}`}
      style={{ transform }}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={activeIndices.includes(idx) ? `rounded-full ${pip}` : 'opacity-0'}
          style={
            activeIndices.includes(idx)
              ? { width: `${pipSize}px`, height: `${pipSize}px` }
              : undefined
          }
        />
      ))}
    </div>
  );
}

function AntiqueCube({ spec }: { spec: OrbitDiceSpec }) {
  const half = spec.size / 2;
  const tumbleClass =
    spec.tumble === 'a'
      ? 'dice-tumble-a'
      : spec.tumble === 'b'
        ? 'dice-tumble-b'
        : 'dice-tumble-c';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${spec.xPercent}%`,
        top: `${spec.yPercent}%`,
        zIndex: spec.depth > 25 ? 36 : 16,
        opacity: spec.opacity,
        filter: spec.blurPx > 0 ? `blur(${spec.blurPx}px)` : undefined,
        transform: `translate3d(calc(var(--px, 0px) * ${spec.depth}), calc(var(--py, 0px) * ${spec.depth}), 0)`,
      }}
    >
      <div className="dice-surge-scale">
        <div style={{ perspective: '680px' }}>
          <div
            className={`relative ${tumbleClass}`}
            style={{
              width: `${spec.size}px`,
              height: `${spec.size}px`,
              transformStyle: 'preserve-3d',
              animationDelay: `${spec.delaySec}s`,
            }}
          >
            <DiceFace pips={1} size={spec.size} material={spec.material} transform={`translateZ(${half}px)`} />
            <DiceFace pips={6} size={spec.size} material={spec.material} transform={`rotateY(180deg) translateZ(${half}px)`} />
            <DiceFace pips={3} size={spec.size} material={spec.material} transform={`rotateY(90deg) translateZ(${half}px)`} />
            <DiceFace pips={4} size={spec.size} material={spec.material} transform={`rotateY(-90deg) translateZ(${half}px)`} />
            <DiceFace pips={2} size={spec.size} material={spec.material} transform={`rotateX(90deg) translateZ(${half}px)`} />
            <DiceFace pips={5} size={spec.size} material={spec.material} transform={`rotateX(-90deg) translateZ(${half}px)`} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface DustParticle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  isBokeh: boolean;
}

function createOffscreenSprite(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) draw(octx, size);
  return off;
}

export function AncientTomeDocumentary({ standalone = false }: AncientTomeDocumentaryProps) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surgeTargetRef = useRef<number>(0);

  // Pointer parallax & 3D tome tilt via RAF -> CSS custom properties (zero React re-renders)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let targetNx = 0;
    let targetNy = 0;
    let curNx = 0;
    let curNy = 0;
    let rafId = 0;
    let isVisible = true;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    };

    const handlePointerLeave = () => {
      targetNx = 0;
      targetNy = 0;
    };

    const tick = () => {
      if (isVisible) {
        curNx += (targetNx - curNx) * 0.08;
        curNy += (targetNy - curNy) * 0.08;
        stageEl.style.setProperty('--tilt-rx', `${(-curNy * 7.5).toFixed(3)}deg`);
        stageEl.style.setProperty('--tilt-ry', `${(curNx * 9.5).toFixed(3)}deg`);
        stageEl.style.setProperty('--px', `${curNx.toFixed(4)}px`);
        stageEl.style.setProperty('--py', `${curNy.toFixed(4)}px`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(stageEl);

    stageEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    stageEl.addEventListener('pointerleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      stageEl.removeEventListener('pointermove', handlePointerMove);
      stageEl.removeEventListener('pointerleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // 60fps HTML5 Canvas atmospheric renderer with pre-baked offscreen sprites + IntersectionObserver pause
  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = motionQuery.matches;

    // Pre-baked offscreen sprites for crisp 60fps blitting
    const dustSprite = createOffscreenSprite(32, (octx, s) => {
      const r = s / 2;
      const g = octx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255, 252, 232, 1)');
      g.addColorStop(0.28, 'rgba(253, 224, 71, 0.85)');
      g.addColorStop(0.7, 'rgba(245, 158, 11, 0.2)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, s, s);
    });

    const bokehSprite = createOffscreenSprite(72, (octx, s) => {
      const r = s / 2;
      const g = octx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255, 248, 205, 0.45)');
      g.addColorStop(0.55, 'rgba(253, 224, 71, 0.2)');
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, s, s);
    });

    const coreGlowSprite = createOffscreenSprite(256, (octx, s) => {
      const r = s / 2;
      const g = octx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255, 252, 232, 0.72)');
      g.addColorStop(0.25, 'rgba(253, 224, 71, 0.45)');
      g.addColorStop(0.65, 'rgba(217, 119, 6, 0.14)');
      g.addColorStop(1, 'rgba(217, 119, 6, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, s, s);
    });

    let width = 0;
    let height = 0;
    let particles: DustParticle[] = [];

    const seedParticles = () => {
      const count = width < 640 ? 48 : 82;
      particles = Array.from({ length: count }).map((_, i) => {
        const isBokeh = i % 6 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          size: isBokeh ? 18 + Math.random() * 28 : 4 + Math.random() * 9,
          vy: -(isBokeh ? 10 + Math.random() * 14 : 16 + Math.random() * 26),
          vx: (Math.random() - 0.5) * 10,
          alpha: isBokeh ? 0.22 + Math.random() * 0.28 : 0.45 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          isBokeh,
        };
      });
    };

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(480, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) seedParticles();
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(stageEl);

    let isVisible = true;
    let rafId = 0;
    let lastTs = performance.now();
    let surgeLevel = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      surgeLevel += (surgeTargetRef.current - surgeLevel) * 0.1;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // 1. Volumetric God-Rays entering diagonally from upper-right temple window
      const raySourceX = width * 0.92;
      const raySourceY = -height * 0.08;
      const raySpecs = [
        { spreadStart: 0.58, spreadEnd: 0.72, alpha: 0.16, sway: 0.015 },
        { spreadStart: 0.76, spreadEnd: 0.92, alpha: 0.21, sway: -0.012 },
        { spreadStart: 0.97, spreadEnd: 1.11, alpha: 0.13, sway: 0.018 },
      ];
      const beamLen = Math.hypot(width, height) * 1.15;

      for (let i = 0; i < raySpecs.length; i++) {
        const spec = raySpecs[i];
        const wobble = reducedMotion ? 0 : Math.sin(t * 0.45 + i * 1.4) * spec.sway;
        const a1 = Math.PI * 0.5 + spec.spreadStart + wobble;
        const a2 = Math.PI * 0.5 + spec.spreadEnd + wobble;
        const x1 = raySourceX + Math.cos(a1) * beamLen;
        const y1 = raySourceY + Math.sin(a1) * beamLen;
        const x2 = raySourceX + Math.cos(a2) * beamLen;
        const y2 = raySourceY + Math.sin(a2) * beamLen;

        const grad = ctx.createLinearGradient(raySourceX, raySourceY, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
        const intensity = spec.alpha * (1 + surgeLevel * 0.48);
        grad.addColorStop(0, `rgba(255, 248, 214, ${intensity})`);
        grad.addColorStop(0.45, `rgba(253, 224, 71, ${intensity * 0.55})`);
        grad.addColorStop(1, 'rgba(217, 119, 6, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(raySourceX, raySourceY);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fill();
      }

      // 2. 12-Ray 360-degree Starburst + Spark Rays radiating from behind the tome
      const cx = width * 0.5;
      const cy = height * 0.48;
      const coreSize = Math.min(width, height) * (0.68 + surgeLevel * 0.16);
      ctx.globalAlpha = 0.58 + surgeLevel * 0.34;
      ctx.drawImage(coreGlowSprite, cx - coreSize * 0.5, cy - coreSize * 0.5, coreSize, coreSize);

      const numRays = 12;
      const maxRayR = Math.min(width, height) * (0.58 + surgeLevel * 0.24);
      const baseRot = reducedMotion ? 0 : t * (0.09 + surgeLevel * 0.14);

      for (let i = 0; i < numRays; i++) {
        const angle = (i / numRays) * Math.PI * 2 + baseRot;
        const halfWidth = 0.055 + (i % 2 === 0 ? 0.025 : 0.01);
        const len = maxRayR * (i % 2 === 0 ? 1 : 0.82);

        const ex = cx + Math.cos(angle) * len;
        const ey = cy + Math.sin(angle) * len;
        const rGrad = ctx.createLinearGradient(cx, cy, ex, ey);
        const rayAlpha = (i % 2 === 0 ? 0.24 : 0.16) * (1 + surgeLevel * 0.85);
        rGrad.addColorStop(0, `rgba(255, 252, 232, ${rayAlpha})`);
        rGrad.addColorStop(0.35, `rgba(253, 224, 71, ${rayAlpha * 0.65})`);
        rGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');

        ctx.globalAlpha = 1;
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle - halfWidth) * len, cy + Math.sin(angle - halfWidth) * len);
        ctx.lineTo(cx + Math.cos(angle + halfWidth) * len, cy + Math.sin(angle + halfWidth) * len);
        ctx.closePath();
        ctx.fill();

        // Sharp spark line inside alternating rays
        const sparkLen = len * (0.68 + 0.25 * Math.sin(t * 2.1 + i));
        ctx.strokeStyle = `rgba(255, 252, 232, ${0.18 + surgeLevel * 0.35})`;
        ctx.lineWidth = 1 + surgeLevel * 0.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * (len * 0.18), cy + Math.sin(angle) * (len * 0.18));
        ctx.lineTo(cx + Math.cos(angle) * sparkLen, cy + Math.sin(angle) * sparkLen);
        ctx.stroke();
      }

      // 3. Rising golden dust & warm bokeh orbs
      const speedMult = 1 + surgeLevel * 1.45;
      for (const p of particles) {
        if (!reducedMotion) {
          p.y += p.vy * speedMult * dt;
          p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * 8) * dt;
          if (p.y < -p.size) {
            p.y = height + p.size;
            p.x = Math.random() * width;
          }
          if (p.x < -p.size) p.x = width + p.size;
          if (p.x > width + p.size) p.x = -p.size;
        }
        const twinkle = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(t * 2.4 + p.phase);
        ctx.globalAlpha = Math.min(1, p.alpha * twinkle * (1 + surgeLevel * 0.38));
        const sprite = p.isBokeh ? bokehSprite : dustSprite;
        ctx.drawImage(sprite, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }

      ctx.restore();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame((nextNow) => {
          if (isVisible) renderFrame(nextNow);
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        if (nextVisible && !isVisible && !reducedMotion) {
          isVisible = true;
          lastTs = performance.now();
          rafId = window.requestAnimationFrame(renderFrame);
        } else {
          isVisible = nextVisible;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(stageEl);

    if (reducedMotion) {
      renderFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const setSurgeActive = (active: boolean) => {
    surgeTargetRef.current = active ? 1 : 0;
    if (stageRef.current) {
      stageRef.current.dataset.surge = active ? 'true' : 'false';
    }
  };

  return (
    <section
      ref={stageRef}
      data-surge="false"
      data-standalone={standalone ? 'true' : 'false'}
      aria-label="สารคดีน้องไดซ์"
      className="sanctuary-stage relative min-h-screen w-full overflow-hidden bg-[#0B0805] flex items-center justify-center select-none"
    >
      {/* 1. Ancient Sanctuary Stone Backdrop (flipped horizontally so light pours from top-right) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src={sanctuaryBackdropImg}
          alt=""
          className="w-full h-full object-cover object-center -scale-x-100 opacity-70 brightness-[0.82] contrast-[1.08]"
        />
        {/* Chiaroscuro deep shadow vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(11,8,5,0.18) 0%, rgba(11,8,5,0.68) 66%, rgba(8,5,3,0.96) 100%)',
          }}
        />
        {/* Top-right volumetric warm temple window flare */}
        <div
          className="absolute -top-24 -right-24 w-[65vw] h-[65vh] opacity-55 mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle at 80% 15%, rgba(255,244,194,0.42) 0%, rgba(253,224,71,0.16) 38%, transparent 72%)',
          }}
        />
      </div>

      {/* 2. Low-lying Volumetric Mist, Smoke & Ethereal Clouds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        <div
          className="sanctuary-mist-a absolute -bottom-24 -left-16 w-[80vw] h-[44vh] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(214,194,158,0.22) 0%, rgba(145,120,82,0.1) 48%, transparent 76%)',
          }}
        />
        <div
          className="sanctuary-mist-b absolute -bottom-20 -right-16 w-[85vw] h-[46vh] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(235,212,168,0.2) 0%, rgba(132,106,68,0.1) 50%, transparent 76%)',
          }}
        />
        <div
          className="sanctuary-mist-a absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[560px] h-[220px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,242,202,0.16) 0%, rgba(186,154,96,0.08) 55%, transparent 80%)',
          }}
        />
      </div>

      {/* 3. 60fps HTML5 Canvas (God-rays, 12-ray starburst, golden dust & bokeh) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] w-full h-full"
      />

      {/* 4. Central Sanctuary Stage Composition (Backlight + Tome + Cutout + 10 Orbiting 3D Dice + Cast-Brass Button) */}
      <div className="relative z-10 w-full max-w-[960px] mx-auto px-4 py-12 flex items-center justify-center min-h-[620px] sm:min-h-[720px]">
        {/* Dual Counter-Rotating Conic Starburst Rings + Intense Radiant Core Behind the Tome */}
        <div
          aria-hidden="true"
          className="sanctuary-halo-core pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[680px] aspect-square flex items-center justify-center z-[8]"
        >
          <div
            className="sanctuary-starburst-cw absolute inset-0 rounded-full mix-blend-screen opacity-55"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(255,252,232,0.22) 0deg 4deg, transparent 4deg 18deg, rgba(253,224,71,0.16) 18deg 21deg, transparent 21deg 30deg)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 45%, transparent 72%)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 45%, transparent 72%)',
            }}
          />
          <div
            className="sanctuary-starburst-ccw absolute inset-8 rounded-full mix-blend-screen opacity-50"
            style={{
              background:
                'repeating-conic-gradient(from 12deg, rgba(253,224,71,0.2) 0deg 3deg, transparent 3deg 24deg)',
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 42%, transparent 70%)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 42%, transparent 70%)',
            }}
          />
          <div
            className="absolute inset-12 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,252,232,0.78) 0%, rgba(253,224,71,0.42) 32%, rgba(217,119,6,0.14) 58%, transparent 74%)',
            }}
          />
        </div>

        {/* 10 Orbiting True 3D Antique Dice */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {ORBIT_DICE.map((die) => (
            <AntiqueCube key={die.id} spec={die} />
          ))}
        </div>

        {/* Ground Contact Shadow Below Levitating Tome */}
        <div
          aria-hidden="true"
          className="tome-shadow-pulse pointer-events-none absolute bottom-[11%] left-1/2 -translate-x-1/2 w-[260px] sm:w-[340px] h-10 rounded-full blur-xl z-[9]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, transparent 80%)',
          }}
        />

        {/* 5. Floating & Tilting Closed 17th-Century Leather Tome + Embedded 10-Member Cutout */}
        <div
          className="relative z-20 flex flex-col items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          <div className="tome-levitate-wrap relative w-[270px] sm:w-[350px] md:w-[390px] aspect-[3/4]">
            <div
              className="relative w-full h-full"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg))',
              }}
            >
              {/* Closed Leather Tome Image — softly radial-masked so NO hard black rectangle border exists */}
              <div
                className="relative w-full h-full"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 84% 88% at 50% 50%, #000 62%, rgba(0,0,0,0.72) 78%, transparent 98%)',
                  maskImage:
                    'radial-gradient(ellipse 84% 88% at 50% 50%, #000 62%, rgba(0,0,0,0.72) 78%, transparent 98%)',
                }}
              >
                <img
                  src={ancientLeatherTomeImg}
                  alt=""
                  draggable={false}
                  className="w-full h-full object-cover brightness-[0.94] contrast-[1.08] drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]"
                />
                {/* Top-right golden sanctuary light graze */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 mix-blend-screen opacity-65"
                  style={{
                    background:
                      'radial-gradient(ellipse 75% 65% at 82% 16%, rgba(255,244,196,0.34) 0%, rgba(253,224,71,0.12) 45%, transparent 78%)',
                  }}
                />
              </div>

              {/* Luminous Golden Halo Specifically Behind Members Silhouette (Never Obscuring Faces) */}
              <div
                aria-hidden="true"
                className="sanctuary-member-halo pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[58%] rounded-full z-[22] opacity-80 mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(255,252,232,0.88) 0%, rgba(253,224,71,0.48) 38%, rgba(217,119,6,0.16) 68%, transparent 88%)',
                }}
              />

              {/* DICE 10-Member Cutout Embedded on the Front Leather Cover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[13%] top-[23%] bottom-[17%] z-[26] flex items-end justify-center"
                style={{
                  transform:
                    'translate3d(calc(var(--px, 0px) * 9), calc(var(--py, 0px) * 7), 16px)',
                }}
              >
                <div
                  className="relative w-full h-full flex items-end justify-center"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 92% 94% at 50% 45%, #000 66%, rgba(0,0,0,0.75) 83%, transparent 99%)',
                    maskImage:
                      'radial-gradient(ellipse 92% 94% at 50% 45%, #000 66%, rgba(0,0,0,0.75) 83%, transparent 99%)',
                  }}
                >
                  <img
                    src={resolveAppAssetUrl('/assets/aistudio/DICEPOSDEBUTnoBG_678bd2d8.png')}
                    alt=""
                    draggable={false}
                    className="w-full h-full object-contain object-bottom opacity-[0.9] sepia-[0.16] contrast-[1.06] brightness-[0.98] drop-shadow-[0_14px_18px_rgba(12,7,3,0.92)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6. Stable Front-Layer Cast-Brass Awakening Button (Fixed Outside Floating Tome, Centered Scale Only) */}
        <div className="absolute bottom-[13%] sm:bottom-[14%] left-1/2 -translate-x-1/2 z-40">
          {/* Expanding Golden Shockwave Ring */}
          <span
            aria-hidden="true"
            className="brass-shockwave-ring absolute left-1/2 top-1/2 w-52 h-16 rounded-full border-2 border-[#FDE047]/80 shadow-[0_0_24px_rgba(253,224,71,0.7)]"
          />

          <a
            href="https://documentary.prizefordice.com"
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => setSurgeActive(true)}
            onMouseLeave={() => setSurgeActive(false)}
            onFocus={() => setSurgeActive(true)}
            onBlur={() => setSurgeActive(false)}
            className="group relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[linear-gradient(180deg,#E8C56C_0%,#B78932_48%,#815B1B_100%)] text-[#1D1206] font-bold text-sm sm:text-base tracking-wide border border-[#FFF1B8]/70 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.9),0_0_22px_rgba(253,224,71,0.28),inset_0_1px_1px_rgba(255,250,224,0.85),inset_0_-2px_4px_rgba(61,39,8,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.06] focus-visible:scale-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
          >
            {/* Molten gold hover aura behind label */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-2xl bg-[radial-gradient(circle,rgba(253,224,71,0.45)_0%,transparent_72%)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 -z-10"
            />

            {/* Specular diagonal sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
            >
              <span className="brass-sweep-glint block w-1/3 h-full bg-gradient-to-r from-transparent via-white/65 to-transparent" />
            </span>

            {/* 4 Corner Star Sparkles */}
            <span aria-hidden="true" className="brass-corner-spark absolute -top-1.5 -left-1.5 w-3 h-3 text-[#FFFCE8]">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-full h-full drop-shadow-[0_0_6px_#FDE047]">
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" />
              </svg>
            </span>
            <span aria-hidden="true" className="brass-corner-spark absolute -top-1.5 -right-1.5 w-3 h-3 text-[#FFFCE8]">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-full h-full drop-shadow-[0_0_6px_#FDE047]">
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" />
              </svg>
            </span>
            <span aria-hidden="true" className="brass-corner-spark absolute -bottom-1.5 -left-1.5 w-3 h-3 text-[#FFFCE8]">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-full h-full drop-shadow-[0_0_6px_#FDE047]">
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" />
              </svg>
            </span>
            <span aria-hidden="true" className="brass-corner-spark absolute -bottom-1.5 -right-1.5 w-3 h-3 text-[#FFFCE8]">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-full h-full drop-shadow-[0_0_6px_#FDE047]">
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" />
              </svg>
            </span>

            <span className="relative z-10 drop-shadow-[0_1px_0_rgba(255,244,200,0.45)]">
              สารคดีน้องไดซ์
            </span>
            <ExternalLink className="relative z-10 w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
}
