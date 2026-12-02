import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { contentRepository } from '../services/contentRepository';
import { PrizeGuideAccentTheme } from '../types/cms';
import { resolveAppAssetUrl } from '../utils/assetUrl';
import { AncientTomeDocumentary } from './AncientTomeDocumentary';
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
  const visibleBanners = guideConfig.banners.filter((b) => b.isVisible);

  return (
    <div className="w-full">
      <section className="pt-28 pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
          <h1 className="sr-only">{isEn ? "P'PRIZE Guide" : 'คู่มือพี่ไพรซ์'}</h1>

          {/* Top Hero Banner Artwork */}
          {guideConfig.heroBannerImage && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-3xl border border-[#E6E3EF]/85 dark:border-[#282438] shadow-[0_22px_54px_-22px_rgba(109,74,255,0.28)] bg-white dark:bg-[#15131E]"
            >
              <SmartMedia
                src={resolveAppAssetUrl(guideConfig.heroBannerImage)}
                alt={
                  isEn
                    ? "P'PRIZE Guide Banner"
                    : guideConfig.heroBannerAlt || 'แบนเนอร์คู่มือพี่ไพรซ์'
                }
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
                      src={resolveAppAssetUrl(banner.image)}
                      alt={titleText}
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
        </div>
      </section>

      {/* 5. Full-screen Cinematic Ancient Tome Documentary Showcase */}
      {guideConfig.showDocumentary !== false && (
        <AncientTomeDocumentary
          buttonLabel={guideConfig.documentaryButtonLabel}
          documentaryUrl={guideConfig.documentaryUrl}
          coverMembersImage={guideConfig.documentaryMembersImage}
        />
      )}
    </div>
  );
}
