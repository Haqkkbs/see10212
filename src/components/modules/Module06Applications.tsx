import React, { useState, useMemo } from 'react';
import { Search, CheckCircle2, AlertCircle, BookMarked } from 'lucide-react';
import {
  ANALOG_VS_DIGITAL_TABLE,
  APPLICATIONS_CATALOG,
  COURSE_REFERENCES,
  DMM_CONS,
  DMM_PROS,
} from '../../data/courseData';

const APP_CATEGORIES = [
  'Semua',
  'Rintangan & Keterusan',
  'Voltan & Arus',
  'Ujian Komponen & Kerosakan',
] as const;

const CMP_CATEGORIES = ['Semua', 'Paparan & Bacaan', 'Binaan', 'Operasi'] as const;

interface Module06ApplicationsProps {
  pageIndex: number;
}

export const Module06Applications: React.FC<Module06ApplicationsProps> = ({ pageIndex }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof APP_CATEGORIES)[number]>('Semua');
  const [cmpFilter, setCmpFilter] = useState<(typeof CMP_CATEGORIES)[number]>('Semua');

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPLICATIONS_CATALOG.filter((app) => {
      const catOk = selectedCategory === 'Semua' || app.category === selectedCategory;
      const queryOk =
        !q ||
        app.title.toLowerCase().includes(q) ||
        app.instrument.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [searchQuery, selectedCategory]);

  const filteredComparison = useMemo(() => {
    if (cmpFilter === 'Semua') return ANALOG_VS_DIGITAL_TABLE;
    return ANALOG_VS_DIGITAL_TABLE.filter((row) => row.category === cmpFilter);
  }, [cmpFilter]);

  if (pageIndex === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
              Katalog Pengukuran · Boleh Cari &amp; Tapis
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Aplikasi Praktikal Meter AT, Meter Ohm &amp; Multimeter
            </h2>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari aplikasi (cth: PCB, fius, 240V)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
          {APP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredApps.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
            Tiada aplikasi ditemui bagi penapis atau carian ini.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {filteredApps.map((app) => (
              <article
                key={app.id}
                className="p-5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span className="font-medium text-teal-700 dark:text-teal-400">
                      {app.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Seksyen {app.section}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                    {app.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {app.description}
                  </p>
                </div>
                <p className="text-xs font-mono text-indigo-700 dark:text-indigo-300 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  Instrumen: {app.instrument}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (pageIndex === 1) {
    return (
      <div className="space-y-4">
      {/* 1.8.2 Kelebihan vs Kelemahan DMM */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-5">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                Seksyen 1.8.2 · Pro
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Kelebihan Multimeter Digital
              </h2>
            </div>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {DMM_PROS.map((item) => (
              <div key={item.title} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-5">
            <AlertCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <p className="text-xs font-mono text-rose-700 dark:text-rose-400">
                Seksyen 1.8.2 · Kontra
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Kelemahan Multimeter Digital
              </h2>
            </div>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {DMM_CONS.map((item) => (
              <div key={item.title} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rujukan Kursus */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <div className="flex items-center gap-2 mb-2.5">
          <BookMarked className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Rujukan Kursus (SEE10212)
          </h2>
        </div>
        <ol className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal pl-5 leading-snug">
          {COURSE_REFERENCES.map((ref, idx) => (
            <li key={idx}>{ref}</li>
          ))}
        </ol>
      </section>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col justify-center">
      {/* 1.9.1 Jadual Perbandingan Multimeter Analog vs Digital */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              Seksyen 1.9.1 · 9 Aspek Perbandingan Utama
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Multimeter Analog lawan Multimeter Digital (DMM)
            </h2>
          </div>

          <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {CMP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCmpFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                  cmpFilter === cat
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 w-52">Aspek Perbandingan</th>
                <th className="py-2.5 px-4">Multimeter Analog</th>
                <th className="py-2.5 pl-4">Multimeter Digital (DMM)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs sm:text-sm">
              {filteredComparison.map((row) => (
                <tr
                  key={row.aspect}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white align-top">
                    {row.aspect}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 align-top leading-snug">
                    {row.analog}
                  </td>
                  <td className="py-2.5 pl-4 text-slate-700 dark:text-slate-300 align-top leading-snug">
                    {row.digital}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
