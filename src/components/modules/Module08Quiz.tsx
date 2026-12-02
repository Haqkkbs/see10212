import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Shuffle,
  Award,
  ArrowRight,
} from 'lucide-react';
import { MATCHING_SETS, MCQ_QUESTIONS } from '../../data/quizData';

interface Module08QuizProps {
  bestScore: number;
  onSaveBestScore: (score: number) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const Module08Quiz: React.FC<Module08QuizProps> = ({
  bestScore,
  onSaveBestScore,
}) => {
  const [activeTab, setActiveTab] = useState<'mcq' | 'matching'>('mcq');

  // MCQ State
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  // Matching State
  const [matchSetIdx, setMatchSetIdx] = useState(0);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const currentQuestion = MCQ_QUESTIONS[currentQIdx];
  const selectedOption = answers[currentQuestion.id];
  const isAnswered = selectedOption !== undefined;

  const answeredCount = Object.keys(answers).length;
  const currentScore = useMemo(() => {
    return MCQ_QUESTIONS.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
  }, [answers]);

  useEffect(() => {
    if (answeredCount === MCQ_QUESTIONS.length) {
      onSaveBestScore(currentScore);
    }
  }, [answeredCount, currentScore, onSaveBestScore]);

  const handleSelectMcq = (optIdx: number) => {
    if (isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
  };

  const resetMcq = () => {
    setAnswers({});
    setCurrentQIdx(0);
    setShowSummary(false);
  };

  const pct = Math.round((currentScore / MCQ_QUESTIONS.length) * 100);
  const masteryLabel =
    pct >= 85
      ? { title: 'Cemerlang', desc: 'Anda menguasai konsep Topik 1 Meter Arus Terus dengan sangat baik.', tone: 'text-emerald-700 dark:text-emerald-400' }
      : pct >= 70
      ? { title: 'Baik', desc: 'Pemahaman yang kukuh. Semak semula beberapa soalan ralat atau formula untuk skor penuh.', tone: 'text-teal-700 dark:text-teal-400' }
      : pct >= 50
      ? { title: 'Sederhana', desc: 'Asas sudah difahami, namun digalakkan mengulang kaji Modul 03 dan Modul 05.', tone: 'text-amber-700 dark:text-amber-400' }
      : { title: 'Perlu Ulang Kaji', desc: 'Gunakan Peta Minda Interaktif (Modul 07) dan simulator untuk mengukuhkan kefahaman asas.', tone: 'text-rose-700 dark:text-rose-400' };

  // Matching Logic
  const activeMatchSet = MATCHING_SETS[matchSetIdx];
  const shuffledRight = useMemo(() => {
    return shuffleArray(activeMatchSet.pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchSetIdx, shuffleSeed]);

  const handleSelectRight = (pairId: string) => {
    if (!selectedLeftId || matchedIds.includes(pairId)) return;
    if (selectedLeftId === pairId) {
      setMatchedIds((prev) => [...prev, pairId]);
      setSelectedLeftId(null);
      setWrongFlash(null);
    } else {
      setWrongFlash(pairId);
      window.setTimeout(() => setWrongFlash(null), 650);
    }
  };

  const switchMatchSet = (idx: number) => {
    setMatchSetIdx(idx);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongFlash(null);
  };

  const reshuffleMatchSet = () => {
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongFlash(null);
    setShuffleSeed((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      {/* Header & Tabs */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
            Modul 08 · Penilaian Formatif Kendiri
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Kuiz Aneka Pilihan &amp; Padanan Istilah
          </h1>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('mcq')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'mcq'
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Kuiz MCQ (15 Soalan)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('matching')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'matching'
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Kuiz Padanan (3 Set)
          </button>
        </div>
      </section>

      {/* TAB 1: 15 MCQ */}
      {activeTab === 'mcq' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          {/* Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800 text-sm">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span>
                Soalan {currentQIdx + 1} / {MCQ_QUESTIONS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Dijawab: {answeredCount} / {MCQ_QUESTIONS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-700 dark:text-indigo-300 font-semibold">
                Skor Semasa: {currentScore}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700 dark:text-teal-300 font-semibold">
                Skor Terbaik: {Math.max(bestScore, currentScore)} / {MCQ_QUESTIONS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={resetMcq}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulang Kuiz</span>
            </button>
          </div>

          {/* Question Navigator Grid */}
          <div className="flex flex-wrap gap-1.5">
            {MCQ_QUESTIONS.map((q, idx) => {
              const userAns = answers[q.id];
              const isCurrent = idx === currentQIdx && !showSummary;
              let btnStyle =
                'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent';
              if (userAns !== undefined) {
                btnStyle =
                  userAns === q.correctIndex
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400'
                    : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-400';
              }
              if (isCurrent) {
                btnStyle += ' ring-2 ring-indigo-600 dark:ring-indigo-400';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setShowSummary(false);
                    setCurrentQIdx(idx);
                  }}
                  className={`w-9 h-9 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors ${btnStyle}`}
                >
                  {q.id}
                </button>
              );
            })}
          </div>

          {/* Summary or Active Question */}
          {showSummary ? (
            <div className="py-6 space-y-5 max-w-2xl">
              <div className="flex items-center gap-3">
                <Award className="w-9 h-9 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-slate-500">RINGKASAN TAHAP PENGUASAAN</p>
                  <h2 className={`text-2xl font-bold ${masteryLabel.tone}`}>
                    {masteryLabel.title} ({currentScore} / {MCQ_QUESTIONS.length} · {pct}%)
                  </h2>
                </div>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {masteryLabel.desc}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetMcq}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Cuba Semula 15 Soalan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('matching')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>Teruskan ke Kuiz Padanan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1.5">
                  Soalan {currentQuestion.id} · Rujukan {currentQuestion.section}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let cardClass =
                    'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-indigo-400';

                  if (isAnswered) {
                    if (isCorrect) {
                      cardClass =
                        'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                    } else if (isPicked && !isCorrect) {
                      cardClass =
                        'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100';
                    } else {
                      cardClass =
                        'bg-slate-50/40 dark:bg-slate-800/20 border-slate-200/60 dark:border-slate-800 opacity-65';
                    }
                  }

                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectMcq(idx)}
                      disabled={isAnswered}
                      className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${cardClass}`}
                    >
                      <span className="font-mono text-xs font-bold w-6 h-6 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base flex-1 leading-relaxed">
                        {opt}
                      </span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="p-4 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-800 space-y-1.5">
                  <p className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                    {selectedOption === currentQuestion.correctIndex
                      ? 'JAWAPAN BETUL'
                      : 'JAWAPAN KURANG TEPAT'}{' '}
                    · {currentQuestion.section}
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                  disabled={currentQIdx === 0}
                  className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  Soalan Sebelum
                </button>

                {currentQIdx < MCQ_QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQIdx((i) => i + 1)}
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    Soalan Seterusnya
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveBestScore(currentScore);
                      setShowSummary(true);
                    }}
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    Lihat Ringkasan Skor
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: 3 MATCHING SETS */}
      {activeTab === 'matching' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {MATCHING_SETS.map((set, idx) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => switchMatchSet(idx)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    idx === matchSetIdx
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  Set {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={reshuffleMatchSet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Rawak Semula</span>
            </button>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeMatchSet.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {activeMatchSet.subtitle} Klik satu istilah di kiri, kemudian klik fungsi padanannya di kanan.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
              Dipadankan: {matchedIds.length} / {activeMatchSet.pairs.length}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Left Column: Terms */}
            <div className="space-y-3">
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                KOLUM A · ISTILAH / KOMPONEN
              </p>
              {activeMatchSet.pairs.map((pair, idx) => {
                const isMatched = matchedIds.includes(pair.id);
                const isSelected = selectedLeftId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => setSelectedLeftId(pair.id)}
                    className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition-colors flex items-center justify-between gap-3 ${
                      isMatched
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-indigo-400'
                    }`}
                  >
                    <span>
                      <span className="font-mono text-xs opacity-70 mr-2">0{idx + 1}</span>
                      {pair.left}
                    </span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Right Column: Shuffled Definitions */}
            <div className="space-y-3">
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                KOLUM B · FUNGSI / DEFINISI
              </p>
              {shuffledRight.map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                const isWrong = wrongFlash === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={isMatched || !selectedLeftId}
                    onClick={() => handleSelectRight(pair.id)}
                    className={`w-full text-left p-4 rounded-xl border text-sm leading-relaxed transition-colors ${
                      isMatched
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : isWrong
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200'
                        : selectedLeftId
                        ? 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-700 text-slate-800 dark:text-slate-100 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 cursor-pointer'
                        : 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {pair.right}
                  </button>
                );
              })}
            </div>
          </div>

          {matchedIds.length === activeMatchSet.pairs.length && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Tahniah! Semua {activeMatchSet.pairs.length} pasangan dalam {activeMatchSet.title} berjaya dipadankan dengan tepat.
              </p>
              {matchSetIdx < MATCHING_SETS.length - 1 && (
                <button
                  type="button"
                  onClick={() => switchMatchSet(matchSetIdx + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <span>Ke Set {matchSetIdx + 2}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
