import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import {
  compileExpression,
  numericalDerivative,
  numericalSecondDerivative,
  riemannSum,
  symbolicDerivative,
} from '../utils/mathEngine';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type CalcTab = 'derivative' | 'integral' | 'limits' | 'ode';

export const CalculusModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [tab, setTab] = useState<CalcTab>('derivative');
  const [expr, setExpr] = useState('0.25 * x^3 - x');
  const [x0, setX0] = useState(1.2);

  // Integral controls
  const [a, setA] = useState(-2);
  const [b, setB] = useState(2);
  const [nRects, setNRects] = useState(12);
  const [method, setMethod] = useState<'left' | 'right' | 'midpoint' | 'trapezoid'>('midpoint');

  // ODE
  const [odeKind, setOdeKind] = useState<'circle' | 'exp' | 'sin'>('circle');

  const { fn, error } = useMemo(() => compileExpression(expr), [expr]);
  const symDeriv = useMemo(() => symbolicDerivative(expr), [expr]);

  const xMin = -4;
  const xMax = 4;
  const yMin = -4;
  const yMax = 4;
  const W = 520;
  const H = 290;
  const toPx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const toPy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

  const curvePath = useMemo(() => {
    if (!fn) return '';
    let d = '';
    for (let i = 0; i <= 220; i++) {
      const x = xMin + (i / 220) * (xMax - xMin);
      const y = fn({ x });
      if (!Number.isFinite(y) || Math.abs(y) > 20) continue;
      d += d ? ` L ${toPx(x).toFixed(1)} ${toPy(y).toFixed(1)}` : `M ${toPx(x).toFixed(1)} ${toPy(y).toFixed(1)}`;
    }
    return d;
  }, [fn]);

  const yAtX0 = fn ? fn({ x: x0 }) : NaN;
  const d1 = fn ? numericalDerivative(fn, x0) : NaN;
  const d2 = fn ? numericalSecondDerivative(fn, x0) : NaN;
  const riemann = useMemo(
    () => (fn ? riemannSum(fn, Math.min(a, b), Math.max(a, b), nRects, method) : { total: 0, rects: [] }),
    [fn, a, b, nRects, method]
  );

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Symbolic + Numerical · Visual FTC"
        title="Calculus Visualization Lab"
        subtitle="Explore tangent slopes & concavity, animated Riemann sums, numerical limits, and differential equation slope fields."
        mode={mode}
        onModeChange={setMode}
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'derivative', label: 'Derivatives & Tangent' },
          { id: 'integral', label: 'Riemann Sums & Integrals' },
          { id: 'limits', label: 'Limits & Continuity' },
          { id: 'ode', label: 'ODE Slope Fields' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as CalcTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${tab === t.id ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200' : 'bg-space-900/65 border-slate-700/35 text-slate-400'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== 'ode' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">f(x) =</span>
          <input value={expr} onChange={(e) => setExpr(e.target.value)} className="mv-input font-mono text-xs max-w-xs" />
          {['0.25 * x^3 - x', 'sin(x) * 2', 'x^2 / 2 - 1', 'exp(-x^2) * 3'].map((p) => (
            <button key={p} type="button" onClick={() => setExpr(p)} className="px-2 py-1 rounded-lg bg-space-900 border border-slate-700/40 font-mono text-[10px] text-slate-300 hover:border-cyan-400">
              {p}
            </button>
          ))}
          {error && <span className="text-xs text-rose-400">{error}</span>}
        </div>
      )}

      {tab === 'derivative' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-8">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-space-950 border border-slate-700/40">
              <line x1="0" y1={toPy(0)} x2={W} y2={toPy(0)} stroke="rgba(148,163,184,0.35)" />
              <line x1={toPx(0)} y1="0" x2={toPx(0)} y2={H} stroke="rgba(148,163,184,0.35)" />
              {curvePath && <path d={curvePath} fill="none" stroke="#22d3ee" strokeWidth="2.6" />}
              {Number.isFinite(yAtX0) && Number.isFinite(d1) && (
                <>
                  <line x1={toPx(xMin)} y1={toPy(yAtX0 + d1 * (xMin - x0))} x2={toPx(xMax)} y2={toPy(yAtX0 + d1 * (xMax - x0))} stroke="#34d399" strokeWidth="2.2" />
                  <circle cx={toPx(x0)} cy={toPy(yAtX0)} r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.5" />
                </>
              )}
            </svg>
          </GlassCard>
          <GlassCard className="xl:col-span-4 space-y-4">
            <ControlSlider label="Tangent Point (x₀)" value={x0} min={-3.5} max={3.5} step={0.1} onChange={setX0} />
            {symDeriv && (
              <div className="mv-formula text-xs">
                <div className="text-[10px] text-slate-400">Symbolic f′(x)</div>
                <div className="text-cyan-300 mt-0.5 break-all">{symDeriv}</div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="mv-formula"><div className="text-[10px] text-slate-400">f(x₀)</div><div className="text-white font-bold">{formatNum(yAtX0, 3)}</div></div>
              <div className="mv-formula"><div className="text-[10px] text-emerald-300">f′(x₀) Slope</div><div className="text-emerald-300 font-bold">{formatNum(d1, 3)}</div></div>
              <div className="mv-formula col-span-2"><div className="text-[10px] text-violet-300">f″(x₀) Concavity</div><div className="text-violet-300 font-bold">{formatNum(d2, 3)} ({d2 > 0.01 ? 'Concave Up ∪' : d2 < -0.01 ? 'Concave Down ∩' : 'Inflection'})</div></div>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'integral' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-8">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-space-950 border border-slate-700/40">
              <line x1="0" y1={toPy(0)} x2={W} y2={toPy(0)} stroke="rgba(148,163,184,0.35)" />
              <line x1={toPx(0)} y1="0" x2={toPx(0)} y2={H} stroke="rgba(148,163,184,0.35)" />
              {riemann.rects.map((r, i) => {
                const px0 = toPx(r.x0);
                const px1 = toPx(r.x1);
                if (method === 'trapezoid') {
                  return <polygon key={i} points={`${px0},${toPy(0)} ${px0},${toPy(r.y0)} ${px1},${toPy(r.y1)} ${px1},${toPy(0)}`} fill="rgba(167,139,250,0.32)" stroke="#a78bfa" strokeWidth="1" />;
                }
                const top = Math.min(toPy(0), toPy(r.h));
                const hh = Math.abs(toPy(r.h) - toPy(0));
                return <rect key={i} x={px0} y={top} width={Math.max(1, px1 - px0)} height={hh} fill={r.h >= 0 ? 'rgba(34,211,238,0.28)' : 'rgba(244,63,94,0.28)'} stroke={r.h >= 0 ? '#22d3ee' : '#f43f5e'} strokeWidth="0.9" />;
              })}
              {curvePath && <path d={curvePath} fill="none" stroke="#fff" strokeWidth="2.2" />}
            </svg>
          </GlassCard>
          <GlassCard className="xl:col-span-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(['left', 'right', 'midpoint', 'trapezoid'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMethod(m)} className={`px-2.5 py-1 rounded-lg text-xs capitalize border ${method === m ? 'bg-cyan-500 text-space-950 font-bold border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}>{m}</button>
              ))}
            </div>
            <ControlSlider label="Lower Limit (a)" value={a} min={-3.5} max={3} step={0.2} onChange={setA} />
            <ControlSlider label="Upper Limit (b)" value={b} min={-3} max={3.5} step={0.2} onChange={setB} />
            <ControlSlider label="Rectangles (n)" value={nRects} min={1} max={80} step={1} onChange={setNRects} />
            <div className="mv-formula text-sm text-center">
              <div className="text-[10px] text-slate-400">Riemann Approximation ∫ f(x) dx</div>
              <div className="text-xl font-bold text-emerald-300 mt-0.5">{formatNum(riemann.total, 4)}</div>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'limits' && (
        <GlassCard className="space-y-4">
          <ControlSlider label="Approach Point (x → c)" value={x0} min={-3} max={3} step={0.2} onChange={setX0} />
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center font-mono text-xs">
            {[-0.1, -0.01, -0.001, 0.001, 0.01, 0.1].map((delta) => (
              <div key={delta} className="mv-formula p-2">
                <div className="text-[10px] text-slate-400">{delta < 0 ? 'Left' : 'Right'} ({delta})</div>
                <div className="text-cyan-300 font-semibold mt-0.5">{fn ? formatNum(fn({ x: x0 + delta }), 4) : '—'}</div>
              </div>
            ))}
          </div>
          <div className="mv-formula text-xs">
            Estimated lim(x → {formatNum(x0, 2)}) f(x) ≈ <strong className="text-emerald-300">{fn ? formatNum((fn({ x: x0 - 1e-4 }) + fn({ x: x0 + 1e-4 })) / 2, 4) : '—'}</strong>
          </div>
        </GlassCard>
      )}

      {tab === 'ode' && (
        <GlassCard className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {([
              ['circle', 'dy/dx = −x / y'],
              ['exp', 'dy/dx = 0.6 · y'],
              ['sin', 'dy/dx = cos(x)'],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setOdeKind(id)} className={`px-3 py-1 rounded-lg font-mono text-xs border ${odeKind === id ? 'bg-cyan-500 text-space-950 font-bold border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}>
                {label}
              </button>
            ))}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-h-[320px] rounded-xl bg-space-950 border border-slate-700/40">
            <line x1="0" y1={toPy(0)} x2={W} y2={toPy(0)} stroke="rgba(148,163,184,0.3)" />
            <line x1={toPx(0)} y1="0" x2={toPx(0)} y2={H} stroke="rgba(148,163,184,0.3)" />
            {Array.from({ length: 15 }).map((_, xi) =>
              Array.from({ length: 11 }).map((__, yi) => {
                const x = -3.5 + xi * 0.5;
                const y = -2.5 + yi * 0.5;
                const slope = odeKind === 'circle' ? (Math.abs(y) < 0.05 ? 99 : -x / y) : odeKind === 'exp' ? 0.6 * y : Math.cos(x);
                const len = 0.17;
                const ang = Math.atan(slope);
                const dx = Math.cos(ang) * len;
                const dy = Math.sin(ang) * len;
                return (
                  <line
                    key={`${xi}-${yi}`}
                    x1={toPx(x - dx)}
                    y1={toPy(y - dy)}
                    x2={toPx(x + dx)}
                    y2={toPy(y + dy)}
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    opacity="0.8"
                  />
                );
              })
            )}
          </svg>
        </GlassCard>
      )}
    </div>
  );
};
