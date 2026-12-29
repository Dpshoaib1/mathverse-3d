import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { gcdWithSteps, getDivisors, isPrime, lcm, primeFactors } from '../utils/mathEngine';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

export const NumberSystemModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [tab, setTab] = useState<'line' | 'primes' | 'fractions' | 'hcf'>('fractions');
  const [numVal, setNumVal] = useState(-3);
  const [inspectN, setInspectN] = useState(36);
  const [numA, setNumA] = useState(24);
  const [numB, setNumB] = useState(36);
  const [fracNum, setFracNum] = useState(3);
  const [fracDen, setFracDen] = useState(8);
  const [fracNum2, setFracNum2] = useState(1);
  const [fracDen2, setFracDen2] = useState(2);

  const f1 = fracNum / fracDen;
  const f2 = fracNum2 / fracDen2;
  const factors = useMemo(() => primeFactors(inspectN), [inspectN]);
  const divisors = useMemo(() => getDivisors(inspectN), [inspectN]);
  const hcfData = useMemo(() => gcdWithSteps(numA, numB), [numA, numB]);
  const lcmVal = useMemo(() => lcm(numA, numB), [numA, numB]);

  const drawPie = (num: number, den: number, color: string) => {
    const r = 64;
    const clamped = Math.min(den, Math.max(0, num));
    return (
      <svg viewBox="-80 -80 160 160" className="w-36 h-36 mx-auto">
        {Array.from({ length: den }).map((_, i) => {
          const a0 = (i * 2 * Math.PI) / den - Math.PI / 2;
          const a1 = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
          const x0 = r * Math.cos(a0), y0 = r * Math.sin(a0);
          const x1 = r * Math.cos(a1), y1 = r * Math.sin(a1);
          const d = `M 0 0 L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
          return (
            <path
              key={i}
              d={den === 1 ? undefined : d}
              fill={i < clamped ? color : 'rgba(15,23,42,0.85)'}
              stroke="#0f172a"
              strokeWidth="2"
            />
          );
        })}
        {den === 1 && <circle cx="0" cy="0" r={r} fill={clamped > 0 ? color : 'rgba(15,23,42,0.85)'} />}
        <circle cx="0" cy="0" r={r} fill="none" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
      </svg>
    );
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Arithmetic · Number Theory · Visual Fractions"
        title="Number Systems & Arithmetic Lab"
        subtitle="Explore number classifications, prime sieve, Euclidean HCF/LCM steps, visual fraction circles, percentages, and scientific notation."
        mode={mode}
        onModeChange={setMode}
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'fractions', label: 'Fractions, Decimals & %' },
          { id: 'line', label: 'Number Line & Sets' },
          { id: 'primes', label: 'Primes & Factorizer' },
          { id: 'hcf', label: 'HCF / LCM & Sci. Notation' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${tab === t.id ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200' : 'bg-space-900/65 border-slate-700/35 text-slate-400'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'fractions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard className="space-y-4">
            <h3 className="font-display font-bold text-white">Fraction Circle A</h3>
            {drawPie(fracNum, fracDen, '#22d3ee')}
            <ControlSlider label="Numerator" value={fracNum} min={0} max={fracDen} step={1} onChange={setFracNum} />
            <ControlSlider label="Denominator" value={fracDen} min={1} max={12} step={1} onChange={(v) => { setFracDen(v); setFracNum((n) => Math.min(n, v)); }} />
            <div className="mv-formula text-xs text-center">
              {fracNum}/{fracDen} = {formatNum(f1, 4)} = {formatNum(f1 * 100, 1)}%
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h3 className="font-display font-bold text-white">Fraction Circle B & Comparison</h3>
            {drawPie(fracNum2, fracDen2, '#a78bfa')}
            <ControlSlider label="Numerator" value={fracNum2} min={0} max={fracDen2} step={1} onChange={setFracNum2} />
            <ControlSlider label="Denominator" value={fracDen2} min={1} max={12} step={1} onChange={(v) => { setFracDen2(v); setFracNum2((n) => Math.min(n, v)); }} />
            <div className="mv-formula text-xs text-center">
              {fracNum}/{fracDen}{' '}
              <strong className="text-emerald-300 text-sm mx-1">
                {Math.abs(f1 - f2) < 1e-6 ? '=' : f1 > f2 ? '>' : '<'}
              </strong>{' '}
              {fracNum2}/{fracDen2} &nbsp;({formatNum(f2 * 100, 1)}%)
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'line' && (
        <GlassCard className="space-y-5">
          <ControlSlider label="Inspect Integer / Real Value" value={numVal} min={-10} max={10} step={0.5} onChange={setNumVal} />
          <svg viewBox="0 0 600 90" className="w-full rounded-xl bg-space-950 border border-slate-700/40">
            <line x1="30" y1="45" x2="570" y2="45" stroke="#475569" strokeWidth="2.5" />
            {Array.from({ length: 21 }).map((_, i) => {
              const v = i - 10;
              const x = 30 + (i / 20) * 540;
              return (
                <g key={v}>
                  <line x1={x} y1="38" x2={x} y2="52" stroke={v === 0 ? '#22d3ee' : '#64748b'} strokeWidth={v === 0 ? 2.5 : 1.2} />
                  {v % 2 === 0 && <text x={x} y="70" textAnchor="middle" fill="#94a3b8" fontSize="11">{v}</text>}
                </g>
              );
            })}
            <circle cx={30 + ((numVal + 10) / 20) * 540} cy="45" r="8" fill="#22d3ee" stroke="#fff" strokeWidth="2" />
          </svg>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs text-center">
            {[
              { name: 'Natural (ℕ)', ok: Number.isInteger(numVal) && numVal >= 1 },
              { name: 'Whole (𝕎)', ok: Number.isInteger(numVal) && numVal >= 0 },
              { name: 'Integer (ℤ)', ok: Number.isInteger(numVal) },
              { name: 'Rational (ℚ)', ok: true },
              { name: 'Real (ℝ)', ok: true },
            ].map((s) => (
              <div key={s.name} className={`rounded-xl p-3 border ${s.ok ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200' : 'bg-space-950/60 border-slate-700/35 text-slate-500'}`}>
                <div className="font-semibold">{s.name}</div>
                <div className="text-[10px] mt-0.5">{s.ok ? 'Included ✓' : 'Not included'}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 'primes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-7">
            <h3 className="font-display font-bold text-white mb-3">Prime Sieve (1 – 60)</h3>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 60 }).map((_, i) => {
                const n = i + 1;
                const prime = isPrime(n);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setInspectN(n)}
                    className={`py-1.5 rounded-lg font-mono text-xs border transition-all ${
                      inspectN === n
                        ? 'ring-2 ring-white '
                        : ''
                    }${prime ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-200 font-bold' : 'bg-space-950/70 border-slate-800 text-slate-500'}`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </GlassCard>
          <GlassCard className="lg:col-span-5 space-y-3">
            <div className="font-display text-2xl font-bold text-white">n = {inspectN}</div>
            <div className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${isPrime(inspectN) ? 'bg-cyan-500/20 text-cyan-200' : 'bg-violet-500/20 text-violet-200'}`}>
              {inspectN < 2 ? 'Neither Prime nor Composite' : isPrime(inspectN) ? 'Prime Number' : 'Composite Number'}
            </div>
            <div className="mv-formula text-xs">Prime Factorization: {factors.length ? factors.join(' × ') : inspectN}</div>
            <div className="mv-formula text-xs">All Factors: {divisors.join(', ') || 'None'}</div>
          </GlassCard>
        </div>
      )}

      {tab === 'hcf' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard className="space-y-4">
            <h3 className="font-display font-bold text-white">HCF (GCD) & LCM Calculator</h3>
            <div className="grid grid-cols-2 gap-3">
              <ControlSlider label="Number A" value={numA} min={2} max={120} step={1} onChange={setNumA} />
              <ControlSlider label="Number B" value={numB} min={2} max={120} step={1} onChange={setNumB} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="mv-formula"><div className="text-[10px] text-slate-400">HCF / GCD</div><div className="text-xl font-bold text-cyan-300">{hcfData.gcd}</div></div>
              <div className="mv-formula"><div className="text-[10px] text-slate-400">LCM</div><div className="text-xl font-bold text-emerald-300">{lcmVal}</div></div>
            </div>
            <div className="space-y-1 text-xs font-mono text-slate-300">
              <div className="text-indigo-300 font-semibold">Euclidean Algorithm Steps:</div>
              {hcfData.steps.map((s, i) => <div key={i}>{i + 1}. {s}</div>)}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h3 className="font-display font-bold text-white">Scientific Notation & Powers</h3>
            <div className="mv-formula text-sm">
              {numA * numB} = <strong className="text-cyan-300">{(numA * numB).toExponential(3)}</strong>
            </div>
            <div className="mv-formula text-sm">
              Ratio A : B = <strong className="text-violet-300">{numA / hcfData.gcd} : {numB / hcfData.gcd}</strong>
            </div>
            <div className="mv-formula text-sm">
              √{numA} = {formatNum(Math.sqrt(numA), 4)} · {numA}² = {numA * numA}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
