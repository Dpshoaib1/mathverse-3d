import React, { useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { computeStats, nCr, nPr } from '../utils/mathEngine';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type ChartKind = 'bar' | 'pie' | 'histogram' | 'line' | 'scatter';

export const StatisticsModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [rawData, setRawData] = useState('12, 15, 18, 18, 22, 24, 24, 24, 28, 30, 35, 38');
  const [chart, setChart] = useState<ChartKind>('bar');

  // Probability simulator
  const [coinFlips, setCoinFlips] = useState({ heads: 0, tails: 0 });
  const [dieCounts, setDieCounts] = useState([0, 0, 0, 0, 0, 0]);
  const [combN, setCombN] = useState(8);
  const [combR, setCombR] = useState(3);

  const values = useMemo(
    () =>
      rawData
        .split(/[\s,;]+/)
        .map(Number)
        .filter((n) => Number.isFinite(n)),
    [rawData]
  );
  const stats = useMemo(() => computeStats(values), [values]);

  const rollCoins = (times: number) => {
    let h = 0, t = 0;
    for (let i = 0; i < times; i++) {
      if (Math.random() < 0.5) h++; else t++;
    }
    setCoinFlips((p) => ({ heads: p.heads + h, tails: p.tails + t }));
  };

  const rollDice = (times: number) => {
    const next = [...dieCounts];
    for (let i = 0; i < times; i++) next[Math.floor(Math.random() * 6)]++;
    setDieCounts(next);
  };

  const totalFlips = coinFlips.heads + coinFlips.tails;
  const totalDice = dieCounts.reduce((a, b) => a + b, 0);
  const PIE_COLORS = ['#22d3ee', '#818cf8', '#34d399', '#f59e0b', '#f43f5e', '#38bdf8', '#a78bfa'];

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Charts · Variance & SD · Probability Simulator"
        title="Statistics & Probability Lab"
        subtitle="Enter any custom dataset to generate live summary statistics, frequency tables, Bar/Pie/Histogram/Line/Scatter charts, and probability experiments."
        mode={mode}
        onModeChange={setMode}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <GlassCard className="xl:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Dataset (comma or space separated)</label>
            <textarea
              rows={2}
              value={rawData}
              onChange={(e) => setRawData(e.target.value)}
              className="mv-input font-mono text-xs resize-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Scores', d: '65, 72, 78, 78, 82, 85, 88, 90, 92, 95' },
                { label: 'Dice-like', d: '1, 2, 2, 3, 3, 3, 4, 4, 5, 6, 6' },
                { label: 'Outlier', d: '10, 12, 13, 14, 15, 16, 48' },
              ].map((p) => (
                <button key={p.label} type="button" onClick={() => setRawData(p.d)} className="px-2 py-0.5 text-[10px] rounded bg-space-900 border border-slate-700/40 text-slate-300 hover:border-cyan-400">
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                ['Count (n)', stats.n],
                ['Mean (μ)', formatNum(stats.mean, 2)],
                ['Median', formatNum(stats.median, 2)],
                ['Mode', stats.modes.length ? stats.modes.join(', ') : 'None'],
                ['Range', formatNum(stats.range, 2)],
                ['Pop. Var (σ²)', formatNum(stats.variancePop, 2)],
                ['Pop. SD (σ)', formatNum(stats.stdPop, 2)],
                ['Sample SD (s)', formatNum(stats.stdSample, 2)],
                ['Sum (Σx)', formatNum(stats.sum, 2)],
              ].map(([l, v]) => (
                <div key={String(l)} className="rounded-xl bg-space-950/75 border border-slate-700/35 p-2.5">
                  <div className="text-[10px] text-slate-400">{l}</div>
                  <div className="font-mono text-sm font-semibold text-white mt-0.5 truncate">{v}</div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="xl:col-span-7 flex flex-col space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['bar', 'pie', 'histogram', 'line', 'scatter'] as ChartKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setChart(k)}
                className={`px-3 py-1 rounded-lg text-xs capitalize font-semibold border ${chart === k ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}
              >
                {k}
              </button>
            ))}
          </div>

          {stats && (
            <svg viewBox="0 0 460 220" className="w-full h-56 rounded-xl bg-space-950 border border-slate-700/40">
              {chart === 'bar' && stats.sorted.map((v, i) => {
                const maxV = Math.max(1, stats.max);
                const bw = 400 / stats.sorted.length;
                const bh = (v / maxV) * 165;
                return (
                  <g key={i}>
                    <rect x={30 + i * bw + 2} y={190 - bh} width={Math.max(4, bw - 4)} height={bh} rx="3" fill={PIE_COLORS[i % PIE_COLORS.length]} opacity="0.85" />
                  </g>
                );
              })}

              {chart === 'histogram' && stats.frequency.map(([val, count], i) => {
                const maxC = Math.max(1, ...stats.frequency.map((f) => f[1]));
                const bw = 380 / stats.frequency.length;
                const bh = (count / maxC) * 160;
                return (
                  <g key={val}>
                    <rect x={40 + i * bw} y={185 - bh} width={bw - 2} height={bh} fill="rgba(34,211,238,0.6)" stroke="#22d3ee" />
                    <text x={40 + i * bw + bw / 2} y="202" textAnchor="middle" fill="#94a3b8" fontSize="9">{val}</text>
                    <text x={40 + i * bw + bw / 2} y={179 - bh} textAnchor="middle" fill="#fff" fontSize="9">{count}</text>
                  </g>
                );
              })}

              {chart === 'line' && (() => {
                const maxV = Math.max(1, stats.max);
                const pts = stats.sorted.map((v, i) => `${30 + (i / Math.max(1, stats.sorted.length - 1)) * 400},${185 - (v / maxV) * 155}`).join(' ');
                return (
                  <>
                    <polyline points={pts} fill="none" stroke="#22d3ee" strokeWidth="2.5" />
                    {stats.sorted.map((v, i) => (
                      <circle key={i} cx={30 + (i / Math.max(1, stats.sorted.length - 1)) * 400} cy={185 - (v / maxV) * 155} r="4" fill="#a78bfa" />
                    ))}
                  </>
                );
              })()}

              {chart === 'scatter' && values.map((v, i) => {
                const maxV = Math.max(1, stats.max);
                const cx = 35 + (i / Math.max(1, values.length - 1)) * 390;
                const cy = 185 - (v / maxV) * 155;
                return <circle key={i} cx={cx} cy={cy} r="5.5" fill="#34d399" opacity="0.9" />;
              })}

              {chart === 'pie' && (() => {
                let start = -Math.PI / 2;
                const tot = stats.n;
                return stats.frequency.map(([val, cnt], i) => {
                  const angle = (cnt / tot) * Math.PI * 2;
                  const end = start + angle;
                  const x0 = 160 + 75 * Math.cos(start), y0 = 110 + 75 * Math.sin(start);
                  const x1 = 160 + 75 * Math.cos(end), y1 = 110 + 75 * Math.sin(end);
                  const d = `M 160 110 L ${x0} ${y0} A 75 75 0 ${angle > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
                  start = end;
                  return (
                    <g key={val}>
                      <path d={d} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="#040814" strokeWidth="1.5" />
                      <rect x="280" y={24 + i * 20} width="10" height="10" rx="2" fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      <text x="296" y={33 + i * 20} fill="#cbd5e1" fontSize="10">{val} ({cnt})</text>
                    </g>
                  );
                });
              })()}
            </svg>
          )}
        </GlassCard>
      </div>

      {/* Probability Simulator & nPr/nCr */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white flex items-center gap-2"><Dices className="w-4 h-4 text-cyan-400" /> Experimental Probability</h3>
            <button type="button" onClick={() => { setCoinFlips({ heads: 0, tails: 0 }); setDieCounts([0, 0, 0, 0, 0, 0]); }} className="text-xs text-slate-400 hover:text-white">Reset</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => rollCoins(1)} className="mv-btn-ghost text-xs py-1.5 px-3">Flip Coin</button>
            <button type="button" onClick={() => rollCoins(50)} className="mv-btn-ghost text-xs py-1.5 px-3">Flip ×50</button>
            <button type="button" onClick={() => rollDice(1)} className="mv-btn-ghost text-xs py-1.5 px-3">Roll Die</button>
            <button type="button" onClick={() => rollDice(60)} className="mv-btn-ghost text-xs py-1.5 px-3">Roll ×60</button>
          </div>
          <div className="text-xs text-slate-300 space-y-2">
            <div>Coin (Theoretical 50% / 50%): <strong className="text-cyan-300">H={coinFlips.heads} ({totalFlips ? formatNum((coinFlips.heads / totalFlips) * 100, 1) : 0}%)</strong> · <strong className="text-violet-300">T={coinFlips.tails} ({totalFlips ? formatNum((coinFlips.tails / totalFlips) * 100, 1) : 0}%)</strong></div>
            <div className="grid grid-cols-6 gap-1.5 text-center font-mono">
              {dieCounts.map((c, idx) => (
                <div key={idx} className="rounded-lg bg-space-950 border border-slate-700/35 p-1.5">
                  <div className="text-[10px] text-slate-400">Face {idx + 1}</div>
                  <div className="text-xs text-white font-semibold">{c}</div>
                  <div className="text-[9px] text-emerald-300">{totalDice ? formatNum((c / totalDice) * 100, 0) : 0}%</div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h3 className="font-display font-bold text-white">Permutations & Combinations</h3>
          <ControlSlider label="Total Items (n)" value={combN} min={1} max={15} step={1} onChange={(v) => { setCombN(v); setCombR((r) => Math.min(r, v)); }} />
          <ControlSlider label="Selected (r)" value={combR} min={0} max={combN} step={1} onChange={setCombR} />
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="mv-formula">
              <div className="text-[10px] text-slate-400">Permutations ({combN}P{combR})</div>
              <div className="text-xl font-bold text-cyan-300">{nPr(combN, combR).toLocaleString()}</div>
            </div>
            <div className="mv-formula">
              <div className="text-[10px] text-slate-400">Combinations ({combN}C{combR})</div>
              <div className="text-xl font-bold text-emerald-300">{nCr(combN, combR).toLocaleString()}</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
