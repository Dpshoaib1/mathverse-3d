import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type AlgTab = 'identities' | 'quadratic' | 'linear' | 'logs' | 'sequences';

export const AlgebraModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [tab, setTab] = useState<AlgTab>('identities');

  // Area model
  const [valA, setValA] = useState(5);
  const [valB, setValB] = useState(3);
  const [identity, setIdentity] = useState<'sum' | 'diff' | 'dos'>('sum');

  // Quadratic
  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-3);
  const [qc, setQc] = useState(-4);

  // Simultaneous linear: a1*x + b1*y = c1, a2*x + b2*y = c2
  const [l1, setL1] = useState({ a: 2, b: 1, c: 7 });
  const [l2, setL2] = useState({ a: 1, b: -1, c: 2 });

  // Logs & exponents
  const [base, setBase] = useState(2);
  const [exp, setExp] = useState(4);

  // Sequences
  const [seqType, setSeqType] = useState<'ap' | 'gp'>('ap');
  const [sFirst, setSFirst] = useState(3);
  const [sStep, setSStep] = useState(4);
  const [sCount, setSCount] = useState(8);

  const quadInfo = useMemo(() => {
    if (Math.abs(qa) < 1e-9) return { disc: NaN, roots: 'Not quadratic (a = 0)', vx: 0, vy: 0 };
    const disc = qb * qb - 4 * qa * qc;
    const vx = -qb / (2 * qa);
    const vy = qa * vx * vx + qb * vx + qc;
    let roots = '';
    if (disc > 0) {
      const r1 = (-qb + Math.sqrt(disc)) / (2 * qa);
      const r2 = (-qb - Math.sqrt(disc)) / (2 * qa);
      roots = `x₁ = ${formatNum(r1)},  x₂ = ${formatNum(r2)}`;
    } else if (Math.abs(disc) < 1e-9) {
      roots = `Double root: x = ${formatNum(vx)}`;
    } else {
      const real = -qb / (2 * qa);
      const imag = Math.sqrt(-disc) / (2 * qa);
      roots = `Complex: ${formatNum(real)} ± ${formatNum(Math.abs(imag))}i`;
    }
    return { disc, roots, vx, vy };
  }, [qa, qb, qc]);

  const quadPath = useMemo(() => {
    if (Math.abs(qa) < 1e-9) return '';
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = -8 + (i / 160) * 16;
      const y = qa * x * x + qb * x + qc;
      const px = ((x + 8) / 16) * 400;
      const py = 120 - y * 10;
      if (py > -40 && py < 280) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [qa, qb, qc]);

  const simSol = useMemo(() => {
    const det = l1.a * l2.b - l2.a * l1.b;
    if (Math.abs(det) < 1e-9) return null;
    return {
      x: (l1.c * l2.b - l2.c * l1.b) / det,
      y: (l1.a * l2.c - l2.a * l1.c) / det,
      det,
    };
  }, [l1, l2]);

  const seqTerms = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < sCount; i++) {
      arr.push(seqType === 'ap' ? sFirst + i * sStep : sFirst * Math.pow(sStep === 0 ? 1 : sStep, i));
    }
    const sum = arr.reduce((a, b) => a + b, 0);
    return { arr, sum };
  }, [seqType, sFirst, sStep, sCount]);

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Area Models · Equation Solvers · Series"
        title="Algebra Visualization Lab"
        subtitle="See algebraic identities come alive as geometric squares, solve quadratic & simultaneous systems, and explore logs & sequences."
        mode={mode}
        onModeChange={setMode}
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'identities', label: 'Area Models & Identities' },
          { id: 'quadratic', label: 'Quadratic Solver' },
          { id: 'linear', label: 'Simultaneous Linear' },
          { id: 'logs', label: 'Exponents, Roots & Logs' },
          { id: 'sequences', label: 'Sequences & Series' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AlgTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${tab === t.id ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200' : 'bg-space-900/65 border-slate-700/35 text-slate-400 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'identities' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7 flex flex-col space-y-3">
            <div className="flex flex-wrap gap-2">
              {([
                ['sum', '(a + b)²'],
                ['diff', '(a − b)²'],
                ['dos', 'a² − b²'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIdentity(id)}
                  className={`px-3 py-1 rounded-lg font-mono text-xs border ${identity === id ? 'bg-cyan-500 text-space-950 font-bold border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {(() => {
              const total = 240;
              const aSize = identity === 'sum' ? (valA / (valA + valB)) * total : total;
              const bSize = identity === 'sum' ? (valB / (valA + valB)) * total : (Math.min(valB, valA - 0.5) / valA) * total;
              const ox = 110;
              const oy = 30;
              return (
                <svg viewBox="0 0 460 300" className="w-full rounded-xl bg-space-950 border border-slate-700/40">
                  {identity === 'sum' && (
                    <>
                      <rect x={ox} y={oy} width={aSize} height={aSize} fill="rgba(34,211,238,0.35)" stroke="#22d3ee" strokeWidth="2" />
                      <rect x={ox + aSize} y={oy} width={bSize} height={aSize} fill="rgba(167,139,250,0.35)" stroke="#a78bfa" strokeWidth="2" />
                      <rect x={ox} y={oy + aSize} width={aSize} height={bSize} fill="rgba(167,139,250,0.35)" stroke="#a78bfa" strokeWidth="2" />
                      <rect x={ox + aSize} y={oy + aSize} width={bSize} height={bSize} fill="rgba(52,211,153,0.35)" stroke="#34d399" strokeWidth="2" />
                      <text x={ox + aSize / 2} y={oy + aSize / 2 + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="600">a² = {valA * valA}</text>
                      <text x={ox + aSize + bSize / 2} y={oy + aSize / 2 + 5} textAnchor="middle" fill="#e9d5ff" fontSize="11">ab = {valA * valB}</text>
                      <text x={ox + aSize / 2} y={oy + aSize + bSize / 2 + 4} textAnchor="middle" fill="#e9d5ff" fontSize="11">ab = {valA * valB}</text>
                      <text x={ox + aSize + bSize / 2} y={oy + aSize + bSize / 2 + 4} textAnchor="middle" fill="#a7f3d0" fontSize="11">b²={valB * valB}</text>
                    </>
                  )}
                  {identity === 'diff' && (
                    <>
                      <rect x={ox} y={oy} width={total} height={total} fill="rgba(34,211,238,0.12)" stroke="#22d3ee" strokeWidth="2" />
                      <rect x={ox} y={oy} width={total - bSize} height={total - bSize} fill="rgba(52,211,153,0.32)" stroke="#34d399" strokeWidth="2.4" />
                      <rect x={ox + total - bSize} y={oy} width={bSize} height={total} fill="rgba(244,63,94,0.22)" stroke="#f43f5e" strokeDasharray="4 3" />
                      <rect x={ox} y={oy + total - bSize} width={total - bSize} height={bSize} fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeDasharray="4 3" />
                      <text x={ox + (total - bSize) / 2} y={oy + (total - bSize) / 2 + 4} textAnchor="middle" fill="#fff" fontSize="13">(a−b)² = {(valA - Math.min(valB, valA - 0.5)) ** 2}</text>
                    </>
                  )}
                  {identity === 'dos' && (
                    <>
                      <rect x={ox} y={oy} width={total} height={total} fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2" />
                      <rect x={ox + total - bSize} y={oy + total - bSize} width={bSize} height={bSize} fill="#040814" stroke="#f43f5e" strokeWidth="2.2" strokeDasharray="4 3" />
                      <text x={ox + total / 2 - 20} y={oy + total / 2 - 20} textAnchor="middle" fill="#fff" fontSize="13">a² − b² = {valA * valA - Math.min(valB, valA - 0.5) ** 2}</text>
                      <text x={ox + total - bSize / 2} y={oy + total - bSize / 2 + 4} textAnchor="middle" fill="#fda4af" fontSize="10">Removed b²</text>
                    </>
                  )}
                </svg>
              );
            })()}
          </GlassCard>

          <GlassCard className="xl:col-span-5 space-y-4">
            <ControlSlider label="Length a" value={valA} min={2} max={10} step={1} onChange={setValA} />
            <ControlSlider label="Length b" value={valB} min={1} max={8} step={1} onChange={setValB} />
            <div className="mv-formula text-xs space-y-1.5">
              {identity === 'sum' && (
                <>
                  <div className="text-cyan-300 font-bold">(a + b)² = a² + 2ab + b²</div>
                  <div>({valA} + {valB})² = {valA * valA} + 2({valA})({valB}) + {valB * valB}</div>
                  <div className="text-emerald-300 font-bold">{(valA + valB) ** 2} = {valA * valA + 2 * valA * valB + valB * valB} ✓</div>
                </>
              )}
              {identity === 'diff' && (
                <>
                  <div className="text-cyan-300 font-bold">(a − b)² = a² − 2ab + b²</div>
                  <div>({valA} − {valB})² = {valA * valA} − {2 * valA * valB} + {valB * valB} = {(valA - valB) ** 2} ✓</div>
                </>
              )}
              {identity === 'dos' && (
                <>
                  <div className="text-cyan-300 font-bold">a² − b² = (a + b)(a − b)</div>
                  <div>{valA}² − {valB}² = ({valA + valB})({valA - valB}) = {valA * valA - valB * valB} ✓</div>
                </>
              )}
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'quadratic' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7 space-y-3">
            <div className="font-mono text-sm text-cyan-300">
              f(x) = {qa}x² {qb >= 0 ? '+' : '−'} {Math.abs(qb)}x {qc >= 0 ? '+' : '−'} {Math.abs(qc)}
            </div>
            <svg viewBox="0 0 400 240" className="w-full rounded-xl bg-space-950 border border-slate-700/40">
              <line x1="0" y1="120" x2="400" y2="120" stroke="rgba(148,163,184,0.35)" />
              <line x1="200" y1="0" x2="200" y2="240" stroke="rgba(148,163,184,0.35)" />
              {quadPath && <path d={quadPath} fill="none" stroke="#22d3ee" strokeWidth="2.6" />}
              {Number.isFinite(quadInfo.vx) && (
                <circle cx={((quadInfo.vx + 8) / 16) * 400} cy={120 - quadInfo.vy * 10} r="5" fill="#fbbf24" />
              )}
            </svg>
          </GlassCard>
          <GlassCard className="xl:col-span-5 space-y-4">
            <ControlSlider label="Coefficient a" value={qa} min={-4} max={4} step={0.5} onChange={setQa} />
            <ControlSlider label="Coefficient b" value={qb} min={-8} max={8} step={0.5} onChange={setQb} />
            <ControlSlider label="Constant c" value={qc} min={-8} max={8} step={0.5} onChange={setQc} />
            <div className="mv-formula text-xs space-y-1.5">
              <div>Discriminant Δ = b² − 4ac = <strong className="text-amber-300">{formatNum(quadInfo.disc)}</strong></div>
              <div>Vertex = <strong className="text-cyan-300">({formatNum(quadInfo.vx, 2)}, {formatNum(quadInfo.vy, 2)})</strong></div>
              <div className="text-emerald-300 font-semibold">{quadInfo.roots}</div>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'linear' && (
        <GlassCard className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-4">
            <h3 className="font-display text-base font-bold text-white">System of 2 Linear Equations</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <input type="number" className="mv-input w-16 font-mono text-center" value={l1.a} onChange={(e) => setL1({ ...l1, a: +e.target.value || 0 })} /> x +
                <input type="number" className="mv-input w-16 font-mono text-center" value={l1.b} onChange={(e) => setL1({ ...l1, b: +e.target.value || 0 })} /> y =
                <input type="number" className="mv-input w-16 font-mono text-center" value={l1.c} onChange={(e) => setL1({ ...l1, c: +e.target.value || 0 })} />
              </div>
              <div className="flex items-center gap-2">
                <input type="number" className="mv-input w-16 font-mono text-center" value={l2.a} onChange={(e) => setL2({ ...l2, a: +e.target.value || 0 })} /> x +
                <input type="number" className="mv-input w-16 font-mono text-center" value={l2.b} onChange={(e) => setL2({ ...l2, b: +e.target.value || 0 })} /> y =
                <input type="number" className="mv-input w-16 font-mono text-center" value={l2.c} onChange={(e) => setL2({ ...l2, c: +e.target.value || 0 })} />
              </div>
            </div>
            <div className="mv-formula text-xs">
              {simSol ? (
                <span>Unique Solution (Cramer’s Rule): <strong className="text-emerald-300">x = {formatNum(simSol.x, 3)}, y = {formatNum(simSol.y, 3)}</strong> (det = {formatNum(simSol.det)})</span>
              ) : (
                <span className="text-rose-300">No unique solution (lines are parallel or identical, det = 0).</span>
              )}
            </div>
          </div>
          <svg viewBox="-120 -120 240 240" className="w-full h-60 rounded-xl bg-space-950 border border-slate-700/40">
            <line x1="-120" y1="0" x2="120" y2="0" stroke="rgba(148,163,184,0.3)" />
            <line x1="0" y1="-120" x2="0" y2="120" stroke="rgba(148,163,184,0.3)" />
            {[l1, l2].map((ln, idx) => {
              if (Math.abs(ln.b) < 1e-6) return null;
              const yA = (ln.c - ln.a * -10) / ln.b;
              const yB = (ln.c - ln.a * 10) / ln.b;
              return <line key={idx} x1={-100} y1={-yA * 10} x2={100} y2={-yB * 10} stroke={idx === 0 ? '#22d3ee' : '#a78bfa'} strokeWidth="2.5" />;
            })}
            {simSol && <circle cx={simSol.x * 10} cy={-simSol.y * 10} r="5" fill="#34d399" stroke="#fff" strokeWidth="1.5" />}
          </svg>
        </GlassCard>
      )}

      {tab === 'logs' && (
        <GlassCard className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <ControlSlider label="Base (b)" value={base} min={2} max={10} step={1} onChange={setBase} />
            <ControlSlider label="Exponent (x)" value={exp} min={-3} max={6} step={0.5} onChange={setExp} />
          </div>
          <div className="space-y-3">
            <div className="mv-formula text-sm">
              Power: <strong className="text-cyan-300">{base}^{exp} = {formatNum(Math.pow(base, exp), 4)}</strong>
            </div>
            <div className="mv-formula text-sm">
              Logarithm: <strong className="text-violet-300">log_{base}({formatNum(Math.pow(base, exp), 3)}) = {exp}</strong>
            </div>
            <div className="mv-formula text-sm">
              Radical: <strong className="text-emerald-300">√{base} = {formatNum(Math.sqrt(base), 4)}</strong> · ∛{base} = {formatNum(Math.cbrt(base), 4)}
            </div>
          </div>
        </GlassCard>
      )}

      {tab === 'sequences' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSeqType('ap')} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${seqType === 'ap' ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}>Arithmetic (AP)</button>
            <button type="button" onClick={() => setSeqType('gp')} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${seqType === 'gp' ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}>Geometric (GP)</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ControlSlider label="First Term (a₁)" value={sFirst} min={1} max={15} step={1} onChange={setSFirst} />
            <ControlSlider label={seqType === 'ap' ? 'Common Diff (d)' : 'Common Ratio (r)'} value={sStep} min={seqType === 'ap' ? -5 : 1} max={seqType === 'ap' ? 10 : 3} step={seqType === 'ap' ? 1 : 0.5} onChange={setSStep} />
            <ControlSlider label="Terms (n)" value={sCount} min={3} max={12} step={1} onChange={setSCount} />
          </div>
          <div className="flex flex-wrap gap-2">
            {seqTerms.arr.map((t, i) => (
              <div key={i} className="px-3 py-2 rounded-xl bg-space-950 border border-cyan-500/20 font-mono text-xs">
                <span className="text-slate-500 mr-1">a{i + 1}:</span>
                <span className="text-cyan-300 font-semibold">{formatNum(t, 2)}</span>
              </div>
            ))}
          </div>
          <div className="mv-formula text-xs">
            Partial Sum S_{sCount} = <strong className="text-emerald-300">{formatNum(seqTerms.sum, 3)}</strong>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
