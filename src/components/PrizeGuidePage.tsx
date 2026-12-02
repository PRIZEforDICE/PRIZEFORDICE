import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import heroConcertImg from '../assets/images/hero_concert_stage_1795877648971.jpg';
import workAlbumImg from '../assets/images/work_album_vinyl_1795877649867.jpg';
import workMvImg from '../assets/images/work_mv_twilight_1795877649422.jpg';
import galleryOceanImg from '../assets/images/gallery_fan_ocean_1795877650776.jpg';
import { resolveAppAssetUrl } from '../utils/assetUrl';
import { AncientTomeDocumentary } from './AncientTomeDocumentary';

interface PrizeGuidePageProps {
  onNavigate: (path: string) => void;
}

export function PrizeGuidePage({ onNavigate }: PrizeGuidePageProps) {
  const { isEn } = useLanguage();

  const banners = [
    {
      href: '/dice',
      image: heroConcertImg,
      title: isEn ? '1. Get to know DICE!' : '1. ทำความรู้จักวงไดซ์กันดีกว่า!',
      cta: isEn ? 'Explore DICE' : 'ไปหน้า DICE',
      accentClass: 'from-[#180E38]/95 via-[#251754]/75 to-transparent',
    },
    {
      href: '/works',
      image: workAlbumImg,
      title: isEn
        ? '2. Support DICE by listening to their music!'
        : '2. สนับสนุนน้องไดซ์โดยการฟังผลงานของน้องๆ!',
      cta: isEn ? 'Explore Works' : 'ไปหน้าผลงาน',
      accentClass: 'from-[#0B1D36]/95 via-[#112E52]/75 to-transparent',
    },
    {
      href: '/schedule',
      image: workMvImg,
      title: isEn ? "3. Check DICE's schedule!" : '3. เช็กตารางงานของน้อง!',
      cta: isEn ? 'View Schedule' : 'ไปหน้าตารางงาน',
      accentClass: 'from-[#2B0C20]/95 via-[#431231]/75 to-transparent',
    },
    {
      href: '/gallery',
      image: galleryOceanImg,
      title: isEn
        ? "4. Share DICE's cute moments, P'PRIZE! Upload photos to the Gallery!!"
        : '4. มาแบ่งปันความน่ารักของน้องๆไดซ์กันดีกว่าพี่ไพรซ์ อัพโหลดรูปภาพในแกลเลอรี่เลย!!',
      cta: isEn ? 'Open Gallery' : 'ไปหน้า GALLERY',
      accentClass: 'from-[#1D1233]/95 via-[#2D1A52]/75 to-transparent',
    },
  ];

  return (
    <div className="w-full">
      <section className="pt-28 pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
          <h1 className="sr-only">{isEn ? "P'PRIZE Guide" : 'คู่มือพี่ไพรซ์'}</h1>

          {/* Top Hero Banner Artwork */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-3xl border border-[#E6E3EF]/85 dark:border-[#282438] shadow-[0_22px_54px_-22px_rgba(109,74,255,0.28)] bg-white dark:bg-[#15131E]"
          >
            <img
              src={resolveAppAssetUrl('/assets/aistudio/_______e3d7847a.png')}
              alt={isEn ? "P'PRIZE Guide Banner" : 'แบนเนอร์คู่มือพี่ไพรซ์'}
              className="w-full aspect-[16/9] object-cover block"
            />
          </motion.div>

          {/* 4 Interactive Guide Banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {banners.map((banner, idx) => (
              <motion.button
                key={banner.href}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigate(banner.href)}
                className="group relative overflow-hidden rounded-3xl border border-[#E6E3EF]/75 dark:border-[#2C2645] aspect-[16/9] sm:aspect-[16/10] w-full text-left cursor-pointer shadow-[0_18px_40px_-20px_rgba(34,33,42,0.35)]"
              >
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-r ${banner.accentClass}`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                />

                <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col justify-end gap-3">
                  <h2 className="text-base sm:text-xl font-bold text-white leading-snug drop-shadow-sm [text-wrap:balance]">
                    {banner.title}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#EADFFF] group-hover:text-white transition-colors">
                    <span>{banner.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Full-screen Cinematic Ancient Tome Documentary Showcase */}
      <AncientTomeDocumentary />
    </div>
  );
}
