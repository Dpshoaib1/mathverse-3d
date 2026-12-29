import React, { useMemo, useState } from 'react';
import { Search, Bookmark, ArrowRight } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { FORMULA_LIBRARY } from '../data/formulas';
import { useApp } from '../context/AppContext';
import type { FormulaEntry } from '../types/math';

const CATEGORIES = ['All', 'Bookmarked', 'Geometry', 'Mensuration', 'Algebra', 'Trigonometry', 'Coordinate Geometry', 'Matrices', 'Statistics', 'Probability', 'Calculus'];

const FormulaCard: React.FC<{ f: FormulaEntry; bookmarked: boolean; onToggleBookmark: () => void; onOpenLab: () => void }> = ({
  f,
  bookmarked,
  onToggleBookmark,
  onOpenLab,
}) => {
  const [vals, setVals] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    f.calc?.inputs.forEach((inp) => { init[inp.key] = inp.defaultValue; });
    return init;
  });

  const outputs = useMemo(() => (f.calc ? f.calc.compute(vals) : []), [f, vals]);

  return (
    <GlassCard soft className="flex flex-col justify-between space-y-3">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">{f.category}</span>
            <h3 className="font-display text-base font-bold text-white leading-snug">{f.name}</h3>
          </div>
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`p-1.5 rounded-lg border transition-colors ${bookmarked ? 'bg-amber-500/20 border-amber-400/50 text-amber-300' : 'bg-space-950/70 border-slate-700/40 text-slate-500 hover:text-white'}`}
            aria-label="Bookmark formula"
          >
            <Bookmark className="w-4 h-4" fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="mv-formula text-xs sm:text-sm font-semibold text-cyan-200">{f.notation}</div>
        <p className="text-xs text-slate-300 leading-relaxed">{f.explanation}</p>

        <div className="text-[11px] text-slate-400 space-y-0.5">
          {f.variables.map((v) => (
            <div key={v.symbol}><span className="font-mono text-cyan-300">{v.symbol}</span>: {v.meaning}</div>
          ))}
        </div>

        <div className="rounded-xl bg-space-950/60 border border-slate-700/30 p-2.5 text-[11px]">
          <div className="text-indigo-300 font-semibold">Example: {f.example.problem}</div>
          <div className="font-mono text-emerald-300 mt-0.5">{f.example.solution}</div>
        </div>

        {f.calc && (
          <div className="rounded-xl bg-space-950/80 border border-cyan-500/20 p-3 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">Live Calculator</div>
            <div className="flex flex-wrap gap-2">
              {f.calc.inputs.map((inp) => (
                <label key={inp.key} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span>{inp.label}:</span>
                  <input
                    type="number"
                    step={inp.step ?? 0.5}
                    value={vals[inp.key]}
                    onChange={(e) => setVals((prev) => ({ ...prev, [inp.key]: parseFloat(e.target.value) || 0 }))}
                    className="w-16 bg-space-900 border border-slate-700/50 rounded-lg px-2 py-0.5 font-mono text-xs text-white"
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-mono text-emerald-300 pt-1">
              {outputs.map((o) => (
                <span key={o.label}>{o.label}: <strong>{o.value}</strong></span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-700/30">
        <div className="text-[10px] text-slate-400 truncate pr-2">Apps: {f.applications.join(', ')}</div>
        <button type="button" onClick={onOpenLab} className="text-xs font-medium text-cyan-300 hover:text-white flex items-center gap-1 shrink-0">
          Visualize <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </GlassCard>
  );
};

export const FormulaLibraryModule: React.FC = () => {
  const { bookmarkedFormulas, toggleBookmarkFormula, setActiveModule } = useApp();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const filtered = useMemo(() => {
    return FORMULA_LIBRARY.filter((f) => {
      if (cat === 'Bookmarked' && !bookmarkedFormulas.includes(f.id)) return false;
      if (cat !== 'All' && cat !== 'Bookmarked' && f.category !== cat) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.notation.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q)
      );
    });
  }, [query, cat, bookmarkedFormulas]);

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Searchable Encyclopedia · Live Calculators"
        title="Mathematical Formulas Library"
        subtitle="Browse formulas across geometry, mensuration, algebra, trigonometry, matrices, statistics, probability, and calculus."
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search formulas (e.g. Pythagoras, sphere, determinant)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mv-input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${cat === c ? 'bg-cyan-500 text-space-950 font-semibold border-cyan-400' : 'bg-space-900/70 text-slate-300 border-slate-700/35 hover:border-cyan-400/40'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((f) => (
          <FormulaCard
            key={f.id}
            f={f}
            bookmarked={bookmarkedFormulas.includes(f.id)}
            onToggleBookmark={() => toggleBookmarkFormula(f.id)}
            onOpenLab={() => setActiveModule(f.moduleLink)}
          />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-12 text-sm text-slate-400">No formulas match your search. Try clearing the filter.</div>
      )}
    </div>
  );
};
