import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { cmsStore } from '../services/cmsStore';
import { LOCKED_COPYRIGHT, MegaMenuColumn, SiteSettings } from '../types/cms';
import { resolveAppAssetUrl } from '../utils/assetUrl';
import { DiceMark, DicePrismStrip } from './DiceMark';

interface FooterProps {
  settings: SiteSettings;
  columns: MegaMenuColumn[];
  onNavigate: (href: string) => void;
  onOpenAdmin: () => void;
}

const DEFAULT_LAST_UPDATED_TS = new Date(2026, 10, 30, 12, 0, 0).getTime();

export function Footer({ settings, columns, onNavigate, onOpenAdmin }: FooterProps) {
  const { lang, setLang, isEn } = useLanguage();
  const latestTs = cmsStore.getLastUpdatedTimestamp() || DEFAULT_LAST_UPDATED_TS;
  const formattedUpdatedAt = new Date(latestTs).toLocaleDateString(
    isEn ? 'en-US' : 'th-TH',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  return (
    <footer
      id="footer"
      className="relative overflow-hidden bg-[#F7F7FA] dark:bg-[#0B0A10] border-t border-[#E6E3EF] dark:border-[#282438] py-12 sm:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-[linear-gradient(to_right,#6D4AFF,#0EA5E9,#F43F5E,#F59E0B,#10B981)]"
      />

      {/* Translucent Black Two-Dice (6 and 5) Watermark Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0 text-[#111018] dark:text-[#F4F3F8]"
      >
        <div className="absolute -bottom-8 -right-4 sm:right-12 flex items-end gap-5 opacity-[0.065] dark:opacity-[0.08]">
          <div className="-rotate-12 transform">
            <DiceMark className="w-36 h-36 sm:w-44 sm:h-44" pips={6} colorful={false} mono />
          </div>
          <div className="rotate-12 -translate-y-4 transform">
            <DiceMark className="w-32 h-32 sm:w-40 sm:h-40" pips={5} colorful={false} mono />
          </div>
        </div>
        <div className="hidden lg:flex absolute -top-10 left-6 items-center gap-3 opacity-[0.04] dark:opacity-[0.055] rotate-6">
          <DiceMark className="w-24 h-24" pips={6} colorful={false} mono />
          <DiceMark className="w-24 h-24" pips={5} colorful={false} mono />
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Enlarged Brand & Artist Logos + Black Dice Strip */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={resolveAppAssetUrl(settings.websiteLogo)}
                alt={settings.websiteName}
                className="h-12 sm:h-14 w-auto object-contain dark:invert"
              />
              <span className="text-[#E6E3EF] dark:text-[#282438] text-xl font-light">|</span>
              <img
                src={resolveAppAssetUrl(settings.artistLogo)}
                alt={settings.artistGroupName}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover"
              />
            </div>
            <DicePrismStrip
              size="sm"
              mono
              className="text-[#111018] dark:text-[#F4F3F8]"
            />
            <p className="text-sm font-medium bg-gradient-to-r from-[#6D4AFF] via-[#D946EF] to-[#0EA5E9] bg-clip-text text-transparent">
              {settings.tagline}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#777584] dark:text-[#A19DB2]">
              {settings.description}
            </p>
          </div>

          {/* Sitemap Columns */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6">
            {columns.map((col) => {
              const isWide = col.links.length > 6;
              return (
                <div
                  key={col.id}
                  className={`space-y-3 ${isWide ? 'lg:col-span-4' : 'lg:col-span-2'}`}
                >
                  {col.href.startsWith('http') ? (
                    <a
                      href={col.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-xs font-bold text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] transition-colors text-left"
                    >
                      {col.heading}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate(col.href)}
                      className="text-xs font-bold text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] transition-colors cursor-pointer text-left"
                    >
                      {col.heading}
                    </button>
                  )}
                  <ul
                    className={
                      isWide
                        ? 'grid grid-cols-2 gap-x-3 gap-y-2'
                        : 'space-y-2'
                    }
                  >
                      {col.links
                        .filter((l) => l.isVisible)
                        .map((link) => {
                          const isExternal = link.href.startsWith('http');
                          return (
                            <li key={link.id} className="min-w-0">
                              <a
                                href={link.href}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noreferrer' : undefined}
                                onClick={(e) => {
                                  if (!isExternal) {
                                    e.preventDefault();
                                    onNavigate(link.href);
                                  }
                                }}
                                className="block truncate text-xs text-[#777584] dark:text-[#A19DB2] hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] transition-colors"
                              >
                                {link.label}
                              </a>
                            </li>
                          );
                        })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Locked Copyright, Legal Links, Cookie Settings, Official Socials & Last Updated */}
        <div className="pt-6 border-t border-[#E6E3EF] dark:border-[#282438] space-y-4 text-xs text-[#777584] dark:text-[#A19DB2]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="font-medium">{LOCKED_COPYRIGHT}</p>
              <span aria-hidden="true" className="hidden sm:inline text-[#D6D1E6] dark:text-[#342C54]">
                |
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/terms');
                  }}
                  className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors whitespace-nowrap shrink-0"
                >
                  {isEn ? 'Terms of Service' : 'ข้อกำหนดการใช้งาน'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/privacy');
                  }}
                  className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors whitespace-nowrap shrink-0"
                >
                  {isEn ? 'Privacy Policy' : 'นโยบายความเป็นส่วนตัว'}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="/help"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/help');
                  }}
                  className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors whitespace-nowrap shrink-0"
                >
                  {isEn ? 'Help' : 'ช่วยเหลือ'}
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('pfd-open-cookie-settings'))}
                  className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEn ? 'Cookie Settings' : 'จัดการคุกกี้'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://correspondence.prizefordice.com"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1 rounded-full bg-[#EFEAFF]/80 dark:bg-[#241C42]/80 border border-[#6D4AFF]/30 text-[#4930A8] dark:text-[#D5C9FF] hover:bg-[#6D4AFF] hover:text-white font-semibold backdrop-blur-md transition-all"
              >
                CORRESPONDENCE.PRIZEFORDICE.COM
              </a>
              {settings.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 rounded-full bg-[#EFEAFF]/70 dark:bg-[#241C42]/70 border border-[#6D4AFF]/20 text-[#4930A8] dark:text-[#D5C9FF] hover:bg-[#E2D8FF] dark:hover:bg-[#312659] backdrop-blur-md transition-all"
                >
                  {social.label}: <span className="font-semibold">{social.handle}</span>
                </a>
              ))}
              <div className="inline-flex items-center gap-1 border border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 rounded-full p-1 bg-[#EFEAFF]/75 dark:bg-[#241C42]/75 backdrop-blur-md">
                <Globe className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#B9A7FF] ml-1.5 mr-0.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => setLang('th')}
                  aria-label="ภาษาไทย"
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                    lang === 'th'
                      ? 'bg-[#6D4AFF]/90 text-white shadow-xs'
                      : 'text-[#4930A8] dark:text-[#A19DB2] hover:text-[#22212A] dark:hover:text-white'
                  }`}
                >
                  TH
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-label="English"
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                    lang === 'en'
                      ? 'bg-[#6D4AFF]/90 text-white shadow-xs'
                      : 'text-[#4930A8] dark:text-[#A19DB2] hover:text-[#22212A] dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-3 py-1 rounded-full bg-[#EFEAFF]/75 dark:bg-[#241C42]/75 border border-[#6D4AFF]/25 font-semibold text-[#4930A8] dark:text-[#D5C9FF] hover:bg-[#E2D8FF] cursor-pointer whitespace-nowrap shrink-0 transition-all"
              >
                Admin Portal
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <p className="text-[11px] leading-relaxed text-[#777584] dark:text-[#9691A8] max-w-4xl">
              {isEn
                ? 'PRIZEFORDICE.COM is an independent fan-made website and is not affiliated with, endorsed by, or officially associated with DICE or their management. All rights to third-party content belong to their respective owners.'
                : 'PRIZEFORDICE.COM เป็นเว็บไซต์แฟนคลับอิสระที่จัดทำขึ้นเพื่อสนับสนุนและเผยแพร่ข้อมูลเกี่ยวกับ DICE โดยไม่ได้มีความเกี่ยวข้องอย่างเป็นทางการกับศิลปิน ค่ายเพลง หรือต้นสังกัดแต่อย่างใด ลิขสิทธิ์ของเนื้อหาและผลงานที่เป็นของบุคคลที่สามเป็นของเจ้าของสิทธิ์นั้น ๆ'}
            </p>
            <p className="text-[11px] text-[#777584] dark:text-[#9691A8] tabular-nums whitespace-nowrap shrink-0 sm:text-right">
              {isEn
                ? `Last updated: ${formattedUpdatedAt}`
                : `อัปเดตเว็บไซต์ล่าสุด: ${formattedUpdatedAt}`}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
