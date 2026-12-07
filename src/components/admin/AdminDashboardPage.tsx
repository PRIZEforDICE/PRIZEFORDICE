import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Dices,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutList,
  LogOut,
  Mail,
  Menu,
  Moon,
  Newspaper,
  Radio,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { getLanguageOption, LANGUAGE_OPTIONS, useLanguage } from '../../context/LanguageContext';
import { resolveAppAssetUrl } from '../../utils/assetUrl';
import {
  AdminArtistsManager,
  AdminDiceChartManager,
  AdminDiceLiveCountManager,
  AdminDiceStageManager,
  AdminDiceTrendsManager,
  AdminGalleryManager,
  AdminHeroBannersManager,
  AdminHomepageSectionsManager,
  AdminMenusManager,
  AdminNewsManager,
  AdminPageBlocksManager,
  AdminPrizeGuideManager,
  AdminScheduleManager,
  AdminSiteSettingsManager,
  AdminSpotlightsManager,
  AdminTodayUpdateManager,
  AdminWorksManager,
} from './AdminBlockManagers';
import {
  AdminDirtyProvider,
  AdminUnsavedLeaveDialog,
  useAdminDirtyStatus,
} from './AdminSaveControls';
import { AdminTranslationsManager } from './AdminTranslationsManager';

const AdminInstallTutorialStudio = lazy(() =>
  import('./AdminInstallTutorialStudio').then((m) => ({
    default: m.AdminInstallTutorialStudio,
  }))
);

interface AdminDashboardPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
}

type AdminSectionId =
  | 'sections'
  | 'banners'
  | 'today-update'
  | 'dice-stage'
  | 'news'
  | 'schedule'
  | 'works'
  | 'gallery'
  | 'artists'
  | 'prize-guide'
  | 'letter-to-sonray'
  | 'page-blocks'
  | 'ext-chart'
  | 'ext-live'
  | 'ext-trends'
  | 'menus'
  | 'spotlights'
  | 'translations'
  | 'install-tutorial'
  | 'settings';

interface SidebarItem {
  id: AdminSectionId;
  label: string;
  icon: typeof Layers;
}

interface SidebarGroup {
  groupLabel: string;
  items: SidebarItem[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    groupLabel: 'หน้าแรก & โครงสร้าง',
    items: [
      { id: 'sections', label: 'ลำดับบล็อกหน้าแรก', icon: LayoutList },
      { id: 'banners', label: 'แบนเนอร์หลัก (Hero)', icon: Layers },
      { id: 'today-update', label: 'Today Update', icon: Sparkles },
      { id: 'dice-stage', label: 'Interactive Dice Stage', icon: Dices },
    ],
  },
  {
    groupLabel: 'เนื้อหาเว็บไซต์',
    items: [
      { id: 'news', label: 'ข่าวสาร & ประกาศ', icon: Newspaper },
      { id: 'schedule', label: 'ตารางงาน (#DICESCHEDULE)', icon: Calendar },
      { id: 'works', label: 'ผลงานของ DICE', icon: Video },
      { id: 'gallery', label: 'คลังภาพ (Gallery)', icon: ImageIcon },
      { id: 'artists', label: 'ข้อมูลศิลปิน & เมมเบอร์', icon: Users },
      { id: 'prize-guide', label: 'คู่มือพี่ไพรซ์', icon: BookOpen },
      { id: 'letter-to-sonray', label: 'จดหมายถึงซันเรย์', icon: Mail },
      { id: 'page-blocks', label: 'หัวข้อ & บล็อกทุกหน้า', icon: LayoutList },
    ],
  },
  {
    groupLabel: 'Extension Tools',
    items: [
      { id: 'ext-chart', label: 'DICE Chart', icon: BarChart3 },
      { id: 'ext-live', label: 'DICE Live Count', icon: Activity },
      { id: 'ext-trends', label: 'DICE Trends', icon: TrendingUp },
    ],
  },
  {
    groupLabel: 'ตั้งค่าระบบ',
    items: [
      { id: 'menus', label: 'เมนู & ลำดับเมนู', icon: SlidersHorizontal },
      { id: 'spotlights', label: 'ไฮไลท์เมนู (Spotlights)', icon: Sparkles },
      { id: 'translations', label: 'จัดการทุกภาษา (8 ภาษา)', icon: Languages },
      { id: 'install-tutorial', label: 'ภาพสอนติดตั้งแอป (แอดมิน)', icon: Smartphone },
      { id: 'settings', label: 'ข้อมูลเว็บ & ช่องทางติดต่อ', icon: Settings },
    ],
  },
];

const ALL_SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items);

export function AdminDashboardPage(props: AdminDashboardPageProps) {
  return (
    <AdminDirtyProvider>
      <AdminDashboardShell {...props} />
    </AdminDirtyProvider>
  );
}

function AdminDashboardShell({
  isDark,
  onToggleTheme,
  onNavigateHome,
}: AdminDashboardPageProps) {
  const { adminUser, accessToken, signOut } = useAdminAuth();
  const { lang, setLang } = useLanguage();
  const { isDirty, setDirty } = useAdminDirtyStatus();
  const [activeSection, setActiveSection] = useState<AdminSectionId>('sections');
  const [pendingLeave, setPendingLeave] = useState<
    { type: 'section'; id: AdminSectionId } | { type: 'home' } | null
  >(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [syncWarning, setSyncWarning] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const [liveVisitors, setLiveVisitors] = useState<{
    activeVisitors: number;
    peakToday: number;
    todayVisitors: number;
    activeRoutes: Array<{ path: string; count: number }>;
    updatedAt: number;
  } | null>(null);
  const [loadingVisitors, setLoadingVisitors] = useState(false);

  const fetchLiveVisitors = useCallback(async () => {
    if (!accessToken) return;
    setLoadingVisitors(true);
    try {
      const res = await fetch('/api/admin/live-visitors', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        activeVisitors?: number;
        peakToday?: number;
        todayVisitors?: number;
        activeRoutes?: Array<{ path: string; count: number }>;
        updatedAt?: number;
      };
      if (data.ok) {
        setLiveVisitors({
          activeVisitors: typeof data.activeVisitors === 'number' ? data.activeVisitors : 0,
          peakToday: typeof data.peakToday === 'number' ? data.peakToday : 0,
          todayVisitors: typeof data.todayVisitors === 'number' ? data.todayVisitors : 0,
          activeRoutes: Array.isArray(data.activeRoutes) ? data.activeRoutes : [],
          updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
        });
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingVisitors(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    void fetchLiveVisitors();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLiveVisitors();
      }
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [accessToken, fetchLiveVisitors]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const requestSectionChange = (nextId: AdminSectionId, closeMobile?: boolean) => {
    if (nextId === activeSection) {
      if (closeMobile) setMobileSidebarOpen(false);
      return;
    }
    if (isDirty) {
      setPendingLeave({ type: 'section', id: nextId });
      if (closeMobile) setMobileSidebarOpen(false);
      return;
    }
    setActiveSection(nextId);
    if (closeMobile) setMobileSidebarOpen(false);
  };

  const requestNavigateHome = () => {
    if (isDirty) {
      setPendingLeave({ type: 'home' });
      return;
    }
    onNavigateHome();
  };

  useEffect(() => {
    const onCmsUpdated = () => {
      setJustSaved(true);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => setJustSaved(false), 2400);
    };
    const onSyncError = () => {
      setJustSaved(false);
      setSyncWarning(true);
    };
    const onSyncOk = () => {
      setSyncWarning(false);
    };
    window.addEventListener('pfd-cms-updated', onCmsUpdated);
    window.addEventListener('pfd-cms-sync-error', onSyncError);
    window.addEventListener('pfd-cms-sync-ok', onSyncOk);
    return () => {
      window.removeEventListener('pfd-cms-updated', onCmsUpdated);
      window.removeEventListener('pfd-cms-sync-error', onSyncError);
      window.removeEventListener('pfd-cms-sync-ok', onSyncOk);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const activeItem = ALL_SIDEBAR_ITEMS.find((item) => item.id === activeSection);
  const activeLabel = activeItem?.label ?? 'DevMODE';
  const activeGroup =
    SIDEBAR_GROUPS.find((g) => g.items.some((i) => i.id === activeSection))?.groupLabel ??
    'DevMODE';

  const renderSidebarNav = (closeMobile?: boolean) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="เมนู DevMODE">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.groupLabel} className="space-y-1">
          <p className="px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#948FA5] dark:text-[#736D8A]">
            {group.groupLabel}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => requestSectionChange(item.id, closeMobile)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F1ECFF] dark:bg-[#241D3D] text-[#4930A8] dark:text-[#DFD5FF] font-semibold'
                      : 'text-[#6A6778] dark:text-[#A5A0B8] font-normal hover:bg-[#F5F3FA] dark:hover:bg-[#1B1729] hover:text-[#22212A] dark:hover:text-[#F4F3F8]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#6D4AFF] dark:text-[#B9A7FF]' : ''
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F6F5FA] dark:bg-[#0D0C12] text-[#22212A] dark:text-[#F4F3F8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[#E8E5F1] dark:border-[#242033] bg-white dark:bg-[#14121C] shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#E8E5F1] dark:border-[#242033] shrink-0">
          <img
            src={resolveAppAssetUrl('/assets/aistudio/DevPurple_42de2637.png')}
            alt="DevMODE"
            className="w-8 h-8 rounded-xl object-cover shrink-0 shadow-xs"
          />
          <div className="min-w-0">
            <span className="block font-semibold text-sm tracking-tight leading-none">
              DevMODE
            </span>
            <span className="block text-[10px] font-light text-[#8B869E] dark:text-[#8E88A6] mt-1 truncate">
              PRIZE FOR DICE Studio
            </span>
          </div>
        </div>

        {renderSidebarNav(false)}

        <div className="p-4 border-t border-[#E8E5F1] dark:border-[#242033] space-y-3 shrink-0">
          <div className="px-1">
            <p className="text-xs font-medium truncate">{adminUser?.displayName}</p>
            <p className="text-[11px] font-light text-[#6D4AFF] dark:text-[#B9A7FF] mt-0.5 truncate">
              {adminUser?.role} · {adminUser?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full h-9 rounded-xl border border-[#E8E5F1] dark:border-[#2A253B] text-xs font-normal text-[#6A6778] dark:text-[#A5A0B8] inline-flex items-center justify-center gap-1.5 hover:border-red-400/70 hover:text-red-500 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/45 backdrop-blur-xs"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 h-full bg-white dark:bg-[#14121C] border-r border-[#E8E5F1] dark:border-[#242033] flex flex-col"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#E8E5F1] dark:border-[#242033]">
              <div className="flex items-center gap-2.5">
                <img
                  src={resolveAppAssetUrl('/assets/aistudio/DevPurple_42de2637.png')}
                  alt="DevMODE"
                  className="w-7 h-7 rounded-lg object-cover shrink-0"
                />
                <span className="font-semibold text-sm tracking-tight">DevMODE</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="ปิดเมนู"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#777584]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarNav(true)}
            <div className="p-4 border-t border-[#E8E5F1] dark:border-[#242033] space-y-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#948FA5] dark:text-[#736D8A] mb-1.5">
                  ภาษาหน้าแอดมิน (8 ภาษา)
                </p>
                <div className="grid grid-cols-4 gap-1" data-no-translate>
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      className={`h-7 rounded-lg text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                        lang === opt.code
                          ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white'
                          : 'border-[#E8E5F1] dark:border-[#2A253B] text-[#6A6778] dark:text-[#A5A0B8]'
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full h-9 rounded-xl border border-[#E8E5F1] dark:border-[#2A253B] text-xs font-normal text-[#6A6778] dark:text-[#A5A0B8] inline-flex items-center justify-center gap-1.5 hover:text-red-500 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-[#E8E5F1] dark:border-[#242033] bg-white/90 dark:bg-[#14121C]/90 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="เปิดเมนูผู้ดูแล"
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E8E5F1] dark:border-[#242033] inline-flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-[#8B869E] dark:text-[#8E88A6] font-normal">DevMODE</span>
              <span className="text-[#C6C1D8] dark:text-[#3A3450]">/</span>
              <span className="hidden sm:inline text-[#8B869E] dark:text-[#8E88A6] font-light">
                {activeGroup}
              </span>
              <span className="hidden sm:inline text-[#C6C1D8] dark:text-[#3A3450]">/</span>
              <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8] truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {justSaved && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>บันทึกแล้ว</span>
              </span>
            )}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-label="เลือกภาษา (8 ภาษา)"
                aria-expanded={langMenuOpen}
                className="h-9 px-2.5 rounded-xl border border-[#E8E5F1] dark:border-[#242033] inline-flex items-center gap-1.5 text-xs font-medium text-[#4930A8] dark:text-[#DFD5FF] hover:border-[#6D4AFF] transition-colors cursor-pointer"
                data-no-translate
              >
                <Globe className="w-4 h-4 text-[#6D4AFF]" />
                <span className="font-mono">{getLanguageOption(lang).shortLabel}</span>
              </button>
              {langMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-[#161322] border border-[#E6E3EF] dark:border-[#2C2640] shadow-xl p-1.5 z-50"
                  data-no-translate
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = lang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setLang(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F1ECFF] dark:bg-[#241D3D] text-[#4930A8] dark:text-[#DFD5FF] font-semibold'
                            : 'text-[#4C485C] dark:text-[#CEC9DE] hover:bg-[#F5F3FA] dark:hover:bg-[#1E1A2E]'
                        }`}
                      >
                        <span>
                          <span className="font-mono font-semibold mr-2 text-[#6D4AFF] dark:text-[#B9A7FF]">
                            {opt.shortLabel}
                          </span>
                          {opt.label}
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[#6D4AFF]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
              className="w-9 h-9 rounded-xl border border-[#E8E5F1] dark:border-[#242033] inline-flex items-center justify-center text-[#777584] dark:text-[#A19DB2] hover:text-[#22212A] dark:hover:text-[#F4F3F8] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={requestNavigateHome}
              className="h-9 px-3.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5635E0] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ดูผลบนหน้าเว็บ</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {syncWarning && (
          <div className="mx-5 sm:mx-8 lg:mx-10 mt-4 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
            <span>
              ยังซิงก์ข้อมูลไปยังเซิร์ฟเวอร์ไม่สำเร็จ (ข้อมูลยังอยู่ในเครื่องนี้) — กรุณากด “กดเซฟยืนยันบันทึกลงเว็บไซต์” อีกครั้ง หรือเข้าสู่ระบบแอดมินใหม่
            </span>
            <button
              type="button"
              onClick={() => setSyncWarning(false)}
              className="shrink-0 font-semibold hover:underline cursor-pointer"
            >
              ปิด
            </button>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-5xl w-full mx-auto space-y-6">
          {/* Admin-only Real-Time Visitor Monitor */}
          <section
            aria-label="จำนวนผู้เข้าชมเว็บไซต์ ณ ขณะนี้ (เฉพาะแอดมิน)"
            className="rounded-2xl border border-[#E6E3EF] dark:border-[#282438] bg-white dark:bg-[#14121C] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center shrink-0">
                <Radio className="w-5 h-5 text-emerald-600 dark:text-emerald-400 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                    ผู้เข้าชมเว็บไซต์ ณ ขณะนี้
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#F1ECFF] dark:bg-[#241D3D] text-[#4930A8] dark:text-[#D5C9FF] text-[10px] font-semibold">
                    เฉพาะแอดมิน
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#777584] dark:text-[#A19DB2] mt-0.5 tabular-nums">
                  <span>สูงสุดวันนี้: {liveVisitors?.peakToday ?? 0} คน</span>
                  <span>·</span>
                  <span>ผู้เข้าชมวันนี้: {liveVisitors?.todayVisitors ?? 0} คน</span>
                  {liveVisitors && liveVisitors.activeRoutes.length > 0 && (
                    <>
                      <span>·</span>
                      <span className="truncate">
                        กำลังดู:{' '}
                        {liveVisitors.activeRoutes
                          .slice(0, 3)
                          .map((r) => `${r.path} (${r.count})`)
                          .join(', ')}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 ml-auto">
              <div className="text-right tabular-nums">
                <span className="text-2xl font-bold text-[#6D4AFF] dark:text-[#B9A7FF] leading-none">
                  {liveVisitors ? liveVisitors.activeVisitors : '—'}
                </span>
                <span className="text-xs font-medium text-[#777584] dark:text-[#A19DB2] ml-1">
                  คน
                </span>
              </div>
              <button
                type="button"
                onClick={() => void fetchLiveVisitors()}
                disabled={loadingVisitors}
                title="รีเฟรชจำนวนผู้เข้าชม"
                aria-label="รีเฟรชจำนวนผู้เข้าชม"
                className="w-8 h-8 rounded-xl border border-[#E8E5F1] dark:border-[#242033] inline-flex items-center justify-center text-[#777584] dark:text-[#A19DB2] hover:border-[#6D4AFF] hover:text-[#6D4AFF] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingVisitors ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </section>

          {activeSection === 'sections' && <AdminHomepageSectionsManager />}
          {activeSection === 'banners' && <AdminHeroBannersManager />}
          {activeSection === 'today-update' && <AdminTodayUpdateManager />}
          {activeSection === 'dice-stage' && <AdminDiceStageManager />}
          {activeSection === 'news' && <AdminNewsManager />}
          {activeSection === 'schedule' && <AdminScheduleManager />}
          {activeSection === 'works' && <AdminWorksManager />}
          {activeSection === 'gallery' && <AdminGalleryManager />}
          {activeSection === 'artists' && <AdminArtistsManager />}
          {activeSection === 'prize-guide' && <AdminPrizeGuideManager />}
          {activeSection === 'letter-to-sonray' && (
            <AdminPageBlocksManager fixedPageKey="letter-to-sonray" />
          )}
          {activeSection === 'page-blocks' && <AdminPageBlocksManager />}
          {activeSection === 'ext-chart' && <AdminDiceChartManager />}
          {activeSection === 'ext-live' && <AdminDiceLiveCountManager />}
          {activeSection === 'ext-trends' && <AdminDiceTrendsManager />}
          {activeSection === 'menus' && <AdminMenusManager />}
          {activeSection === 'spotlights' && <AdminSpotlightsManager />}
          {activeSection === 'translations' && <AdminTranslationsManager />}
          {activeSection === 'install-tutorial' && (
            <Suspense
              fallback={
                <div className="rounded-2xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-8 text-center text-xs text-[#777584]">
                  กำลังโหลดสตูดิโอภาพคู่มือติดตั้งแอป...
                </div>
              }
            >
              <AdminInstallTutorialStudio />
            </Suspense>
          )}
          {activeSection === 'settings' && <AdminSiteSettingsManager />}
        </main>
      </div>

      <AdminUnsavedLeaveDialog
        open={pendingLeave !== null}
        onStay={() => setPendingLeave(null)}
        onDiscardAndSwitch={() => {
          const target = pendingLeave;
          setPendingLeave(null);
          if (!target) return;
          setDirty(false);
          if (target.type === 'home') {
            onNavigateHome();
          } else {
            setActiveSection(target.id);
          }
        }}
      />
    </div>
  );
}
