import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type * as THREE from 'three';
import {
  Box,
  Shapes,
  Compass,
  LineChart,
  Grid3X3,
  Variable,
  Hash,
  BarChart3,
  Infinity as InfinityIcon,
  Ruler,
  Bot,
  Trophy,
  BookMarked,
  ArrowRight,
  GraduationCap,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/ui/GlassCard';
import { ErrorBoundary } from '../components/layout/ErrorBoundary';
import { GRADE_BANDS } from '../components/layout/TopBar';
import { CURRICULUM_TOPICS } from '../data/curriculum';
import { CREATOR_CREDIT, WHATSAPP_NUMBER, WHATSAPP_URL } from '../utils/cn';
import type { ModuleId } from '../types/math';

const MiniUnfoldingCube: React.FC<{ openAmount: number }> = ({ openAmount }) => {
  const groupRef = useRef<THREE.Group>(null);
  const angle = openAmount * (Math.PI / 2);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  const s = 1.1;
  const half = s / 2;
  const matProps = {
    color: '#0ea5e9',
    transparent: true,
    opacity: 0.78,
    roughness: 0.25,
    metalness: 0.35,
  };

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      {/* Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[s, s]} />
        <meshStandardMaterial {...matProps} color="#22d3ee" side={2} />
      </mesh>
      {/* Front */}
      <group position={[0, 0, half]} rotation={[angle, 0, 0]}>
        <mesh position={[0, half, 0]}>
          <planeGeometry args={[s, s]} />
          <meshStandardMaterial {...matProps} side={2} />
        </mesh>
        {/* Top hinged to front: closed lid at angle=0, flat open at angle=PI/2 */}
        <group position={[0, s, 0]} rotation={[-(Math.PI / 2) + angle, 0, 0]}>
          <mesh position={[0, half, 0]}>
            <planeGeometry args={[s, s]} />
            <meshStandardMaterial {...matProps} color="#818cf8" side={2} />
          </mesh>
        </group>
      </group>
      {/* Back */}
      <group position={[0, 0, -half]} rotation={[-angle, 0, 0]}>
        <mesh position={[0, half, 0]}>
          <planeGeometry args={[s, s]} />
          <meshStandardMaterial {...matProps} side={2} />
        </mesh>
      </group>
      {/* Left */}
      <group position={[-half, 0, 0]} rotation={[0, 0, angle]}>
        <mesh position={[0, half, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[s, s]} />
          <meshStandardMaterial {...matProps} color="#38bdf8" side={2} />
        </mesh>
      </group>
      {/* Right */}
      <group position={[half, 0, 0]} rotation={[0, 0, -angle]}>
        <mesh position={[0, half, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[s, s]} />
          <meshStandardMaterial {...matProps} color="#38bdf8" side={2} />
        </mesh>
      </group>
    </group>
  );
};

const MiniWavePreview: React.FC<{ freq: number; amp: number }> = ({ freq, amp }) => {
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * 280;
      const t = (i / 120) * Math.PI * 2 * freq;
      const y = 45 - Math.sin(t) * amp * 32;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [freq, amp]);

  return (
    <svg viewBox="0 0 280 90" className="w-full h-24">
      <line x1="0" y1="45" x2="280" y2="45" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
      <path d={path} fill="none" stroke="url(#dashWave)" strokeWidth="2.6" strokeLinecap="round" />
      <defs>
        <linearGradient id="dashWave" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const LAB_CARDS: { id: ModuleId; title: string; desc: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { id: 'geometry3d', title: '3D Geometry & Nets', desc: '19 solids with animated Open, Unfold, Fold & Explode.', icon: Box, color: 'text-cyan-300 bg-cyan-500/15' },
  { id: 'geometry2d', title: '2D Geometry Lab', desc: '35+ interactive shapes, angles, draggable vertices & formulas.', icon: Shapes, color: 'text-sky-300 bg-sky-500/15' },
  { id: 'trigonometry', title: 'Trigonometry Lab', desc: 'Dynamic right triangle, unit circle & 6 live trig graphs.', icon: Compass, color: 'text-indigo-300 bg-indigo-500/15' },
  { id: 'graphing', title: 'Graphing Calculator', desc: 'Cartesian, polar, parametric, inequalities, roots & area.', icon: LineChart, color: 'text-emerald-300 bg-emerald-500/15' },
  { id: 'matrix', title: 'Matrix Lab', desc: 'All matrix ops, RREF steps & 2×2 geometric transforms.', icon: Grid3X3, color: 'text-violet-300 bg-violet-500/15' },
  { id: 'algebra', title: 'Algebra Lab', desc: 'Interactive (a+b)² area tiles, quadratics, logs & series.', icon: Variable, color: 'text-amber-300 bg-amber-500/15' },
  { id: 'numbers', title: 'Number System', desc: 'Number line, primes, HCF/LCM steps, fractions & powers.', icon: Hash, color: 'text-teal-300 bg-teal-500/15' },
  { id: 'statistics', title: 'Statistics & Prob.', desc: 'Charts, histograms, SD, permutations, trees & simulators.', icon: BarChart3, color: 'text-pink-300 bg-pink-500/15' },
  { id: 'calculus', title: 'Calculus Lab', desc: 'Limits, tangent derivatives, Riemann sums & ODE slope fields.', icon: InfinityIcon, color: 'text-cyan-300 bg-cyan-500/15' },
  { id: 'constructor', title: 'Construction Board', desc: 'Virtual compass & straightedge with undo/redo/export.', icon: Ruler, color: 'text-sky-300 bg-sky-500/15' },
  { id: 'formulas', title: 'Formula Library', desc: 'Searchable encyclopedia with live built-in calculators.', icon: BookMarked, color: 'text-indigo-300 bg-indigo-500/15' },
  { id: 'tutor', title: 'AI Math Tutor', desc: 'Step-by-step explanations, hints & practice problem generator.', icon: Bot, color: 'text-violet-300 bg-violet-500/15' },
];

export const DashboardModule: React.FC = () => {
  const { setActiveModule, selectedGrade, setSelectedGrade, completedTopics, quizHistory, xp } = useApp();
  const [previewOpen, setPreviewOpen] = useState(0.35);
  const [waveFreq, setWaveFreq] = useState(2);

  const avgQuiz = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    return Math.round(quizHistory.reduce((acc, q) => acc + q.percentage, 0) / quizHistory.length);
  }, [quizHistory]);

  return (
    <div className="space-y-6">
      {/* Hero Section with live interactive 3D cube */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <GlassCard className="xl:col-span-7 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Digital Mathematics Laboratory
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.1]">
              MATHVERSE 3D
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Explore Mathematics. Visualize Everything. Learn Without Limits. Rotate real 3D solids, unfold geometric nets, plot curves, manipulate matrices, and master concepts from Grade 1 to University.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                id="hero-open-3d"
                onClick={() => setActiveModule('geometry3d')}
                className="mv-btn-primary"
              >
                <Box className="w-4 h-4" /> Open 3D Geometry Lab
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('curriculum')}
                className="mv-btn-ghost"
              >
                <GraduationCap className="w-4 h-4" /> Grade-wise Pathways
              </button>
              <button
                type="button"
                onClick={() => setActiveModule('quiz')}
                className="mv-btn-ghost"
              >
                <Trophy className="w-4 h-4" /> Take a Quiz
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-700/35">
            <div>
              <div className="text-xl font-display font-bold text-white">{completedTopics.length}/{CURRICULUM_TOPICS.length}</div>
              <div className="text-xs text-slate-400">Topics Mastered</div>
            </div>
            <div>
              <div className="text-xl font-display font-bold text-cyan-300">{xp}</div>
              <div className="text-xs text-slate-400">Explorer XP</div>
            </div>
            <div>
              <div className="text-xl font-display font-bold text-white">{quizHistory.length}</div>
              <div className="text-xs text-slate-400">Quizzes Taken</div>
            </div>
            <div>
              <div className="text-xl font-display font-bold text-emerald-300">{avgQuiz}%</div>
              <div className="text-xs text-slate-400">Quiz Accuracy</div>
            </div>
          </div>
        </GlassCard>

        {/* Live Interactive 3D Cube Preview */}
        <GlassCard className="xl:col-span-5 flex flex-col justify-between p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">Live 3D Preview</div>
              <div className="text-sm font-semibold text-white">Interactive Unfolding Cube</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('geometry3d')}
              className="text-xs text-sky-300 hover:text-cyan-200 flex items-center gap-1"
            >
              Full Lab <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-56 sm:h-64 rounded-xl bg-space-950/75 border border-slate-700/35 overflow-hidden relative">
            <ErrorBoundary fallbackTitle="3D Preview Unavailable">
              <Canvas camera={{ position: [2.6, 2.2, 2.8], fov: 42 }}>
                <ambientLight intensity={0.75} />
                <directionalLight position={[4, 6, 4]} intensity={1.1} />
                <pointLight position={[-4, -2, -4]} intensity={0.45} color="#22d3ee" />
                <MiniUnfoldingCube openAmount={previewOpen} />
                <OrbitControls enableZoom={false} enablePan={false} />
              </Canvas>
            </ErrorBoundary>
            <div className="absolute bottom-2 left-3 text-[10px] text-slate-400 pointer-events-none">
              Drag to orbit 360°
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Fold ↔ Unfold Net</span>
              <span className="font-mono text-cyan-300">{Math.round(previewOpen * 100)}%</span>
            </div>
            <input
              type="range"
              className="mv-slider"
              min={0}
              max={1}
              step={0.01}
              value={previewOpen}
              onChange={(e) => setPreviewOpen(parseFloat(e.target.value))}
            />
          </div>
        </GlassCard>
      </div>

      {/* Grade Pathway Selector */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">Choose Your Grade Pathway</h2>
          <button
            type="button"
            onClick={() => setActiveModule('curriculum')}
            className="text-xs text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
          >
            View full curriculum <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {GRADE_BANDS.map((band) => {
            const active = selectedGrade === band.id;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => {
                  setSelectedGrade(band.id);
                  setActiveModule('curriculum');
                }}
                className={`text-left rounded-2xl p-3.5 transition-all border ${
                  active
                    ? 'bg-sky-500/15 border-cyan-400/50 shadow-lg shadow-sky-500/10'
                    : 'bg-space-900/65 border-slate-700/35 hover:border-slate-500/60 hover:bg-space-850/80'
                }`}
              >
                <div className={`text-[11px] font-bold uppercase tracking-wider bg-gradient-to-r ${band.accent} bg-clip-text text-transparent`}>
                  {band.label}
                </div>
                <div className="font-display text-sm font-semibold text-white mt-1 leading-snug">
                  {band.title.replace(' Mathematics', '')}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{band.description}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Laboratories Grid */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">Interactive Laboratories & Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {LAB_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveModule(card.id)}
                className="mv-panel-soft group rounded-2xl p-4 text-left hover:border-cyan-400/40 hover:bg-space-800/70 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="font-display font-semibold text-sm text-white mt-3">{card.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{card.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Trig Preview + Contact Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassCard className="lg:col-span-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">Live Wave Preview</div>
              <div className="text-sm font-semibold text-white font-mono">y = sin({waveFreq}x)</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('trigonometry')}
              className="text-xs text-sky-300 hover:text-cyan-200 flex items-center gap-1"
            >
              Open Trig Lab <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <MiniWavePreview freq={waveFreq} amp={1} />
          <div className="mt-2">
            <input
              type="range"
              className="mv-slider"
              min={0.5}
              max={6}
              step={0.5}
              value={waveFreq}
              onChange={(e) => setWaveFreq(parseFloat(e.target.value))}
            />
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">Need Help Learning?</div>
            <h3 className="font-display text-lg font-bold text-white">Direct WhatsApp Support</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Have questions about any topic, formula, or feature? Reach out directly on WhatsApp for quick mathematics assistance.
            </p>
            <div className="font-mono text-base font-semibold text-emerald-300 pt-1">{WHATSAPP_NUMBER}</div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-slate-700/35">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" /> Chat on WhatsApp
            </a>
            <span className="text-[11px] font-medium text-slate-400">{CREATOR_CREDIT}</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
