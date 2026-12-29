import React, { useRef, useState } from 'react';
import { Undo2, Redo2, RotateCcw, Save, Download, Trash2 } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { useApp } from '../context/AppContext';
import { formatNum } from '../utils/cn';

type Tool = 'point' | 'segment' | 'line' | 'circle' | 'perp-bisector' | 'triangle' | 'measure';

interface Pt { id: string; x: number; y: number; label: string }
interface Seg { id: string; a: string; b: string; infinite?: boolean; color?: string; dashed?: boolean }
interface Circ { id: string; center: string; edge: string; color?: string }

interface BoardState {
  points: Pt[];
  segments: Seg[];
  circles: Circ[];
}

const EMPTY_BOARD: BoardState = {
  points: [
    { id: 'p1', x: 180, y: 240, label: 'A' },
    { id: 'p2', x: 420, y: 240, label: 'B' },
    { id: 'p3', x: 300, y: 110, label: 'C' },
  ],
  segments: [
    { id: 's1', a: 'p1', b: 'p2' },
    { id: 's2', a: 'p2', b: 'p3' },
    { id: 's3', a: 'p3', b: 'p1' },
  ],
  circles: [],
};

export const ConstructionBoardModule: React.FC = () => {
  const { savedConstructions, saveConstruction, deleteConstruction } = useApp();
  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD);
  const [past, setPast] = useState<BoardState[]>([]);
  const [future, setFuture] = useState<BoardState[]>([]);
  const [tool, setTool] = useState<Tool>('segment');
  const [selected, setSelected] = useState<string[]>([]);
  const [snapGrid, setSnapGrid] = useState(true);
  const [saveName, setSaveName] = useState('');
  const [measureMsg, setMeasureMsg] = useState('Click two points to measure distance, or choose a tool and click on the board.');
  const svgRef = useRef<SVGSVGElement>(null);

  const commit = (next: BoardState) => {
    setPast((p) => [...p.slice(-25), board]);
    setFuture([]);
    setBoard(next);
  };

  const nextLabel = (len: number) => String.fromCharCode(65 + (len % 26)) + (len >= 26 ? Math.floor(len / 26) : '');
  const getPt = (id: string) => board.points.find((p) => p.id === id);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    let x = ((e.clientX - rect.left) / rect.width) * 640;
    let y = ((e.clientY - rect.top) / rect.height) * 380;
    if (snapGrid) {
      x = Math.round(x / 20) * 20;
      y = Math.round(y / 20) * 20;
    }

    // Check if near existing point
    const near = board.points.find((p) => Math.hypot(p.x - x, p.y - y) < 16);

    if (tool === 'point') {
      const id = `p-${Date.now()}`;
      commit({ ...board, points: [...board.points, { id, x, y, label: nextLabel(board.points.length) }] });
      return;
    }

    if (tool === 'measure') {
      if (!near) return;
      const nextSel = [...selected, near.id];
      if (nextSel.length === 2) {
        const p1 = getPt(nextSel[0]);
        const p2 = getPt(nextSel[1]);
        if (p1 && p2) {
          const d = Math.hypot(p2.x - p1.x, p2.y - p1.y) / 20;
          setMeasureMsg(`Distance(${p1.label}, ${p2.label}) = ${formatNum(d, 2)} units`);
        }
        setSelected([]);
      } else {
        setSelected(nextSel);
      }
      return;
    }

    // Create point if user clicked blank space
    let targetId = near?.id;
    let nextPoints = board.points;
    if (!targetId) {
      targetId = `p-${Date.now()}`;
      nextPoints = [...board.points, { id: targetId, x, y, label: nextLabel(board.points.length) }];
    }

    const nextSel = [...selected, targetId];
    if ((tool === 'segment' || tool === 'line' || tool === 'circle' || tool === 'perp-bisector') && nextSel.length === 2) {
      const [aId, bId] = nextSel;
      if (aId !== bId) {
        if (tool === 'segment' || tool === 'line') {
          commit({ ...board, points: nextPoints, segments: [...board.segments, { id: `s-${Date.now()}`, a: aId, b: bId, infinite: tool === 'line' }] });
        } else if (tool === 'circle') {
          commit({ ...board, points: nextPoints, circles: [...board.circles, { id: `c-${Date.now()}`, center: aId, edge: bId }] });
        } else if (tool === 'perp-bisector') {
          const pA = nextPoints.find((p) => p.id === aId)!;
          const pB = nextPoints.find((p) => p.id === bId)!;
          const mx = (pA.x + pB.x) / 2, my = (pA.y + pB.y) / 2;
          const dx = pB.x - pA.x, dy = pB.y - pA.y;
          const mId = `m-${Date.now()}`;
          const nId = `n-${Date.now()}`;
          const len = Math.hypot(dx, dy) || 1;
          commit({
            ...board,
            points: [
              ...nextPoints,
              { id: mId, x: mx, y: my, label: 'M' },
              { id: nId, x: mx - (dy / len) * 90, y: my + (dx / len) * 90, label: 'P' },
            ],
            segments: [...board.segments, { id: `pb-${Date.now()}`, a: mId, b: nId, infinite: true, dashed: true, color: '#34d399' }],
          });
          setMeasureMsg(`Constructed perpendicular bisector of ${pA.label}${pB.label} through midpoint M.`);
        }
      }
      setSelected([]);
    } else if (tool === 'triangle' && nextSel.length === 3) {
      const [a, b, c] = nextSel;
      commit({
        ...board,
        points: nextPoints,
        segments: [
          ...board.segments,
          { id: `t1-${Date.now()}`, a, b },
          { id: `t2-${Date.now()}`, a: b, b: c },
          { id: `t3-${Date.now()}`, a: c, b: a },
        ],
      });
      setSelected([]);
    } else {
      if (!near) setBoard({ ...board, points: nextPoints });
      setSelected(nextSel);
    }
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const content = svgRef.current.outerHTML;
    const blob = new Blob([content], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathverse-construction.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Virtual Compass & Straightedge"
        title="Interactive Construction Board"
        subtitle="Plot points, segments, infinite lines, circles, triangles, perpendicular bisectors, and measure distances with undo/redo/save/export."
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {([
            ['point', 'Point'],
            ['segment', 'Segment'],
            ['line', 'Line'],
            ['circle', 'Compass Circle'],
            ['triangle', 'Triangle (3 pts)'],
            ['perp-bisector', 'Perp. Bisector'],
            ['measure', 'Measure'],
          ] as [Tool, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => { setTool(id); setSelected([]); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${tool === id ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-900/70 text-slate-300 border-slate-700/35 hover:border-cyan-400/40'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1.5 text-xs text-slate-300 mr-2 cursor-pointer">
            <input type="checkbox" checked={snapGrid} onChange={(e) => setSnapGrid(e.target.checked)} className="accent-cyan-400" /> Snap
          </label>
          <button type="button" disabled={!past.length} onClick={() => { const prev = past[past.length - 1]; setFuture((f) => [board, ...f]); setPast((p) => p.slice(0, -1)); setBoard(prev); }} className="mv-btn-ghost py-1.5 px-2.5 text-xs disabled:opacity-40"><Undo2 className="w-3.5 h-3.5" /></button>
          <button type="button" disabled={!future.length} onClick={() => { const nxt = future[0]; setPast((p) => [...p, board]); setFuture((f) => f.slice(1)); setBoard(nxt); }} className="mv-btn-ghost py-1.5 px-2.5 text-xs disabled:opacity-40"><Redo2 className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => commit({ points: [], segments: [], circles: [] })} className="mv-btn-ghost py-1.5 px-2.5 text-xs"><RotateCcw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={handleExportSvg} className="mv-btn-ghost py-1.5 px-2.5 text-xs"><Download className="w-3.5 h-3.5" /> SVG</button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <GlassCard className="xl:col-span-9 p-3">
          <svg
            ref={svgRef}
            viewBox="0 0 640 380"
            onClick={handleSvgClick}
            className="w-full h-[360px] sm:h-[420px] rounded-xl bg-space-950 border border-slate-700/45 cursor-crosshair"
          >
            <defs>
              <pattern id="cb-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="640" height="380" fill="url(#cb-grid)" />

            {board.circles.map((c) => {
              const p1 = getPt(c.center), p2 = getPt(c.edge);
              if (!p1 || !p2) return null;
              const r = Math.hypot(p2.x - p1.x, p2.y - p1.y);
              return <circle key={c.id} cx={p1.x} cy={p1.y} r={r} fill="rgba(167,139,250,0.08)" stroke={c.color ?? '#a78bfa'} strokeWidth="2" />;
            })}

            {board.segments.map((s) => {
              const p1 = getPt(s.a), p2 = getPt(s.b);
              if (!p1 || !p2) return null;
              let x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
              if (s.infinite) {
                const dx = p2.x - p1.x, dy = p2.y - p1.y;
                const len = Math.hypot(dx, dy) || 1;
                x1 -= (dx / len) * 900; y1 -= (dy / len) * 900;
                x2 += (dx / len) * 900; y2 += (dy / len) * 900;
              }
              return <line key={s.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={s.color ?? '#22d3ee'} strokeWidth="2.4" strokeDasharray={s.dashed ? '6 4' : undefined} />;
            })}

            {board.points.map((p) => {
              const isSel = selected.includes(p.id);
              return (
                <g key={p.id}>
                  <circle cx={p.x} cy={p.y} r={isSel ? 7 : 5} fill={isSel ? '#fbbf24' : '#38bdf8'} stroke="#fff" strokeWidth="1.5" />
                  <text x={p.x + 8} y={p.y - 8} fill="#e2e8f0" fontSize="12" fontWeight="600">{p.label}</text>
                </g>
              );
            })}
          </svg>
          <div className="mv-formula mt-2.5 text-xs">{measureMsg}</div>
        </GlassCard>

        <GlassCard className="xl:col-span-3 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Save Construction</div>
            <input type="text" placeholder="Name (e.g. Triangle ABC)" value={saveName} onChange={(e) => setSaveName(e.target.value)} className="mv-input text-xs" />
            <button type="button" onClick={() => { saveConstruction(saveName, JSON.stringify(board)); setSaveName(''); }} className="mv-btn-primary w-full text-xs py-2">
              <Save className="w-3.5 h-3.5" /> Save to Device
            </button>
          </div>
          <div className="pt-3 border-t border-slate-700/35 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Saved ({savedConstructions.length})</div>
            {savedConstructions.length === 0 ? (
              <div className="text-xs text-slate-500">No saved constructions yet.</div>
            ) : (
              savedConstructions.map((sc) => (
                <div key={sc.id} className="flex items-center justify-between gap-2 bg-space-950/75 border border-slate-700/35 rounded-xl px-2.5 py-2 text-xs">
                  <button type="button" onClick={() => setBoard(JSON.parse(sc.data))} className="text-cyan-300 hover:text-white truncate text-left">{sc.name}</button>
                  <button type="button" onClick={() => deleteConstruction(sc.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
