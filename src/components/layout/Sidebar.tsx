import React from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Shapes,
  Box,
  Compass,
  LineChart,
  Grid3X3,
  Variable,
  Hash,
  BarChart3,
  Infinity as InfinityIcon,
  BookMarked,
  Ruler,
  Bot,
  Trophy,
  TrendingUp,
  Settings,
  MessageCircle,
  X,
} from 'lucide-react';
import type { ModuleId } from '../../types/math';
import { cn, CREATOR_CREDIT, WHATSAPP_NUMBER, WHATSAPP_URL } from '../../utils/cn';
import { InstallAppButton } from '../ui/InstallAppButton';

export interface NavItem {
  id: ModuleId;
  label: string;
  group: 'Core' | 'Labs' | 'Tools' | 'Account';
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', group: 'Core', icon: LayoutDashboard },
  { id: 'curriculum', label: 'Grade-wise Learning', group: 'Core', icon: GraduationCap },
  { id: 'geometry2d', label: '2D Geometry Lab', group: 'Labs', icon: Shapes },
  { id: 'geometry3d', label: '3D Geometry Lab', group: 'Labs', icon: Box },
  { id: 'trigonometry', label: 'Trigonometry Lab', group: 'Labs', icon: Compass },
  { id: 'graphing', label: 'Graphing Calculator', group: 'Labs', icon: LineChart },
  { id: 'matrix', label: 'Matrix Lab', group: 'Labs', icon: Grid3X3 },
  { id: 'algebra', label: 'Algebra Lab', group: 'Labs', icon: Variable },
  { id: 'numbers', label: 'Number System', group: 'Labs', icon: Hash },
  { id: 'statistics', label: 'Statistics & Prob.', group: 'Labs', icon: BarChart3 },
  { id: 'calculus', label: 'Calculus Lab', group: 'Labs', icon: InfinityIcon },
  { id: 'formulas', label: 'Formula Library', group: 'Tools', icon: BookMarked },
  { id: 'constructor', label: 'Construction Board', group: 'Tools', icon: Ruler },
  { id: 'tutor', label: 'AI Math Tutor', group: 'Tools', icon: Bot },
  { id: 'quiz', label: 'Quiz & Assessment', group: 'Tools', icon: Trophy },
  { id: 'progress', label: 'My Progress', group: 'Account', icon: TrendingUp },
  { id: 'settings', label: 'Settings', group: 'Account', icon: Settings },
  { id: 'contact', label: 'Contact & Help', group: 'Account', icon: MessageCircle },
];

interface SidebarProps {
  activeModule: ModuleId;
  onSelect: (id: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  xp: number;
}

const GROUPS: NavItem['group'][] = ['Core', 'Labs', 'Tools', 'Account'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelect,
  mobileOpen,
  onCloseMobile,
  xp,
}) => {
  const handleSelect = (id: ModuleId) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-space-950/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen w-[264px] shrink-0 flex flex-col border-r border-slate-700/35 bg-space-900/95 backdrop-blur-xl transition-transform duration-250 ease-out',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700/35">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-500 p-[1.5px] shadow-lg shadow-sky-500/20">
              <div className="w-full h-full rounded-[10.5px] bg-space-950 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-5 h-5">
                  <path
                    d="M16 4 L27 10.5 L27 21.5 L16 28 L5 21.5 L5 10.5 Z"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M16 4 L16 16 M16 16 L27 10.5 M16 16 L5 10.5 M16 16 L16 28"
                    stroke="#38bdf8"
                    strokeWidth="1.8"
                  />
                  <circle cx="16" cy="16" r="2.6" fill="#a78bfa" />
                </svg>
              </div>
            </div>
            <div>
              <div className="font-display font-bold text-base tracking-tight text-white leading-none">
                MATHVERSE <span className="text-cyan-400">3D</span>
              </div>
              <div className="text-[10px] text-slate-400 tracking-wide mt-0.5">{CREATOR_CREDIT}</div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-space-800"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {GROUPS.map((group) => (
            <div key={group}>
              <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {group}
              </div>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`nav-${item.id}`}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all duration-150',
                        active
                          ? 'bg-gradient-to-r from-sky-500/20 to-cyan-500/10 text-cyan-200 border border-cyan-400/25 shadow-sm'
                          : 'text-slate-300/85 hover:text-white hover:bg-space-800/70 border border-transparent'
                      )}
                    >
                      <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-cyan-300' : 'text-slate-400')} />
                      <span className="truncate">{item.label}</span>
                      {item.id === 'contact' && (
                        <span className="ml-auto w-2 h-2 rounded-full bg-emerald-400" title="WhatsApp help online" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom XP & WhatsApp Help */}
        <div className="p-3 border-t border-slate-700/35 space-y-2">
          <div className="rounded-xl bg-space-950/70 border border-slate-700/35 px-3 py-2 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Explorer XP</span>
            <span className="font-mono text-xs font-semibold text-cyan-300">{xp} XP</span>
          </div>
          <InstallAppButton />
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-200 bg-emerald-500/12 border border-emerald-400/25 hover:bg-emerald-500/20 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Help: {WHATSAPP_NUMBER}</span>
          </a>
        </div>
      </aside>
    </>
  );
};
