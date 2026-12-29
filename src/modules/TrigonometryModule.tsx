import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { degToRad, formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type TrigTab = 'triangle' | 'unit-circle' | 'graphs' | 'elevation' | 'reference';
type TrigFn = 'sin' | 'cos' | 'tan' | 'cot' | 'sec' | 'csc';

const STANDARD_ANGLES = [
  { deg: 0, rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: 30, rad: 'π/6', sin: '1/2', cos: '√3/2', tan: '1/√3' },
  { deg: 45, rad: 'π/4', sin: '√2/2', cos: '√2/2', tan: '1' },
  { deg: 60, rad: 'π/3', sin: '√3/2', cos: '1/2', tan: '√3' },
  { deg: 90, rad: 'π/2', sin: '1', cos: '0', tan: 'Undefined' },
  { deg: 180, rad: 'π', sin: '0', cos: '-1', tan: '0' },
  { deg: 270, rad: '3π/2', sin: '-1', cos: '0', tan: 'Undefined' },
  { deg: 360, rad: '2π', sin: '0', cos: '1', tan: '0' },
];

export const TrigonometryModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [tab, setTab] = useState<TrigTab>('triangle');
  const [thetaDeg, setThetaDeg] = useState(35);
  const [hyp, setHyp] = useState(10);

  // Wave plotter controls
  const [waveFn, setWaveFn] = useState<TrigFn>('sin');
  const [amp, setAmp] = useState(1.2);
  const [freq, setFreq] = useState(1);
  const [phase, setPhase] = useState(0);
  const [vShift, setVShift] = useState(0);

  // Elevation/depression
  const [dist, setDist] = useState(40);
  const [elevAngle, setElevAngle] = useState(38);

  const rad = degToRad(thetaDeg);
  const sinV = Math.sin(rad);
  const cosV = Math.cos(rad);
  const tanV = Math.abs(cosV) < 1e-6 ? NaN : sinV / cosV;
  const cscV = Math.abs(sinV) < 1e-6 ? NaN : 1 / sinV;
  const secV = Math.abs(cosV) < 1e-6 ? NaN : 1 / cosV;
  const cotV = Math.abs(sinV) < 1e-6 ? NaN : cosV / sinV;

  const opp = hyp * Math.abs(sinV);
  const adj = hyp * Math.abs(cosV);
  const quadrant =
    thetaDeg === 0 || thetaDeg === 90 || thetaDeg === 180 || thetaDeg === 270 || thetaDeg === 360
      ? 'Axis'
      : thetaDeg < 90
      ? 'Q I (+, +)'
      : thetaDeg < 180
      ? 'Q II (−, +)'
      : thetaDeg < 270
      ? 'Q III (−, −)'
      : 'Q IV (+, −)';

  const wavePath = useMemo(() => {
    const W = 560;
    const H = 260;
    const midY = H / 2;
    const scaleX = W / (4 * Math.PI);
    const scaleY = 48;
    const segments: string[] = [];
    let current = '';
    for (let i = 0; i <= 400; i++) {
      const xMath = (i / 400) * 4 * Math.PI - 2 * Math.PI;
      const arg = freq * xMath + phase;
      let yMath = 0;
      switch (waveFn) {
        case 'sin': yMath = Math.sin(arg); break;
        case 'cos': yMath = Math.cos(arg); break;
        case 'tan': yMath = Math.tan(arg); break;
        case 'cot': yMath = Math.abs(Math.sin(arg)) < 1e-4 ? NaN : Math.cos(arg) / Math.sin(arg); break;
        case 'sec': yMath = Math.abs(Math.cos(arg)) < 1e-4 ? NaN : 1 / Math.cos(arg); break;
        case 'csc': yMath = Math.abs(Math.sin(arg)) < 1e-4 ? NaN : 1 / Math.sin(arg); break;
      }
      yMath = amp * yMath + vShift;
      if (!Number.isFinite(yMath) || Math.abs(yMath) > 6) {
        if (current) { segments.push(current); current = ''; }
        continue;
      }
      const px = (xMath + 2 * Math.PI) * scaleX;
      const py = midY - yMath * scaleY;
      current += current ? ` L ${px.toFixed(1)} ${py.toFixed(1)}` : `M ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    if (current) segments.push(current);
    return segments;
  }, [waveFn, amp, freq, phase, vShift]);

  const towerHeight = dist * Math.tan(degToRad(Math.min(82, Math.max(5, elevAngle))));

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Dynamic Angles · Unit Circle · 6 Trig Waves"
        title="Trigonometry Visualization Lab"
        subtitle="Watch opposite, adjacent, hypotenuse, unit-circle projections, and wave graphs update instantaneously."
        mode={mode}
        onModeChange={setMode}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'triangle', label: 'Right Triangle' },
          { id: 'unit-circle', label: 'Unit Circle' },
          { id: 'graphs', label: 'Trig Graphs (6 Functions)' },
          { id: 'elevation', label: 'Heights & Distances' },
          { id: 'reference', label: 'Angles & Identities' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TrigTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
              tab === t.id
                ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-space-900/65 border-slate-700/35 text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === 'learn' && (
        <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="mv-formula">sin θ = Opposite / Hypotenuse<br />csc θ = 1 / sin θ</div>
          <div className="mv-formula">cos θ = Adjacent / Hypotenuse<br />sec θ = 1 / cos θ</div>
          <div className="mv-formula">tan θ = Opposite / Adjacent<br />cot θ = 1 / tan θ</div>
        </GlassCard>
      )}

      {tab === 'triangle' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7 flex flex-col">
            <h2 className="font-display text-lg font-bold text-white mb-2">Interactive Right-Angled Triangle</h2>
            <div className="flex-1 min-h-[300px] rounded-xl bg-space-950/85 border border-slate-700/40 flex items-center justify-center p-2">
              {(() => {
                const eff = Math.max(5, Math.min(85, thetaDeg));
                const r = degToRad(eff);
                const maxW = 260;
                const maxH = 200;
                const scale = Math.min(maxW / Math.max(0.15, Math.cos(r)), maxH / Math.max(0.15, Math.sin(r)));
                const w = Math.cos(r) * scale;
                const h = Math.sin(r) * scale;
                const x0 = 90;
                const y0 = 250;
                return (
                  <svg viewBox="0 0 460 300" className="w-full max-h-[320px]">
                    <polygon points={`${x0},${y0} ${x0 + w},${y0} ${x0 + w},${y0 - h}`} fill="rgba(14,165,233,0.18)" stroke="#38bdf8" strokeWidth="2.6" />
                    {/* Highlighted sides */}
                    <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke="#22d3ee" strokeWidth="4" />
                    <line x1={x0 + w} y1={y0} x2={x0 + w} y2={y0 - h} stroke="#f43f5e" strokeWidth="4" />
                    <line x1={x0} y1={y0} x2={x0 + w} y2={y0 - h} stroke="#a78bfa" strokeWidth="4" />
                    <rect x={x0 + w - 16} y={y0 - 16} width="16" height="16" fill="none" stroke="#34d399" strokeWidth="2" />
                    <text x={x0 + w / 2} y={y0 + 22} textAnchor="middle" fill="#67e8f9" fontSize="12" fontWeight="600">Adjacent = {formatNum(hyp * Math.cos(r))}</text>
                    <text x={x0 + w + 12} y={y0 - h / 2} fill="#fda4af" fontSize="12" fontWeight="600">Opp = {formatNum(hyp * Math.sin(r))}</text>
                    <text x={x0 + w / 2 - 22} y={y0 - h / 2 - 12} fill="#c4b5fd" fontSize="12" fontWeight="600">Hyp = {hyp}</text>
                    <text x={x0 + 36} y={y0 - 10} fill="#34d399" fontSize="12" fontWeight="600">θ={eff}°</text>
                    <text x={x0 + w - 12} y={y0 - h - 10} textAnchor="end" fill="#fbbf24" fontSize="11" fontWeight="600">90°−θ = {90 - eff}°</text>
                  </svg>
                );
              })()}
            </div>
            <div className="mv-formula mt-3 text-xs">
              Pythagorean Check: {formatNum(adj)}² + {formatNum(opp)}² = {formatNum(adj ** 2 + opp ** 2)} = {formatNum(hyp)}² ({hyp ** 2}) ✓
            </div>
          </GlassCard>

          <GlassCard className="xl:col-span-5 space-y-4">
            <ControlSlider label="Angle θ (Degrees)" value={Math.max(5, Math.min(85, thetaDeg))} min={5} max={85} step={1} unit="°" onChange={setThetaDeg} />
            <ControlSlider label="Hypotenuse (H)" value={hyp} min={2} max={25} step={1} onChange={setHyp} />
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {[
                { label: 'sin θ = O/H', val: formatNum(Math.sin(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-rose-300' },
                { label: 'cos θ = A/H', val: formatNum(Math.cos(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-cyan-300' },
                { label: 'tan θ = O/A', val: formatNum(Math.tan(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-emerald-300' },
                { label: 'csc θ = H/O', val: formatNum(1 / Math.sin(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-amber-300' },
                { label: 'sec θ = H/A', val: formatNum(1 / Math.cos(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-violet-300' },
                { label: 'cot θ = A/O', val: formatNum(1 / Math.tan(degToRad(Math.max(5, Math.min(85, thetaDeg)))), 4), c: 'text-sky-300' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-space-950/75 border border-slate-700/35 p-3">
                  <div className="text-[10px] text-slate-400">{item.label}</div>
                  <div className={`font-mono text-base font-bold mt-0.5 ${item.c}`}>{item.val}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'unit-circle' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7 flex flex-col items-center">
            <h2 className="font-display text-lg font-bold text-white self-start mb-2">Interactive Unit Circle (r = 1)</h2>
            <svg viewBox="-160 -150 320 300" className="w-full max-h-[360px] rounded-xl bg-space-950/85 border border-slate-700/40">
              <line x1="-145" y1="0" x2="145" y2="0" stroke="rgba(148,163,184,0.3)" />
              <line x1="0" y1="-135" x2="0" y2="135" stroke="rgba(148,163,184,0.3)" />
              <circle cx="0" cy="0" r="100" fill="rgba(14,165,233,0.08)" stroke="#38bdf8" strokeWidth="2" />
              {/* cos projection */}
              <line x1="0" y1="0" x2={cosV * 100} y2="0" stroke="#22d3ee" strokeWidth="3.5" />
              {/* sin projection */}
              <line x1={cosV * 100} y1="0" x2={cosV * 100} y2={-sinV * 100} stroke="#f43f5e" strokeWidth="3.5" />
              {/* radius */}
              <line x1="0" y1="0" x2={cosV * 100} y2={-sinV * 100} stroke="#a78bfa" strokeWidth="3" />
              <circle cx={cosV * 100} cy={-sinV * 100} r="6" fill="#fff" stroke="#22d3ee" strokeWidth="2" />
              <text x={cosV * 100 + (cosV >= 0 ? 10 : -10)} y={-sinV * 100 + (sinV >= 0 ? -10 : 16)} textAnchor={cosV >= 0 ? 'start' : 'end'} fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                ({formatNum(cosV, 2)}, {formatNum(sinV, 2)})
              </text>
              <text x="115" y="-6" fill="#64748b" fontSize="9">+x</text>
              <text x="6" y="-118" fill="#64748b" fontSize="9">+y</text>
            </svg>
          </GlassCard>

          <GlassCard className="xl:col-span-5 space-y-4">
            <ControlSlider label="Angle θ (0° – 360°)" value={thetaDeg} min={0} max={360} step={1} unit="°" onChange={setThetaDeg} />
            <div className="flex flex-wrap gap-1.5">
              {[0, 30, 45, 60, 90, 120, 150, 180, 210, 270, 315, 360].map((a) => (
                <button key={a} type="button" onClick={() => setThetaDeg(a)} className="px-2 py-1 text-[11px] font-mono rounded-lg bg-space-950 border border-slate-700/40 text-slate-300 hover:border-cyan-400">
                  {a}°
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">Radians</div><div className="font-mono text-sm text-white">{formatNum(rad, 4)} rad</div></div>
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">Quadrant</div><div className="font-mono text-sm text-emerald-300">{quadrant}</div></div>
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">cos θ (x)</div><div className="font-mono text-sm text-cyan-300">{formatNum(cosV, 4)}</div></div>
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">sin θ (y)</div><div className="font-mono text-sm text-rose-300">{formatNum(sinV, 4)}</div></div>
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">tan θ</div><div className="font-mono text-sm text-amber-300">{formatNum(tanV, 4)}</div></div>
              <div className="rounded-xl bg-space-950/75 p-3 border border-slate-700/35"><div className="text-[10px] text-slate-400">csc / sec / cot</div><div className="font-mono text-[11px] text-violet-300">{formatNum(cscV, 2)} / {formatNum(secV, 2)} / {formatNum(cotV, 2)}</div></div>
            </div>
            <div className="mv-formula text-xs">sin²θ + cos²θ = {formatNum(sinV ** 2 + cosV ** 2, 4)}</div>
          </GlassCard>
        </div>
      )}

      {tab === 'graphs' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['sin', 'cos', 'tan', 'cot', 'sec', 'csc'] as TrigFn[]).map((fn) => (
                  <button
                    key={fn}
                    type="button"
                    onClick={() => setWaveFn(fn)}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold border ${waveFn === fn ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}
                  >
                    y = {fn}(x)
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-cyan-300">
                y = {amp}·{waveFn}({freq}x + {phase}) + {vShift}
              </span>
            </div>
            <svg viewBox="0 0 560 260" className="w-full rounded-xl bg-space-950 border border-slate-700/40">
              <line x1="0" y1="130" x2="560" y2="130" stroke="rgba(148,163,184,0.35)" />
              <line x1="280" y1="0" x2="280" y2="260" stroke="rgba(148,163,184,0.35)" />
              {[-2, -1, 1, 2].map((k) => (
                <text key={k} x={280 + k * 70} y="145" textAnchor="middle" fill="#64748b" fontSize="10">{k === 1 ? 'π' : k === -1 ? '−π' : `${k}π`}</text>
              ))}
              {wavePath.map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
              ))}
            </svg>
          </GlassCard>

          <GlassCard className="xl:col-span-4 space-y-4">
            <ControlSlider label="Amplitude (A)" value={amp} min={0.2} max={2.5} step={0.1} onChange={setAmp} />
            <ControlSlider label="Frequency (B)" value={freq} min={0.5} max={4} step={0.25} onChange={setFreq} />
            <ControlSlider label="Phase Shift (C rad)" value={phase} min={-3.14} max={3.14} step={0.1} onChange={setPhase} />
            <ControlSlider label="Vertical Shift (D)" value={vShift} min={-2} max={2} step={0.2} onChange={setVShift} />
            <div className="mv-formula text-xs">Period T = {formatNum((2 * Math.PI) / freq)} rad ({waveFn === 'tan' || waveFn === 'cot' ? `tan/cot period: ${formatNum(Math.PI / freq)}` : 'full cycle'})</div>
          </GlassCard>
        </div>
      )}

      {tab === 'elevation' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <GlassCard className="xl:col-span-7">
            <h2 className="font-display text-lg font-bold text-white mb-2">Angle of Elevation & Depression</h2>
            <svg viewBox="0 0 460 280" className="w-full rounded-xl bg-space-950 border border-slate-700/40">
              <line x1="30" y1="230" x2="430" y2="230" stroke="#475569" strokeWidth="2" />
              {/* Tower */}
              <rect x="340" y={230 - Math.min(180, towerHeight * 2.2)} width="22" height={Math.min(180, towerHeight * 2.2)} fill="rgba(56,189,248,0.35)" stroke="#38bdf8" strokeWidth="2" />
              {/* Sightline */}
              <line x1="90" y1="230" x2="340" y2={230 - Math.min(180, towerHeight * 2.2)} stroke="#a78bfa" strokeDasharray="5 4" strokeWidth="2.5" />
              <line x1="200" y1={230 - Math.min(180, towerHeight * 2.2)} x2="340" y2={230 - Math.min(180, towerHeight * 2.2)} stroke="rgba(245,158,11,0.5)" strokeDasharray="3 3" />
              <circle cx="90" cy="230" r="5" fill="#22d3ee" />
              <text x="125" y="220" fill="#34d399" fontSize="11">Elevation θ = {elevAngle}°</text>
              <text x="220" y={230 - Math.min(180, towerHeight * 2.2) - 8} fill="#fbbf24" fontSize="10">Depression = {elevAngle}°</text>
              <text x="215" y="250" textAnchor="middle" fill="#67e8f9" fontSize="12">Distance = {dist} m</text>
              <text x="370" y={230 - Math.min(180, towerHeight * 2.2) / 2} fill="#fda4af" fontSize="12">h = {formatNum(towerHeight)} m</text>
            </svg>
          </GlassCard>
          <GlassCard className="xl:col-span-5 space-y-4">
            <ControlSlider label="Horizontal Distance (d)" value={dist} min={10} max={100} step={2} unit=" m" onChange={setDist} />
            <ControlSlider label="Angle of Elevation (θ)" value={elevAngle} min={10} max={75} step={1} unit="°" onChange={setElevAngle} />
            <div className="mv-formula text-xs">
              h = d · tan(θ) = {dist} × tan({elevAngle}°) = <strong className="text-emerald-300">{formatNum(towerHeight)} m</strong>
            </div>
            <div className="mv-formula text-xs">
              Line of Sight = √({dist}² + {formatNum(towerHeight)}²) = {formatNum(Math.hypot(dist, towerHeight))} m
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'reference' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-7 overflow-x-auto">
            <h3 className="font-display text-base font-semibold text-white mb-3">Standard Trigonometric Values</h3>
            <table className="w-full text-xs text-left font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700/40">
                  <th className="py-2 pr-3">Degrees</th><th className="py-2 pr-3">Radians</th><th className="py-2 pr-3">sin θ</th><th className="py-2 pr-3">cos θ</th><th className="py-2">tan θ</th>
                </tr>
              </thead>
              <tbody>
                {STANDARD_ANGLES.map((row) => (
                  <tr key={row.deg} className="border-b border-slate-800/70 hover:bg-space-800/40">
                    <td className="py-2 pr-3 text-cyan-300">{row.deg}°</td>
                    <td className="py-2 pr-3 text-slate-300">{row.rad}</td>
                    <td className="py-2 pr-3 text-rose-300">{row.sin}</td>
                    <td className="py-2 pr-3 text-sky-300">{row.cos}</td>
                    <td className="py-2 text-emerald-300">{row.tan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
          <GlassCard className="lg:col-span-5 space-y-2.5">
            <h3 className="font-display text-base font-semibold text-white mb-2">Essential Identities</h3>
            {[
              'sin²θ + cos²θ = 1',
              '1 + tan²θ = sec²θ',
              '1 + cot²θ = csc²θ',
              'sin(2θ) = 2 sin θ cos θ',
              'cos(2θ) = cos²θ − sin²θ',
              'sin(A ± B) = sin A cos B ± cos A sin B',
              'cos(A ± B) = cos A cos B ∓ sin A sin B',
              'sin(90° − θ) = cos θ (Complementary)',
            ].map((id) => (
              <div key={id} className="mv-formula text-xs py-2">{id}</div>
            ))}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
