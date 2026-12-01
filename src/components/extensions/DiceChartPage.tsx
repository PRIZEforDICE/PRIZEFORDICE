import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, BarChart3, ExternalLink, Minus, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { localizeChartEntries } from '../../data/enTranslations';
import { contentRepository } from '../../services/contentRepository';
import { DiceChartEntry } from '../../types/cms';
import { DiceMark } from '../DiceMark';
import { ExtensionHeaderBar } from './ExtensionHeaderBar';

interface DiceChartPageProps {
  onNavigate: (path: string) => void;
}

const PLATFORMS: ('ALL' | DiceChartEntry['platform'])[] = [
  'ALL',
  'T-POP Stage',
  'Spotify TH',
  'Apple Music TH',
  'YouTube Music',
];

export function DiceChartPage({ onNavigate }: DiceChartPageProps) {
  const { lang, isEn } = useLanguage();
  const rawEntries = contentRepository.getChartEntries();
  const chartEntries = useMemo(() => localizeChartEntries(rawEntries, lang), [rawEntries, lang]);
  const [selectedPlatform, setSelectedPlatform] = useState<'ALL' | DiceChartEntry['platform']>('ALL');
  const [selectedId, setSelectedId] = useState<string>(chartEntries[0]?.id ?? '');

  const filtered = useMemo(() => {
    if (selectedPlatform === 'ALL') return chartEntries;
    return chartEntries.filter((e) => e.platform === selectedPlatform);
  }, [chartEntries, selectedPlatform]);

  const activeEntry =
    chartEntries.find((e) => e.id === selectedId) ?? filtered[0] ?? chartEntries[0];

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <ExtensionHeaderBar activeSlug="dice-chart" onNavigate={onNavigate} />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#6D4AFF] dark:text-[#B9A7FF]">
              <DiceMark className="w-4 h-4" pips={1} colorful />
              <span>EXTENSION · MUSIC CHART TRACKER</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-[#6D4AFF]" />
              <span>DICE CHART</span>
            </h1>
            <p className="text-sm text-[#777584] dark:text-[#A19DB2]">
              {isEn
                ? 'Track DICE song rankings, chart index scores, and streaming highlights across major music platforms and TV charts.'
                : 'สรุปอันดับเพลง คะแนนชาร์ต และสถิติความนิยมของเพลงวง DICE จากแพลตฟอร์มสตรีมมิงและรายการเพลง'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => setSelectedPlatform(platform)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPlatform === platform
                    ? 'bg-[#6D4AFF]/90 border-[#8E73FF]/50 text-white shadow-sm'
                    : 'bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 border-[#DFD6FF]/85 dark:border-[#392E63] text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90'
                }`}
              >
                {platform === 'ALL' ? (isEn ? 'All' : 'ทั้งหมด') : platform}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chart Ranking List */}
          <div className="lg:col-span-8 rounded-3xl border border-[#E6E3EF] dark:border-[#282438] bg-white dark:bg-[#15131E] overflow-hidden divide-y divide-[#E6E3EF] dark:divide-[#282438]">
            {filtered.map((entry, idx) => {
              const delta = entry.previousRank - entry.rank;
              const isSelected = activeEntry?.id === entry.id;
              return (
                <motion.button
                  key={entry.id}
                  type="button"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#F8F5FF] dark:bg-[#1E1933]'
                      : 'hover:bg-[#F8F5FF]/60 dark:hover:bg-[#1C182B]'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 tabular-nums font-bold ${
                        entry.rank === 1
                          ? 'bg-[#6D4AFF] text-white shadow-sm'
                          : 'bg-[#F1ECFF] dark:bg-[#221B3A] text-[#4930A8] dark:text-[#D5C9FF]'
                      }`}
                    >
                      <span className="text-lg leading-none">#{entry.rank}</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#6D4AFF] dark:text-[#B9A7FF]">
                          {entry.platform}
                        </span>
                        <span className="text-[#777584] dark:text-[#A19DB2]">·</span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold">
                          {delta > 0 ? (
                            <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center">
                              <ArrowUp className="w-3 h-3" />+{delta}
                            </span>
                          ) : delta < 0 ? (
                            <span className="text-rose-500 inline-flex items-center">
                              <ArrowDown className="w-3 h-3" />{delta}
                            </span>
                          ) : (
                            <span className="text-[#777584] inline-flex items-center">
                              <Minus className="w-3 h-3" /> {isEn ? 'Steady' : 'คงที่'}
                            </span>
                          )}
                        </span>
                      </div>

                      <h2 className="text-base sm:text-lg font-bold text-[#22212A] dark:text-[#F4F3F8] truncate mt-0.5">
                        {entry.songTitle}
                      </h2>
                      <p className="text-xs text-[#777584] dark:text-[#A19DB2] truncate">
                        {entry.albumOrEra} · Peak #{entry.peakRank} ·{' '}
                        {isEn ? `${entry.weeksOnChart} wks on chart` : `${entry.weeksOnChart} สัปดาห์บนชาร์ต`}
                      </p>
                    </div>
                  </div>

                  {/* Score Bar */}
                  <div className="sm:w-48 shrink-0 space-y-1.5">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-[#777584] dark:text-[#A19DB2]">
                        {isEn ? 'Score Index' : 'ดัชนีคะแนน'}
                      </span>
                      <span className="font-bold text-[#22212A] dark:text-[#F4F3F8]">
                        {entry.score}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6E3EF] dark:bg-[#282438] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${entry.score}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#9A7BFF]"
                      />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right Highlight Detail Card */}
          {activeEntry && (
            <motion.div
              key={activeEntry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-4 rounded-3xl border border-[#E6E3EF] dark:border-[#282438] bg-[#F8F5FF] dark:bg-[#171326] p-6 space-y-5 lg:sticky lg:top-24"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D4AFF] dark:text-[#B9A7FF]">
                  <Trophy className="w-4 h-4" />
                  <span>{isEn ? 'Chart Insights' : 'ข้อมูลเพลงบนชาร์ต'}</span>
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-[#221B3A] border border-[#E6E3EF] dark:border-[#342C54] tabular-nums">
                  Rank #{activeEntry.rank}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#22212A] dark:text-[#F4F3F8]">
                  {activeEntry.songTitle}
                </h3>
                <p className="text-xs text-[#777584] dark:text-[#A19DB2]">
                  {activeEntry.albumOrEra} ({activeEntry.releaseYear})
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-3.5">
                  <dt className="text-[11px] text-[#777584] dark:text-[#A19DB2]">
                    {isEn ? 'Peak Rank' : 'อันดับสูงสุด (Peak)'}
                  </dt>
                  <dd className="text-lg font-bold mt-0.5 tabular-nums">#{activeEntry.peakRank}</dd>
                </div>
                <div className="rounded-2xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-3.5">
                  <dt className="text-[11px] text-[#777584] dark:text-[#A19DB2]">
                    {isEn ? 'Weeks' : 'จำนวนสัปดาห์'}
                  </dt>
                  <dd className="text-lg font-bold mt-0.5 tabular-nums">{activeEntry.weeksOnChart} wks</dd>
                </div>
                <div className="col-span-2 rounded-2xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-3.5">
                  <dt className="text-[11px] text-[#777584] dark:text-[#A19DB2]">
                    {isEn ? 'Avg. Daily Streams' : 'ยอดสตรีมเฉลี่ยต่อวัน'}
                  </dt>
                  <dd className="text-base font-bold mt-0.5 tabular-nums text-[#6D4AFF] dark:text-[#B9A7FF]">
                    {activeEntry.dailyStreamsLabel}
                  </dd>
                </div>
              </dl>

              <a
                href={activeEntry.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-[#6D4AFF]/90 hover:bg-[#5B3DF5] backdrop-blur-md border border-[#8E73FF]/50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>
                  {isEn ? `Listen on ${activeEntry.platform}` : `ฟังเพลงบน ${activeEntry.platform}`}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
