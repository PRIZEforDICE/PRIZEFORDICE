import { motion } from 'motion/react';
import { ArrowRight, ExternalLink, Info, Mail, Music2, Sparkles, Users, Youtube } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  artistMembers,
  computeAgeYears,
  OFFICIAL_DICE_SOCIAL_LINKS,
  OFFICIAL_DICE_STREAMING_LINKS,
  OFFICIAL_DICE_YOUTUBE_CHANNELS,
  OFFICIAL_SONRAY_EMAILS,
} from '../data/artists';
import { contentRepository } from '../services/contentRepository';
import { PrizeGuideAccentTheme } from '../types/cms';
import { AncientTomeDocumentary } from './AncientTomeDocumentary';
import { PageCustomBlocks, usePageContent } from './PageCustomBlocks';
import { SmartMedia } from './SmartMedia';

interface PrizeGuidePageProps {
  onNavigate: (path: string) => void;
}

const ACCENT_GRADIENTS: Record<PrizeGuideAccentTheme, string> = {
  purple: 'from-[#180E38]/95 via-[#251754]/75 to-transparent',
  blue: 'from-[#0B1D36]/95 via-[#112E52]/75 to-transparent',
  rose: 'from-[#2B0C20]/95 via-[#431231]/75 to-transparent',
  violet: 'from-[#1D1233]/95 via-[#2D1A52]/75 to-transparent',
  amber: 'from-[#2D1807]/95 via-[#4A270C]/75 to-transparent',
  emerald: 'from-[#07261C]/95 via-[#0E3F30]/75 to-transparent',
};

export function PrizeGuidePage({ onNavigate }: PrizeGuidePageProps) {
  const { isEn } = useLanguage();
  const guideConfig = contentRepository.getPrizeGuideConfig();
  const members = contentRepository.getArtistInformation().members;
  const memberList = members.length > 0 ? members : artistMembers;
  const visibleBanners = guideConfig.banners.filter((b) => b.isVisible);

  const pageContent = usePageContent('prize-guide', {
    eyebrow: 'PRIZE GUIDE · DICE & SONRAY DIRECTORY',
    heading: isEn ? "P'PRIZE Guide" : 'คู่มือพี่ไพรซ์',
    subtitle: '',
  });

  const directory = guideConfig.directory;
  const membersHeading = isEn
    ? 'DICE Members Directory (All 10)'
    : directory?.membersHeading || 'รู้จักสมาชิก DICE ทั้ง 10 คน (ชื่อจริง · ชื่อเล่น · วันเกิด · อายุ · ช่องทางติดตาม)';
  const channelsHeading = isEn
    ? 'Official DICE Channels, YouTube & Streaming'
    : directory?.channelsHeading || 'ช่องทางหลัก DICE, YouTube และ Streaming Platforms';
  const sonrayHeading = isEn
    ? 'SONRAY MUSIC Official Emails'
    : directory?.sonrayHeading || 'อีเมลติดต่อสังกัด SONRAY MUSIC';
  const youtubeChannels =
    directory?.youtubeChannels && directory.youtubeChannels.length > 0
      ? directory.youtubeChannels
      : OFFICIAL_DICE_YOUTUBE_CHANNELS;
  const streamingLinks =
    directory?.streamingPlatforms && directory.streamingPlatforms.length > 0
      ? directory.streamingPlatforms
      : OFFICIAL_DICE_STREAMING_LINKS;
  const sonrayEmails =
    directory?.sonrayEmails && directory.sonrayEmails.length > 0
      ? directory.sonrayEmails
      : OFFICIAL_SONRAY_EMAILS;

  if (pageContent.isHidden) return null;

  return (
    <div className="w-full">
      <section className="pt-28 pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
          <div className="sr-only">
            <span>{pageContent.eyebrow}</span>
            <h1>{pageContent.heading}</h1>
            {pageContent.subtitle && <p>{pageContent.subtitle}</p>}
          </div>

          {/* Top Hero Banner Artwork */}
          {guideConfig.heroBannerImage && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-3xl border border-[#E6E3EF]/85 dark:border-[#282438] shadow-[0_22px_54px_-22px_rgba(109,74,255,0.28)] bg-white dark:bg-[#15131E]"
            >
              <SmartMedia
                src={guideConfig.heroBannerImage}
                alt={
                  isEn
                    ? "P'PRIZE Guide Banner"
                    : guideConfig.heroBannerAlt || 'แบนเนอร์คู่มือพี่ไพรซ์'
                }
                optWidth={1280}
                loading="eager"
                fetchPriority="high"
                className="w-full aspect-[16/9] object-cover block"
              />
            </motion.div>
          )}

          {/* Interactive Guide Banners */}
          {visibleBanners.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {visibleBanners.map((banner, idx) => {
                const titleText = isEn ? banner.titleEn || banner.title : banner.title;
                const ctaText = isEn ? banner.ctaEn || banner.cta : banner.cta;
                const accentClass =
                  ACCENT_GRADIENTS[banner.accentTheme] ?? ACCENT_GRADIENTS.purple;

                return (
                  <motion.button
                    key={banner.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => onNavigate(banner.href)}
                    className="group relative overflow-hidden rounded-3xl border border-[#E6E3EF]/75 dark:border-[#2C2645] aspect-[16/9] sm:aspect-[16/10] w-full text-left cursor-pointer shadow-[0_18px_40px_-20px_rgba(34,33,42,0.35)]"
                  >
                    <SmartMedia
                      src={banner.image || ''}
                      alt={titleText}
                      optWidth={800}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-r ${accentClass}`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                    />

                    <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col justify-end gap-3">
                      <h2 className="text-base sm:text-xl font-bold text-white leading-snug drop-shadow-sm [text-wrap:balance]">
                        {titleText}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#EADFFF] group-hover:text-white transition-colors">
                        <span>{ctaText}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Member Profiles Directory (10 Members) */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#6D4AFF]" />
                <h2 className="text-lg sm:text-xl font-bold text-[#22212A] dark:text-[#F4F3F8]">
                  {membersHeading}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/dice/members')}
                className="text-xs font-semibold text-[#6D4AFF] dark:text-[#B9A7FF] hover:underline cursor-pointer"
              >
                {isEn ? 'Full Member Profiles →' : 'ดูหน้าโปรไฟล์สมาชิกเต็ม →'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberList.map((member) => {
                const ageYears = computeAgeYears(member.birthDateIso, member.birthYear);
                return (
                  <article
                    key={member.id}
                    className="rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-4 sm:p-5 flex gap-4 items-start shadow-xs hover:border-[#6D4AFF]/55 transition-colors"
                  >
                    <SmartMedia
                      src={member.photo || ''}
                      alt={member.stageName}
                      optWidth={480}
                      className="w-20 h-24 rounded-2xl object-cover object-top shrink-0 border border-[#E6E3EF] dark:border-[#282438]"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-[#22212A] dark:text-[#F4F3F8]">
                          {member.stageName}
                        </h3>
                        {member.hashtag && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAFF] dark:bg-[#241C42] text-[#4930A8] dark:text-[#D5C9FF] text-[11px] font-semibold">
                            {member.hashtag}
                          </span>
                        )}
                      </div>

                      {member.thaiName && (
                        <p className="text-xs font-medium text-[#22212A] dark:text-[#E7E5F0]">
                          {member.thaiName}
                        </p>
                      )}
                      {member.fullName && (
                        <p className="text-[11px] text-[#777584] dark:text-[#A19DB2]">
                          {member.fullName}
                        </p>
                      )}

                      <p className="text-[11px] text-[#4930A8] dark:text-[#D5C9FF] font-medium tabular-nums">
                        {isEn ? 'Birthday: ' : 'วันเกิด: '}
                        {member.birthday} {member.birthYear ? `(${member.birthYear})` : ''}
                        {ageYears !== null && (
                          <span className="ml-2 text-[#777584] dark:text-[#A19DB2]">
                            ({isEn ? `${ageYears} yrs` : `อายุ ${ageYears} ปี`})
                          </span>
                        )}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                        {member.xHandle && (
                          <a
                            href={`https://x.com/${member.xHandle.replace(/^@/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7FA] dark:bg-[#1E1A2E] border border-[#E6E3EF] dark:border-[#322B4A] hover:border-[#6D4AFF]"
                          >
                            <span>X: {member.xHandle}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {member.tiktokHandle && (
                          <a
                            href={`https://www.tiktok.com/@${member.tiktokHandle.replace(/^@/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7FA] dark:bg-[#1E1A2E] border border-[#E6E3EF] dark:border-[#322B4A] hover:border-[#6D4AFF]"
                          >
                            <span>TikTok: {member.tiktokHandle}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {member.igHandle && (
                          <a
                            href={`https://www.instagram.com/${member.igHandle.replace(/^@/, '')}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7FA] dark:bg-[#1E1A2E] border border-[#E6E3EF] dark:border-[#322B4A] hover:border-[#6D4AFF]"
                          >
                            <span>IG: {member.igHandle}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Official Channels + YouTube + Streaming + SONRAY Emails */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#6D4AFF]" />
                <h2 className="text-base sm:text-lg font-bold text-[#22212A] dark:text-[#F4F3F8]">
                  {channelsHeading}
                </h2>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#777584] dark:text-[#A19DB2]">
                  {isEn ? 'DICE Official Social Media' : 'ช่องทางโซเชียลมีเดียทางการของวง DICE'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {OFFICIAL_DICE_SOCIAL_LINKS.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFEAFF]/75 dark:bg-[#241C42]/75 border border-[#DFD6FF] dark:border-[#3A3063] text-xs font-semibold text-[#4930A8] dark:text-[#D5C9FF] hover:border-[#6D4AFF]"
                    >
                      <span>
                        {soc.label}: {soc.handle}
                      </span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E6E3EF]/80 dark:border-[#282438]">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <Youtube className="w-4 h-4" />
                  <span>YouTube Official</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {youtubeChannels.map((ch) => (
                    <a
                      key={ch.id || ch.label}
                      href={ch.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-bold text-rose-700 dark:text-rose-300 hover:border-rose-400"
                    >
                      <span>{ch.label}</span>
                      <span className="opacity-75 font-medium">({ch.handle})</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E6E3EF]/80 dark:border-[#282438]">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Music2 className="w-4 h-4" />
                  <span>Music Streaming</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {streamingLinks.map((st) => (
                    <a
                      key={st.id || st.platform || st.label}
                      href={st.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
                    >
                      <span>{st.platform || st.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-5 sm:p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#0EA5E9]" />
                <h2 className="text-base sm:text-lg font-bold text-[#22212A] dark:text-[#F4F3F8]">
                  {sonrayHeading}
                </h2>
              </div>

              <div className="space-y-2.5">
                {sonrayEmails.map((em) => (
                  <a
                    key={em.email}
                    href={`mailto:${em.email}`}
                    className="block rounded-2xl bg-[#F8F5FF]/75 dark:bg-[#1B172B] border border-[#E6E3EF] dark:border-[#2E2945] p-3.5 hover:border-[#6D4AFF] transition-colors"
                  >
                    <p className="text-[11px] font-semibold text-[#777584] dark:text-[#A19DB2]">
                      {em.department}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#4930A8] dark:text-[#D5C9FF] break-all mt-0.5">
                      {em.email}
                    </p>
                    {em.note && (
                      <p className="text-[11px] text-[#777584] dark:text-[#A19DB2] mt-1">{em.note}</p>
                    )}
                  </a>
                ))}
              </div>

              <div className="rounded-2xl border border-amber-200/90 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-300" />
                <span>
                  {isEn
                    ? 'Information is currently being updated. We apologize for any inconvenience.'
                    : 'ขณะนี้อยู่ในระหว่างการปรับปรุงข้อมูล ขออภัยในความไม่สะดวก'}
                </span>
              </div>
            </div>
          </div>

          <PageCustomBlocks pageKey="prize-guide" onNavigate={onNavigate} />
        </div>
      </section>

      {/* 5. Full-screen Cinematic Ancient Tome Documentary Showcase */}
      {guideConfig.showDocumentary !== false && (
        <AncientTomeDocumentary
          buttonLabel={guideConfig.documentaryButtonLabel || 'DOCUMENTARY OF DICE'}
          documentaryUrl={guideConfig.documentaryUrl}
          coverMembersImage={guideConfig.documentaryMembersImage}
        />
      )}
    </div>
  );
}
