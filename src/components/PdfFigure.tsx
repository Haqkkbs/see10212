import React, { useState, useEffect } from 'react';
import { ZoomIn, X, Image as ImageIcon } from 'lucide-react';

interface PdfFigureProps {
  src: string;
  alt: string;
  caption: string;
  reference: string;
  className?: string;
  imageClassName?: string;
}

export const PdfFigure: React.FC<PdfFigureProps> = ({
  src,
  alt,
  caption,
  reference,
  className = '',
  imageClassName = 'max-h-[340px] w-full object-contain',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <figure
        className={`group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-colors ${className}`}
      >
        <button
          type="button"
          onClick={() => !hasError && setIsOpen(true)}
          className="relative block w-full bg-white p-4 sm:p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 cursor-zoom-in"
          aria-label={`Besarkan rajah: ${caption}`}
        >
          {hasError ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <ImageIcon className="w-8 h-8 mb-2" />
              <span className="text-sm font-medium text-slate-600">{alt}</span>
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className={`${imageClassName} mx-auto transition-transform duration-200 group-hover:scale-[1.015]`}
            />
          )}
          {!hasError && (
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 text-white px-2.5 py-1.5 text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Besarkan</span>
            </span>
          )}
        </button>
        <figcaption className="px-4 py-3 sm:px-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="text-slate-700 dark:text-slate-200 font-medium leading-snug">
            {caption}
          </span>
          <span className="text-xs font-mono text-indigo-700 dark:text-indigo-300 shrink-0 tabular-nums">
            {reference}
          </span>
        </figcaption>
      </figure>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={caption}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {caption}
                </p>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                  {reference} · Klik luar atau tekan ESC untuk tutup
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Tutup paparan besarkan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-4 sm:p-8 max-h-[78vh] overflow-auto flex items-center justify-center">
              <img
                src={src}
                alt={alt}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
