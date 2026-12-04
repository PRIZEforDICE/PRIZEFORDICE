import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Eye,
  Heart,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { cmsStore } from '../services/cmsStore';
import { TodayUpdateItem } from '../types/cms';
import { DiceMark } from './DiceMark';
import { ModalPortal, useBodyScrollLock } from './ModalPortal';
import { PageCustomBlocks, usePageContent } from './PageCustomBlocks';
import { isSafeHttpOrRelativeUrl, isVideoMediaUrl } from './SmartMedia';
import { resolveAppAssetUrl } from '../utils/assetUrl';

interface TodayUpdateSectionProps {
  items: TodayUpdateItem[];
  websiteLogo?: string;
  onNavigate: (targetUrl: string) => void;
}

export function TodayUpdateSection({ items, websiteLogo, onNavigate }: TodayUpdateSectionProps) {
  const { isEn } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() =>
    cmsStore.getLikedIds('today-update')
  );
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const pageContent = usePageContent('today-update', {
    eyebrow: 'TODAY UPDATE',
    heading: '',
    subtitle: '',
  });

  useBodyScrollLock(isLightboxOpen);

  // Preload all non-video slide images so slide changes have zero flicker or layout reflow
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    items.forEach((item) => {
      const url = resolveAppAssetUrl(item.image);
      if (url && !isVideoMediaUrl(url)) {
        const preloader = new Image();
        preloader.decoding = 'async';
        preloader.src = url;
      }
    });
  }, [items]);

  // Auto-advance TODAY UPDATE carousel cleanly; pauses when hovered or lightbox open
  useEffect(() => {
    if (!isAutoPlaying || isPausedByHover || isLightboxOpen || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isPausedByHover, isLightboxOpen, items.length]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight' && items.length > 1) {
        setActiveIndex((prev) => (prev + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLightboxOpen, items.length]);

  if (pageContent.isHidden || items.length === 0) return null;

  const safeIndex = activeIndex % items.length;
  const current = items[safeIndex];
  const isLiked = Boolean(likedIds[current.id]);
  const isSaved = Boolean(savedIds[current.id]);
  const isVideo = isVideoMediaUrl(current.image);

  const mediaSrc = resolveAppAssetUrl(current.image);
  const logoSrc = resolveAppAssetUrl(
    websiteLogo || current.authorAvatar || '/assets/aistudio/PRIZEFORDICEBKnoBG_f582355f.png'
  );

  const recordTodayViewOnce = (item: TodayUpdateItem) => {
    try {
      const key = `pfd_viewed_tu_${item.id}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    void cmsStore.recordEngagement({
      scope: 'today-update',
      id: item.id,
      action: 'view',
      baselineLikes: item.likesCount,
      baselineViews: item.viewsCount,
    });
  };

  const handleToggleLike = (item: TodayUpdateItem) => {
    const nextLiked = cmsStore.toggleLikedLocal('today-update', item.id);
    setLikedIds((prev) => ({ ...prev, [item.id]: nextLiked }));
    void cmsStore.recordEngagement({
      scope: 'today-update',
      id: item.id,
      action: nextLiked ? 'like' : 'unlike',
      baselineLikes: item.likesCount,
      baselineViews: item.viewsCount,
    });
  };

  const handleOpenLightbox = () => {
    recordTodayViewOnce(current);
    setIsLightboxOpen(true);
  };

  const safeTargetUrl = isSafeHttpOrRelativeUrl(current.linkUrl) ? current.linkUrl : '/';
  const isExternalLink = safeTargetUrl.startsWith('http');

  const handleOpenInternalLink = () => {
    recordTodayViewOnce(current);
    setIsLightboxOpen(false);
    if (!isExternalLink) {
      onNavigate(safeTargetUrl);
    }
  };

  return (
    <section
      aria-label="TODAY UPDATE"
      onMouseEnter={() => setIsPausedByHover(true)}
      onMouseLeave={() => setIsPausedByHover(false)}
      className="relative py-6 sm:py-10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {(pageContent.heading || pageContent.subtitle) && (
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-[#6D4AFF] dark:text-[#B9A7FF]">
              {pageContent.eyebrow}
            </p>
            {pageContent.heading && (
              <h2 className="text-2xl font-bold text-[#22212A] dark:text-[#F4F3F8]">
                {pageContent.heading}
              </h2>
            )}
            {pageContent.subtitle && (
              <p className="text-sm text-[#777584] dark:text-[#A19DB2]">{pageContent.subtitle}</p>
            )}
          </div>
        )}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0"
        >
          {/* Soft ambient pastel purple glow behind left card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 top-1/2 -translate-y-1/2 w-[420px] h-[360px] rounded-full opacity-75 dark:opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(109,74,255,0.18) 0%, rgba(241,236,255,0.34) 50%, transparent 76%)',
            }}
          />

          {/* Right Featured Media Block — Locked aspect-ratio stage with GPU crossfade so slides NEVER jump or flicker */}
          <div className="lg:col-start-5 lg:col-span-8 lg:row-start-1 order-1 lg:order-2 flex justify-center lg:justify-end w-full">
            <div
              onClick={handleOpenLightbox}
              role="button"
              tabIndex={0}
              aria-label={isEn ? 'Click to enlarge image' : 'คลิกเพื่อขยายรูปภาพ'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenLightbox();
                }
              }}
              className="group relative w-full h-[240px] sm:h-[340px] md:h-[380px] lg:h-[430px] rounded-3xl overflow-hidden border border-[#E6E3EF] dark:border-[#342C54] bg-[#141122] shadow-[0_28px_64px_-18px_rgba(73,48,168,0.24)] dark:shadow-[0_28px_64px_-18px_rgba(0,0,0,0.7)] ring-1 ring-white/40 dark:ring-white/10 cursor-zoom-in [contain:layout_paint]"
            >
              {/* Subtle atmospheric fill behind portrait/square assets so any ratio centers stably */}
              {mediaSrc && !isVideo && (
                <img
                  src={mediaSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none select-none"
                />
              )}

              <AnimatePresence initial={false} mode="sync">
                {mediaSrc ? (
                  isVideo ? (
                    <motion.video
                      key={current.id}
                      src={mediaSrc}
                      aria-label={current.imageAlt}
                      muted
                      autoPlay
                      loop
                      playsInline
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28, ease: 'easeOut' }}
                      className="absolute inset-0 w-full h-full object-contain will-change-[opacity] [transform:translateZ(0)]"
                    />
                  ) : (
                    <motion.img
                      key={current.id}
                      src={mediaSrc}
                      alt={current.imageAlt}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28, ease: 'easeOut' }}
                      className="absolute inset-0 w-full h-full object-contain group-hover:scale-[1.015] transition-transform duration-300 will-change-[opacity] [transform:translateZ(0)]"
                    />
                  )
                ) : null}
              </AnimatePresence>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 z-10"
              />

              <span className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/72 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3 h-3" />
                <span>{isEn ? 'Expand' : 'กดขยายดูภาพ'}</span>
              </span>
            </div>
          </div>

          {/* Left Overlapping Card — Fixed minimum height prevents vertical bounce across slides */}
          <div className="lg:col-start-1 lg:col-end-6 lg:row-start-1 relative z-10 order-2 lg:order-1 space-y-5 -mt-10 mx-2 sm:mx-6 lg:mx-0 lg:mt-0">
            <div className="relative overflow-hidden rounded-3xl bg-white/96 dark:bg-[#191529]/96 border border-white/80 dark:border-[#3A315E] shadow-[0_28px_68px_-14px_rgba(109,74,255,0.22)] dark:shadow-[0_28px_68px_-14px_rgba(0,0,0,0.72)] p-5 sm:p-7 min-h-[268px] sm:min-h-[296px] flex flex-col justify-between">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#6D4AFF] via-[#D946EF] to-[#0EA5E9]"
              />

              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="space-y-4 sm:space-y-5 flex-1 flex flex-col justify-between"
                >
                  {/* Header Kicker */}
                  <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                    <span className="inline-flex items-center gap-2 font-semibold tracking-wider text-[#6D4AFF] dark:text-[#B9A7FF]">
                      <DiceMark className="w-4 h-4 shrink-0" pips={1} colorful />
                      <span>{current.tags.join(' · ')}</span>
                    </span>
                    <span className="text-[#777584] dark:text-[#A19DB2] tabular-nums">
                      {safeIndex + 1} / {items.length}
                    </span>
                  </div>

                  {/* Headline + Summary */}
                  {isExternalLink ? (
                    <a
                      href={safeTargetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => recordTodayViewOnce(current)}
                      className="block space-y-2 cursor-pointer group"
                    >
                      <h2 className="text-lg sm:text-xl font-bold leading-snug text-[#22212A] dark:text-[#F4F3F8] group-hover:text-[#6D4AFF] dark:group-hover:text-[#B9A7FF] transition-colors line-clamp-2 [text-wrap:balance]">
                        {current.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#777584] dark:text-[#A19DB2] leading-relaxed line-clamp-3">
                        {current.summary}
                      </p>
                    </a>
                  ) : (
                    <div
                      onClick={handleOpenInternalLink}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenInternalLink();
                        }
                      }}
                      className="space-y-2 cursor-pointer group"
                    >
                      <h2 className="text-lg sm:text-xl font-bold leading-snug text-[#22212A] dark:text-[#F4F3F8] group-hover:text-[#6D4AFF] dark:group-hover:text-[#B9A7FF] transition-colors line-clamp-2 [text-wrap:balance]">
                        {current.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#777584] dark:text-[#A19DB2] leading-relaxed line-clamp-3">
                        {current.summary}
                      </p>
                    </div>
                  )}

                  {/* Author Row with PRIZE FOR DICE Logo */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#221B3A] border border-[#E6E3EF] dark:border-[#342C54] p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={logoSrc}
                        alt="PRIZE FOR DICE"
                        className="w-full h-full object-contain dark:invert"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                        <span className="truncate">{current.authorName || 'PRIZE FOR DICE'}</span>
                        <BadgeCheck className="w-4 h-4 text-[#6D4AFF] shrink-0" />
                      </div>
                      <p className="text-[11px] text-[#777584] dark:text-[#A19DB2] tabular-nums">
                        {current.publishedDate}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Footer Bar (Persisted Likes & Reads) */}
                  <div className="pt-3 border-t border-[#E6E3EF]/80 dark:border-[#282438] flex items-center justify-between gap-3 text-xs text-[#777584] dark:text-[#A19DB2]">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(current)}
                        aria-pressed={isLiked}
                        className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isLiked
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'hover:text-[#22212A] dark:hover:text-[#F4F3F8]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                        <span className="tabular-nums">{current.likesCount}</span>
                      </button>

                      <span
                        title={isEn ? 'Reads / Views' : 'ยอดอ่าน'}
                        className="inline-flex items-center gap-1.5 tabular-nums"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{current.viewsCount}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="tabular-nums">{current.readTime}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSavedIds((prev) => ({ ...prev, [current.id]: !prev[current.id] }))
                        }
                        aria-label={isEn ? 'Bookmark update' : 'บันทึกอัปเดต'}
                        className={`w-8 h-8 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] inline-flex items-center justify-center transition-all cursor-pointer ${
                          isSaved
                            ? 'bg-[#6D4AFF]/95 text-white'
                            : 'bg-[#EFEAFF] dark:bg-[#251D40] text-[#4930A8] dark:text-[#D5C9FF] hover:bg-[#E4DBFF]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Prev / Next Arrow Buttons + Auto-play Toggle */}
            {items.length > 1 && (
              <div className="flex items-center gap-2.5 pl-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
                  }
                  aria-label={isEn ? 'Previous update' : 'อัปเดตก่อนหน้า'}
                  className="w-10 h-10 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] bg-[#EFEAFF] dark:bg-[#251D40] text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF] inline-flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % items.length)}
                  aria-label={isEn ? 'Next update' : 'อัปเดตถัดไป'}
                  className="w-10 h-10 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] bg-[#EFEAFF] dark:bg-[#251D40] text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF] inline-flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  aria-label={isAutoPlaying ? 'หยุดเลื่อนอัตโนมัติ' : 'เล่นเลื่อนอัตโนมัติ'}
                  className="h-10 px-4 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] bg-[#EFEAFF] dark:bg-[#251D40] text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF] inline-flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shadow-xs"
                >
                  {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isAutoPlaying ? (isEn ? 'Auto' : 'อัตโนมัติ') : (isEn ? 'Paused' : 'หยุดอยู่')}</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Pure Enlarged Media Overlay — Above Header/Footer with Scroll Lock */}
      <ModalPortal isLocked={isLightboxOpen}>
        <AnimatePresence>
          {isLightboxOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsLightboxOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label={current.imageAlt || current.title}
              className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8 bg-black/92"
            >
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label={isEn ? 'Close image' : 'ปิดรูปภาพ'}
                className="fixed top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-[92vw] max-h-[90vh] flex items-center justify-center"
              >
                {mediaSrc ? (
                  isVideo ? (
                    <video
                      src={mediaSrc}
                      aria-label={current.imageAlt}
                      muted
                      autoPlay
                      loop
                      playsInline
                      controls
                      className="max-h-[88vh] max-w-[90vw] w-auto h-auto rounded-lg object-contain"
                    />
                  ) : (
                    <img
                      src={mediaSrc}
                      alt={current.imageAlt}
                      referrerPolicy="no-referrer"
                      className="max-h-[88vh] max-w-[90vw] w-auto h-auto rounded-lg object-contain"
                    />
                  )
                ) : null}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </ModalPortal>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        <PageCustomBlocks pageKey="today-update" onNavigate={onNavigate} />
      </div>
    </section>
  );
}
