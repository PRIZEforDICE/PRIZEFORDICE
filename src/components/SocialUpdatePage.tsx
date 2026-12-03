import { motion } from 'motion/react';
import { ExternalLink, RefreshCw, Share2, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { artistMembers } from '../data/artists';
import { SocialEntityKey, SocialPlatform, SocialPostItem } from '../types/cms';
import { DiceMark, DicePrismStrip } from './DiceMark';
import { PageCustomBlocks, usePageContent } from './PageCustomBlocks';
import { SmartMedia } from './SmartMedia';

interface SocialUpdatePageProps {
  onNavigate?: (path: string) => void;
}

const SOCIAL_ENTITIES: Array<{
  key: SocialEntityKey;
  label: string;
  xHandle?: string;
  tiktokHandle?: string;
  igHandle?: string;
}> = [
  {
    key: 'DICE',
    label: 'DICE',
    xHandle: '@DICE_SONRAY',
    tiktokHandle: '@dice.sonray',
    igHandle: '@dice.sonray',
  },
  {
    key: 'DICERED',
    label: 'DICERED',
    xHandle: '@DICE_SONRAY',
    tiktokHandle: '@dice.sonray',
    igHandle: '@dice.sonray',
  },
  {
    key: 'DICEBLUE',
    label: 'DICEBLUE',
    xHandle: '@DICE_SONRAY',
    tiktokHandle: '@dice.sonray',
    igHandle: '@dice.sonray',
  },
  ...artistMembers.map((member) => ({
    key: member.stageName as SocialEntityKey,
    label: member.stageName,
    xHandle: member.xHandle,
    tiktokHandle: member.tiktokHandle,
    igHandle: member.igHandle,
  })),
];

const PLATFORM_LABELS: Record<SocialPlatform, { label: string; badgeClass: string }> = {
  X: {
    label: 'X',
    badgeClass: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
  },
  TikTok: {
    label: 'TikTok',
    badgeClass: 'bg-rose-600 text-white',
  },
  Instagram: {
    label: 'Instagram',
    badgeClass: 'bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white',
  },
};

export function SocialUpdatePage({ onNavigate }: SocialUpdatePageProps) {
  const { isEn } = useLanguage();
  const [posts, setPosts] = useState<SocialPostItem[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<'ALL' | SocialEntityKey>('ALL');
  const [selectedPlatform, setSelectedPlatform] = useState<'ALL' | SocialPlatform>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);

  const pageContent = usePageContent('social-update', {
    eyebrow: 'DICE SOCIAL UPDATE · REAL-TIME FEED',
    heading: 'DICE Social Update',
    subtitle: isEn
      ? 'Live X, TikTok & Instagram feed across DICE, DICERED, DICEBLUE, and all 10 members.'
      : 'อัปเดตความเคลื่อนไหวจาก X, TikTok และ Instagram ของ DICE, DICERED, DICEBLUE และสมาชิกทั้ง 10 คนแบบเรียลไทม์',
  });

  const loadFeed = useCallback(async () => {
    try {
      const res = await fetch('/api/social/feed', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { posts?: SocialPostItem[] };
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
    } catch {
      // Ignore temporary read error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();

    if (typeof EventSource === 'undefined') return;
    let source: EventSource | null = null;
    try {
      source = new EventSource('/api/social/stream');
      source.onopen = () => setStreamConnected(true);
      source.addEventListener('social_sync', (ev) => {
        try {
          const payload = JSON.parse((ev as MessageEvent<string>).data) as {
            posts?: SocialPostItem[];
          };
          if (Array.isArray(payload.posts)) {
            setPosts(payload.posts);
          }
        } catch {
          void loadFeed();
        }
      });
      source.onerror = () => {
        setStreamConnected(false);
      };
    } catch {
      setStreamConnected(false);
    }

    return () => {
      source?.close();
    };
  }, [loadFeed]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncNotice(null);
    try {
      const res = await fetch('/api/social/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: selectedEntity === 'ALL' ? undefined : selectedEntity }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        posts?: SocialPostItem[];
        addedCount?: number;
        message?: string;
      };
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
      setSyncNotice(
        data.message ||
          (isEn
            ? `Feed checked (${data.addedCount ?? 0} new posts synced).`
            : `ตรวจสอบและซิงก์ฟีดล่าสุดแล้ว (พบโพสต์ใหม่ ${data.addedCount ?? 0} รายการ)`)
      );
    } catch {
      setSyncNotice(isEn ? 'Unable to refresh right now.' : 'ไม่สามารถเชื่อมต่อซิงก์ชั่วคราว');
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const entityOk = selectedEntity === 'ALL' || post.entity === selectedEntity;
      const platformOk = selectedPlatform === 'ALL' || post.platform === selectedPlatform;
      return entityOk && platformOk;
    });
  }, [posts, selectedEntity, selectedPlatform]);

  const activeEntityMeta = useMemo(
    () => (selectedEntity === 'ALL' ? null : SOCIAL_ENTITIES.find((e) => e.key === selectedEntity) ?? null),
    [selectedEntity]
  );

  if (pageContent.isHidden) return null;

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#6D4AFF] dark:text-[#B9A7FF]">
                <DiceMark className="w-4 h-4" pips={6} colorful />
                <span>{pageContent.eyebrow}</span>
              </p>
              <DicePrismStrip size="xs" />
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                  streamConnected
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300/70 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#F7F7FA] dark:bg-[#1B1829] border-[#E6E3EF] dark:border-[#2C2645] text-[#777584]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    streamConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>{isEn ? 'Live Sync' : 'ซิงก์เรียลไทม์'}</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#22212A] dark:text-[#F4F3F8]">
              {pageContent.heading}
            </h1>
            {pageContent.subtitle && (
              <p className="text-sm sm:text-base text-[#777584] dark:text-[#A19DB2]">
                {pageContent.subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-[#6D4AFF] hover:bg-[#5B35F0] disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer shrink-0 self-start md:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? (isEn ? 'Syncing...' : 'กำลังอัปเดต...') : isEn ? 'Refresh Feed' : 'อัปเดตฟีดล่าสุด'}</span>
          </button>
        </motion.div>

        {syncNotice && (
          <div className="rounded-2xl border border-[#DFD6FF] dark:border-[#342B59] bg-[#F8F5FF] dark:bg-[#1A162B] px-4 py-2.5 text-xs text-[#4930A8] dark:text-[#D5C9FF] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{syncNotice}</span>
          </div>
        )}

        {/* Filter Controls: 13 Entities + 3 Platforms */}
        <div className="rounded-3xl bg-white/80 dark:bg-[#15131E]/85 backdrop-blur-xl border border-[#E6E3EF] dark:border-[#282438] p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedEntity('ALL')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                selectedEntity === 'ALL'
                  ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white'
                  : 'bg-[#F7F7FA] dark:bg-[#1E1B2B] border-[#E6E3EF] dark:border-[#2E2945] text-[#4B485A] dark:text-[#D5C9FF] hover:border-[#6D4AFF]'
              }`}
            >
              {isEn ? 'All (13)' : 'ทั้งหมด (13)'}
            </button>
            {SOCIAL_ENTITIES.map((ent) => {
              const active = selectedEntity === ent.key;
              return (
                <button
                  key={ent.key}
                  type="button"
                  onClick={() => setSelectedEntity(ent.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white'
                      : 'bg-[#F7F7FA] dark:bg-[#1E1B2B] border-[#E6E3EF] dark:border-[#2E2945] text-[#4B485A] dark:text-[#D5C9FF] hover:border-[#6D4AFF]'
                  }`}
                >
                  {ent.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E3EF]/80 dark:border-[#282438]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'X', 'TikTok', 'Instagram'] as const).map((plat) => {
                const active = selectedPlatform === plat;
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setSelectedPlatform(plat)}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#22212A] dark:bg-white text-white dark:text-[#15131E] border-transparent'
                        : 'bg-white dark:bg-[#12101B] border-[#E6E3EF] dark:border-[#2E2945] text-[#777584] dark:text-[#A19DB2] hover:border-[#6D4AFF]'
                    }`}
                  >
                    {plat === 'ALL' ? (isEn ? 'All Platforms' : 'ทุกแพลตฟอร์ม') : plat}
                  </button>
                );
              })}
            </div>

            {activeEntityMeta && (
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {activeEntityMeta.xHandle && (
                  <a
                    href={`https://x.com/${activeEntityMeta.xHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-[#1E1B2B] text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF]"
                  >
                    <span>X: {activeEntityMeta.xHandle}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {activeEntityMeta.tiktokHandle && (
                  <a
                    href={`https://www.tiktok.com/@${activeEntityMeta.tiktokHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 hover:underline"
                  >
                    <span>TikTok: {activeEntityMeta.tiktokHandle}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {activeEntityMeta.igHandle && (
                  <a
                    href={`https://www.instagram.com/${activeEntityMeta.igHandle.replace(/^@/, '')}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 dark:bg-pink-950/35 text-pink-700 dark:text-pink-300 hover:underline"
                  >
                    <span>IG: {activeEntityMeta.igHandle}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Feed Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-52 rounded-3xl bg-[#F7F7FA] dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] animate-pulse"
              />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DFD6FF] dark:border-[#342B59] bg-white/75 dark:bg-[#15131E]/75 p-10 text-center space-y-3">
            <Share2 className="w-8 h-8 mx-auto text-[#6D4AFF]" />
            <h2 className="text-base font-bold text-[#22212A] dark:text-[#F4F3F8]">
              {isEn ? 'No social updates in this filter yet' : 'ยังไม่มีโพสต์ในตัวกรองที่เลือกในขณะนี้'}
            </h2>
            <p className="text-xs sm:text-sm text-[#777584] dark:text-[#A19DB2] max-w-md mx-auto">
              {isEn
                ? 'New posts added via real-time sync or Admin will appear here automatically without refreshing.'
                : 'เมื่อมีการเพิ่มหรือลบโพสต์จากช่องทาง X, TikTok หรือ IG ฟีดหน้านี้จะอัปเดตให้อัตโนมัติทันทีแบบเรียลไทม์'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {selectedEntity !== 'ALL' || selectedPlatform !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEntity('ALL');
                    setSelectedPlatform('ALL');
                  }}
                  className="px-4 py-2 rounded-full bg-[#EFEAFF] dark:bg-[#241C42] text-xs font-semibold text-[#4930A8] dark:text-[#D5C9FF] cursor-pointer"
                >
                  {isEn ? 'Show All Updates' : 'แสดงทุกโพสต์'}
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleManualSync}
                className="px-4 py-2 rounded-full bg-[#6D4AFF] text-white text-xs font-semibold cursor-pointer"
              >
                {isEn ? 'Check for New Posts' : 'ตรวจสอบโพสต์ล่าสุด'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredPosts.map((post, idx) => {
              const platSpec = PLATFORM_LABELS[post.platform] ?? PLATFORM_LABELS.X;
              const formattedDate = new Date(post.postedAt || post.publishedAt || Date.now()).toLocaleString(isEn ? 'en-US' : 'th-TH', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18) }}
                  className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] overflow-hidden shadow-xs hover:border-[#6D4AFF]/55 transition-colors"
                >
                  <div>
                    {post.mediaUrl && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7F7FA] dark:bg-[#0D0C12]">
                        <SmartMedia
                          src={post.mediaUrl}
                          alt={post.authorName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFEAFF] dark:bg-[#241C42] text-[#4930A8] dark:text-[#D5C9FF]">
                            {post.entity}
                          </span>
                          <span className="text-xs font-semibold text-[#777584] dark:text-[#A19DB2] truncate">
                            {post.handle || post.authorHandle}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${platSpec.badgeClass}`}
                        >
                          {platSpec.label}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#22212A] dark:text-[#F4F3F8] whitespace-pre-line">
                        {post.content}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[#E6E3EF]/80 dark:border-[#282438] flex items-center justify-between gap-2 text-[11px] text-[#777584] dark:text-[#A19DB2]">
                    <span className="tabular-nums">{formattedDate}</span>
                    {post.postUrl && (
                      <a
                        href={post.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#6D4AFF] dark:text-[#B9A7FF] hover:underline"
                      >
                        <span>{isEn ? 'View Original' : 'เปิดโพสต์ต้นทาง'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <PageCustomBlocks pageKey="social-update" onNavigate={onNavigate} />
      </div>
    </section>
  );
}
