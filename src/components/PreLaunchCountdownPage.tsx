import { FormEvent, memo, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Check, Eye, EyeOff, Globe, Lock, ShieldCheck, X } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { LANGUAGE_OPTIONS, useLanguage } from '../context/LanguageContext';
import { cmsStore } from '../services/cmsStore';
import { CountdownMood, PreLaunchDiceCanvas } from './PreLaunchDiceCanvas';

interface PreLaunchCountdownPageProps {
  targetIso?: string;
  dashMode?: boolean;
  onNavigateAdmin: () => void;
  onNavigateHome?: () => void;
  onCountdownComplete?: () => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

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
}> = [
  {
    id: 'prize',
    label: 'PRIZE',
    icon: '/assets/aistudio/PRIZEBLACK_c433df6e.png',
    accentHex: '#ECEFFF',
    ringClass: 'ring-white/60 border-white/50',
    primaryGlow: 'radial-gradient(circle at 24% 28%, rgba(56, 72, 138, 0.32), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 76% 32%, rgba(92, 62, 134, 0.26), transparent 54%)',
    tertiaryGlow: 'radial-gradient(circle at 52% 80%, rgba(110, 36, 54, 0.24), transparent 56%)',
  },
  {
    id: 'dice-blue',
    label: 'DICE BLUE',
    icon: '/assets/aistudio/DICEBLUE_fa3c7675.png',
    accentHex: '#B6D0FF',
    ringClass: 'ring-[#7DA8F7]/65 border-[#7DA8F7]/55',
    primaryGlow: 'radial-gradient(circle at 26% 30%, rgba(44, 78, 160, 0.36), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 74% 38%, rgba(36, 58, 122, 0.28), transparent 55%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 78%, rgba(58, 92, 168, 0.22), transparent 58%)',
  },
  {
    id: 'dice-purple',
    label: 'DICE PURPLE',
    icon: '/assets/aistudio/DICEPURPLE_1fa45834.png',
    accentHex: '#D8C2FF',
    ringClass: 'ring-[#B08CEB]/65 border-[#B08CEB]/55',
    primaryGlow: 'radial-gradient(circle at 25% 32%, rgba(96, 62, 148, 0.34), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 75% 36%, rgba(74, 48, 118, 0.28), transparent 54%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 78%, rgba(116, 76, 166, 0.22), transparent 58%)',
  },
  {
    id: 'dice-red',
    label: 'DICE RED',
    icon: '/assets/aistudio/DICERED_41e8cdc1.png',
    accentHex: '#F3BCC7',
    ringClass: 'ring-[#CC6F82]/65 border-[#CC6F82]/55',
    primaryGlow: 'radial-gradient(circle at 26% 30%, rgba(126, 36, 56, 0.34), transparent 56%)',
    secondaryGlow: 'radial-gradient(circle at 74% 38%, rgba(90, 26, 44, 0.28), transparent 55%)',
    tertiaryGlow: 'radial-gradient(circle at 50% 78%, rgba(136, 44, 66, 0.22), transparent 58%)',
  },
];

function computeCountdownParts(targetMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - Date.now());
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, completed: false };
}

const SevenSegmentDigit = memo(function SevenSegmentDigit({
  digit,
  color,
}: {
  digit: string;
  color: string;
}) {
  const active = SEGMENT_MAP[digit] || SEGMENT_MAP['0'];

  return (
    <svg
      viewBox="0 0 54 96"
      className="w-[22px] h-[40px] sm:w-[32px] sm:h-[56px] md:w-[38px] md:h-[68px]"
      aria-hidden="true"
    >
      {/* Segment A (top) */}
      <polygon
        points="10,4 44,4 39,12 15,12"
        fill={color}
        opacity={active[0] ? 0.95 : 0.07}
      />
      {/* Segment B (top-right) */}
      <polygon
        points="46,7 50,12 47,44 41,47 38,41 41,14"
        fill={color}
        opacity={active[1] ? 0.95 : 0.07}
      />
      {/* Segment C (bottom-right) */}
      <polygon
        points="41,49 46,53 43,85 38,90 35,82 37,55"
        fill={color}
        opacity={active[2] ? 0.95 : 0.07}
      />
      {/* Segment D (bottom) */}
      <polygon
        points="11,84 36,84 40,92 6,92"
        fill={color}
        opacity={active[3] ? 0.95 : 0.07}
      />
      {/* Segment E (bottom-left) */}
      <polygon
        points="7,53 12,49 15,55 12,82 6,89 4,84"
        fill={color}
        opacity={active[4] ? 0.95 : 0.07}
      />
      {/* Segment F (top-left) */}
      <polygon
        points="11,7 16,14 14,41 8,47 5,43 8,12"
        fill={color}
        opacity={active[5] ? 0.95 : 0.07}
      />
      {/* Segment G (middle) */}
      <polygon
        points="13,44 40,44 43,48 39,52 12,52 9,48"
        fill={color}
        opacity={active[6] ? 0.95 : 0.07}
      />
    </svg>
  );
});

const SevenSegmentColon = memo(function SevenSegmentColon({
  color,
  blink,
}: {
  color: string;
  blink: boolean;
}) {
  return (
    <div
      className={`flex flex-col justify-center gap-2.5 sm:gap-3.5 px-0.5 sm:px-1.5 ${
        blink ? 'opacity-85' : 'opacity-30'
      }`}
      aria-hidden="true"
    >
      <span
        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span
        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
        style={{ backgroundColor: color }}
      />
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
      setCountdown(next);
      if (next.completed && !completeNotifiedRef.current) {
        completeNotifiedRef.current = true;
        onCountdownComplete?.();
      }
    };
    syncParts();
    const timer = window.setInterval(syncParts, 1000);
    return () => window.clearInterval(timer);
  }, [dashMode, parsedTargetMs, onCountdownComplete]);

  const daysStr = dashMode ? '--' : String(countdown.days).padStart(2, '0');
  const hoursStr = dashMode ? '--' : String(countdown.hours).padStart(2, '0');
  const minutesStr = dashMode ? '--' : String(countdown.minutes).padStart(2, '0');
  const secondsStr = dashMode ? '--' : String(countdown.seconds).padStart(2, '0');
  const colonBlink = dashMode ? true : countdown.seconds % 2 === 0;

  return (
    <div
      className="w-full max-w-[660px] rounded-2xl border border-white/15 bg-[rgba(14,15,24,0.42)] px-4 py-4 sm:px-7 sm:py-5 shadow-[0_24px_64px_rgba(0,0,0,0.48)] [contain:layout_style]"
      role="timer"
      aria-live="off"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/10 text-[10px] sm:text-xs">
        <span className="tracking-[0.2em] uppercase text-white/75 font-medium">
          OFFICIAL LAUNCH COUNTDOWN
        </span>
        <span className="text-[#889FF5] font-normal">
          {lang === 'th'
            ? 'นับถอยหลังสู่การเปิดตัวอย่างเป็นทางการ'
            : 'Countdown to Official Launch'}
        </span>
      </div>

      <div className="flex items-center justify-center gap-1.5 sm:gap-3">
        {/* Days */}
        <div className="flex flex-col items-center gap-2">
          <div
            data-no-translate
            className="rounded-xl border border-white/12 bg-[rgba(255,255,255,0.03)] px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-1 sm:gap-1.5"
          >
            {daysStr.split('').map((digit, idx) => (
              <SevenSegmentDigit key={`d-${idx}`} digit={digit} color={accentHex} />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/50 font-medium uppercase">
            {lang === 'th' ? 'วัน' : 'DAYS'}
          </span>
        </div>

        <div data-no-translate className="pb-6">
          <SevenSegmentColon color={accentHex} blink={colonBlink} />
        </div>

        {/* Hours */}
        <div className="flex flex-col items-center gap-2">
          <div
            data-no-translate
            className="rounded-xl border border-white/12 bg-[rgba(255,255,255,0.03)] px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-1 sm:gap-1.5"
          >
            {hoursStr.split('').map((digit, idx) => (
              <SevenSegmentDigit key={`h-${idx}`} digit={digit} color={accentHex} />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/50 font-medium uppercase">
            {lang === 'th' ? 'ชั่วโมง' : 'HOURS'}
          </span>
        </div>

        <div data-no-translate className="pb-6">
          <SevenSegmentColon color={accentHex} blink={colonBlink} />
        </div>

        {/* Minutes */}
        <div className="flex flex-col items-center gap-2">
          <div
            data-no-translate
            className="rounded-xl border border-white/12 bg-[rgba(255,255,255,0.03)] px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-1 sm:gap-1.5"
          >
            {minutesStr.split('').map((digit, idx) => (
              <SevenSegmentDigit key={`m-${idx}`} digit={digit} color={accentHex} />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/50 font-medium uppercase">
            {lang === 'th' ? 'นาที' : 'MIN'}
          </span>
        </div>

        <div data-no-translate className="pb-6">
          <SevenSegmentColon color={accentHex} blink={colonBlink} />
        </div>

        {/* Seconds */}
        <div className="flex flex-col items-center gap-2">
          <div
            data-no-translate
            className="rounded-xl border border-white/12 bg-[rgba(255,255,255,0.03)] px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-1 sm:gap-1.5"
          >
            {secondsStr.split('').map((digit, idx) => (
              <SevenSegmentDigit key={`s-${idx}`} digit={digit} color={accentHex} />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-[0.12em] text-white/50 font-medium uppercase">
            {lang === 'th' ? 'วินาที' : 'SEC'}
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
  onCountdownComplete,
}: PreLaunchCountdownPageProps) {
  const { lang, setLang } = useLanguage();
  const { status, adminUser, signIn, signOut } = useAdminAuth();
  const [mood, setMood] = useState<CountdownMood>('prize');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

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

  const [quickTargetLocal, setQuickTargetLocal] = useState('');
  const [quickDashMode, setQuickDashMode] = useState(dashMode);
  const [quickSaving, setQuickSaving] = useState(false);
  const [quickSavedNotice, setQuickSavedNotice] = useState(false);

  useEffect(() => {
    setQuickDashMode(dashMode);
  }, [dashMode]);

  useEffect(() => {
    if (!adminModalOpen) return;
    const ms = Date.parse(targetIso || '');
    const date = Number.isFinite(ms) ? new Date(ms) : new Date(Date.now() + 7 * 86400_000);
    // Format in +07:00 Bangkok local string YYYY-MM-DDTHH:mm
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

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07070D] text-white flex flex-col justify-between select-none">
      {/* Ambient soft mood gradients behind background text and 3D dice (composite background avoids full-screen transition-all repaints) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: `${activeMoodTheme.primaryGlow}, ${activeMoodTheme.secondaryGlow}, ${activeMoodTheme.tertiaryGlow}`,
        }}
      />

      {/* Giant condensed background display typography (positioned behind 3D crystal dice) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] flex items-center justify-center px-5 sm:px-10 -mt-12 sm:-mt-16"
        style={{ fontFamily: '"Barlow Condensed", "IBM Plex Sans Thai", sans-serif' }}
      >
        <div className="w-full max-w-[1120px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex flex-col leading-[0.84] tracking-[-0.02em] text-left">
            <span className="pl-[0.42em] text-[clamp(3.2rem,8.4vw,7.4rem)] font-extrabold text-[#F4F6FA]/92">
              NEW
            </span>
            <span className="text-[clamp(3.2rem,8.4vw,7.4rem)] font-extrabold text-[#F4F6FA]/92">
              WEBSITE
            </span>
          </div>
          <div className="flex flex-col leading-[0.84] tracking-[-0.02em] text-right self-end sm:self-center">
            <span className="text-[clamp(3.4rem,8.8vw,7.8rem)] font-extrabold text-[#F4F6FA]/92">
              SOON
            </span>
          </div>
        </div>
      </div>

      {/* 3D Crystal Dice Three.js Scene layered IN FRONT of background typography */}
      <PreLaunchDiceCanvas mood={mood} />

      {/* Minimal Top Bar: Centered enlarged logo + Admin text link & Language Globe dropdown (NO main nav) */}
      <header className="relative z-40 w-full px-4 sm:px-8 pt-5 sm:pt-7">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <div className="hidden sm:block w-52 shrink-0" />

          <button
            type="button"
            onClick={() => onNavigateHome?.()}
            className="mx-auto flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
            aria-label="PRIZE FOR DICE"
          >
            <span className="h-9 sm:h-11 w-[134px] sm:w-[168px] overflow-hidden flex items-center justify-center">
              <img
                src="/assets/aistudio/WEBSITEWT-Photoroom_3e750556.png"
                alt="PRIZE FOR DICE WEBSITE"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_4px_18px_rgba(255,255,255,0.12)]"
              />
            </span>
          </button>

          <div className="sm:w-52 shrink-0 flex items-center justify-end gap-3">
            {status === 'authenticated' && adminUser && (
              <button
                type="button"
                onClick={() => onNavigateHome?.()}
                className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-[rgba(255,255,255,0.06)] text-[11px] font-medium text-white/90 hover:bg-[rgba(255,255,255,0.14)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'th' ? 'ดูหน้าเว็บปกติ' : 'Preview Site'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLoginError(null);
                setAdminModalOpen(true);
              }}
              className="px-2 py-1.5 text-xs font-medium tracking-wide text-white/45 hover:text-white/90 transition-colors cursor-pointer whitespace-nowrap"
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
                aria-label={lang === 'th' ? 'เปลี่ยนภาษา' : 'Change language'}
                title={lang === 'th' ? 'ภาษาไทย (คลิกเพื่อเปลี่ยนภาษา)' : 'English (Click to switch language)'}
                aria-expanded={langMenuOpen}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl bg-[rgba(255,255,255,0.04)] border border-white/15 text-white/80 hover:text-white hover:bg-[rgba(255,255,255,0.12)] transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-white/75">
                  {lang.toUpperCase()}
                </span>
              </button>

              {langMenuOpen && (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-2 w-48 max-h-72 overflow-y-auto rounded-xl bg-[rgba(14,15,26,0.98)] border border-white/15 py-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.75)] z-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLang(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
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

      {/* Center Digital Clock & 4 Desaturated Theme Icons */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-end px-4 pb-8 sm:pb-12 pt-28">
        <CountdownClockPanel
          targetIso={targetIso}
          dashMode={dashMode}
          accentHex={activeMoodTheme.accentHex}
          lang={lang}
          onCountdownComplete={onCountdownComplete}
        />

        {/* 4 Desaturated Rounded-Square Theme Icons */}
        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2.5">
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
                  className={`group relative w-12 h-12 rounded-xl overflow-hidden border bg-[#0C0D16] p-0.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? `ring-1 ${item.ringClass} opacity-100 scale-105 saturate-[0.85]`
                      : 'border-white/15 opacity-70 saturate-[0.45] brightness-90 hover:opacity-95 hover:saturate-[0.75] hover:scale-105'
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
          <p className="text-[11px] text-white/45 tracking-wide">
            {lang === 'th' ? 'ลองกดดูสิ' : 'Try clicking one'}
          </p>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-20 w-full px-4 pb-5 pt-2 text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <p className="text-[11px] sm:text-xs text-white/45 tracking-wide">
          Copyright © 2026 prizefordice.com. All Rights Reserved.
        </p>
        <a
          href="https://correspondence.prizefordice.com"
          target="_blank"
          rel="noreferrer"
          className="text-[10px] text-white/30 hover:text-white/70 transition-colors"
        >
          จดหมายถึงSONRAY
        </a>
      </footer>

      {/* Admin-Only Login Modal (rgba solid dark overlay, NO backdrop-blur over WebGL) */}
      {adminModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(4,4,10,0.82)] px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="countdown-admin-title"
            className="w-full max-w-sm rounded-2xl bg-[#0E0F1A] border border-white/15 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.78)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[rgba(255,255,255,0.06)] border border-white/10 flex items-center justify-center text-white/85">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 id="countdown-admin-title" className="text-sm font-semibold text-white">
                    {lang === 'th' ? 'เข้าสู่ระบบแอดมิน' : 'Admin Sign In'}
                  </h2>
                  <p className="text-[11px] text-white/50">
                    {lang === 'th' ? 'สำหรับผู้ดูแลระบบ PRIZE FOR DICE' : 'PRIZE FOR DICE Administrator'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {status === 'authenticated' && adminUser ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-white/80 space-y-1">
                  <p className="text-white/50 text-[11px]">
                    {lang === 'th' ? 'เข้าสู่ระบบอยู่แล้วในชื่อ' : 'Signed in as'}
                  </p>
                  <p className="font-semibold text-white truncate">{adminUser.email}</p>
                </div>

                {/* Quick Countdown Timer Editor for Admin */}
                <div className="rounded-xl border border-white/12 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                    <CalendarClock className="w-3.5 h-3.5 text-[#889FF5]" />
                    <span>{lang === 'th' ? 'ตั้งเวลานับถอยหลังด่วน (เวลาไทย +07:00)' : 'Quick Countdown Schedule (+07:00)'}</span>
                  </div>
                  <input
                    type="datetime-local"
                    value={quickTargetLocal}
                    onChange={(e) => {
                      setQuickTargetLocal(e.target.value);
                      setQuickSavedNotice(false);
                    }}
                    className="w-full rounded-lg bg-[#07070D] border border-white/15 px-3 py-2 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-white/45"
                  />
                  <label className="flex items-center justify-between gap-2 text-[11px] text-white/75 cursor-pointer pt-0.5">
                    <span>{lang === 'th' ? 'แสดงขีดแดช (-- : -- : -- : --)' : 'Show dashes (--:--:--:--)'}</span>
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
                    className="w-full py-2 px-3 rounded-lg bg-[#6D4AFF] hover:bg-[#5A35F0] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {quickSaving
                      ? lang === 'th'
                        ? 'กำลังบันทึก...'
                        : 'Saving...'
                      : quickSavedNotice
                        ? lang === 'th'
                          ? '✓ บันทึกเวลาเรียบร้อยแล้ว'
                          : '✓ Countdown Updated'
                        : lang === 'th'
                          ? 'บันทึกเวลานับถอยหลัง'
                          : 'Save Countdown Time'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAdminModalOpen(false);
                    onNavigateHome?.();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white text-[#07070D] text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
                >
                  {lang === 'th' ? 'ดูหน้าเว็บปกติก่อนใคร' : 'Preview Live Website'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminModalOpen(false);
                      onNavigateAdmin();
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-white/20 bg-white/[0.06] text-white text-xs font-semibold hover:bg-white/[0.12] transition-colors cursor-pointer"
                  >
                    {lang === 'th' ? 'ไปยัง Admin Portal' : 'Open Admin Portal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="py-2.5 px-3.5 rounded-xl border border-white/15 text-xs text-white/75 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    {lang === 'th' ? 'ออกจากระบบ' : 'Sign Out'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] text-white/65 mb-1.5">
                    {lang === 'th' ? 'อีเมลแอดมิน' : 'Admin Email'}
                  </label>
                  <input
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@prizefordice.com"
                    className="w-full rounded-xl bg-[#07070D] border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/45"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-white/65 mb-1.5">
                    {lang === 'th' ? 'รหัสผ่าน' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl bg-[#07070D] border border-white/15 pl-3.5 pr-10 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/45"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/85 cursor-pointer"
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
                  className="w-full py-2.5 px-4 rounded-xl bg-white text-[#07070D] text-xs font-semibold hover:bg-white/90 disabled:opacity-60 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? lang === 'th'
                        ? 'กำลังตรวจสอบ...'
                        : 'Signing in...'
                      : lang === 'th'
                      ? 'เข้าสู่ระบบแอดมิน'
                      : 'Sign In as Admin'}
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
