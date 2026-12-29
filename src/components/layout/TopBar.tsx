import React from 'react';
import { Menu, MessageCircle, GraduationCap } from 'lucide-react';
import type { GradeBandId, ModuleId } from '../../types/math';
import { NAV_ITEMS } from './Sidebar';
import { CREATOR_CREDIT } from '../../utils/cn';

export const GRADE_BANDS: { id: GradeBandId; label: string; shortLabel: string; title: string; description: string; accent: string }[] = [
  { id: 'g1-3', label: 'Grade 1–3', shortLabel: 'G1–3', title: 'Mathematical Foundations', description: 'Counting, basic shapes, patterns, number lines, simple addition & fractions.', accent: 'from-emerald-400 to-teal-500' },
  { id: 'g4-5', label: 'Grade 4–5', shortLabel: 'G4–5', title: 'Elementary Mathematics', description: 'Factors, multiples, fractions, decimals, angles, perimeter & area.', accent: 'from-cyan-400 to-sky-500' },
  { id: 'g6-8', label: 'Grade 6–8', shortLabel: 'G6–8', title: 'Middle School Mathematics', description: 'Integers, ratios, algebra basics, triangles, 3D nets, mean/median/mode.', accent: 'from-sky-400 to-blue-500' },
  { id: 'g9-10', label: 'Grade 9–10', shortLabel: 'G9–10', title: 'Secondary Mathematics', description: 'Quadratics, trigonometry, circle theorems, coordinate geometry, matrices & probability.', accent: 'from-indigo-400 to-violet-500' },
  { id: 'g11-12', label: 'Grade 11–12', shortLabel: 'G11–12', title: 'Higher Secondary Mathematics', description: 'Functions, limits, differentiation, integration, conic sections & determinants.', accent: 'from-violet-400 to-purple-500' },
  { id: 'university', label: 'University', shortLabel: 'Univ', title: 'Advanced Mathematics', description: 'Linear algebra, multivariable calculus, differential equations, probability theory.', accent: 'from-fuchsia-400 to-pink-500' },
];

interface TopBarProps {
  activeModule: ModuleId;
  selectedGrade: GradeBandId;
  onGradeChange: (grade: GradeBandId) => void;
  onOpenMobileMenu: () => void;
  onNavigate: (id: ModuleId) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeModule,
  selectedGrade,
  onGradeChange,
  onOpenMobileMenu,
  onNavigate,
}) => {
  const current = NAV_ITEMS.find((n) => n.id === activeModule);

  return (
    <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 flex items-center justify-between gap-3 border-b border-slate-700/35 bg-space-950/80 backdrop-blur-xl">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-space-800 border border-slate-700/40"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-sm sm:text-base text-white truncate">
              {current?.label ?? 'MATHVERSE 3D'}
            </span>
            <span className="hidden md:inline-block text-[11px] text-slate-500">· {CREATOR_CREDIT}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-space-900/90 border border-slate-700/45 rounded-xl px-2 py-1">
          <GraduationCap className="w-3.5 h-3.5 text-cyan-400 shrink-0 hidden sm:block" />
          <label htmlFor="global-grade-select" className="sr-only">Select Grade Level</label>
          <select
            id="global-grade-select"
            value={selectedGrade}
            onChange={(e) => onGradeChange(e.target.value as GradeBandId)}
            className="bg-transparent text-xs font-medium text-slate-200 outline-none cursor-pointer pr-1"
          >
            {GRADE_BANDS.map((g) => (
              <option key={g.id} value={g.id} className="bg-space-900 text-slate-100">
                {g.label} — {g.title.split(' ')[0]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-emerald-200 bg-emerald-500/12 border border-emerald-400/25 hover:bg-emerald-500/20 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Contact</span>
        </button>
      </div>
    </header>
  );
};
