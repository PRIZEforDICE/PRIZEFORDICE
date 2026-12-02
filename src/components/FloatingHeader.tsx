import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useMemberAuth } from '../context/MemberAuthContext';
import { MegaMenuColumn, MegaMenuSpotlight, NavMenuItem } from '../types/cms';
import { resolveAppAssetUrl } from '../utils/assetUrl';
import { SmartMedia } from './SmartMedia';

function MinimalUserIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5.2 19.8a6.8 6.8 0 0 1 13.6 0" />
    </svg>
  );
}

interface FloatingHeaderProps {
  currentPath: string;
  websiteLogo: string;
  menuItems: NavMenuItem[];
  megaColumns: MegaMenuColumn[];
  spotlights: MegaMenuSpotlight[];
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigatePage: (href: string, targetId?: string) => void;
}

export function FloatingHeader({
  currentPath,
  websiteLogo,
  menuItems,
  megaColumns,
  spotlights,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onNavigatePage,
}: FloatingHeaderProps) {
  const { lang, setLang, isEn } = useLanguage();
  const { memberUser, signOut } = useMemberAuth();
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerWrapperRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerWrapperRef.current &&
        !headerWrapperRef.current.contains(event.target as Node)
      ) {
        setIsMegaOpen(false);
        setIsLangMenuOpen(false);
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMegaOpen(false);
        setIsMobileOpen(false);
        setIsLangMenuOpen(false);
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const openMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsMegaOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setIsMegaOpen(false);
    }, 140);
  };

  const handleLinkClick = (href: string, targetId?: string) => {
    setIsMegaOpen(false);
    setIsMobileOpen(false);
    if (href.startsWith('http')) {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.click();
      return;
    }
    onNavigatePage(href, targetId);
  };

  return (
    <div
      ref={headerWrapperRef}
      className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none"
      onMouseLeave={scheduleCloseMegaMenu}
    >
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <header
          className={`relative flex items-center justify-between gap-2 sm:gap-4 h-[70px] sm:h-[78px] px-3.5 sm:px-5 rounded-3xl border transition-all duration-200 backdrop-blur-xl ${
            isScrolled || isMegaOpen
              ? 'bg-white/82 dark:bg-[#15131E]/82 border-[#E2DCFF] dark:border-[#2F274B] shadow-[0_12px_34px_-12px_rgba(109,74,255,0.2)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)]'
              : 'bg-white/74 dark:bg-[#15131E]/74 border-[#E6E3EF]/85 dark:border-[#282438]/85 shadow-[0_6px_22px_-8px_rgba(109,74,255,0.12)]'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
          >
            <span className="block w-full h-[2.5px] bg-[linear-gradient(to_right,#6D4AFF,#D946EF,#0EA5E9,#F43F5E)]" />
          </div>
          {/* Zone 1: Uploaded PRIZE FOR DICE | WEBSITE Logo (Enlarged) */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            aria-label={isEn ? 'PRIZE FOR DICE Home' : 'PRIZE FOR DICE หน้าแรก'}
            className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] rounded-lg"
          >
            {websiteLogo.includes('WEBSITEBK-Photoroom') || websiteLogo.includes('WEBSITEWT-Photoroom') ? (
              <div className="relative h-12 sm:h-14 lg:h-[60px] w-[178px] sm:w-[216px] lg:w-[248px] overflow-hidden flex items-center justify-start">
                <img
                  src={resolveAppAssetUrl('/assets/aistudio/WEBSITEBK-Photoroom_f41ea50a.png')}
                  alt="PRIZE FOR DICE | WEBSITE"
                  className="block dark:hidden h-full w-full object-contain scale-[1.52] origin-center -translate-x-1"
                />
                <img
                  src={resolveAppAssetUrl('/assets/aistudio/WEBSITEWT-Photoroom_3e750556.png')}
                  alt="PRIZE FOR DICE | WEBSITE"
                  className="hidden dark:block h-full w-full object-contain scale-[1.52] origin-center -translate-x-1"
                />
              </div>
            ) : (
              <img
                src={resolveAppAssetUrl(websiteLogo)}
                alt="PRIZE FOR DICE"
                className="h-12 sm:h-14 lg:h-[58px] w-auto object-contain dark:invert"
              />
            )}
          </a>

          {/* Zone 2: Primary Navigation + Mega Menu Trigger ONLY on All Pages */}
          <nav
            aria-label={isEn ? 'Main navigation' : 'เมนูหลัก'}
            className="hidden lg:flex items-center justify-center gap-1 xl:gap-2 text-[13px] xl:text-sm font-medium text-[#777584] dark:text-[#A19DB2]"
          >
            {menuItems.map((item) => {
              const isExternal = item.href.startsWith('http');
              const isActive =
                !isExternal &&
                (item.href === '/'
                  ? currentPath === '/'
                  : currentPath === item.href || currentPath.startsWith(`${item.href}/`));
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noreferrer' : undefined}
                  onMouseEnter={() => setIsMegaOpen(false)}
                  onClick={(e) => {
                    if (!isExternal) {
                      e.preventDefault();
                      handleLinkClick(item.href);
                    }
                  }}
                  className={`relative inline-flex items-center justify-center h-9 px-2 xl:px-2.5 rounded-lg leading-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                    isActive
                      ? 'text-[#6D4AFF] dark:text-[#B9A7FF] font-semibold'
                      : 'hover:text-[#22212A] dark:hover:text-[#F4F3F8] hover:bg-[#F7F7FA]/70 dark:hover:bg-[#221B3A]/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="pfd-active-nav"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-x-2 bottom-0.5 h-[2px] rounded-full bg-[#6D4AFF]"
                    />
                  )}
                </a>
              );
            })}
            <button
              type="button"
              onMouseEnter={openMegaMenu}
              onClick={() => setIsMegaOpen((prev) => !prev)}
              aria-expanded={isMegaOpen}
              className="relative inline-flex items-center justify-center gap-1 h-9 px-2 xl:px-2.5 rounded-lg leading-none text-[#4930A8] dark:text-[#B9A7FF] hover:text-[#6D4AFF] hover:bg-[#F7F7FA]/70 dark:hover:bg-[#221B3A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isEn ? 'All Pages' : 'เมนูทั้งหมด'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isMegaOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </nav>

          {/* Zone 3: Globe-only Language Switcher + Search-icon to /search + Always-open Profile Dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  setIsLangMenuOpen((prev) => !prev);
                }}
                aria-expanded={isLangMenuOpen}
                aria-label={isEn ? `Change language (${lang.toUpperCase()})` : `เปลี่ยนภาษา (${lang.toUpperCase()})`}
                title={isEn ? 'Switch language' : 'สลับภาษาเว็บไซต์'}
                className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border backdrop-blur-md transition-all cursor-pointer ${
                  isLangMenuOpen
                    ? 'border-[#6D4AFF] bg-[#6D4AFF]/88 text-white shadow-xs'
                    : 'border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 hover:bg-[#E2D8FF] dark:hover:bg-[#372B63] text-[#4930A8] dark:text-[#EFEAFF]'
                }`}
              >
                <Globe className="w-[18px] h-[18px] shrink-0" />
              </button>

              <AnimatePresence>
                {isLangMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-44 rounded-2xl bg-white/88 dark:bg-[#191529]/90 backdrop-blur-xl border border-[#E2DCFF] dark:border-[#322B4A] shadow-2xl p-1.5 z-50"
                  >
                    <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E89A3] dark:text-[#8E88A8]">
                      {isEn ? 'Language' : 'เลือกภาษา'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLang('th');
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                        lang === 'th'
                          ? 'bg-[#6D4AFF]/88 text-white'
                          : 'text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/70 dark:hover:bg-[#2A214B]/70'
                      }`}
                    >
                      <span>ภาษาไทย (TH)</span>
                      {lang === 'th' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLang('en');
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors mt-0.5 ${
                        lang === 'en'
                          ? 'bg-[#6D4AFF]/88 text-white'
                          : 'text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/70 dark:hover:bg-[#2A214B]/70'
                      }`}
                    >
                      <span>English (EN)</span>
                      {lang === 'en' && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsLangMenuOpen(false);
                setIsProfileMenuOpen(false);
                onOpenSearch();
              }}
              aria-label={isEn ? 'Search' : 'ค้นหา'}
              title={isEn ? 'Search' : 'ค้นหา'}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 hover:bg-[#E2D8FF] dark:hover:bg-[#372B63] text-[#4930A8] dark:text-[#EFEAFF] backdrop-blur-md transition-all shrink-0 cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* Far-Right Corner: Profile Icon + Dropdown Menu (Sign In / Theme / Help when signed out) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLangMenuOpen(false);
                  setIsProfileMenuOpen((prev) => !prev);
                }}
                aria-expanded={isProfileMenuOpen}
                aria-label={
                  memberUser
                    ? isEn
                      ? `PRIZE account ${memberUser.displayName}`
                      : `บัญชี พี่ไพรซ์ ${memberUser.displayName}`
                    : isEn
                      ? 'Account, Theme & Help menu'
                      : 'เมนูบัญชี ธีม และช่วยเหลือ'
                }
                title={
                  memberUser
                    ? memberUser.displayName
                    : isEn
                      ? 'Menu: Sign In · Theme · Help'
                      : 'เข้าสู่ระบบ · ธีม · ช่วยเหลือ'
                }
                className={`relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border backdrop-blur-md transition-all shrink-0 cursor-pointer ${
                  isProfileMenuOpen
                    ? 'border-[#6D4AFF] bg-[#6D4AFF]/88 text-white shadow-xs'
                    : 'border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 hover:bg-[#E2D8FF] dark:hover:bg-[#372B63] text-[#4930A8] dark:text-[#EFEAFF]'
                }`}
              >
                <MinimalUserIcon className="w-[19px] h-[19px]" />
                {memberUser && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#15131E]"
                  />
                )}
              </button>

              <AnimatePresence>
                {isProfileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-60 rounded-3xl bg-white/88 dark:bg-[#191529]/90 backdrop-blur-xl border border-[#E2DCFF] dark:border-[#322B4A] shadow-2xl p-2 z-50 space-y-1"
                  >
                    {memberUser ? (
                      <>
                        <div className="px-3 py-2 border-b border-[#EFEBF7] dark:border-[#282438] mb-1">
                          <p className="text-xs font-bold text-[#22212A] dark:text-[#F4F3F8] truncate">
                            {memberUser.displayName}
                          </p>
                          <p className="text-[11px] text-[#777584] dark:text-[#A19DB2] truncate mt-0.5">
                            {memberUser.email}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            handleLinkClick('/dashboard');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/80 dark:hover:bg-[#2A214B]/75 hover:text-[#4930A8] dark:hover:text-[#D5C9FF] transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#6D4AFF] dark:text-[#B9A7FF]" />
                          <span>{isEn ? 'My Dashboard' : 'แดชบอร์ดของฉัน'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            handleLinkClick('/gallery/upload');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/80 dark:hover:bg-[#2A214B]/75 hover:text-[#4930A8] dark:hover:text-[#D5C9FF] transition-colors cursor-pointer"
                        >
                          <Upload className="w-4 h-4 text-[#6D4AFF] dark:text-[#B9A7FF]" />
                          <span>{isEn ? 'Share Media' : 'แบ่งปันรูป / วิดีโอ'}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          try {
                            window.sessionStorage.setItem('pfd_login_return', currentPath || '/');
                          } catch {
                            // Ignore storage errors
                          }
                          handleLinkClick('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold bg-[#6D4AFF]/88 hover:bg-[#6D4AFF] text-white shadow-xs transition-all cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{isEn ? 'Sign In' : 'เข้าสู่ระบบ'}</span>
                      </button>
                    )}

                    {/* Theme Toggle Item inside Profile Dropdown */}
                    <button
                      type="button"
                      onClick={onToggleTheme}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/80 dark:hover:bg-[#2A214B]/75 hover:text-[#4930A8] dark:hover:text-[#D5C9FF] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {isDark ? (
                          <Sun className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#6D4AFF]" />
                        )}
                        <span>{isEn ? 'Theme' : 'ธีม'}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#EFEAFF] dark:bg-[#2A214B] text-[10px] font-bold text-[#4930A8] dark:text-[#D5C9FF]">
                        {isDark ? (isEn ? 'Dark' : 'มืด') : (isEn ? 'Light' : 'สว่าง')}
                      </span>
                    </button>

                    {/* Contact Page Link inside Profile Dropdown */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        handleLinkClick('/contact');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/80 dark:hover:bg-[#2A214B]/75 hover:text-[#4930A8] dark:hover:text-[#D5C9FF] transition-colors cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-[#6D4AFF] dark:text-[#B9A7FF]" />
                      <span>{isEn ? 'Contact' : 'ติดต่อ'}</span>
                    </button>

                    {/* Help Page Link inside Profile Dropdown */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        handleLinkClick('/help');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:bg-[#EFEAFF]/80 dark:hover:bg-[#2A214B]/75 hover:text-[#4930A8] dark:hover:text-[#D5C9FF] transition-colors cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 text-[#6D4AFF] dark:text-[#B9A7FF]" />
                      <span>{isEn ? 'Help' : 'ช่วยเหลือ'}</span>
                    </button>

                    {memberUser && (
                      <>
                        <div className="my-1 border-t border-[#EFEBF7] dark:border-[#282438]" />
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            void signOut();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{isEn ? 'Sign Out' : 'ออกจากระบบ'}</span>
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              aria-label={
                isEn
                  ? isMobileOpen
                    ? 'Close menu'
                    : 'Open menu'
                  : isMobileOpen
                    ? 'ปิดเมนู'
                    : 'เปิดเมนู'
              }
              aria-expanded={isMobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#6D4AFF]/25 dark:border-[#9E87FF]/30 bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 text-[#4930A8] dark:text-[#EFEAFF] backdrop-blur-md transition-all cursor-pointer"
            >
              {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Desktop Mega Menu Panel — Calm, minimal flat typography */}
        <AnimatePresence>
          {isMegaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={openMegaMenu}
              className="hidden lg:block mt-2.5 rounded-2xl bg-white/98 dark:bg-[#15131E]/98 border border-[#E6E3EF] dark:border-[#282438] shadow-[0_22px_48px_-16px_rgba(34,33,42,0.12)] dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] px-8 py-7"
            >
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-9 grid grid-cols-12 gap-5 pr-5 border-r border-[#EFEBF7] dark:border-[#242034]">
                  {megaColumns.map((col, colIdx) => {
                    const isWide = col.links.length > 6;
                    return (
                      <motion.div
                        key={col.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, delay: colIdx * 0.02 }}
                        className={`space-y-3 ${isWide ? 'col-span-4' : 'col-span-2'}`}
                      >
                        <div className="pb-1.5 border-b border-[#F2EFF9] dark:border-[#221E33]">
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#8E89A3] dark:text-[#8E88A8] font-semibold">
                            {col.englishHeading}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleLinkClick(col.href)}
                            className="text-sm font-semibold text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] mt-0.5 cursor-pointer text-left transition-colors"
                          >
                            {col.heading}
                          </button>
                        </div>

                        {/* Calm, minimal unboxed links (2 sub-columns for wide lists) */}
                        <div className={isWide ? 'grid grid-cols-2 gap-x-2 gap-y-0.5' : 'space-y-1'}>
                          {col.links
                            .filter((l) => l.isVisible)
                            .map((link) => {
                              const isExternal = link.href.startsWith('http');
                              return isExternal ? (
                                <a
                                  key={link.id}
                                  href={link.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={() => setIsMegaOpen(false)}
                                  className="group w-full text-left px-2 py-1.5 -mx-1 rounded-lg text-[12px] font-medium text-[#545066] dark:text-[#C5C0D8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] transition-colors flex items-center justify-between gap-1 cursor-pointer min-w-0"
                                >
                                  <span className="truncate">{link.label}</span>
                                  <ArrowUpRight className="w-3 h-3 text-[#6D4AFF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                </a>
                              ) : (
                                <button
                                  key={link.id}
                                  type="button"
                                  onClick={() => handleLinkClick(link.href)}
                                  className="group w-full text-left px-2 py-1.5 -mx-1 rounded-lg text-[12px] font-medium text-[#545066] dark:text-[#C5C0D8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] transition-colors flex items-center justify-between gap-1 cursor-pointer min-w-0"
                                >
                                  <span className="truncate">{link.label}</span>
                                  <ArrowUpRight className="w-3 h-3 text-[#6D4AFF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                </button>
                              );
                            })}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Right Spotlight */}
                <div className="col-span-3 space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#F2EFF9] dark:border-[#221E33]">
                    <span className="text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                      {isEn ? 'Recommended for You' : 'แนะนำสำหรับคุณ'}
                    </span>
                    <span className="text-[11px] text-[#8E89A3] dark:text-[#8E88A8]">
                      DICE Highlights
                    </span>
                  </div>
                  <div className="space-y-2">
                    {spotlights.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleLinkClick(item.targetSection, item.targetId)}
                        className="w-full text-left group flex items-start gap-3 p-2 -mx-2 rounded-xl hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] transition-colors cursor-pointer"
                      >
                        <div className="w-15 h-11 rounded-lg overflow-hidden bg-[#F1ECFF] dark:bg-[#221B3A] shrink-0">
                          {item.thumbnail && (
                            <SmartMedia
                              src={item.thumbnail}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-[#777584] dark:text-[#A19DB2]">
                            <span className="text-[#6D4AFF] dark:text-[#B9A7FF] font-medium">
                              {item.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.date}</span>
                          </div>
                          <p className="text-xs font-medium text-[#22212A] dark:text-[#F4F3F8] group-hover:text-[#6D4AFF] dark:group-hover:text-[#B9A7FF] line-clamp-2 mt-0.5">
                            {item.title}
                          </p>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#777584] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Drawer — Calm flat link list */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden mt-2.5 rounded-2xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] shadow-xl p-4 max-h-[78vh] overflow-y-auto space-y-3"
            >
              <div className="grid grid-cols-2 gap-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLinkClick(item.href)}
                    className="py-2.5 px-3 rounded-xl hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                {!menuItems.some((m) => m.href === '/prize-guide') && (
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/prize-guide')}
                    className="py-2.5 px-3 rounded-xl hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                  >
                    {isEn ? "P'PRIZE Guide" : 'คู่มือพี่ไพรซ์'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleLinkClick('/roadmap')}
                  className="py-2.5 px-3 rounded-xl hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                >
                  ROADMAP
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/about')}
                  className="py-2.5 px-3 rounded-xl hover:bg-[#F6F4FC] dark:hover:bg-[#1E1933] text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                >
                  {isEn ? 'About' : 'เกี่ยวกับ'}
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/contact')}
                  className="py-2.5 px-3 rounded-xl hover:bg-[#EFEAFF]/70 dark:hover:bg-[#2A214B]/70 text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                >
                  {isEn ? 'Contact' : 'ติดต่อ'}
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/help')}
                  className="py-2.5 px-3 rounded-xl hover:bg-[#EFEAFF]/70 dark:hover:bg-[#2A214B]/70 text-sm font-medium text-[#22212A] dark:text-[#F4F3F8] hover:text-[#6D4AFF] dark:hover:text-[#D5C9FF] text-left transition-colors cursor-pointer"
                >
                  {isEn ? 'Help' : 'ช่วยเหลือ'}
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/search')}
                  className="py-2.5 px-3 rounded-xl bg-[#EFEAFF]/80 dark:bg-[#2A214B]/80 text-sm font-medium text-[#4930A8] dark:text-[#D5C9FF] text-left cursor-pointer"
                >
                  {isEn ? 'Search All' : 'ค้นหาข้อมูล'}
                </button>
              </div>

              <div className="pt-2 border-t border-[#E6E3EF] dark:border-[#282438] space-y-2.5">
                {memberUser ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleLinkClick('/dashboard')}
                      className="py-2.5 px-3 rounded-full bg-[#EFEAFF]/80 dark:bg-[#241C42]/80 text-[#4930A8] dark:text-[#DFD5FF] border border-[#6D4AFF]/25 text-xs font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <UserCheck className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isEn ? 'Dashboard' : 'แดชบอร์ด'}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLinkClick('/gallery/upload')}
                      className="py-2.5 px-3 rounded-full bg-[#6D4AFF]/88 hover:bg-[#6D4AFF] text-white text-xs font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Upload className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isEn ? 'Share Media' : 'แบ่งปันสื่อ'}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        window.sessionStorage.setItem('pfd_login_return', currentPath || '/');
                      } catch {
                        // Ignore storage errors
                      }
                      handleLinkClick('/login');
                    }}
                    className="w-full py-2.5 px-4 rounded-full bg-[#6D4AFF]/88 hover:bg-[#6D4AFF] text-white text-xs font-semibold flex items-center justify-between cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LogIn className="w-4 h-4" />
                      <span>
                        {isEn
                          ? 'PRIZE Sign In / Sign Up'
                          : 'เข้าสู่ระบบ / สมัครสมาชิก พี่ไพรซ์'}
                      </span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFEAFF]/80 dark:bg-[#2A214B]/75 border border-[#6D4AFF]/25 text-xs font-semibold text-[#4930A8] dark:text-[#D5C9FF] cursor-pointer"
                  >
                    {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{isDark ? (isEn ? 'Light Mode' : 'ธีมสว่าง') : (isEn ? 'Dark Mode' : 'ธีมมืด')}</span>
                  </button>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setLang('th')}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        lang === 'th'
                          ? 'bg-[#6D4AFF]/88 text-white'
                          : 'bg-[#EFEAFF]/70 dark:bg-[#1E1933] text-[#4930A8] dark:text-[#A19DB2]'
                      }`}
                    >
                      TH
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        lang === 'en'
                          ? 'bg-[#6D4AFF]/88 text-white'
                          : 'bg-[#EFEAFF]/70 dark:bg-[#1E1933] text-[#4930A8] dark:text-[#A19DB2]'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
