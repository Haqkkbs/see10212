import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sigma,
  BookMarked,
  LayoutGrid,
} from 'lucide-react';
import { COURSE_MODULES } from './data/courseData';
import { FontScale, ModuleId } from './types';
import { QuickPopupType, QuickReferenceModal } from './components/QuickReferenceModal';
import { Module01Intro } from './components/modules/Module01Intro';
import { Module02Principles } from './components/modules/Module02Principles';
import { Module03Calculators } from './components/modules/Module03Calculators';
import { Module04Process } from './components/modules/Module04Process';
import { Module05CaseStudies } from './components/modules/Module05CaseStudies';
import { Module06Applications } from './components/modules/Module06Applications';
import { Module07MindMap } from './components/modules/Module07MindMap';
import { Module08Quiz } from './components/modules/Module08Quiz';

const STORAGE_KEYS = {
  completed: 'see10212_t1_completed',
  bestScore: 'see10212_t1_best_score',
  theme: 'see10212_t1_theme',
  fontScale: 'see10212_t1_font_scale',
};

function readJsonArray(key: string): ModuleId[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return ['mod-01'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['mod-01'];
  } catch {
    return ['mod-01'];
  }
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('mod-01');
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePopup, setActivePopup] = useState<QuickPopupType>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const [completedModules, setCompletedModules] = useState<ModuleId[]>(() =>
    readJsonArray(STORAGE_KEYS.completed)
  );
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const val = Number(localStorage.getItem(STORAGE_KEYS.bestScore));
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.fontScale);
      if (saved === 'base' || saved === 'lg' || saved === 'xl') return saved;
      return 'lg';
    } catch {
      return 'lg';
    }
  });
  const [confirmReset, setConfirmReset] = useState(false);

  const currentIdx = COURSE_MODULES.findIndex((m) => m.id === activeModule);
  const currentMeta = COURSE_MODULES[currentIdx] ?? COURSE_MODULES[0];
  const prevMeta = currentIdx > 0 ? COURSE_MODULES[currentIdx - 1] : null;
  const nextMeta =
    currentIdx < COURSE_MODULES.length - 1 ? COURSE_MODULES[currentIdx + 1] : null;

  const totalPages = useMemo(
    () => COURSE_MODULES.reduce((acc, m) => acc + m.pages.length, 0),
    []
  );

  const globalPageNumber = useMemo(() => {
    let offset = 0;
    for (let i = 0; i < currentIdx; i++) {
      offset += COURSE_MODULES[i].pages.length;
    }
    return offset + pageIndex + 1;
  }, [currentIdx, pageIndex]);

  // Apply Dark Mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Apply Font Scale class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-scale-base', 'font-scale-lg', 'font-scale-xl');
    root.classList.add(`font-scale-${fontScale}`);
    try {
      localStorage.setItem(STORAGE_KEYS.fontScale, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  // Persist completed modules
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedModules));
    } catch {
      // ignore
    }
  }, [completedModules]);

  const scrollStageTop = useCallback(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSaveBestScore = useCallback((score: number) => {
    setBestScore((prev) => {
      const next = Math.max(prev, score);
      try {
        localStorage.setItem(STORAGE_KEYS.bestScore, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const navigateToModule = useCallback(
    (id: ModuleId, targetPage = 0) => {
      setActiveModule(id);
      setPageIndex(targetPage);
      setCompletedModules((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setSidebarOpen(false);
      scrollStageTop();
    },
    [scrollStageTop]
  );

  const goPrevPage = useCallback(() => {
    if (pageIndex > 0) {
      setPageIndex((p) => p - 1);
      scrollStageTop();
    } else if (prevMeta) {
      navigateToModule(prevMeta.id, prevMeta.pages.length - 1);
    }
  }, [pageIndex, prevMeta, navigateToModule, scrollStageTop]);

  const goNextPage = useCallback(() => {
    if (pageIndex < currentMeta.pages.length - 1) {
      setPageIndex((p) => p + 1);
      scrollStageTop();
    } else if (nextMeta) {
      navigateToModule(nextMeta.id, 0);
    }
  }, [pageIndex, currentMeta.pages.length, nextMeta, navigateToModule, scrollStageTop]);

  // Keyboard shortcuts: Escape closes popup/drawer; Left/Right flips pages
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePopup) {
          setActivePopup(null);
          return;
        }
        if (sidebarOpen) {
          setSidebarOpen(false);
          return;
        }
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (sidebarOpen || activePopup) return;

      if (e.key === 'ArrowRight') {
        goNextPage();
      } else if (e.key === 'ArrowLeft') {
        goPrevPage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, activePopup, goNextPage, goPrevPage]);

  const handleResetProgress = () => {
    setCompletedModules(['mod-01']);
    setBestScore(0);
    setActiveModule('mod-01');
    setPageIndex(0);
    setConfirmReset(false);
    try {
      localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(['mod-01']));
      localStorage.setItem(STORAGE_KEYS.bestScore, '0');
    } catch {
      // ignore
    }
  };

  const progressPct = Math.round((globalPageNumber / totalPages) * 100);
  const hasPrev = pageIndex > 0 || prevMeta !== null;
  const hasNext = pageIndex < currentMeta.pages.length - 1 || nextMeta !== null;
  const currentPageTitle = currentMeta.pages[pageIndex] ?? currentMeta.title;

  const prevLabel =
    pageIndex > 0
      ? currentMeta.pages[pageIndex - 1]
      : prevMeta
      ? `${prevMeta.number}. ${prevMeta.shortTitle}`
      : '';

  const nextLabel =
    pageIndex < currentMeta.pages.length - 1
      ? currentMeta.pages[pageIndex + 1]
      : nextMeta
      ? `${nextMeta.number}. ${nextMeta.shortTitle}`
      : '';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
              SEE10212 · Alat Pengukuran
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
              Topik 1: Meter Arus Terus
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Tutup menu sisi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reading Progress Bar */}
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            <span>Halaman {globalPageNumber}/{totalPages}</span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              {completedModules.length}/{COURSE_MODULES.length} Modul
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {bestScore > 0 && (
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 tabular-nums pt-0.5">
              Skor Kuiz Terbaik: {bestScore} / 15
            </p>
          )}
        </div>
      </div>

      {/* Module Links */}
      <nav
        aria-label="Senarai Modul Topik 1"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-1"
      >
        {COURSE_MODULES.map((mod) => {
          const isActive = mod.id === activeModule;
          const isVisited = completedModules.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => navigateToModule(mod.id, 0)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-center gap-3 ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <span
                className={`font-mono text-xs font-bold shrink-0 tabular-nums ${
                  isActive ? 'text-indigo-200' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                {mod.number}
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-sm font-semibold truncate block">
                  {mod.shortTitle}
                </span>
                <span
                  className={`text-[11px] font-mono ${
                    isActive ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {mod.pages.length} halaman
                </span>
              </div>
              {isVisited && !isActive && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Display Controls Footer */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Saiz Teks
          </span>
          <div
            className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800"
            role="group"
            aria-label="Kawalan saiz fon"
          >
            {(
              [
                { id: 'base', label: 'A' },
                { id: 'lg', label: 'A+' },
                { id: 'xl', label: 'A++' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFontScale(opt.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  fontScale === opt.id
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Tema Paparan
          </span>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-600" />
                <span>Mod Gelap</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Mod Cerah</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Set Semula Kemajuan</span>
            </button>
          ) : (
            <div className="space-y-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
              <p className="text-xs text-rose-900 dark:text-rose-200 font-medium text-center">
                Padam kemajuan bacaan &amp; skor kuiz?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white"
                >
                  Ya, Padam
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#F3F6FC] dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Collapsible Sidebar Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi modul"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Quick-Reference Hybrid Popups (Formula / Glosari / Indeks Halaman) */}
      <QuickReferenceModal
        activePopup={activePopup}
        onClose={() => setActivePopup(null)}
        activeModule={activeModule}
        pageIndex={pageIndex}
        completedModules={completedModules}
        onNavigatePage={navigateToModule}
      />

      {/* Top Slim Header */}
      <header className="shrink-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800">
        <div className="h-1 bg-slate-200/70 dark:bg-slate-800">
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 -ml-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors shrink-0 whitespace-nowrap"
              aria-label="Buka menu modul"
            >
              <Menu className="w-4 h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Menu</span>
            </button>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                Modul {currentMeta.number}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {currentPageTitle}
              </span>
            </div>
          </div>

          {/* Hybrid Quick-Reference Popup Triggers */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActivePopup('formula')}
              title="Buka popup Formula pantas"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Sigma className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="hidden md:inline">Formula</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePopup('glossary')}
              title="Buka popup Glosari istilah"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              <BookMarked className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              <span className="hidden md:inline">Glosari</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePopup('index')}
              title="Buka indeks semua 23 halaman"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800 text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>
                Hal. {globalPageNumber}/{totalPages}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Single-Screen Slide Stage */}
      <main
        ref={mainRef}
        className="flex-1 min-h-0 overflow-y-auto"
      >
        <div className="max-w-6xl w-full min-h-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col justify-center">
          {activeModule === 'mod-01' && (
            <Module01Intro pageIndex={pageIndex} onNavigate={(id) => navigateToModule(id, 0)} />
          )}
          {activeModule === 'mod-02' && <Module02Principles pageIndex={pageIndex} />}
          {activeModule === 'mod-03' && <Module03Calculators pageIndex={pageIndex} />}
          {activeModule === 'mod-04' && <Module04Process pageIndex={pageIndex} />}
          {activeModule === 'mod-05' && <Module05CaseStudies pageIndex={pageIndex} />}
          {activeModule === 'mod-06' && <Module06Applications pageIndex={pageIndex} />}
          {activeModule === 'mod-07' && (
            <Module07MindMap onNavigate={(id) => navigateToModule(id, 0)} />
          )}
          {activeModule === 'mod-08' && (
            <Module08Quiz bestScore={bestScore} onSaveBestScore={handleSaveBestScore} />
          )}
        </div>
      </main>

      {/* Fixed Bottom Pagination Deck Bar */}
      <footer className="shrink-0 z-30 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Prev Button */}
          <button
            type="button"
            onClick={goPrevPage}
            disabled={!hasPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Sebelum</span>
            {prevLabel && (
              <span className="hidden lg:inline text-xs font-normal text-slate-400 max-w-[140px] truncate">
                · {prevLabel}
              </span>
            )}
          </button>

          {/* Module Sub-Page Selector Dots / Numbers */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {currentMeta.pages.map((title, idx) => {
              const active = idx === pageIndex;
              return (
                <button
                  key={title}
                  type="button"
                  onClick={() => {
                    setPageIndex(idx);
                    scrollStageTop();
                  }}
                  title={title}
                  className={`h-8 min-w-8 px-2.5 rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Next Button */}
          {hasNext ? (
            <button
              type="button"
              onClick={goNextPage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Seterusnya</span>
              {nextLabel && (
                <span className="hidden lg:inline text-xs font-normal text-indigo-200 max-w-[140px] truncate">
                  · {nextLabel}
                </span>
              )}
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateToModule('mod-01', 0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Mula Semula</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
