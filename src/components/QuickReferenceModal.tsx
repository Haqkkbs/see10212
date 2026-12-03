import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  Sigma,
  BookMarked,
  LayoutGrid,
  Calculator,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { COURSE_MODULES, GLOSSARY_ITEMS } from '../data/courseData';
import { ModuleId } from '../types';

export type QuickPopupType = 'formula' | 'glossary' | 'index' | null;

interface QuickReferenceModalProps {
  activePopup: QuickPopupType;
  onClose: () => void;
  activeModule: ModuleId;
  pageIndex: number;
  completedModules: ModuleId[];
  onNavigatePage: (moduleId: ModuleId, pageIndex: number) => void;
}

const FORMULA_CARDS = [
  {
    title: 'Perintang Pengganda Meter Volt AT',
    section: 'Seksyen 1.2 A',
    formula: 'Rs = (V / Im) − Rm',
    accent: 'indigo' as const,
    notes:
      'Disambung BERSIRI dengan gegelung meter (Rm). Untuk julat berbilang: R2 = (V2 / Im) − Rm dan R1 = (V1 / Im) − Rm − R2.',
  },
  {
    title: 'Perintang Pirau Meter Arus AT',
    section: 'Seksyen 1.2 B',
    formula: 'Rsh = (Im × Rm) / (I − Im)',
    accent: 'teal' as const,
    notes:
      'Disambung SELARI dengan gegelung meter untuk memintas arus lebihan (I > Im). Menyokong julat tunggal, pelbagai julat (Rsh1–Rsh3), dan Pirau Ayrton (Ra, Rb, Rc).',
  },
  {
    title: 'Kepekaan & Rintangan Dalaman Meter',
    section: 'Seksyen 1.6.2',
    formula: 'S = 1 / Ifsd   |   Rv = S × Julat',
    accent: 'indigo' as const,
    notes:
      'Unit kepekaan ialah Ω/V. Contoh nota: Ifsd = 50 µA menghasilkan S = 20,000 Ω/V; pada julat 10 V, Rv = 200 kΩ.',
  },
  {
    title: 'Bacaan Sebenar Skala Analog',
    section: 'Seksyen 1.7.3',
    formula: 'Bacaan = (Skala Dibaca / Skala Maks) × Julat',
    accent: 'amber' as const,
    notes:
      'Gunakan cermin anti-paralaks dan pandang tepat 90° berserenjang di atas jarum penunjuk.',
  },
  {
    title: 'Ralat Mutlak, Relatif & Ketepatan',
    section: 'Seksyen 1.11.2',
    formula: 'e = |Yn − Xn|   |   %e = (e / Yn) × 100%',
    accent: 'teal' as const,
    notes:
      'Yn = nilai sebenar, Xn = nilai diukur. Peratus ketepatan: %A = 100% − %e.',
  },
  {
    title: 'Keseimbangan Daya Kilas GBMK',
    section: 'Seksyen 1.1.1 B & 1.1.2',
    formula: 'Td ∝ I   |   Seimbang apabila Td = Tc',
    accent: 'amber' as const,
    notes:
      'Daya kilas pesongan (Td) dilawan oleh spring kawalan (Tc), manakala arus pusar memberi redaman kritikal tanpa ayunan.',
  },
];

export const QuickReferenceModal: React.FC<QuickReferenceModalProps> = ({
  activePopup,
  onClose,
  activeModule,
  pageIndex,
  completedModules,
  onNavigatePage,
}) => {
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ITEMS;
    return GLOSSARY_ITEMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  if (!activePopup) return null;

  const headerConfig =
    activePopup === 'formula'
      ? {
          icon: <Sigma className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
          eyebrow: 'Rujukan Pantas · Tanpa Tinggalkan Halaman',
          title: 'Senarai Formula Utama Topik 1',
        }
      : activePopup === 'glossary'
      ? {
          icon: <BookMarked className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
          eyebrow: 'Rujukan Pantas · 12 Istilah Teras',
          title: 'Glosari Meter Arus Terus (AT)',
        }
      : {
          icon: <LayoutGrid className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
          eyebrow: 'Navigasi Langsung · 8 Modul · 23 Halaman',
          title: 'Indeks Semua Halaman',
        };

  // Precompute global page number offsets for the page index grid
  let runningPage = 0;
  const modulePageOffsets = COURSE_MODULES.map((mod) => {
    const start = runningPage;
    runningPage += mod.pages.length;
    return start;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={headerConfig.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 px-5 py-3.5 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/80 dark:bg-slate-950/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
              {headerConfig.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {headerConfig.eyebrow}
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {headerConfig.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors shrink-0 whitespace-nowrap"
            aria-label="Tutup tetingkap rujukan"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Tutup (ESC)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          {/* FORMULA POPUP */}
          {activePopup === 'formula' && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3.5">
                {FORMULA_CARDS.map((item) => {
                  const formulaBoxClass =
                    item.accent === 'teal'
                      ? 'bg-teal-50/80 dark:bg-teal-950/40 border-teal-200/80 dark:border-teal-900 text-teal-900 dark:text-teal-200'
                      : item.accent === 'amber'
                      ? 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-900 text-amber-950 dark:text-amber-200'
                      : 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-900 text-indigo-900 dark:text-indigo-200';

                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {item.title}
                        </h3>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                          {item.section}
                        </span>
                      </div>

                      <div
                        className={`px-3 py-2.5 rounded-lg border font-mono text-sm font-bold tracking-tight ${formulaBoxClass}`}
                      >
                        {item.formula}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.notes}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mahu kira secara automatik menggunakan nilai sendiri?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onNavigatePage('mod-03', 0);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Buka Kalkulator Interaktif (Modul 03)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* GLOSSARY POPUP */}
          {activePopup === 'glossary' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={glossaryQuery}
                  onChange={(e) => setGlossaryQuery(e.target.value)}
                  placeholder="Cari istilah (cth: GBMK, Rs, Rsh, paralaks, ADC, kepekaan)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
                  autoFocus
                />
              </div>

              {filteredGlossary.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                  Tiada istilah sepadan dengan &ldquo;{glossaryQuery}&rdquo;.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredGlossary.map((item) => (
                    <div
                      key={item.term}
                      className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {item.term}
                          </h3>
                          <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                            {item.en}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                          Sek. {item.section}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.definition}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PAGE INDEX POPUP */}
          {activePopup === 'index' && (
            <div className="grid md:grid-cols-2 gap-3.5">
              {COURSE_MODULES.map((mod, mIdx) => {
                const isCurrentMod = mod.id === activeModule;
                const isVisited = completedModules.includes(mod.id);
                const startOffset = modulePageOffsets[mIdx];

                return (
                  <div
                    key={mod.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      isCurrentMod
                        ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/25'
                        : 'border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                          {mod.number}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {mod.shortTitle}
                        </h3>
                      </div>
                      {isVisited && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>

                    <div className="space-y-1">
                      {mod.pages.map((pageTitle, pIdx) => {
                        const globalNo = startOffset + pIdx + 1;
                        const isActivePage = isCurrentMod && pIdx === pageIndex;
                        return (
                          <button
                            key={pageTitle}
                            type="button"
                            onClick={() => {
                              onNavigatePage(mod.id, pIdx);
                              onClose();
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                              isActivePage
                                ? 'bg-indigo-600 text-white font-semibold'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="truncate">{pageTitle}</span>
                            <span
                              className={`font-mono text-[11px] shrink-0 tabular-nums ${
                                isActivePage
                                  ? 'text-indigo-200'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              Hal. {globalNo}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
