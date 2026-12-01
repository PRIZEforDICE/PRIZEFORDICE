import { motion } from 'motion/react';
import { Activity, ExternalLink, Pause, Play, Radio } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { localizeLiveCounters } from '../../data/enTranslations';
import { contentRepository } from '../../services/contentRepository';
import { DiceMark } from '../DiceMark';
import { ExtensionHeaderBar } from './ExtensionHeaderBar';

interface DiceLiveCountPageProps {
  onNavigate: (path: string) => void;
}

export function DiceLiveCountPage({ onNavigate }: DiceLiveCountPageProps) {
  const { lang, isEn } = useLanguage();
  const rawCounters = contentRepository.getLiveCounters();
  const diceLiveCounters = useMemo(
    () => localizeLiveCounters(rawCounters, lang),
    [rawCounters, lang]
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [pinnedId, setPinnedId] = useState(diceLiveCounters[0]?.id ?? '');

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  if (diceLiveCounters.length === 0) return null;

  const pinned = diceLiveCounters.find((item) => item.id === pinnedId) ?? diceLiveCounters[0];
  const pinnedValue = pinned.baseCount + elapsedSeconds * pinned.perSecondRate;
  const pinnedPct = Math.min(100, Math.round((pinnedValue / pinned.nextMilestone) * 1000) / 10);

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <ExtensionHeaderBar activeSlug="dice-live-count" onNavigate={onNavigate} />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-600 dark:text-sky-400">
              <DiceMark className="w-4 h-4" pips={2} colorful />
              <span>EXTENSION · REAL-TIME VIEW & FOLLOWER PULSE</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-sky-500" />
              <span>DICE LIVE COUNT</span>
            </h1>
            <p className="text-sm text-[#777584] dark:text-[#A19DB2]">
              {isEn
                ? 'Monitor DICE official music video views and social follower growth alongside upcoming milestone targets.'
                : 'ติดตามตัวเลขนับยอดรับชมมิวสิกวิดีโอและยอดผู้ติดตามช่องทางทางการของ DICE พร้อมเป้าหมาย Milestone ถัดไป'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 backdrop-blur-md text-xs font-semibold text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90 transition-colors cursor-pointer self-start whitespace-nowrap"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#C5B6FF]" /> : <Play className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#C5B6FF]" />}
            <span>{isRunning ? (isEn ? 'Pause Counter' : 'หยุดนับชั่วคราว') : isEn ? 'Resume Counter' : 'เริ่มนับต่อ'}</span>
          </button>
        </motion.div>

        {/* Pinned Big Live Billboard */}
        <motion.div
          key={pinned.id}
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="rounded-3xl bg-gradient-to-br from-[#231942] via-[#3A247E] to-[#6D4AFF] text-white p-6 sm:p-10 shadow-[0_24px_60px_-16px_rgba(109,74,255,0.4)] space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
              <Radio className={`w-3.5 h-3.5 ${isRunning ? 'animate-pulse text-emerald-300' : ''}`} />
              <span>{pinned.platform} · {isRunning ? 'LIVE COUNTER ACTIVE' : 'PAUSED'}</span>
            </span>
            <a
              href={pinned.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white underline underline-offset-4"
            >
              <span>{isEn ? 'Open Official Channel' : 'เปิดช่องทางทางการ'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-2">
            <p className="text-xs sm:text-sm text-white/80">{pinned.subtitle}</p>
            <h2 className="text-xl sm:text-2xl font-bold">{pinned.title}</h2>
            <p className="text-4xl sm:text-6xl font-bold tracking-tight tabular-nums pt-2">
              {pinnedValue.toLocaleString('en-US')}
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
              <span>
                {isEn ? 'Next Milestone:' : 'เป้าหมายถัดไป:'} {pinned.milestoneLabel}
              </span>
              <span>
                {isEn ? 'Remaining' : 'เหลืออีก'}{' '}
                {Math.max(0, pinned.nextMilestone - pinnedValue).toLocaleString('en-US')} ({pinnedPct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${pinnedPct}%` }}
              />
            </div>
          </div>
        </motion.div>

        {/* All Counter Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {diceLiveCounters.map((item, idx) => {
            const currentCount = item.baseCount + elapsedSeconds * item.perSecondRate;
            const progress = Math.min(100, Math.round((currentCount / item.nextMilestone) * 1000) / 10);
            const isSelected = item.id === pinned.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                whileHover={{ y: -2 }}
                onClick={() => setPinnedId(item.id)}
                className={`text-left rounded-2xl border p-5 space-y-4 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#6D4AFF] bg-[#F8F5FF] dark:bg-[#1E1933]'
                    : 'border-[#E6E3EF] dark:border-[#282438] bg-white dark:bg-[#15131E] hover:border-[#6D4AFF]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6D4AFF] dark:text-[#B9A7FF]">
                    {item.platform}
                  </span>
                  <span className="text-[11px] text-[#777584] dark:text-[#A19DB2] tabular-nums">
                    {progress}% {isEn ? 'to' : 'สู่'} {item.milestoneLabel}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#22212A] dark:text-[#F4F3F8] line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-2xl font-bold text-[#22212A] dark:text-[#F4F3F8] tabular-nums mt-1.5">
                    {currentCount.toLocaleString('en-US')}
                  </p>
                </div>

                <div className="h-1.5 rounded-full bg-[#E6E3EF] dark:bg-[#282438] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6D4AFF] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>

        <p className="text-xs text-[#777584] dark:text-[#A19DB2]">
          {isEn
            ? 'Note: Live counters simulate real-time growth pacing based on recent reference estimates to help PRIZE track streaming and follower milestones.'
            : 'หมายเหตุ: ตัวเลขเป็นการจำลองจังหวะการเติบโตแบบเรียลไทม์จากค่าประมาณการล่าสุดเพื่อช่วยแฟนคลับติดตามเป้าหมายสตรีมและผู้ติดตาม'}
        </p>
      </div>
    </section>
  );
}
