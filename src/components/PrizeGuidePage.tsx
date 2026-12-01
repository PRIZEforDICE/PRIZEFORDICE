import { motion } from 'motion/react';
import { ArrowRight, Calendar, ExternalLink, Heart, Music2, Sparkles, TrendingUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SiteSettings } from '../types/cms';
import { DiceMark, DicePrismStrip } from './DiceMark';

interface PrizeGuidePageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function PrizeGuidePage({ settings, onNavigate }: PrizeGuidePageProps) {
  const { isEn } = useLanguage();

  const steps = [
    {
      face: 1 as const,
      title: isEn ? '1. Get to Know DICE & PRIZE' : '1. ทำความรู้จัก DICE และชื่อแฟนคลับ PRIZE',
      desc: isEn
        ? 'DICE is a 10-member T-POP boy group under SONRAY MUSIC (TADA Entertainment) who debuted on March 19, 2024 with "Mona Lisa". PRIZE is the official fandom name — meaning the cherished reward along every roll of the journey.'
        : 'DICE คือบอยกรุ๊ป T-POP สมาชิก 10 คน (MIN, ALEX, JAY, APO, JISANG, OBO, CHEESE, MADDOC, OTTO, FRAME) ภายใต้สังกัด SONRAY MUSIC เดบิวต์เมื่อ 19 มีนาคม 2567 ด้วยซิงเกิล Mona Lisa โดย PRIZE (ไพรซ์) คือชื่อแฟนคลับอย่างเป็นทางการของวง',
      ctaLabel: isEn ? 'Meet All 10 Members' : 'ดูข้อมูลสมาชิกทั้ง 10 คน',
      href: '/dice/members',
      icon: Sparkles,
      accent: 'from-[#6D4AFF] to-[#9D82FF]',
    },
    {
      face: 2 as const,
      title: isEn ? '2. Listen & Stream Official Discography' : '2. ฟังเพลงและสนับสนุนสตรีมมิงอย่างเป็นทางการ',
      desc: isEn
        ? 'Start with the 9-track studio album POSSIBILITIES, DICE 1st Single Album 2, and sub-unit singles by DICEBLUE & DICERED across Spotify, Apple Music, YouTube Music, and JOOX.'
        : 'เริ่มต้นฟังเพลงจากสตูดิโออัลบั้ม POSSIBILITIES (9 เพลง), DICE 1st Single Album 2 และซิงเกิลจากยูนิต DICEBLUE / DICERED บนทุกแพลตฟอร์มสตรีมมิง',
      ctaLabel: isEn ? 'Explore All Works' : 'สำรวจผลงานทั้งหมด',
      href: '/works',
      icon: Music2,
      accent: 'from-[#0EA5E9] to-[#38BDF8]',
    },
    {
      face: 3 as const,
      title: isEn ? '3. Follow #DICESCHEDULE & Event Etiquette' : '3. เช็กตารางงาน #DICESCHEDULE และมารยาทการร่วมงาน',
      desc: isEn
        ? 'Distinguish between Open Events (fans may cheer from designated public areas), Ticketed/Closed Shows, and Online Broadcasts. Always respect venue staff and fellow fans.'
        : 'ตรวจสอบประเภทงานว่าเป็นงานเปิด (สามารถไปให้กำลังใจบริเวณพื้นที่ที่กำหนดได้), งานปิด/จำหน่ายบัตร หรือรายการออนไลน์ พร้อมปฏิบัติตามกฎระเบียบของสถานที่และค่ายอย่างสุภาพ',
      ctaLabel: isEn ? 'Open Schedule Calendar' : 'เปิดปฏิทินตารางงาน',
      href: '/schedule',
      icon: Calendar,
      accent: 'from-[#F43F5E] to-[#FB7185]',
    },
    {
      face: 4 as const,
      title: isEn ? '4. Support Trends, Charts & Fan Sharing' : '4. ร่วมเทรนด์ เช็กชาร์ต และแบ่งปันภาพในคลังชุมชน',
      desc: isEn
        ? 'Use DICE CHART, DICE LIVE COUNT, and DICE TrendsX in our Extension hub to track milestones and join daily hashtag campaigns, or share your fan photos in the open Gallery.'
        : 'ใช้เครื่องมือ DICE CHART, DICE LIVE COUNT และ DICE TrendsX ในหน้า Extension เพื่อติดตามอันดับเพลง ยอดวิว และร่วมเทรนด์แฮชแท็ก รวมถึงแบ่งปันภาพถ่ายศิลปินให้ชาวไพรซ์ในหน้า Gallery',
      ctaLabel: isEn ? 'Open Extension Tools' : 'เปิดหน้า Extension',
      href: '/extension',
      icon: TrendingUp,
      accent: 'from-[#F59E0B] to-[#10B981]',
    },
  ];

  const hashtags = ['#DICE_SONRAY', '#DICEFORPRIZE', '#DICESCHEDULE', '#PRIZE', '#DICERED', '#DICEBLUE'];

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#6D4AFF] dark:text-[#B9A7FF]">
              <DiceMark className="w-4 h-4" pips={4} colorful />
              <span>PRIZE FANDOM STARTER GUIDE</span>
            </p>
            <DicePrismStrip size="xs" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#22212A] dark:text-[#F4F3F8]">
            {isEn ? 'PRIZE Guide — How to Become a PRIZE' : 'คู่มือการเป็นไพรซ์ (PRIZE Guide)'}
          </h1>
          <p className="text-sm sm:text-base text-[#777584] dark:text-[#A19DB2] leading-relaxed">
            {isEn
              ? 'Everything a new or longtime PRIZE needs to follow DICE — from member introductions and streaming tips to event etiquette and community sharing.'
              : 'รวมคู่มือเริ่มต้นสำหรับชาวไพรซ์มือใหม่และแฟนคลับที่ต้องการติดตาม DICE อย่างครบถ้วน ตั้งแต่การรู้จักสมาชิกทั้ง 10 คน ช่องทางฟังเพลง มารยาทงานอีเวนต์ จนถึงเครื่องมือซัพพอร์ตวง'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden rounded-3xl border border-[#E6E3EF]/85 dark:border-[#282438] bg-white/85 dark:bg-[#15131E]/85 backdrop-blur-xl p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-xs"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${step.accent}`}
                />
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-[#F1ECFF] dark:bg-[#221B3A] text-[#6D4AFF] dark:text-[#D5C9FF] inline-flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <DiceMark className="w-5 h-5" pips={step.face} colorful />
                  </div>
                  <h2 className="text-lg font-bold text-[#22212A] dark:text-[#F4F3F8]">
                    {step.title}
                  </h2>
                  <p className="text-sm text-[#777584] dark:text-[#A19DB2] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(step.href)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 backdrop-blur-md border border-[#DFD6FF]/85 dark:border-[#392E63] text-xs font-semibold text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90 self-start transition-colors cursor-pointer"
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.article>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.15 }}
          className="rounded-3xl border border-[#E6E3EF]/85 dark:border-[#282438] bg-[#F8F5FF]/85 dark:bg-[#171326]/85 backdrop-blur-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D4AFF] dark:text-[#B9A7FF]">
              <Heart className="w-4 h-4" />
              <span>{isEn ? 'Official Hashtags & Channels' : 'แฮชแท็กและช่องทางหลักของวง'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 text-xs font-semibold text-[#4930A8] dark:text-[#D5C9FF]">
              {hashtags.map((tag, i) => (
                <span key={tag} className="inline-flex items-center gap-2.5">
                  <span>{tag}</span>
                  {i < hashtags.length - 1 && (
                    <span aria-hidden="true" className="text-[#C7BCEE] dark:text-[#4C3F78]">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {settings.socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAFF]/80 dark:bg-[#251D40]/80 backdrop-blur-md border border-[#DFD6FF]/85 dark:border-[#392E63] text-xs font-medium text-[#4930A8] dark:text-[#EFEAFF] hover:bg-[#E4DBFF]/90 dark:hover:bg-[#2E2450]/90 transition-colors whitespace-nowrap"
              >
                <span>{social.label}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
