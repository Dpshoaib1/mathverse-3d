import React from 'react';
import { Award, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { useApp } from '../context/AppContext';
import { CURRICULUM_TOPICS } from '../data/curriculum';
import { GRADE_BANDS } from '../components/layout/TopBar';

export const ProgressModule: React.FC = () => {
  const { xp, completedTopics, quizHistory, bookmarkedFormulas, savedConstructions, setActiveModule } = useApp();

  const weakCounts = new Map<string, number>();
  quizHistory.forEach((q) => q.weakTopics.forEach((t) => weakCounts.set(t, (weakCounts.get(t) ?? 0) + 1)));
  const weakList = [...weakCounts.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Analytics · Mastery Tracking"
        title="My Learning Progress"
        subtitle="Track completed topics across every grade band, quiz accuracy history, bookmarks, and recommended review areas."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <GlassCard><div className="text-xs text-slate-400">Explorer XP</div><div className="font-display text-2xl font-bold text-cyan-300 mt-1">{xp} XP</div></GlassCard>
        <GlassCard><div className="text-xs text-slate-400">Topics Mastered</div><div className="font-display text-2xl font-bold text-emerald-300 mt-1">{completedTopics.length} / {CURRICULUM_TOPICS.length}</div></GlassCard>
        <GlassCard><div className="text-xs text-slate-400">Quizzes Completed</div><div className="font-display text-2xl font-bold text-white mt-1">{quizHistory.length}</div></GlassCard>
        <GlassCard><div className="text-xs text-slate-400">Saved Work</div><div className="font-display text-2xl font-bold text-violet-300 mt-1">{bookmarkedFormulas.length + savedConstructions.length}</div></GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassCard className="lg:col-span-7 space-y-4">
          <h3 className="font-display font-bold text-white flex items-center gap-2"><Award className="w-4 h-4 text-cyan-400" /> Mastery by Grade Band</h3>
          <div className="space-y-3">
            {GRADE_BANDS.map((band) => {
              const tot = CURRICULUM_TOPICS.filter((t) => t.gradeBand === band.id).length;
              const done = CURRICULUM_TOPICS.filter((t) => t.gradeBand === band.id && completedTopics.includes(t.id)).length;
              const pct = tot ? Math.round((done / tot) * 100) : 0;
              return (
                <div key={band.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{band.label} — {band.title}</span>
                    <span className="font-mono text-cyan-300">{done}/{tot} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-space-950 border border-slate-700/40 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${band.accent} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5 space-y-4">
          <h3 className="font-display font-bold text-white flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-400" /> Recommended Focus</h3>
          {weakList.length === 0 ? (
            <div className="text-xs text-slate-400 space-y-3">
              <p>Complete a quiz in the Quiz & Assessment module to identify weak topics automatically.</p>
              <button type="button" onClick={() => setActiveModule('quiz')} className="mv-btn-ghost text-xs">Take a Quiz <ArrowRight className="w-3.5 h-3.5" /></button>
            </div>
          ) : (
            <div className="space-y-2">
              {weakList.map(([topic, count]) => (
                <div key={topic} className="flex items-center justify-between rounded-xl bg-rose-500/10 border border-rose-400/25 px-3 py-2 text-xs">
                  <span className="text-rose-200 font-medium">{topic}</span>
                  <span className="font-mono text-rose-300">{count}× missed</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <GlassCard className="space-y-3">
        <h3 className="font-display font-bold text-white flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Recent Quiz History</h3>
        {quizHistory.length === 0 ? (
          <div className="text-xs text-slate-500">No quiz attempts recorded yet.</div>
        ) : (
          <div className="space-y-2">
            {quizHistory.slice(0, 8).map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-space-950/70 border border-slate-700/35 px-4 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-white">{q.title}</div>
                  <div className="text-[10px] text-slate-400">{new Date(q.date).toLocaleString()}</div>
                </div>
                <div className="font-mono text-sm font-bold text-cyan-300">{q.score}/{q.total} ({q.percentage}%)</div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};
