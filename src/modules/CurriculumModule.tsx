import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, ArrowRight, Lock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRICULUM_TOPICS } from '../data/curriculum';
import { GRADE_BANDS } from '../components/layout/TopBar';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import type { DifficultyLevel, LearningMode } from '../types/math';

const DIFF_ORDER: DifficultyLevel[] = ['Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert'];

export const CurriculumModule: React.FC = () => {
  const { selectedGrade, setSelectedGrade, completedTopics, toggleTopicComplete, setActiveModule } = useApp();
  const [mode, setMode] = useState<LearningMode>('learn');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});

  const gradeTopics = useMemo(
    () => CURRICULUM_TOPICS.filter((t) => t.gradeBand === selectedGrade),
    [selectedGrade]
  );

  const activeTopic = useMemo(() => {
    if (selectedTopicId) {
      const found = gradeTopics.find((t) => t.id === selectedTopicId);
      if (found) return found;
    }
    return gradeTopics[0] ?? CURRICULUM_TOPICS[0];
  }, [gradeTopics, selectedTopicId]);

  const currentBand = GRADE_BANDS.find((g) => g.id === selectedGrade)!;

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Structured Pathways · Beginner → Expert"
        title="Grade-wise Learning System"
        subtitle={`${currentBand.label} (${currentBand.title}): ${currentBand.description}`}
        mode={mode}
        onModeChange={setMode}
      />

      {/* Grade Tabs */}
      <div className="flex flex-wrap gap-2">
        {GRADE_BANDS.map((band) => {
          const active = band.id === selectedGrade;
          const total = CURRICULUM_TOPICS.filter((t) => t.gradeBand === band.id).length;
          const done = CURRICULUM_TOPICS.filter((t) => t.gradeBand === band.id && completedTopics.includes(t.id)).length;
          return (
            <button
              key={band.id}
              type="button"
              onClick={() => {
                setSelectedGrade(band.id);
                setSelectedTopicId(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                active
                  ? 'bg-gradient-to-r from-sky-500/25 to-cyan-500/15 border-cyan-400/50 text-white'
                  : 'bg-space-900/70 border-slate-700/35 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span>{band.label}</span>
              <span className="ml-2 font-mono text-[10px] text-cyan-300">{done}/{total}</span>
            </button>
          );
        })}
      </div>

      {/* Progression Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {DIFF_ORDER.map((lvl, idx) => {
          const isCurrent = activeTopic.difficulty === lvl;
          return (
            <React.Fragment key={lvl}>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 border ${
                  isCurrent
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                    : 'bg-space-900/60 text-slate-400 border-slate-700/30'
                }`}
              >
                {lvl}
              </span>
              {idx < DIFF_ORDER.length - 1 && <span className="text-slate-600 text-xs">→</span>}
            </React.Fragment>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Topic Sidebar */}
        <div className="lg:col-span-4 space-y-2.5">
          {gradeTopics.map((topic) => {
            const done = completedTopics.includes(topic.id);
            const selected = activeTopic.id === topic.id;
            const missingPrereqs = topic.prerequisites.filter((p) => !completedTopics.includes(p));
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full text-left rounded-2xl p-4 border transition-all ${
                  selected
                    ? 'bg-sky-500/15 border-cyan-400/50'
                    : 'bg-space-900/65 border-slate-700/35 hover:border-slate-500/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                      {topic.difficulty}
                    </div>
                    <div className="font-display text-sm font-semibold text-white mt-0.5">{topic.title}</div>
                  </div>
                  {done ? (
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                  ) : missingPrereqs.length > 0 ? (
                    <Lock className="w-4 h-4 text-amber-400/70 shrink-0" />
                  ) : (
                    <Circle className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                  )}
                </div>
                {missingPrereqs.length > 0 && !done && (
                  <div className="text-[10px] text-amber-300/80 mt-2">
                    Recommended prereq: {missingPrereqs.map((id) => CURRICULUM_TOPICS.find((t) => t.id === id)?.title ?? id).join(', ')}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Topic Detail */}
        <GlassCard className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-700/35 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> {activeTopic.difficulty} Level
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">{activeTopic.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleTopicComplete(activeTopic.id)}
                className={completedTopics.includes(activeTopic.id) ? 'mv-btn-ghost border-emerald-400/40 text-emerald-300' : 'mv-btn-primary'}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completedTopics.includes(activeTopic.id) ? 'Completed ✓' : 'Mark Complete (+50 XP)'}
              </button>
            </div>
          </div>

          {mode === 'learn' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{activeTopic.introduction}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-space-950/60 border border-slate-700/35 p-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Learning Objectives</div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {activeTopic.objectives.map((o) => (
                      <li key={o} className="flex items-start gap-2">
                        <span className="text-cyan-400 mt-0.5">•</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-space-950/60 border border-slate-700/35 p-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Definition & Notation</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{activeTopic.definition}</p>
                  <div className="mv-formula text-xs">{activeTopic.notation}</div>
                </div>
              </div>

              <div className="rounded-xl bg-space-950/70 border border-indigo-400/20 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Solved Example</div>
                <div className="text-sm font-medium text-white">{activeTopic.example.problem}</div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-slate-300">
                  {activeTopic.example.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div className="pt-1 font-mono text-xs text-emerald-300">Answer: {activeTopic.example.answer}</div>
              </div>
            </div>
          )}

          {mode === 'visualize' && (
            <div className="rounded-xl bg-space-950/70 border border-cyan-500/25 p-6 text-center space-y-4">
              <div className="font-mono text-lg text-cyan-200">{activeTopic.notation}</div>
              <p className="text-sm text-slate-300 max-w-lg mx-auto">
                Launch the dedicated interactive laboratory to manipulate, drag, rotate, and experiment with <strong className="text-white">{activeTopic.title}</strong> in real time.
              </p>
              <button
                type="button"
                onClick={() => setActiveModule(activeTopic.moduleId)}
                className="mv-btn-primary mx-auto"
              >
                Open Interactive Lab <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {mode === 'practice' && (
            <div className="space-y-4">
              {activeTopic.practice.map((p, idx) => {
                const key = `${activeTopic.id}-${idx}`;
                const picked = practiceAnswers[key];
                const isCorrect = picked === p.answerIndex;
                return (
                  <div key={key} className="rounded-xl bg-space-950/65 border border-slate-700/40 p-4 space-y-3">
                    <div className="text-sm font-medium text-white">
                      Q{idx + 1}. {p.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {p.options.map((opt, oi) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPracticeAnswers((prev) => ({ ...prev, [key]: oi }))}
                          className={`text-left px-3 py-2 rounded-xl text-xs border transition-all ${
                            picked === oi
                              ? oi === p.answerIndex
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-rose-500/20 border-rose-400 text-rose-200'
                              : 'bg-space-900 border-slate-700/40 text-slate-200 hover:border-cyan-400/50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {picked !== undefined && (
                      <div className={`text-xs rounded-lg p-2.5 ${isCorrect ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'}`}>
                        <strong>{isCorrect ? 'Correct! ' : 'Not quite. '}</strong>
                        {p.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};
