import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import {
  compileExpression,
  findExtremaInRange,
  findRootsInRange,
  numericalDerivative,
  riemannSum,
} from '../utils/mathEngine';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

interface PlotItem {
  id: string;
  expr: string;
  color: string;
  enabled: boolean;
  kind: 'cartesian' | 'inequality-gt' | 'inequality-lt';
}

type PlotMode = 'cartesian' | 'parametric' | 'polar';

const COLORS = ['#22d3ee', '#a78bfa', '#34d399', '#f59e0b', '#f43f5e', '#38bdf8'];

export const GraphingModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [plotMode, setPlotMode] = useState<PlotMode>('cartesian');
  const [plots, setPlots] = useState<PlotItem[]>([
    { id: 'f1', expr: 'a * sin(x) + 0.5 * x', color: '#22d3ee', enabled: true, kind: 'cartesian' },
    { id: 'f2', expr: '0.2 * x^2 - b', color: '#a78bfa', enabled: true, kind: 'cartesian' },
  ]);
  const [paramX, setParamX] = useState('3 * cos(t) + cos(a * t)');
  const [paramY, setParamY] = useState('3 * sin(t) - sin(a * t)');
  const [polarExpr, setPolarExpr] = useState('a * cos(b * theta)');

  // Sliders a, b, c
  const [paramA, setParamA] = useState(2);
  const [paramB, setParamB] = useState(3);
  const [paramC, setParamC] = useState(1);

  // Viewport
  const [xMin, setXMin] = useState(-8);
  const [xMax, setXMax] = useState(8);
  const [yMin, setYMin] = useState(-5);
  const [yMax, setYMax] = useState(5);
  const [showGrid, setShowGrid] = useState(true);
  const [showDerivative, setShowDerivative] = useState(false);
  const [showTangent, setShowTangent] = useState(false);
  const [tangentX, setTangentX] = useState(1);
  const [showArea, setShowArea] = useState(false);
  const [areaA, setAreaA] = useState(-2);
  const [areaB, setAreaB] = useState(2);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const compiledPlots = useMemo(
    () => plots.map((p) => ({ ...p, ...compileExpression(p.expr) })),
    [plots]
  );

  const primary = compiledPlots.find((p) => p.enabled && p.fn);
  const params = useMemo(() => ({ a: paramA, b: paramB, c: paramC }), [paramA, paramB, paramC]);

  const analysis = useMemo(() => {
    if (plotMode !== 'cartesian' || !primary?.fn) return { roots: [], extrema: [], area: 0, slope: NaN };
    const roots = findRootsInRange(primary.fn, xMin, xMax, params);
    const extrema = findExtremaInRange(primary.fn, xMin, xMax, params);
    const area = showArea ? riemannSum(primary.fn, Math.min(areaA, areaB), Math.max(areaA, areaB), 80, 'midpoint', params).total : 0;
    const slope = numericalDerivative(primary.fn, tangentX, params);
    return { roots, extrema, area, slope };
  }, [plotMode, primary, xMin, xMax, params, showArea, areaA, areaB, tangentX]);

  // Draw High-DPI Canvas Plot
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const toPx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
    const toPy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, W, H);

    // Grid
    if (showGrid) {
      ctx.strokeStyle = 'rgba(56,189,248,0.1)';
      ctx.lineWidth = 1;
      const stepX = Math.max(0.5, Math.pow(10, Math.floor(Math.log10((xMax - xMin) / 6))));
      const stepY = Math.max(0.5, Math.pow(10, Math.floor(Math.log10((yMax - yMin) / 5))));
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(148,163,184,0.65)';

      for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
        const px = toPx(x);
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
        if (Math.abs(x) > 1e-6) ctx.fillText(formatNum(x, 1), px + 3, Math.min(H - 6, Math.max(12, toPy(0) + 12)));
      }
      for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
        const py = toPy(y);
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
        if (Math.abs(y) > 1e-6) ctx.fillText(formatNum(y, 1), Math.min(W - 28, Math.max(6, toPx(0) + 5)), py - 3);
      }
    }

    // Axes
    ctx.strokeStyle = 'rgba(148,163,184,0.48)';
    ctx.lineWidth = 1.6;
    if (yMin <= 0 && yMax >= 0) {
      ctx.beginPath(); ctx.moveTo(0, toPy(0)); ctx.lineTo(W, toPy(0)); ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      ctx.beginPath(); ctx.moveTo(toPx(0), 0); ctx.lineTo(toPx(0), H); ctx.stroke();
    }

    if (plotMode === 'cartesian') {
      // Shaded integral area
      if (showArea && primary?.fn) {
        const a0 = Math.min(areaA, areaB);
        const b0 = Math.max(areaA, areaB);
        ctx.fillStyle = 'rgba(34,211,238,0.18)';
        ctx.beginPath();
        ctx.moveTo(toPx(a0), toPy(0));
        for (let i = 0; i <= 120; i++) {
          const x = a0 + (i / 120) * (b0 - a0);
          const y = primary.fn({ ...params, x });
          if (Number.isFinite(y)) ctx.lineTo(toPx(x), toPy(y));
        }
        ctx.lineTo(toPx(b0), toPy(0));
        ctx.closePath();
        ctx.fill();
      }

      // Functions
      compiledPlots.forEach((p) => {
        if (!p.enabled || !p.fn) return;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        let started = false;
        let prevY = 0;
        const samples = Math.max(300, Math.floor(W));
        for (let i = 0; i <= samples; i++) {
          const x = xMin + (i / samples) * (xMax - xMin);
          const y = p.fn({ ...params, x });
          if (!Number.isFinite(y) || Math.abs(y) > (yMax - yMin) * 8) {
            started = false;
            continue;
          }
          if (started && Math.abs(y - prevY) > (yMax - yMin) * 2.5) {
            started = false;
          }
          const px = toPx(x);
          const py = toPy(y);
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
          prevY = y;
        }
        ctx.stroke();

        // Inequality shading
        if (p.kind !== 'cartesian') {
          ctx.fillStyle = `${p.color}22`;
          ctx.lineTo(W, p.kind === 'inequality-gt' ? 0 : H);
          ctx.lineTo(0, p.kind === 'inequality-gt' ? 0 : H);
          ctx.closePath();
          ctx.fill();
        }
      });

      // Derivative overlay
      if (showDerivative && primary?.fn) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 260; i++) {
          const x = xMin + (i / 260) * (xMax - xMin);
          const d = numericalDerivative(primary.fn, x, params);
          if (!Number.isFinite(d) || Math.abs(d) > (yMax - yMin) * 5) { started = false; continue; }
          const px = toPx(x);
          const py = toPy(d);
          if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Tangent line
      if (showTangent && primary?.fn) {
        const y0 = primary.fn({ ...params, x: tangentX });
        const m = numericalDerivative(primary.fn, tangentX, params);
        if (Number.isFinite(y0) && Number.isFinite(m)) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(toPx(xMin), toPy(y0 + m * (xMin - tangentX)));
          ctx.lineTo(toPx(xMax), toPy(y0 + m * (xMax - tangentX)));
          ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(toPx(tangentX), toPy(y0), 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Roots & Extrema markers
      analysis.roots.forEach((r) => {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(toPx(r.x), toPy(0), 4.5, 0, Math.PI * 2); ctx.fill();
      });
      analysis.extrema.forEach((ex) => {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(toPx(ex.x), toPy(ex.y), 4.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (plotMode === 'parametric') {
      const cx = compileExpression(paramX).fn;
      const cy = compileExpression(paramY).fn;
      if (cx && cy) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 500; i++) {
          const t = (i / 500) * Math.PI * 2;
          const x = cx({ ...params, t });
          const y = cy({ ...params, t });
          if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
          if (i === 0) ctx.moveTo(toPx(x), toPy(y));
          else ctx.lineTo(toPx(x), toPy(y));
        }
        ctx.stroke();
      }
    } else if (plotMode === 'polar') {
      const cf = compileExpression(polarExpr).fn;
      if (cf) {
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 500; i++) {
          const theta = (i / 500) * Math.PI * 4;
          const r = cf({ ...params, theta, t: theta });
          if (!Number.isFinite(r)) continue;
          const x = r * Math.cos(theta);
          const y = r * Math.sin(theta);
          if (i === 0) ctx.moveTo(toPx(x), toPy(y));
          else ctx.lineTo(toPx(x), toPy(y));
        }
        ctx.stroke();
      }
    }
  }, [compiledPlots, plotMode, paramX, paramY, polarExpr, params, xMin, xMax, yMin, yMax, showGrid, showDerivative, showTangent, tangentX, showArea, areaA, areaB, analysis, primary]);

  const zoom = (factor: number) => {
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const hw = ((xMax - xMin) / 2) * factor;
    const hh = ((yMax - yMin) / 2) * factor;
    setXMin(cx - hw); setXMax(cx + hw);
    setYMin(cy - hh); setYMax(cy + hh);
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Math.js Expression Engine · Real-Time Plotter"
        title="Mathematical Graphing Calculator"
        subtitle="Plot Cartesian, polynomial, exponential, log, trig, inequality, parametric, and polar equations with live roots, extrema, tangents & area."
        mode={mode}
        onModeChange={setMode}
      />

      {/* Plot Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {([
            { id: 'cartesian', label: 'Cartesian / Inequalities' },
            { id: 'parametric', label: 'Parametric (x(t), y(t))' },
            { id: 'polar', label: 'Polar (r(θ))' },
          ] as { id: PlotMode; label: string }[]).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPlotMode(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${plotMode === m.id ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200' : 'bg-space-900/65 border-slate-700/35 text-slate-400'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => zoom(0.75)} className="mv-btn-ghost py-1.5 px-2.5 text-xs" title="Zoom In"><ZoomIn className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => zoom(1.33)} className="mv-btn-ghost py-1.5 px-2.5 text-xs" title="Zoom Out"><ZoomOut className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => { setXMin(-8); setXMax(8); setYMin(-5); setYMax(5); }} className="mv-btn-ghost py-1.5 px-2.5 text-xs" title="Reset View"><RotateCcw className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {mode === 'learn' && (
        <GlassCard className="text-xs text-slate-300 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="mv-formula">Use <strong className="text-white">x</strong> with parameters <strong className="text-cyan-300">a, b, c</strong>: e.g. <code className="text-white">a*x^2 + b*x + c</code></div>
          <div className="mv-formula">Functions: <code className="text-white">sin, cos, tan, exp, log, sqrt, abs</code></div>
          <div className="mv-formula">Dots: <span className="text-rose-400">● Roots</span> · <span className="text-amber-300">● Extrema</span> · <span className="text-emerald-300">— Tangent</span></div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Expressions & Controls */}
        <GlassCard className="xl:col-span-4 space-y-4">
          {plotMode === 'cartesian' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Functions</span>
                <button
                  type="button"
                  onClick={() => setPlots((prev) => [...prev, { id: `f-${Date.now()}`, expr: 'cos(x)', color: COLORS[prev.length % COLORS.length], enabled: true, kind: 'cartesian' }])}
                  className="text-xs text-cyan-300 hover:text-white flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {compiledPlots.map((p) => (
                <div key={p.id} className="rounded-xl bg-space-950/75 border border-slate-700/40 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={p.enabled}
                      onChange={(e) => setPlots((prev) => prev.map((it) => (it.id === p.id ? { ...it, enabled: e.target.checked } : it)))}
                      className="accent-cyan-400"
                    />
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                    <input
                      type="text"
                      value={p.expr}
                      onChange={(e) => setPlots((prev) => prev.map((it) => (it.id === p.id ? { ...it, expr: e.target.value } : it)))}
                      className="bg-transparent font-mono text-xs text-white outline-none flex-1 min-w-0"
                    />
                    {plots.length > 1 && (
                      <button type="button" onClick={() => setPlots((prev) => prev.filter((it) => it.id !== p.id))} className="text-slate-500 hover:text-rose-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <select
                      value={p.kind}
                      onChange={(e) => setPlots((prev) => prev.map((it) => (it.id === p.id ? { ...it, kind: e.target.value as PlotItem['kind'] } : it)))}
                      className="bg-space-900 border border-slate-700/40 rounded px-1.5 py-0.5 text-slate-300"
                    >
                      <option value="cartesian">y = f(x)</option>
                      <option value="inequality-gt">y ≥ f(x)</option>
                      <option value="inequality-lt">y ≤ f(x)</option>
                    </select>
                    {p.error && <span className="text-rose-400 truncate">{p.error}</span>}
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-1">
                {['x^3 - 3*x', 'exp(-x^2/4)*3', 'log(abs(x))', 'abs(x) - 2'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPlots((prev) => prev.map((it, i) => (i === 0 ? { ...it, expr: preset } : it)))}
                    className="px-2 py-0.5 rounded bg-space-900 border border-slate-700/40 text-[10px] font-mono text-slate-300 hover:border-cyan-400"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plotMode === 'parametric' && (
            <div className="space-y-3">
              <div><label className="text-xs text-slate-300">x(t) =</label><input className="mv-input font-mono text-xs mt-1" value={paramX} onChange={(e) => setParamX(e.target.value)} /></div>
              <div><label className="text-xs text-slate-300">y(t) =</label><input className="mv-input font-mono text-xs mt-1" value={paramY} onChange={(e) => setParamY(e.target.value)} /></div>
            </div>
          )}

          {plotMode === 'polar' && (
            <div className="space-y-2">
              <label className="text-xs text-slate-300">r(θ) =</label>
              <input className="mv-input font-mono text-xs" value={polarExpr} onChange={(e) => setPolarExpr(e.target.value)} />
              <div className="flex flex-wrap gap-1">
                {['a * cos(b * theta)', '2 + 2 * sin(theta)', '0.25 * theta'].map((pr) => (
                  <button key={pr} type="button" onClick={() => setPolarExpr(pr)} className="px-2 py-0.5 text-[10px] font-mono rounded bg-space-900 border border-slate-700/40 text-slate-300">{pr}</button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-700/35 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Dynamic Parameters</div>
            <ControlSlider label="Parameter a" value={paramA} min={-5} max={5} step={0.1} onChange={setParamA} />
            <ControlSlider label="Parameter b" value={paramB} min={-5} max={6} step={0.1} onChange={setParamB} />
            <ControlSlider label="Parameter c" value={paramC} min={-5} max={5} step={0.1} onChange={setParamC} />
          </div>

          {plotMode === 'cartesian' && (
            <div className="pt-3 border-t border-slate-700/35 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer"><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="accent-cyan-400" /> Grid</label>
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer"><input type="checkbox" checked={showDerivative} onChange={(e) => setShowDerivative(e.target.checked)} className="accent-cyan-400" /> f′(x) Curve</label>
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer"><input type="checkbox" checked={showTangent} onChange={(e) => setShowTangent(e.target.checked)} className="accent-cyan-400" /> Tangent Line</label>
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer"><input type="checkbox" checked={showArea} onChange={(e) => setShowArea(e.target.checked)} className="accent-cyan-400" /> Area Under Curve</label>
              </div>
              {showTangent && <ControlSlider label="Tangent Point x₀" value={tangentX} min={xMin} max={xMax} step={0.1} onChange={setTangentX} />}
              {showArea && (
                <div className="grid grid-cols-2 gap-2">
                  <ControlSlider label="From a" value={areaA} min={-6} max={6} step={0.2} onChange={setAreaA} />
                  <ControlSlider label="To b" value={areaB} min={-6} max={6} step={0.2} onChange={setAreaB} />
                </div>
              )}
            </div>
          )}
        </GlassCard>

        {/* Canvas Viewport + Analysis */}
        <GlassCard className="xl:col-span-8 flex flex-col space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-700/45 h-[390px] sm:h-[440px]">
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-crosshair block"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = xMin + ((e.clientX - r.left) / r.width) * (xMax - xMin);
                const y = yMax - ((e.clientY - r.top) / r.height) * (yMax - yMin);
                setHoverCoord({ x, y });
              }}
              onMouseLeave={() => setHoverCoord(null)}
            />
            {hoverCoord && (
              <div className="absolute top-2.5 right-3 font-mono text-xs bg-space-950/85 border border-cyan-500/30 text-cyan-200 px-2.5 py-1 rounded-lg pointer-events-none">
                ({formatNum(hoverCoord.x, 2)}, {formatNum(hoverCoord.y, 2)})
              </div>
            )}
          </div>

          {plotMode === 'cartesian' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl bg-space-950/75 border border-slate-700/35 p-2.5">
                <div className="text-[10px] text-rose-300 uppercase">Roots (f₁=0)</div>
                <div className="font-mono text-white mt-0.5 truncate">
                  {analysis.roots.length ? analysis.roots.map((r) => formatNum(r.x, 2)).join(', ') : 'None in view'}
                </div>
              </div>
              <div className="rounded-xl bg-space-950/75 border border-slate-700/35 p-2.5">
                <div className="text-[10px] text-amber-300 uppercase">Extrema</div>
                <div className="font-mono text-white mt-0.5 truncate">
                  {analysis.extrema.length ? `${analysis.extrema.length} found` : 'None'}
                </div>
              </div>
              <div className="rounded-xl bg-space-950/75 border border-slate-700/35 p-2.5">
                <div className="text-[10px] text-emerald-300 uppercase">Slope f′({formatNum(tangentX, 1)})</div>
                <div className="font-mono text-white mt-0.5">{formatNum(analysis.slope, 3)}</div>
              </div>
              <div className="rounded-xl bg-space-950/75 border border-slate-700/35 p-2.5">
                <div className="text-[10px] text-cyan-300 uppercase">Integral Area</div>
                <div className="font-mono text-white mt-0.5">{showArea ? formatNum(analysis.area, 3) : 'Toggle off'}</div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};
