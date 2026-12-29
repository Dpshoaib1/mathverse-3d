import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Clock, Lightbulb, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { useApp } from '../context/AppContext';
import type { QuizQuestion } from '../types/math';

export const QuizModule: React.FC = () => {
  const { addQuizResult, setActiveModule } = useApp();
  const [topicFilter, setTopicFilter] = useState('All');
  const [timed, setTimed] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const topics = useMemo(() => ['All', ...new Set(QUIZ_QUESTIONS.map((q) => q.topic))], []);
  const pool = useMemo(
    () => (topicFilter === 'All' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.topic === topicFilter)),
    [topicFilter]
  );

  useEffect(() => {
    if (!started || finished) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, finished]);

  const isCorrect = (q: QuizQuestion, userAns: string | undefined) => {
    if (!userAns) return false;
    if (q.type === 'numerical') {
      const u = parseFloat(userAns.trim());
      const c = parseFloat(q.correctAnswer);
      return Number.isFinite(u) && Math.abs(u - c) <= (q.tolerance ?? 0.01);
    }
    return userAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
  };

  const finishQuiz = () => {
    let score = 0;
    const weakSet = new Set<string>();
    pool.forEach((q) => {
      if (isCorrect(q, answers[q.id])) score++;
      else weakSet.add(q.topic);
    });
    const pct = Math.round((score / Math.max(1, pool.length)) * 100);
    addQuizResult({
      title: topicFilter === 'All' ? 'Comprehensive Math Assessment' : `${topicFilter} Quiz`,
      topic: topicFilter,
      score,
      total: pool.length,
      percentage: pct,
      durationSec: elapsedSec,
      weakTopics: [...weakSet],
    });
    setFinished(true);
  };

  const startNew = () => {
    setAnswers({});
    setRevealed({});
    setIdx(0);
    setElapsedSec(0);
    setShowHint(false);
    setFinished(false);
    setStarted(true);
  };

  const current = pool[idx];
  const scoreNow = pool.filter((q) => isCorrect(q, answers[q.id])).length;
  const weakNow = [...new Set(pool.filter((q) => !isCorrect(q, answers[q.id])).map((q) => q.topic))];

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="MCQ · True/False · Numerical · Step-by-Step Solutions"
        title="Quizzes & Assessment System"
        subtitle="Test your mastery topic-wise or run a timed comprehensive exam with instant feedback and weak-topic reports."
      />

      {!started && (
        <GlassCard className="max-w-2xl space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Select Topic</div>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopicFilter(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${topicFilter === t ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="accent-cyan-400" />
            Enable Timed Exam Timer
          </label>

          <div className="flex items-center justify-between pt-3 border-t border-slate-700/35">
            <span className="text-xs text-slate-400">{pool.length} questions ready</span>
            <button type="button" id="start-quiz-btn" onClick={startNew} className="mv-btn-primary">
              <Trophy className="w-4 h-4" /> Start Assessment
            </button>
          </div>
        </GlassCard>
      )}

      {started && !finished && current && (
        <GlassCard className="max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-cyan-300 font-semibold">Question {idx + 1} / {pool.length}</span>
              <span className="px-2 py-0.5 rounded-full bg-space-950 border border-slate-700/40 text-slate-300">{current.topic}</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300">{current.difficulty}</span>
            </div>
            {timed && (
              <span className="font-mono text-amber-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
              </span>
            )}
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">{current.question}</h2>

          {current.type !== 'numerical' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {current.options?.map((opt) => {
                const chosen = answers[current.id] === opt;
                const isRev = revealed[current.id];
                const right = opt === current.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [current.id]: opt }));
                      setRevealed((prev) => ({ ...prev, [current.id]: true }));
                    }}
                    className={`p-3.5 rounded-xl border text-left text-sm transition-all ${
                      isRev && right
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : isRev && chosen && !right
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : chosen
                        ? 'bg-sky-500/20 border-cyan-400 text-white'
                        : 'bg-space-950/75 border-slate-700/40 text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                step="any"
                placeholder="Enter numerical answer..."
                value={answers[current.id] ?? ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [current.id]: e.target.value }))}
                className="mv-input max-w-xs font-mono"
              />
              <button
                type="button"
                onClick={() => setRevealed((prev) => ({ ...prev, [current.id]: true }))}
                className="mv-btn-primary text-xs"
              >
                Check Answer
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setShowHint((h) => !h)} className="mv-btn-ghost text-xs py-1.5 px-3">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            {showHint && <span className="text-xs text-amber-200">{current.hint}</span>}
          </div>

          {revealed[current.id] && (
            <div className={`rounded-xl p-4 border space-y-2 ${isCorrect(current, answers[current.id]) ? 'bg-emerald-500/10 border-emerald-400/35' : 'bg-rose-500/10 border-rose-400/35'}`}>
              <div className={`text-sm font-bold flex items-center gap-1.5 ${isCorrect(current, answers[current.id]) ? 'text-emerald-300' : 'text-rose-300'}`}>
                {isCorrect(current, answers[current.id]) ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {isCorrect(current, answers[current.id]) ? 'Correct!' : `Correct Answer: ${current.correctAnswer}`}
              </div>
              <ol className="list-decimal list-inside text-xs font-mono text-slate-200 space-y-0.5">
                {current.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-700/35">
            <button type="button" disabled={idx === 0} onClick={() => { setIdx((i) => i - 1); setShowHint(false); }} className="mv-btn-ghost text-xs disabled:opacity-40">Previous</button>
            {idx < pool.length - 1 ? (
              <button type="button" onClick={() => { setIdx((i) => i + 1); setShowHint(false); }} className="mv-btn-primary text-xs">
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="button" onClick={finishQuiz} className="mv-btn-primary text-xs">
                Finish & View Report
              </button>
            )}
          </div>
        </GlassCard>
      )}

      {finished && (
        <GlassCard className="max-w-2xl space-y-5 text-center">
          <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
          <div>
            <h2 className="font-display text-3xl font-bold text-white">{scoreNow} / {pool.length} ({Math.round((scoreNow / pool.length) * 100)}%)</h2>
            <p className="text-xs text-slate-400 mt-1">Assessment saved to My Progress · Time: {elapsedSec}s</p>
          </div>
          {weakNow.length > 0 && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3 text-xs text-rose-200">
              Recommended review topics: <strong>{weakNow.join(', ')}</strong>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setStarted(false)} className="mv-btn-ghost"><RotateCcw className="w-4 h-4" /> New Quiz</button>
            <button type="button" onClick={() => setActiveModule('progress')} className="mv-btn-primary">View My Progress</button>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
