import { FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Eye,
  EyeOff,
  Globe,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getLanguageOption, LANGUAGE_OPTIONS, useLanguage } from '../context/LanguageContext';
import { lookupUiTranslation } from '../data/uiTranslations';
import { cmsStore } from '../services/cmsStore';
import { CountdownMood, DiceFinaleStage, PreLaunchDiceCanvas } from './PreLaunchDiceCanvas';

interface PreLaunchCountdownPageProps {
  targetIso?: string;
  dashMode?: boolean;
  onNavigateAdmin: () => void;
  onNavigateHome?: () => void;
  onNavigatePath?: (path: string) => void;
  onCountdownComplete?: () => void;
}

interface CountdownParts {
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

type FinalePhase = 'idle' | 'exit-ui' | 'converge' | 'implode' | 'explode' | 'revealed';

const DEFAULT_COUNTDOWN_ISO = '2026-12-16T20:00:00+07:00';

const SEGMENT_MAP: Record<string, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
  '-': [false, false, false, false, false, false, true],
};

const MOOD_THEME_ITEMS: Array<{
  id: CountdownMood;
  label: string;
  icon: string;
  accentHex: string;
  ringClass: string;
  primaryGlow: string;
  secondaryGlow: string;
  tertiaryGlow: string;
  burstCoreRgba: string;
  burstMidRgba: string;
  burstOuterRgba: string;
  ringPrimary: string;
  ringSecondary: string;
  ringTertiary: string;
  rayColor: string;
}> = [
  {
    id: 'prize',
    label: 'PRIZE',
    icon: '/assets/aistudio/PRIZEBLACK_c433df6e.png',
    accentHex: '#F3F5FA',
    ringClass: 'ring-white/60 border-white/55',
    primaryGlow: 'radial-gradient(circle at 22% 24%, rgba(44, 56, 114, 0.34), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 78% 72%, rgba(92, 34, 48, 0.28), transparent 54%)',
    tertiaryGlow: 'radial-gradient(circle at 52% 48%, rgba(36, 40, 68, 0.22), transparent 60%)',
    burstCoreRgba: 'rgba(255, 255, 255, 1)',
    burstMidRgba: 'rgba(205, 192, 255, 0.85)',
    burstOuterRgba: 'rgba(109, 74, 255, 0.42)',
    ringPrimary: 'rgba(255, 255, 255, 0.96)',
    ringSecondary: 'rgba(185, 167, 255, 0.78)',
    ringTertiary: 'rgba(130, 166, 255, 0.56)',
    rayColor: 'rgba(218, 206, 255, 0.28)',
  },
  {
    id: 'dice-blue',
    label: 'DICE BLUE',
    icon: '/assets/aistudio/DICEBLUE_fa3c7675.png',
    accentHex: '#C7DCFF',
    ringClass: 'ring-[#7DA8F7]/65 border-[#7DA8F7]/55',
    primaryGlow: 'radial-gradient(circle at 24% 28%, rgba(44, 78, 160, 0.38), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 76% 68%, rgba(36, 58, 122, 0.32), transparent 55%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 42%, rgba(58, 92, 168, 0.22), transparent 58%)',
    burstCoreRgba: 'rgba(255, 255, 255, 1)',
    burstMidRgba: 'rgba(155, 200, 255, 0.88)',
    burstOuterRgba: 'rgba(63, 130, 246, 0.45)',
    ringPrimary: 'rgba(240, 248, 255, 0.96)',
    ringSecondary: 'rgba(125, 178, 255, 0.82)',
    ringTertiary: 'rgba(79, 142, 247, 0.58)',
    rayColor: 'rgba(155, 200, 255, 0.3)',
  },
  {
    id: 'dice-purple',
    label: 'DICE PURPLE',
    icon: '/assets/aistudio/DICEPURPLE_1fa45834.png',
    accentHex: '#E0CDFF',
    ringClass: 'ring-[#B08CEB]/65 border-[#B08CEB]/55',
    primaryGlow: 'radial-gradient(circle at 25% 30%, rgba(96, 62, 148, 0.36), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 75% 70%, rgba(74, 48, 118, 0.3), transparent 54%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 45%, rgba(116, 76, 166, 0.22), transparent 58%)',
    burstCoreRgba: 'rgba(255, 255, 255, 1)',
    burstMidRgba: 'rgba(218, 184, 255, 0.9)',
    burstOuterRgba: 'rgba(152, 96, 246, 0.45)',
    ringPrimary: 'rgba(248, 242, 255, 0.96)',
    ringSecondary: 'rgba(202, 158, 255, 0.82)',
    ringTertiary: 'rgba(162, 116, 242, 0.58)',
    rayColor: 'rgba(214, 176, 255, 0.3)',
  },
  {
    id: 'dice-red',
    label: 'DICE RED',
    icon: '/assets/aistudio/DICERED_41e8cdc1.png',
    accentHex: '#F9C4CE',
    ringClass: 'ring-[#CC6F82]/65 border-[#CC6F82]/55',
    primaryGlow: 'radial-gradient(circle at 26% 30%, rgba(126, 36, 56, 0.36), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 76% 72%, rgba(96, 26, 44, 0.32), transparent 55%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 48%, rgba(136, 44, 66, 0.22), transparent 58%)',
    burstCoreRgba: 'rgba(255, 250, 252, 1)',
    burstMidRgba: 'rgba(255, 168, 186, 0.88)',
    burstOuterRgba: 'rgba(225, 76, 108, 0.44)',
    ringPrimary: 'rgba(255, 242, 245, 0.96)',
    ringSecondary: 'rgba(255, 148, 172, 0.8)',
    ringTertiary: 'rgba(217, 88, 112, 0.58)',
    rayColor: 'rgba(255, 174, 192, 0.28)',
  },
];

function tPhrase(thText: string, lang: string): string {
  if (lang === 'th') return thText;
  return lookupUiTranslation(thText, lang) || lookupUiTranslation(thText, 'en') || thText;
}

function computeCountdownParts(targetMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - Date.now());
  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, completed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds, completed: false };
}

const SevenSegmentDigit = memo(function SevenSegmentDigit({
  digit,
  color,
  compact,
}: {
  digit: string;
  color: string;
  compact: boolean;
}) {
  const active = SEGMENT_MAP[digit] || SEGMENT_MAP['0'];

  return (
    <svg
      viewBox="0 0 54 96"
      className={
        compact
          ? 'w-[16px] h-[28px] min-[380px]:w-[20px] min-[380px]:h-[36px] sm:w-[30px] sm:h-[54px] md:w-[36px] md:h-[64px] [@media(max-height:560px)]:w-[20px] [@media(max-height:560px)]:h-[36px]'
          : 'w-[22px] h-[39px] min-[380px]:w-[25px] min-[380px]:h-[44px] sm:w-[33px] sm:h-[58px] md:w-[40px] md:h-[70px] [@media(max-height:560px)]:w-[22px] [@media(max-height:560px)]:h-[38px]'
      }
      aria-hidden="true"
    >
      <polygon points="10,4 44,4 39,12 15,12" fill={color} opacity={active[0] ? 0.96 : 0.08} />
      <polygon points="46,7 50,12 47,44 41,47 38,41 41,14" fill={color} opacity={active[1] ? 0.96 : 0.08} />
      <polygon points="41,49 46,53 43,85 38,90 35,82 37,55" fill={color} opacity={active[2] ? 0.96 : 0.08} />
      <polygon points="11,84 36,84 40,92 6,92" fill={color} opacity={active[3] ? 0.96 : 0.08} />
      <polygon points="7,53 12,49 15,55 12,82 6,89 4,84" fill={color} opacity={active[4] ? 0.96 : 0.08} />
      <polygon points="11,7 16,14 14,41 8,47 5,43 8,12" fill={color} opacity={active[5] ? 0.96 : 0.08} />
      <polygon points="13,44 40,44 43,48 39,52 12,52 9,48" fill={color} opacity={active[6] ? 0.96 : 0.08} />
    </svg>
  );
});

const SevenSegmentColon = memo(function SevenSegmentColon({
  color,
  blink,
  compact,
}: {
  color: string;
  blink: boolean;
  compact: boolean;
}) {
  return (
    <div
      className={`flex flex-col justify-center gap-2 sm:gap-3.5 transition-opacity duration-150 ${
        compact ? 'px-0.5 sm:px-1.5' : 'px-0.5 min-[380px]:px-1 sm:px-2'
      } ${blink ? 'opacity-85' : 'opacity-30'}`}
      aria-hidden="true"
    >
      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: color }} />
    </div>
  );
});

const CountdownClockPanel = memo(function CountdownClockPanel({
  targetIso,
  dashMode,
  accentHex,
  lang,
  onCountdownComplete,
}: {
  targetIso?: string;
  dashMode: boolean;
  accentHex: string;
  lang: string;
  onCountdownComplete?: () => void;
}) {
  const completeNotifiedRef = useRef(false);
  const onCountdownCompleteRef = useRef(onCountdownComplete);
  onCountdownCompleteRef.current = onCountdownComplete;

  const parsedTargetMs = useMemo(() => {
    const candidate = Date.parse(targetIso || DEFAULT_COUNTDOWN_ISO);
    if (Number.isFinite(candidate)) return candidate;
    return Date.parse(DEFAULT_COUNTDOWN_ISO);
  }, [targetIso]);

  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdownParts(parsedTargetMs)
  );

  useEffect(() => {
    completeNotifiedRef.current = false;
    if (dashMode) return;
    const syncParts = () => {
      const next = computeCountdownParts(parsedTargetMs);
      setCountdown((prev) => {
        if (
          prev.hours === next.hours &&
          prev.minutes === next.minutes &&
          prev.seconds === next.seconds &&
          prev.completed === next.completed
        ) {
          return prev;
        }
        return next;
      });
      if (next.completed && !completeNotifiedRef.current) {
        completeNotifiedRef.current = true;
        onCountdownCompleteRef.current?.();
      }
    };
    syncParts();
    const timer = window.setInterval(syncParts, 1000);
    return () => window.clearInterval(timer);
  }, [dashMode, parsedTargetMs]);

  const hoursStr = dashMode ? '--' : String(countdown.hours).padStart(2, '0');
  const minutesStr = dashMode ? '--' : String(countdown.minutes).padStart(2, '0');
  const secondsStr = dashMode ? '--' : String(countdown.seconds).padStart(2, '0');
  const isCompact = hoursStr.length >= 3;
  const colonBlink = dashMode ? true : countdown.seconds % 2 === 0;

  return (
    <div
      className="w-full max-w-[560px] rounded-2xl border border-white/12 bg-[rgba(11,12,20,0.74)] backdrop-blur-md px-3 py-3.5 min-[380px]:px-4 min-[380px]:py-4 sm:px-8 sm:py-6 [@media(max-height:560px)]:py-2.5 [@media(max-height:560px)]:px-4 shadow-[0_24px_64px_rgba(0,0,0,0.55)] [contain:layout_style]"
      role="timer"
      aria-live="off"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pb-3 sm:pb-5 [@media(max-height:560px)]:pb-2 text-[10px] sm:text-xs">
        <span className="tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/75 font-medium">
          OFFICIAL LAUNCH COUNTDOWN
        </span>
        <span className="text-[#94A8F8] font-normal">
          {tPhrase('นับถอยหลังสู่การเปิดตัวอย่างเป็นทางการ', lang)}
        </span>
      </div>

      <div className="flex items-center justify-center gap-1 min-[380px]:gap-1.5 sm:gap-3 tabular-nums">
        {/* Hours */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2">
          <div
            data-no-translate
            className={`rounded-xl border border-white/10 bg-[rgba(255,255,255,0.025)] flex items-center ${
              isCompact
                ? 'px-2 py-1.5 min-[380px]:px-2.5 min-[380px]:py-2 sm:px-3.5 sm:py-3 gap-0.5 sm:gap-1'
                : 'px-2.5 py-2 min-[380px]:px-3 sm:px-4 sm:py-3 gap-1'
            }`}
          >
            {hoursStr.split('').map((digit, idx) => (
              <SevenSegmentDigit
                key={`h-${idx}`}
                digit={digit}
                color={accentHex}
                compact={isCompact}
              />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/60 font-medium uppercase">
            {tPhrase('ชั่วโมง', lang)}
          </span>
        </div>

        <div data-no-translate className="pb-5 sm:pb-6">
          <SevenSegmentColon color={accentHex} blink={colonBlink} compact={isCompact} />
        </div>

        {/* Minutes */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2">
          <div
            data-no-translate
            className={`rounded-xl border border-white/10 bg-[rgba(255,255,255,0.025)] flex items-center ${
              isCompact
                ? 'px-2 py-1.5 min-[380px]:px-2.5 min-[380px]:py-2 sm:px-3.5 sm:py-3 gap-0.5 sm:gap-1'
                : 'px-2.5 py-2 min-[380px]:px-3 sm:px-4 sm:py-3 gap-1'
            }`}
          >
            {minutesStr.split('').map((digit, idx) => (
              <SevenSegmentDigit
                key={`m-${idx}`}
                digit={digit}
                color={accentHex}
                compact={isCompact}
              />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/60 font-medium uppercase">
            {tPhrase('นาที', lang)}
          </span>
        </div>

        <div data-no-translate className="pb-5 sm:pb-6">
          <SevenSegmentColon color={accentHex} blink={colonBlink} compact={isCompact} />
        </div>

        {/* Seconds */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2">
          <div
            data-no-translate
            className={`rounded-xl border border-white/10 bg-[rgba(255,255,255,0.025)] flex items-center ${
              isCompact
                ? 'px-2 py-1.5 min-[380px]:px-2.5 min-[380px]:py-2 sm:px-3.5 sm:py-3 gap-0.5 sm:gap-1'
                : 'px-2.5 py-2 min-[380px]:px-3 sm:px-4 sm:py-3 gap-1'
            }`}
          >
            {secondsStr.split('').map((digit, idx) => (
              <SevenSegmentDigit
                key={`s-${idx}`}
                digit={digit}
                color={accentHex}
                compact={isCompact}
              />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/60 font-medium uppercase">
            {tPhrase('วินาที', lang)}
          </span>
        </div>
      </div>
    </div>
  );
});

export function PreLaunchCountdownPage({
  targetIso,
  dashMode = false,
  onNavigateAdmin,
  onNavigateHome,
  onNavigatePath,
  onCountdownComplete,
}: PreLaunchCountdownPageProps) {
  const { lang, setLang } = useLanguage();
  const { status, adminUser, signIn, signOut } = useAdminAuth();
  const prefersReducedMotion = useReducedMotion();
  const [mood, setMood] = useState<CountdownMood>('prize');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [logoImgFailed, setLogoImgFailed] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const [finalePhase, setFinalePhase] = useState<FinalePhase>('idle');
  const [isPreviewFinale, setIsPreviewFinale] = useState(false);
  const finaleTimersRef = useRef<number[]>([]);
  const onCountdownCompleteRef = useRef(onCountdownComplete);
  onCountdownCompleteRef.current = onCountdownComplete;

  const clearFinaleTimers = useCallback(() => {
    finaleTimersRef.current.forEach((id) => window.clearTimeout(id));
    finaleTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearFinaleTimers();
  }, [clearFinaleTimers]);

  const startGrandFinale = useCallback(
    (previewMode = false) => {
      clearFinaleTimers();
      setIsPreviewFinale(previewMode);
      setAdminModalOpen(false);
      setLangMenuOpen(false);

      if (prefersReducedMotion) {
        setFinalePhase('revealed');
        const tQuick = window.setTimeout(() => {
          const isStandalonePreviewRoute =
            window.location.pathname.endsWith('/countdown') ||
            window.location.pathname.endsWith('/coming-soon');
          if (!previewMode && !isStandalonePreviewRoute) {
            onCountdownCompleteRef.current?.();
          }
        }, 3200);
        finaleTimersRef.current = [tQuick];
        return;
      }

      setFinalePhase('exit-ui');
      const t1 = window.setTimeout(() => setFinalePhase('converge'), 160);
      const t2 = window.setTimeout(() => setFinalePhase('implode'), 2200);
      const t3 = window.setTimeout(() => setFinalePhase('explode'), 2720);
      const t4 = window.setTimeout(() => setFinalePhase('revealed'), 3580);
      const t5 = window.setTimeout(() => {
        const isStandalonePreviewRoute =
          window.location.pathname.endsWith('/countdown') ||
          window.location.pathname.endsWith('/coming-soon');
        if (!previewMode && !isStandalonePreviewRoute) {
          onCountdownCompleteRef.current?.();
        }
      }, 6400);

      finaleTimersRef.current = [t1, t2, t3, t4, t5];
    },
    [clearFinaleTimers, prefersReducedMotion]
  );

  const resetFinale = useCallback(() => {
    clearFinaleTimers();
    setIsPreviewFinale(false);
    setFinalePhase('idle');
  }, [clearFinaleTimers]);

  const handleClockComplete = useCallback(() => {
    startGrandFinale(false);
  }, [startGrandFinale]);

  const diceFinaleStage: DiceFinaleStage =
    finalePhase === 'converge'
      ? 'converge'
      : finalePhase === 'implode'
        ? 'implode'
        : finalePhase === 'explode' || finalePhase === 'revealed'
          ? 'explode'
          : 'idle';

  const isUiExiting = finalePhase !== 'idle';
  const isBurstVisible = finalePhase === 'explode' || finalePhase === 'revealed';
  const isImploding = finalePhase === 'implode';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setAdminModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const activeMoodTheme =
    MOOD_THEME_ITEMS.find((item) => item.id === mood) || MOOD_THEME_ITEMS[0];
  const currentLangOption = getLanguageOption(lang);

  const [quickTargetLocal, setQuickTargetLocal] = useState('');
  const [quickDashMode, setQuickDashMode] = useState(dashMode);
  const [quickSaving, setQuickSaving] = useState(false);
  const [quickSavedNotice, setQuickSavedNotice] = useState(false);

  useEffect(() => {
    setQuickDashMode((prev) => (prev === dashMode ? prev : dashMode));
  }, [dashMode]);

  useEffect(() => {
    if (!adminModalOpen) return;
    const ms = Date.parse(targetIso || '');
    const date = Number.isFinite(ms) ? new Date(ms) : new Date(Date.now() + 7 * 86400_000);
    const bkk = new Date(date.getTime() + 7 * 3600_000);
    setQuickTargetLocal(bkk.toISOString().slice(0, 16));
    setQuickSavedNotice(false);
  }, [adminModalOpen, targetIso]);

  const handleQuickSaveCountdown = async () => {
    if (!quickTargetLocal) return;
    setQuickSaving(true);
    setQuickSavedNotice(false);
    try {
      const currentSettings = cmsStore.getSiteSettings();
      const normalizedIso =
        quickTargetLocal.length === 16 ? `${quickTargetLocal}:00+07:00` : `${quickTargetLocal}+07:00`;
      cmsStore.saveSiteSettings({
        ...currentSettings,
        countdownTargetIso: normalizedIso,
        countdownDashMode: quickDashMode,
      });
      await cmsStore.flushServerSync();
      setQuickSavedNotice(true);
    } finally {
      setQuickSaving(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!email.trim() || !password) {
      setLoginError(
        lang === 'th'
          ? 'กรุณากรอกอีเมลและรหัสผ่านแอดมิน'
          : 'Please enter admin email and password.'
      );
      return;
    }
    setSubmitting(true);
    const result = await signIn(email.trim(), password);
    setSubmitting(false);
    if (!result.ok) {
      setLoginError(
        result.error ||
          (lang === 'th'
            ? 'ไม่สามารถเข้าสู่ระบบแอดมินได้ กรุณาตรวจสอบข้อมูล'
            : 'Unable to sign in as Admin. Please check your credentials.')
      );
      return;
    }
    const isPreviewCountdownPath =
      window.location.pathname.endsWith('/countdown') ||
      window.location.pathname.endsWith('/coming-soon');
    if (!isPreviewCountdownPath) {
      setAdminModalOpen(false);
      onNavigateHome?.();
    }
  };

  const diamondGlints = useMemo(
    () => [
      { top: '18%', left: '14%', delay: 0.2, size: 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5' },
      { top: '24%', right: '16%', delay: 0.55, size: 'w-2 h-2 sm:w-3 sm:h-3' },
      { bottom: '28%', left: '20%', delay: 0.85, size: 'w-2 h-2 sm:w-3 sm:h-3' },
      { bottom: '24%', right: '18%', delay: 0.4, size: 'w-3 h-3 sm:w-4 sm:h-4' },
      { top: '42%', left: '8%', delay: 1.05, size: 'w-2 h-2' },
      { top: '44%', right: '9%', delay: 0.7, size: 'w-2 h-2' },
    ],
    []
  );

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#080811] text-white flex flex-col justify-between select-none"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* Ambient midnight cosmic glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-all duration-700 ${
          isBurstVisible ? 'scale-110 brightness-125' : ''
        }`}
        style={{
          backgroundImage: `${activeMoodTheme.primaryGlow}, ${activeMoodTheme.secondaryGlow}, ${activeMoodTheme.tertiaryGlow}`,
        }}
      />

      {/* Giant condensed background display typography (splits outward left & right on finale) */}
      <div
        aria-hidden="true"
        data-no-translate
        className="pointer-events-none fixed inset-0 z-[2] flex items-center justify-center px-4 sm:px-10 -mt-20 sm:-mt-20 [@media(max-height:560px)]:-mt-10 [@media(max-height:560px)]:opacity-55"
        style={{ fontFamily: '"Barlow Condensed", "IBM Plex Sans Thai", sans-serif' }}
      >
        <div className="w-full max-w-[1200px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-6">
          <div
            className={`flex flex-col leading-[0.86] tracking-[-0.02em] text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isUiExiting
                ? '-translate-x-[55vw] opacity-0 blur-[6px] scale-95'
                : 'translate-x-0 opacity-100'
            }`}
          >
            <span className="text-[clamp(1.75rem,5.2vw,4.5rem)] [@media(max-height:560px)]:text-[clamp(1.35rem,4vw,2.75rem)] font-extrabold text-[#F2F4F8]/95">
              PRIZE FOR DICE
            </span>
            <span className="text-[clamp(1.9rem,5.8vw,5rem)] [@media(max-height:560px)]:text-[clamp(1.5rem,4.5vw,3rem)] font-extrabold text-[#F2F4F8]/95">
              FAN WEBSITE
            </span>
          </div>
          <div
            className={`flex flex-col leading-[0.84] tracking-[-0.02em] text-right self-end sm:self-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isUiExiting
                ? 'translate-x-[55vw] opacity-0 blur-[6px] scale-95'
                : 'translate-x-0 opacity-100'
            }`}
          >
            <span className="text-[clamp(2.35rem,7.8vw,6.4rem)] [@media(max-height:560px)]:text-[clamp(1.75rem,5.5vw,3.4rem)] font-extrabold text-[#F2F4F8]/95">
              SOON
            </span>
          </div>
        </div>
      </div>

      {/* 3D Satin Charcoal Dice + Singularity Core + Particle Supernova Three.js Scene */}
      <PreLaunchDiceCanvas mood={mood} finaleStage={diceFinaleStage} />

      {/* Grand Finale Singularity Charge + Volumetric God-Rays + Shockwaves + Epic Logo Reveal */}
      <AnimatePresence>
        {(isImploding || isBurstVisible) && (
          <motion.div
            aria-live="polite"
            className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none overflow-hidden px-4"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            animate={
              finalePhase === 'explode' && !prefersReducedMotion
                ? {
                    x: [0, -10, 12, -8, 6, -3, 0],
                    y: [0, 8, -9, 6, -4, 2, 0],
                  }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {/* Implosion Singularity Core Halo & Converging Vortex Ring */}
            {isImploding && (
              <>
                <motion.div
                  key="implode-vortex"
                  initial={{ scale: 1.9, opacity: 0, rotate: 0 }}
                  animate={{ scale: 0.3, opacity: [0, 0.9, 1], rotate: 240 }}
                  exit={{ scale: 0.1, opacity: 0 }}
                  transition={{ duration: 0.52, ease: 'easeIn' }}
                  className="absolute w-64 h-64 sm:w-96 sm:h-96 rounded-full"
                  style={{
                    background: `conic-gradient(from 0deg, transparent 0deg, ${activeMoodTheme.rayColor} 35deg, transparent 90deg, ${activeMoodTheme.ringPrimary} 180deg, transparent 250deg, ${activeMoodTheme.rayColor} 310deg, transparent 360deg)`,
                    maskImage: 'radial-gradient(circle, transparent 24%, black 56%, transparent 72%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, transparent 24%, black 56%, transparent 72%)',
                  }}
                />
                <motion.div
                  key="implode-core"
                  initial={{ scale: 0.15, opacity: 0 }}
                  animate={{ scale: [0.45, 1.45, 0.8], opacity: [0.35, 1, 1] }}
                  exit={{ scale: 2.6, opacity: 0 }}
                  transition={{ duration: 0.52, ease: 'easeInOut' }}
                  className="absolute w-52 h-52 sm:w-80 sm:h-80 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${activeMoodTheme.burstCoreRgba} 0%, ${activeMoodTheme.burstMidRgba} 32%, ${activeMoodTheme.burstOuterRgba} 58%, rgba(8,8,17,0) 76%)`,
                    filter: 'blur(6px)',
                  }}
                />
              </>
            )}

            {/* Supernova Explosion Flash, Volumetric God-Rays, Shockwave Rings & Logo Reveal */}
            {isBurstVisible && (
              <>
                {/* Full-Screen Blinding Cosmic Flash Bloom */}
                {!prefersReducedMotion && (
                  <motion.div
                    key="supernova-flash"
                    initial={{ opacity: 0.96, scale: 0.25 }}
                    animate={{ opacity: 0, scale: 3.8 }}
                    transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-[75vmax] h-[75vmax] rounded-full"
                    style={{
                      background: `radial-gradient(circle, ${activeMoodTheme.burstCoreRgba} 0%, ${activeMoodTheme.burstMidRgba} 24%, ${activeMoodTheme.burstOuterRgba} 52%, rgba(8,8,17,0) 76%)`,
                    }}
                  />
                )}

                {/* Dual Counter-Rotating Volumetric God-Rays */}
                <motion.div
                  key="god-rays-cw"
                  initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
                  animate={{ opacity: [0, 0.9, 0.48], scale: [0.4, 1.25, 1.15], rotate: 55 }}
                  transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute w-[min(125vw,980px)] h-[min(125vw,980px)] rounded-full mix-blend-screen"
                  style={{
                    background: `repeating-conic-gradient(from 0deg, ${activeMoodTheme.rayColor} 0deg 10deg, transparent 10deg 30deg)`,
                    maskImage: 'radial-gradient(circle, black 8%, rgba(0,0,0,0.45) 42%, transparent 70%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, black 8%, rgba(0,0,0,0.45) 42%, transparent 70%)',
                  }}
                />
                <motion.div
                  key="god-rays-ccw"
                  initial={{ opacity: 0, scale: 0.5, rotate: 20 }}
                  animate={{ opacity: [0, 0.65, 0.32], scale: [0.5, 1.15, 1.05], rotate: -40 }}
                  transition={{ duration: 3.4, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute w-[min(115vw,860px)] h-[min(115vw,860px)] rounded-full mix-blend-screen"
                  style={{
                    background: `repeating-conic-gradient(from 12deg, rgba(255,255,255,0.18) 0deg 6deg, transparent 6deg 24deg)`,
                    maskImage: 'radial-gradient(circle, black 10%, rgba(0,0,0,0.4) 40%, transparent 68%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, black 10%, rgba(0,0,0,0.4) 40%, transparent 68%)',
                  }}
                />

                {/* 4 Staggered Chromatic Shockwave Rings */}
                {!prefersReducedMotion &&
                  [
                    { delay: 0, color: activeMoodTheme.ringPrimary, dashed: false, dur: 1.35 },
                    { delay: 0.11, color: activeMoodTheme.ringSecondary, dashed: false, dur: 1.55 },
                    { delay: 0.22, color: activeMoodTheme.ringTertiary, dashed: true, dur: 1.75 },
                    { delay: 0.34, color: activeMoodTheme.ringSecondary, dashed: false, dur: 1.95 },
                  ].map((ring, idx) => (
                    <motion.div
                      key={`shockwave-${idx}`}
                      initial={{ scale: 0.1, opacity: 0.95 }}
                      animate={{ scale: 3.8 + idx * 0.72, opacity: 0 }}
                      transition={{
                        duration: ring.dur,
                        delay: ring.delay,
                        ease: [0.12, 0.88, 0.24, 1],
                      }}
                      className={`absolute w-44 h-44 sm:w-72 sm:h-72 rounded-full ${
                        ring.dashed ? 'border-2 border-dashed' : 'border-2'
                      }`}
                      style={{
                        borderColor: ring.color,
                        boxShadow:
                          idx === 0
                            ? `0 0 46px ${ring.color}, inset 0 0 28px ${activeMoodTheme.ringSecondary}`
                            : `0 0 28px ${ring.color}`,
                      }}
                    />
                  ))}

                {/* Cross-Prism Anamorphic Lens Flares (Horizontal + Vertical) */}
                {!prefersReducedMotion && (
                  <>
                    <motion.div
                      key="anamorphic-flare-h"
                      initial={{ scaleX: 0.08, scaleY: 2.4, opacity: 1 }}
                      animate={{ scaleX: 2.3, scaleY: 0.3, opacity: 0 }}
                      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute w-[96vw] h-12 sm:h-20"
                      style={{
                        background: `radial-gradient(ellipse at center, ${activeMoodTheme.burstCoreRgba} 0%, ${activeMoodTheme.burstMidRgba} 32%, rgba(8,8,17,0) 74%)`,
                        filter: 'blur(4px)',
                      }}
                    />
                    <motion.div
                      key="anamorphic-flare-v"
                      initial={{ scaleY: 0.08, scaleX: 2.0, opacity: 0.95 }}
                      animate={{ scaleY: 1.8, scaleX: 0.25, opacity: 0 }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute w-10 sm:w-16 h-[78dvh]"
                      style={{
                        background: `radial-gradient(ellipse at center, ${activeMoodTheme.burstCoreRgba} 0%, ${activeMoodTheme.burstMidRgba} 32%, rgba(8,8,17,0) 74%)`,
                        filter: 'blur(4px)',
                      }}
                    />
                  </>
                )}

                {/* Persistent Radiant Starburst Halo Behind Revealed Logo */}
                <motion.div
                  key="logo-aura"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 0.92, scale: 1 }}
                  transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute w-[min(88vw,340px)] h-[min(88vw,340px)] sm:w-[600px] sm:h-[600px] rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${activeMoodTheme.burstOuterRgba} 0%, ${activeMoodTheme.burstMidRgba.replace('0.85', '0.16').replace('0.88', '0.16').replace('0.9', '0.16')} 45%, rgba(8,8,17,0) 72%)`,
                    filter: 'blur(20px)',
                  }}
                />

                {/* Centerpiece PRIZE FOR DICE WEBSITE Logo Reveal */}
                <div className="relative z-10 w-full max-w-2xl flex flex-col items-center justify-center px-4 sm:px-6 text-center pointer-events-auto [perspective:1200px]">
                  <motion.div
                    key="revealed-logo-wrap"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            scale: 0.08,
                            opacity: 0,
                            rotateX: 24,
                            filter: 'blur(20px) brightness(2.8)',
                          }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : {
                            scale: [0.08, 1.12, 1],
                            opacity: 1,
                            rotateX: [24, -4, 0],
                            y: finalePhase === 'revealed' ? [0, -6, 0] : 0,
                            filter: 'blur(0px) brightness(1)',
                          }
                    }
                    transition={
                      finalePhase === 'revealed' && !prefersReducedMotion
                        ? {
                            scale: { duration: 1.05, times: [0, 0.62, 1], ease: [0.16, 1, 0.3, 1] },
                            rotateX: { duration: 1.05, times: [0, 0.62, 1], ease: [0.16, 1, 0.3, 1] },
                            opacity: { duration: 0.7 },
                            filter: { duration: 0.9 },
                            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                          }
                        : {
                            duration: 1.05,
                            ease: [0.16, 1, 0.3, 1],
                          }
                    }
                    className="relative flex items-center justify-center w-full"
                  >
                    {/* Orbiting Diamond Sparkle Glints */}
                    {!prefersReducedMotion &&
                      diamondGlints.map((glint, idx) => (
                        <motion.span
                          key={`glint-${idx}`}
                          aria-hidden="true"
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{
                            opacity: [0, 1, 0.25, 0.95, 0],
                            scale: [0.2, 1.3, 0.7, 1.15, 0.2],
                            rotate: [0, 45, 90],
                          }}
                          transition={{
                            duration: 2.6,
                            delay: glint.delay,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className={`pointer-events-none absolute ${glint.size} bg-white/95 shadow-[0_0_16px_rgba(255,255,255,0.95)]`}
                          style={{
                            top: glint.top,
                            left: glint.left,
                            right: glint.right,
                            bottom: glint.bottom,
                            clipPath:
                              'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
                          }}
                        />
                      ))}

                    {!logoImgFailed ? (
                      <img
                        src="/assets/aistudio/WEBSITEWT-Photoroom_3e750556.png"
                        alt="PRIZE FOR DICE WEBSITE"
                        referrerPolicy="no-referrer"
                        onError={() => setLogoImgFailed(true)}
                        className="w-[min(80vw,280px)] sm:w-[410px] md:w-[520px] [@media(max-height:540px)]:w-[min(48vw,270px)] h-auto object-contain drop-shadow-[0_0_52px_rgba(255,255,255,0.62)]"
                      />
                    ) : (
                      <span
                        className="text-[clamp(2rem,8vw,4.5rem)] font-extrabold tracking-tight text-white drop-shadow-[0_0_36px_rgba(255,255,255,0.55)]"
                        style={{ fontFamily: '"Barlow Condensed", "IBM Plex Sans Thai", sans-serif' }}
                      >
                        PRIZE FOR DICE
                      </span>
                    )}

                    {/* Double Sweeping Specular Light Sheens Across Logo */}
                    {!prefersReducedMotion && (
                      <>
                        <motion.div
                          initial={{ x: '-130%', opacity: 0 }}
                          animate={{ x: '135%', opacity: [0, 0.95, 0] }}
                          transition={{ duration: 1.05, delay: 0.4, ease: 'easeInOut' }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/60 to-transparent mix-blend-screen"
                        />
                        <motion.div
                          initial={{ x: '-130%', opacity: 0 }}
                          animate={{ x: '135%', opacity: [0, 0.65, 0] }}
                          transition={{ duration: 0.95, delay: 0.72, ease: 'easeInOut' }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 w-1/5 skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/45 to-transparent mix-blend-screen"
                        />
                      </>
                    )}
                  </motion.div>

                  {finalePhase === 'revealed' && (
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-5 sm:mt-7 [@media(max-height:540px)]:mt-3 flex flex-col items-center gap-3.5 sm:gap-5 w-full"
                    >
                      {/* Clean Architectural Launch Hairline & Typography */}
                      <div className="flex items-center justify-center gap-3 w-full max-w-xs sm:max-w-sm">
                        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/35" />
                        <span
                          className="text-[11px] sm:text-xs tracking-[0.26em] uppercase font-semibold whitespace-nowrap"
                          style={{ color: activeMoodTheme.accentHex }}
                        >
                          OFFICIAL LAUNCH
                        </span>
                        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/35" />
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            if (isPreviewFinale) {
                              resetFinale();
                            }
                            onCountdownCompleteRef.current?.();
                            onNavigateHome?.();
                          }}
                          className="min-h-[48px] w-full max-w-[300px] sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0A0914] hover:bg-[#EFEAFF] active:scale-[0.98] px-6 sm:px-8 py-3 text-xs sm:text-sm font-semibold shadow-[0_14px_40px_rgba(255,255,255,0.3)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                        >
                          <span className="whitespace-nowrap">
                            {tPhrase('เข้าสู่เว็บไซต์ PRIZE FOR DICE', lang)}
                          </span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>

                        {isPreviewFinale && (
                          <button
                            type="button"
                            onClick={resetFinale}
                            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] hover:bg-white/[0.16] active:scale-[0.98] px-5 py-3 text-xs font-medium text-white/90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                          >
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                            <span className="whitespace-nowrap">
                              {lang === 'th' ? 'กลับหน้าเคาน์ดาวน์' : 'Back to Countdown'}
                            </span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Top Bar (slides upward off-screen on finale) */}
      <header
        className={`relative z-40 w-full px-3 sm:px-8 pt-3.5 sm:pt-7 [@media(max-height:560px)]:pt-2.5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isUiExiting
            ? '-translate-y-28 opacity-0 pointer-events-none scale-95'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <div className="w-16 min-[420px]:w-24 sm:w-44 shrink-0" />

          <button
            type="button"
            onClick={() => onNavigateHome?.()}
            className="mx-auto min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg px-1"
            aria-label="PRIZE FOR DICE"
          >
            <span className="h-7 min-[380px]:h-8 sm:h-10 w-[112px] min-[380px]:w-[126px] sm:w-[154px] overflow-hidden flex items-center justify-center">
              <img
                src="/assets/aistudio/WEBSITEWT-Photoroom_3e750556.png"
                alt="PRIZE FOR DICE WEBSITE"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_4px_18px_rgba(255,255,255,0.12)]"
              />
            </span>
          </button>

          <div className="w-16 min-[420px]:w-24 sm:w-44 shrink-0 flex items-center justify-end gap-1 sm:gap-3">
            {status === 'authenticated' && adminUser && (
              <button
                type="button"
                onClick={() => onNavigateHome?.()}
                className="hidden md:inline-flex min-h-[40px] items-center px-3 py-1.5 rounded-lg border border-white/15 bg-[rgba(255,255,255,0.06)] text-[11px] font-medium text-white/90 hover:bg-[rgba(255,255,255,0.14)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {tPhrase('ดูหน้าเว็บปกติ', lang)}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLoginError(null);
                setAdminModalOpen(true);
              }}
              className="min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center text-xs font-medium tracking-wide text-white/55 hover:text-white/95 transition-colors cursor-pointer whitespace-nowrap rounded-lg"
            >
              Admin
            </button>

            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLangMenuOpen((prev) => !prev);
                }}
                aria-label={tPhrase('เลือกภาษา', lang)}
                title={`${currentLangOption.nativeLabel} (${currentLangOption.shortLabel})`}
                aria-expanded={langMenuOpen}
                className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-[rgba(255,255,255,0.04)] border border-white/15 text-white/80 hover:text-white hover:bg-[rgba(255,255,255,0.12)] transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 shrink-0" />
              </button>

              {langMenuOpen && (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-2 w-48 max-h-64 overflow-y-auto rounded-xl bg-[rgba(14,15,26,0.98)] border border-white/15 py-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.75)] z-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLang(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full min-h-[40px] px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        lang === opt.code
                          ? 'text-white bg-white/[0.1] font-semibold'
                          : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="truncate">
                        {opt.nativeLabel} ({opt.shortLabel})
                      </span>
                      {lang === opt.code && <Check className="w-3.5 h-3.5 text-white/90 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Center Digital Clock & 4 Theme Icons (slides downward off-screen on finale) */}
      <main
        className={`relative z-20 flex-1 flex flex-col items-center justify-end px-3 sm:px-4 pb-4 sm:pb-8 pt-16 sm:pt-24 [@media(max-height:680px)]:pt-8 [@media(max-height:560px)]:pt-2 [@media(max-height:560px)]:pb-2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isUiExiting
            ? 'translate-y-44 opacity-0 pointer-events-none scale-90'
            : 'translate-y-0 opacity-100 scale-100'
        }`}
      >
        <CountdownClockPanel
          targetIso={targetIso}
          dashMode={dashMode}
          accentHex={activeMoodTheme.accentHex}
          lang={lang}
          onCountdownComplete={handleClockComplete}
        />

        {/* 4 Touch-Friendly Rounded-Square Theme Icons */}
        <div className="mt-4 sm:mt-6 [@media(max-height:560px)]:mt-2.5 flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-3 sm:gap-3.5">
            {MOOD_THEME_ITEMS.map((item) => {
              const isSelected = mood === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMood(item.id)}
                  aria-pressed={isSelected}
                  aria-label={item.label}
                  className={`group relative w-11 h-11 sm:w-12 sm:h-12 [@media(max-height:560px)]:w-10 [@media(max-height:560px)]:h-10 rounded-xl overflow-hidden border bg-[#0C0D16] p-0.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? `ring-1 ${item.ringClass} opacity-100 scale-105 saturate-100`
                      : 'border-white/15 opacity-75 saturate-[0.7] brightness-95 hover:opacity-100 hover:saturate-100 hover:scale-105'
                  }`}
                >
                  <img
                    src={item.icon}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-[10px]"
                  />
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-white/50 tracking-wide [@media(max-height:520px)]:hidden">
            {tPhrase('ลองกดดูสิ', lang)}
          </p>
        </div>
      </main>

      {/* Clean Minimal Footer (slides downward on finale) */}
      <footer
        className={`relative z-20 w-full px-4 pb-3.5 sm:pb-5 pt-1 text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isUiExiting
            ? 'translate-y-28 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <p className="text-[11px] sm:text-xs text-white/50 tracking-wide" data-no-translate>
          Copyright © 2026 prizefordice.com. All Rights Reserved.
        </p>
        <a
          href="/letter-to-sonray"
          onClick={(e) => {
            if (onNavigatePath) {
              e.preventDefault();
              onNavigatePath('/letter-to-sonray');
            }
          }}
          className="inline-flex items-center min-h-[32px] text-[11px] text-white/45 hover:text-white/85 transition-colors"
        >
          {tPhrase('จดหมายถึงซันเรย์', lang)}
        </a>
      </footer>

      {/* Admin-Only Login & Quick Finale Modal */}
      {adminModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(4,4,10,0.84)] backdrop-blur-sm px-4 py-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="countdown-admin-title"
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#0E0F1A] border border-white/15 p-5 sm:p-6 shadow-[0_28px_80px_rgba(0,0,0,0.78)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[rgba(255,255,255,0.06)] border border-white/10 flex items-center justify-center text-white/85">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 id="countdown-admin-title" className="text-sm font-semibold text-white">
                    {tPhrase('เข้าสู่ระบบแอดมิน', lang)}
                  </h2>
                  <p className="text-[11px] text-white/50">
                    {tPhrase('สำหรับผู้ดูแลระบบ PRIZE FOR DICE', lang)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white/55 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {status === 'authenticated' && adminUser ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-white/80 space-y-1">
                  <p className="text-white/50 text-[11px]">
                    {tPhrase('เข้าสู่ระบบอยู่แล้วในชื่อ', lang)}
                  </p>
                  <p className="font-semibold text-white truncate">{adminUser.email}</p>
                </div>

                {/* Quick Countdown Timer Editor for Admin */}
                <div className="rounded-xl border border-white/12 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                    <CalendarClock className="w-3.5 h-3.5 text-[#889FF5]" />
                    <span>{tPhrase('ตั้งเวลานับถอยหลังด่วน (เวลาไทย +07:00)', lang)}</span>
                  </div>
                  <input
                    type="datetime-local"
                    value={quickTargetLocal}
                    onChange={(e) => {
                      setQuickTargetLocal(e.target.value);
                      setQuickSavedNotice(false);
                    }}
                    className="w-full min-h-[42px] rounded-lg bg-[#07070D] border border-white/15 px-3 py-2 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-white/45"
                  />
                  <label className="flex items-center justify-between gap-2 min-h-[36px] text-[11px] text-white/75 cursor-pointer pt-0.5">
                    <span>
                      {lang === 'th' ? 'แสดงขีดแดช (-- : -- : --)' : 'Show dashes (--:--:--)'}
                    </span>
                    <input
                      type="checkbox"
                      checked={quickDashMode}
                      onChange={(e) => {
                        setQuickDashMode(e.target.checked);
                        setQuickSavedNotice(false);
                      }}
                      className="w-4 h-4 accent-[#6D4AFF] cursor-pointer"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={quickSaving || !quickTargetLocal}
                    onClick={() => void handleQuickSaveCountdown()}
                    className="w-full min-h-[42px] py-2 px-3 rounded-lg bg-[#6D4AFF] hover:bg-[#5A35F0] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {quickSaving
                      ? lang === 'th'
                        ? 'กำลังบันทึก...'
                        : 'Saving...'
                      : quickSavedNotice
                        ? lang === 'th'
                          ? '✓ บันทึกเวลาเรียบร้อยแล้ว'
                          : '✓ Countdown Updated'
                        : tPhrase('บันทึกเวลานับถอยหลัง', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => startGrandFinale(true)}
                    className="w-full min-h-[42px] py-2 px-3 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-white/90 text-xs font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C5B6FF]" />
                    <span>
                      {lang === 'th'
                        ? 'ทดสอบเอฟเฟกต์ลูกเต๋าระเบิดเป็นโลโก้'
                        : 'Preview Launch Finale'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAdminModalOpen(false);
                    onNavigateHome?.();
                  }}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white text-[#07070D] text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
                >
                  {tPhrase('ดูหน้าเว็บปกติก่อนใคร', lang)}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminModalOpen(false);
                      onNavigateAdmin();
                    }}
                    className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl border border-white/20 bg-white/[0.06] text-white text-xs font-semibold hover:bg-white/[0.12] transition-colors cursor-pointer"
                  >
                    {tPhrase('ไปยัง Admin Portal', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="min-h-[44px] py-2.5 px-3.5 rounded-xl border border-white/15 text-xs text-white/75 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    {tPhrase('ออกจากระบบ', lang)}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] text-white/65 mb-1.5">
                    {tPhrase('อีเมลแอดมิน', lang)}
                  </label>
                  <input
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@prizefordice.com"
                    className="w-full min-h-[44px] rounded-xl bg-[#07070D] border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/45"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-white/65 mb-1.5">
                    {tPhrase('รหัสผ่าน', lang)}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] rounded-xl bg-[#07070D] border border-white/15 pl-3.5 pr-11 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/45"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-white/45 hover:text-white/85 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white text-[#07070D] text-xs font-semibold hover:bg-white/90 disabled:opacity-60 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? lang === 'th'
                        ? 'กำลังตรวจสอบ...'
                        : 'Signing in...'
                      : tPhrase('เข้าสู่ระบบแอดมิน', lang)}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
