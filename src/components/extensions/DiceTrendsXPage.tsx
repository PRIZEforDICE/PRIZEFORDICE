import { motion } from 'motion/react';
import { Check, Copy, ExternalLink, Flame, Hash } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { localizeTrendsX } from '../../data/enTranslations';
import { contentRepository } from '../../services/contentRepository';
import { ALL_MEMBER_HASHTAGS, DiceTrendItem, OFFICIAL_DICE_TAGS } from '../../types/cms';
import { DiceMark } from '../DiceMark';
import { ExtensionHeaderBar } from './ExtensionHeaderBar';

interface DiceTrendsXPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: ('ALL' | DiceTrendItem['category'])[] = [
  'ALL',
  'Schedule',
  'Member',
  'Music',
];

export function DiceTrendsXPage({ onNavigate }: DiceTrendsXPageProps) {
  const { lang, isEn } = useLanguage();
  const rawTrends = contentRepository.getTrendsX();
  const diceTrendsXList = useMemo(() => localizeTrendsX(rawTrends, lang), [rawTrends, lang]);
  const [activeCat, setActiveCat] = useState<'ALL' | DiceTrendItem['category']>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeCat === 'ALL') return diceTrendsXList;
    return diceTrendsXList.filter((item) => item.category === activeCat);
  }, [diceTrendsXList, activeCat]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  };

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <ExtensionHeaderBar activeSlug="dice-trends-x" onNavigate={onNavigate} />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-rose-600 dark:text-rose-400">
              <DiceMark className="w-4 h-4" pips={3} colorful />
              <span>EXTENSION · X (TWITTER) HASHTAG & TREND TRACKER</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
              <Hash className="w-7 h-7 text-rose-500" />
              <span>DICE TrendsX</span>
            </h1>
            <p className="text-sm text-[#777584] dark:text-[#A19DB2]">
              {isEn
                ? 'Official #DICESCHEDULE hashtags, X Thailand Trends rankings, and ready-to-post fan trend templates.'
                : 'รวบรวมแฮชแท็กงานสำคัญ สถิติ Thailand Trends บน X และข้อความตัวอย่างให้แฟนคลับคัดลอกไปร่วมเทรนด์ได้ทันที'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCat === cat
                    ? 'bg-[#6D4AFF]/90 border-[#8E73FF]/50 text-white shadow-sm'
                    : 'bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 border-[#DFD6FF]/85 dark:border-[#392E63] text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90'
                }`}
              >
                {cat === 'ALL' ? (isEn ? 'All' : 'ทั้งหมด') : cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Official & Member Hashtag Directory */}
        <div className="rounded-3xl border border-[#E6E3EF] dark:border-[#282438] bg-white dark:bg-[#15131E] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#22212A] dark:text-[#F4F3F8]">
                {isEn
                  ? 'Official DICE Group & Member Hashtags'
                  : 'แฮชแท็กหลักของวงและเมมเบอร์ทั้ง 10 คน'}
              </h2>
              <p className="text-xs text-[#777584] dark:text-[#A19DB2]">
                {isEn
                  ? 'Click any hashtag to copy it immediately for X trends.'
                  : 'กดที่แฮชแท็กที่ต้องการเพื่อคัดลอกไปใช้ร่วมเทรนด์บน X ได้ทันที'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'all-official-tags',
                  [...OFFICIAL_DICE_TAGS, ...ALL_MEMBER_HASHTAGS].join(' ')
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6D4AFF]/90 hover:bg-[#5B3DF5] backdrop-blur-md border border-[#8E73FF]/50 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {copiedId === 'all-official-tags' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copiedId === 'all-official-tags'
                  ? isEn
                    ? 'Copied All!'
                    : 'คัดลอกทั้งหมดแล้ว'
                  : isEn
                    ? 'Copy All Official & Member Tags'
                    : 'คัดลอกแท็กทั้งหมด'}
              </span>
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {OFFICIAL_DICE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => void handleCopy(tag, tag)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 backdrop-blur-md border border-[#DFD6FF]/85 dark:border-[#392E63] text-xs font-bold text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 cursor-pointer transition-colors"
                >
                  {copiedId === tag ? <Check className="w-3 h-3" /> : <Hash className="w-3 h-3" />}
                  <span>{tag}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ALL_MEMBER_HASHTAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => void handleCopy(tag, tag)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFEAFF]/65 dark:bg-[#251D40]/65 backdrop-blur-md border border-[#DFD6FF]/80 dark:border-[#392E63] text-xs font-semibold text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 cursor-pointer transition-colors"
                >
                  {copiedId === tag ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-2.5 h-2.5 opacity-60" />
                  )}
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trend Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item, idx) => {
            const isCopied = copiedId === item.id;
            const tweetIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
              item.templateText
            )}`;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="rounded-3xl border border-[#E6E3EF] dark:border-[#282438] bg-white dark:bg-[#15131E] p-6 space-y-4 flex flex-col justify-between hover:border-[#6D4AFF]/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F1ECFF] dark:bg-[#221B3A] text-[#6D4AFF] dark:text-[#D5C9FF]">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{item.peakRankTH}</span>
                    </span>
                    <span className="text-xs font-medium text-[#777584] dark:text-[#A19DB2] tabular-nums">
                      {item.postVolumeLabel} · {item.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#6D4AFF] dark:text-[#B9A7FF]">
                      {item.hashtag}
                    </h2>
                    <p className="text-sm font-semibold text-[#22212A] dark:text-[#F4F3F8] mt-1">
                      {item.topicTitle}
                    </p>
                    <p className="text-xs text-[#777584] dark:text-[#A19DB2] mt-1">
                      {isEn ? 'Event Window:' : 'ช่วงเวลากิจกรรม:'} {item.scheduleWindow}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] p-3.5 text-xs text-[#22212A] dark:text-[#E6E3EF] leading-relaxed">
                    {item.templateText}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.templateText)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFD6FF]/85 dark:border-[#392E63] bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 backdrop-blur-md text-xs font-semibold text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>
                      {isCopied
                        ? isEn
                          ? 'Copied!'
                          : 'คัดลอกข้อความแล้ว'
                        : isEn
                          ? 'Copy Trend Text'
                          : 'คัดลอกข้อความร่วมเทรนด์'}
                    </span>
                  </button>

                  <a
                    href={tweetIntentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#6D4AFF]/90 hover:bg-[#5B3DF5] backdrop-blur-md border border-[#8E73FF]/50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>{isEn ? 'Post on X' : 'โพสต์บน X'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
