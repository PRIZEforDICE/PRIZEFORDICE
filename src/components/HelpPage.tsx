import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Mail,
  MessageCircleQuestion,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SiteSettings } from '../types/cms';
import { DiceMark, DicePrismStrip } from './DiceMark';

interface HelpPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function HelpPage({ settings, onNavigate }: HelpPageProps) {
  const { isEn } = useLanguage();
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-account');

  const faqs = [
    {
      id: 'faq-account',
      icon: UserCheck,
      q: isEn
        ? 'How do I sign in and link X with Google?'
        : 'วิธีเข้าสู่ระบบและการเชื่อมต่อบัญชี X เข้ากับ Google ทำอย่างไร?',
      a: isEn
        ? 'Click the profile icon in the top-right corner, choose Sign In, and log in via Email, Google, or X. If you originally signed in with X, open My Dashboard and click "Link Google Account" so you can log in with either Google or X on the same profile.'
        : 'กดที่ไอคอนรูปโปรไฟล์มุมขวาบนแล้วเลือก "เข้าสู่ระบบ" จากนั้นเข้าสู่ระบบด้วยอีเมล, Google หรือ X ได้เลย หากคุณเข้าสู่ระบบด้วย X อยู่แล้ว สามารถเปิดหน้า "แดชบอร์ดของฉัน" แล้วกดปุ่มเชื่อมต่อบัญชี Google เพื่อใช้ทั้ง X และ Google เข้าสู่ระบบบัญชีเดียวกันได้ทันที',
    },
    {
      id: 'faq-gallery',
      icon: ImageIcon,
      q: isEn
        ? 'How do I upload, search, and save photos or videos in Gallery?'
        : 'วิธีอัปโหลด ค้นหา และบันทึกรูปภาพหรือวิดีโอในหน้า Gallery',
      a: isEn
        ? 'Inside Gallery, use the sidebar to browse Home (freshly shuffled on each visit), switch to Search, or click "Upload Media". All fan uploads go through automated safety checks before publishing. When viewing any photo or video, click "Save to Device" to download directly, and scroll down inside the viewer for personalized recommendations.'
        : 'ในหน้า Gallery คุณสามารถเลือกดูหน้าแรก (รีเฟรชการจัดเรียงภาพใหม่ทุกครั้งที่กดเข้ามา), กดแท็บค้นหาเพื่อค้นหาเมมเบอร์หรือแท็ก และกด "เพิ่มรูปภาพ / วิดีโอ" เพื่อแบ่งปันสื่อได้ เมื่อเปิดดูรูปหรือคลิปใด ๆ สามารถกดปุ่ม "บันทึกลงอุปกรณ์" มุมขวาบน และเลื่อนลงด้านล่างเพื่อดูสื่อแนะนำเพิ่มเติมได้',
    },
    {
      id: 'faq-schedule',
      icon: Calendar,
      q: isEn
        ? 'What do the colors on the DICE Schedule Calendar mean, and how do I set reminders on my phone?'
        : 'สีในปฏิทินตารางงาน DICE หมายถึงอะไร และตั้งแจ้งเตือนลงปฏิทินมือถือได้อย่างไร?',
      a: isEn
        ? 'Calendar date tiles and badges are color-coded by unit: Purple represents DICE / All Members, Red represents DICERED, and Blue represents DICEBLUE. Open any event to save it directly to Google Calendar or download a calendar file (.ics) for iPhone and Android reminders.'
        : 'สีในปฏิทินแบ่งตามยูนิตของวง ได้แก่ สีม่วง (DICE / รวมสมาชิก), สีแดง (DICERED) และสีฟ้า (DICEBLUE) โดยคุณสามารถกดที่งานที่สนใจเพื่อบันทึกลง Google Calendar, ดาวน์โหลดไฟล์ .ics เข้าปฏิทินในมือถือ (iOS/Android) หรือกดบันทึกนัดหมายเตือนความจำไว้บนหน้าเว็บได้ทันที',
    },
    {
      id: 'faq-password',
      icon: ShieldCheck,
      q: isEn
        ? 'What should I do if I forget my password?'
        : 'หากลืมรหัสผ่านของบัญชี พี่ไพรซ์ ต้องทำอย่างไร?',
      a: isEn
        ? 'On the Sign In page, click "Forgot password?" right next to the password input. Enter your registered email to receive a 6-digit OTP (or use your 8-character Recovery Key) to verify ownership and set a new password.'
        : 'ในหน้าเข้าสู่ระบบ ให้กดลิงก์ "ลืมรหัสผ่าน?" ข้างช่องกรอกรหัสผ่าน จากนั้นส่วนที่ 1 กรอกอีเมลที่เคยสมัครไว้เพื่อรับรหัส OTP 6 หลัก (หรือใช้ Recovery Key 8 หลัก) แล้วนำมากรอกตั้งรหัสผ่านใหม่ในส่วนที่ 2',
    },
  ];

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 hover:bg-[#E2D8FF] text-[#4930A8] dark:text-[#EFEAFF] border border-[#6D4AFF]/25 backdrop-blur-md text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isEn ? 'Back to Home' : 'กลับหน้าหลัก'}</span>
          </button>
          <DicePrismStrip size="xs" />
        </div>

        {/* Hero Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="relative overflow-hidden rounded-3xl bg-white/78 dark:bg-[#15131E]/78 backdrop-blur-xl border border-[#E2DCFF] dark:border-[#2C2645] p-6 sm:p-9 space-y-4 shadow-[0_20px_54px_-24px_rgba(109,74,255,0.22)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#6D4AFF] via-[#0EA5E9] to-[#F43F5E]"
          />
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#6D4AFF] dark:text-[#B9A7FF]">
            <DiceMark className="w-4 h-4" pips={5} colorful />
            <span>PRIZE FOR DICE · HELP CENTER</span>
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#22212A] dark:text-[#F4F3F8]">
            {isEn ? 'Help Center & Usage Guide' : 'ศูนย์ช่วยเหลือและคำแนะนำการใช้งาน'}
          </h1>
          <p className="text-sm sm:text-base text-[#6E6A7C] dark:text-[#A19DB2] max-w-2xl leading-relaxed">
            {isEn
              ? 'Find quick answers on signing in, connecting X & Google accounts, uploading to Gallery, using the color-coded DICE Schedule Calendar, or contacting our team.'
              : 'รวมคำตอบและวิธีใช้งาน PRIZE FOR DICE ตั้งแต่การเข้าสู่ระบบ เชื่อมบัญชี X กับ Google การใช้งาน Gallery และปฏิทินตารางงาน รวมถึงช่องทางติดต่อทีมงาน'}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/prize-guide')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#6D4AFF]/88 hover:bg-[#6D4AFF] text-white text-xs font-semibold border border-white/25 backdrop-blur-md shadow-sm transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{isEn ? "Open P'PRIZE Guide" : 'เปิดคู่มือพี่ไพรซ์'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 hover:bg-[#E2D8FF] text-[#4930A8] dark:text-[#EFEAFF] border border-[#6D4AFF]/25 backdrop-blur-md text-xs font-semibold transition-all cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>{isEn ? 'Contact Us' : 'แจ้งปัญหา / ติดต่อทีมงาน'}</span>
            </button>
          </div>
        </motion.div>

        {/* Interactive FAQ Accordion */}
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#22212A] dark:text-[#F4F3F8] flex items-center gap-2">
            <MessageCircleQuestion className="w-5 h-5 text-[#6D4AFF]" />
            <span>{isEn ? 'Frequently Asked Questions' : 'คำถามที่พบบ่อย (FAQ)'}</span>
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const Icon = faq.icon;
              const isOpen = openFaqId === faq.id;
              return (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.04 }}
                  className="rounded-3xl bg-white/78 dark:bg-[#15131E]/78 backdrop-blur-xl border border-[#E6E3EF] dark:border-[#2C2645] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#EFEAFF]/40 dark:hover:bg-[#231C3E]/40 transition-colors"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#EFEAFF]/85 dark:bg-[#2A214B]/80 text-[#6D4AFF] dark:text-[#D5C9FF] inline-flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-bold text-[#22212A] dark:text-[#F4F3F8]">
                        {faq.q}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6D4AFF] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-1 pl-[68px] text-xs sm:text-sm text-[#6E6A7C] dark:text-[#B4AFC8] leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Official PRIZE FOR DICE Social Channels */}
        <div className="rounded-3xl bg-white/78 dark:bg-[#15131E]/78 backdrop-blur-xl border border-[#E6E3EF] dark:border-[#2C2645] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-[#22212A] dark:text-[#F4F3F8]">
              {isEn ? 'Official PRIZE FOR DICE Channels' : 'ช่องทางติดต่อและติดตาม PRIZE FOR DICE'}
            </h2>
            <p className="text-xs text-[#777584] dark:text-[#A19DB2]">
              {isEn
                ? 'Follow updates or send direct feedback through our social channels and support email.'
                : 'ติดตามอัปเดตข่าวสารเว็บไซต์ หรือติดต่อสอบถามเพิ่มเติมผ่านช่องทางหลักของเรา'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {settings.socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAFF]/75 dark:bg-[#2A214B]/70 hover:bg-[#E2D8FF] dark:hover:bg-[#372B63] text-[#4930A8] dark:text-[#EFEAFF] border border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 backdrop-blur-md text-xs font-semibold transition-all"
              >
                <span>
                  {social.label}: {social.handle}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ))}
            <a
              href={`mailto:${settings.contactEmail || 'contact@prizefordice.com'}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFEAFF]/75 dark:bg-[#2A214B]/70 hover:bg-[#E2D8FF] text-[#4930A8] dark:text-[#EFEAFF] border border-[#6D4AFF]/25 backdrop-blur-md text-xs font-semibold transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{settings.contactEmail || 'contact@prizefordice.com'}</span>
            </a>
          </div>

          <p className="pt-1 text-[11px] text-[#8E89A3] dark:text-[#8E88A8]">
            {isEn ? 'Correspondence portal: ' : 'พอร์ทัลเอกสารและจดหมาย: '}
            <a
              href="https://correspondence.prizefordice.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors"
            >
              correspondence.prizefordice.com
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
