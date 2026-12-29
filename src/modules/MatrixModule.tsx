import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import {
  classifyMatrix,
  matrixAdjoint,
  matrixDeterminant,
  matrixInverse,
  matrixRREF,
  matrixTranspose,
  type Matrix2D,
} from '../utils/mathEngine';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type OpType = 'add' | 'sub' | 'scalar' | 'mul' | 'transpose' | 'det' | 'inverse' | 'adjoint' | 'rref';

const PRESETS: Record<string, Matrix2D> = {
  'Identity (I₂)': [[1, 0], [0, 1]],
  'Zero': [[0, 0], [0, 0]],
  'Diagonal': [[3, 0], [0, 5]],
  'Scalar': [[4, 0], [0, 4]],
  'Upper Tri': [[2, 3], [0, 4]],
  'Lower Tri': [[2, 0], [5, 4]],
  'Symmetric': [[2, 3], [3, 6]],
  'Singular': [[1, 2], [2, 4]],
  'Rotation 45°': [[0.71, -0.71], [0.71, 0.71]],
  'Shear X': [[1, 1], [0, 1]],
  'Reflect Y': [[-1, 0], [0, 1]],
  'Row (1×3)': [[2, 4, 6]],
  'Column (3×1)': [[1], [3], [5]],
};

export const MatrixModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [matA, setMatA] = useState<Matrix2D>([[2, 1], [1, 3]]);
  const [matB, setMatB] = useState<Matrix2D>([[1, 2], [0, 1]]);
  const [scalar, setScalar] = useState(2);
  const [op, setOp] = useState<OpType>('mul');

  const updateCell = (which: 'A' | 'B', r: number, c: number, val: string) => {
    const n = parseFloat(val);
    const num = Number.isFinite(n) ? n : 0;
    const setter = which === 'A' ? setMatA : setMatB;
    setter((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? num : v)) : row)));
  };

  const resize = (which: 'A' | 'B', rows: number, cols: number) => {
    const setter = which === 'A' ? setMatA : setMatB;
    setter((prev) =>
      Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => prev[r]?.[c] ?? (r === c ? 1 : 0))
      )
    );
  };

  const tagsA = useMemo(() => classifyMatrix(matA), [matA]);

  const result = useMemo<{ matrix?: Matrix2D; scalar?: number; note: string; steps?: string[]; error?: string }>(() => {
    const rA = matA.length, cA = matA[0].length;
    const rB = matB.length, cB = matB[0].length;
    switch (op) {
      case 'add':
        if (rA !== rB || cA !== cB) return { error: `Cannot add ${rA}×${cA} and ${rB}×${cB}`, note: 'Matrices must have identical dimensions.' };
        return { matrix: matA.map((r, i) => r.map((v, j) => v + matB[i][j])), note: 'Element-wise addition: (A+B)ᵢⱼ = Aᵢⱼ + Bᵢⱼ' };
      case 'sub':
        if (rA !== rB || cA !== cB) return { error: `Cannot subtract ${rA}×${cA} and ${rB}×${cB}`, note: 'Dimensions must match.' };
        return { matrix: matA.map((r, i) => r.map((v, j) => v - matB[i][j])), note: 'Element-wise subtraction: (A−B)ᵢⱼ = Aᵢⱼ − Bᵢⱼ' };
      case 'scalar':
        return { matrix: matA.map((r) => r.map((v) => v * scalar)), note: `Multiply every entry of A by k = ${scalar}` };
      case 'mul':
        if (cA !== rB) return { error: `Incompatible: A is ${rA}×${cA}, B is ${rB}×${cB}`, note: 'Columns of A must equal rows of B.' };
        return {
          matrix: matA.map((row) => matB[0].map((_, c) => row.reduce((sum, v, k) => sum + v * matB[k][c], 0))),
          note: 'Dot product of each row of A with each column of B.',
        };
      case 'transpose':
        return { matrix: matrixTranspose(matA), note: 'Rows become columns: (Aᵀ)ᵢⱼ = Aⱼᵢ' };
      case 'det': {
        if (rA !== cA) return { error: 'Determinant requires a square matrix.', note: 'Change A to n×n.' };
        const d = matrixDeterminant(matA);
        return { scalar: d, note: Math.abs(d) < 1e-9 ? 'Singular matrix (det = 0): collapses space.' : `Non-singular: scales area/volume by |${formatNum(d)}|.` };
      }
      case 'adjoint': {
        const adj = matrixAdjoint(matA);
        if (!adj) return { error: 'Adjoint requires a square matrix.', note: 'Change A to n×n.' };
        return { matrix: adj, note: 'Transpose of the cofactor matrix: adj(A) = Cᵀ' };
      }
      case 'inverse': {
        if (rA !== cA) return { error: 'Inverse requires a square matrix.', note: 'Change A to n×n.' };
        const inv = matrixInverse(matA);
        if (!inv) return { error: 'Matrix is singular (det = 0), no inverse exists.', note: 'A⁻¹ = adj(A) / det(A)' };
        return { matrix: inv, note: 'Verified identity: A · A⁻¹ = I' };
      }
      case 'rref': {
        const r = matrixRREF(matA);
        return { matrix: r.rref, scalar: r.rank, note: `Rank(A) = ${r.rank}`, steps: r.steps };
      }
    }
  }, [matA, matB, scalar, op]);

  // 2x2 Geometric Transform Preview
  const canTransform = matA.length === 2 && matA[0].length === 2;
  const det2 = canTransform ? matA[0][0] * matA[1][1] - matA[0][1] * matA[1][0] : 0;
  const tx = (x: number, y: number) => [matA[0][0] * x + matA[0][1] * y, matA[1][0] * x + matA[1][1] * y] as const;

  const renderMatrixBox = (M: Matrix2D, accent: string) => (
    <div className={`inline-grid gap-1.5 px-3 py-2 rounded-xl border-l-2 border-r-2 ${accent} bg-space-950/75`} style={{ gridTemplateColumns: `repeat(${M[0].length}, minmax(48px, auto))` }}>
      {M.flatMap((row, r) =>
        row.map((v, c) => (
          <div key={`${r}-${c}`} className="font-mono text-xs text-center text-white bg-space-900/90 px-2 py-1.5 rounded-lg border border-slate-700/35">
            {formatNum(v, 2)}
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Linear Algebra · RREF · 2×2 Space Transforms"
        title="Matrix Visualization Laboratory"
        subtitle="Edit matrices A & B, classify all 13 matrix types, run real operations with row-reduction steps, and visualize 2×2 geometric transformations."
        mode={mode}
        onModeChange={setMode}
      />

      {/* Preset Row */}
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(PRESETS).map(([label, m]) => (
          <button
            key={label}
            type="button"
            onClick={() => setMatA(m.map((r) => [...r]))}
            className="px-2.5 py-1 rounded-lg text-[11px] bg-space-900/75 border border-slate-700/40 text-slate-300 hover:border-cyan-400/50 hover:text-white transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'learn' && (
        <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="mv-formula">det([[a,b],[c,d]]) = ad − bc</div>
          <div className="mv-formula">A⁻¹ = (1/det A) · adj(A)</div>
          <div className="mv-formula">Columns of A show where unit vectors î and ĵ land!</div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Matrix Editors */}
        <GlassCard className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Matrix A */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-cyan-300">Matrix A ({matA.length}×{matA[0].length})</span>
                <select
                  value={`${matA.length}x${matA[0].length}`}
                  onChange={(e) => { const [r, c] = e.target.value.split('x').map(Number); resize('A', r, c); }}
                  className="bg-space-900 border border-slate-700/40 rounded-lg text-[11px] text-slate-200 px-2 py-1"
                >
                  {['2x2', '3x3', '1x3', '3x1', '2x3'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${matA[0].length}, minmax(0, 1fr))` }}>
                {matA.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`a-${r}-${c}`}
                      type="number"
                      step="0.5"
                      value={val}
                      onChange={(e) => updateCell('A', r, c, e.target.value)}
                      className="mv-input font-mono text-xs text-center py-2 px-1"
                    />
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {tagsA.map((t) => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/25 text-cyan-200">{t}</span>
                ))}
              </div>
            </div>

            {/* Matrix B */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-violet-300">Matrix B ({matB.length}×{matB[0].length})</span>
                <select
                  value={`${matB.length}x${matB[0].length}`}
                  onChange={(e) => { const [r, c] = e.target.value.split('x').map(Number); resize('B', r, c); }}
                  className="bg-space-900 border border-slate-700/40 rounded-lg text-[11px] text-slate-200 px-2 py-1"
                >
                  {['2x2', '3x3', '2x3', '3x2'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${matB[0].length}, minmax(0, 1fr))` }}>
                {matB.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`b-${r}-${c}`}
                      type="number"
                      step="0.5"
                      value={val}
                      onChange={(e) => updateCell('B', r, c, e.target.value)}
                      className="mv-input font-mono text-xs text-center py-2 px-1"
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Operation buttons */}
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-700/35">
            {([
              ['add', 'A + B'],
              ['sub', 'A − B'],
              ['scalar', 'k · A'],
              ['mul', 'A × B'],
              ['transpose', 'Aᵀ'],
              ['det', 'det(A)'],
              ['adjoint', 'adj(A)'],
              ['inverse', 'A⁻¹'],
              ['rref', 'RREF & Rank'],
            ] as [OpType, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setOp(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${op === id ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950/70 text-slate-300 border-slate-700/40 hover:border-cyan-400/40'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {op === 'scalar' && <ControlSlider label="Scalar k" value={scalar} min={-5} max={5} step={0.5} onChange={setScalar} />}

          {/* Result box */}
          <div className="rounded-xl bg-space-950/75 border border-slate-700/40 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Computed Result</div>
            {result.error ? (
              <div className="text-xs text-rose-300">{result.error}</div>
            ) : (
              <div className="flex flex-wrap items-center gap-4">
                {result.matrix && renderMatrixBox(result.matrix, 'border-emerald-400')}
                {result.scalar !== undefined && !result.matrix && (
                  <div className="font-mono text-2xl font-bold text-emerald-300">{formatNum(result.scalar, 4)}</div>
                )}
                {op === 'rref' && result.scalar !== undefined && (
                  <div className="font-mono text-sm text-cyan-300">Rank = {result.scalar}</div>
                )}
              </div>
            )}
            <div className="text-xs text-slate-400">{result.note}</div>
            {result.steps && result.steps.length > 0 && (
              <div className="space-y-1 pt-2 border-t border-slate-800">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">Row Operation Steps</div>
                {result.steps.map((s, idx) => (
                  <div key={idx} className="font-mono text-[11px] text-slate-300">{idx + 1}. {s}</div>
                ))}
              </div>
            )}
          </div>
        </GlassCard>

        {/* 2x2 Geometric Transformation Canvas */}
        <GlassCard className="xl:col-span-5 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">2×2 Geometric Transform</h3>
              <p className="text-xs text-slate-400">Unit square mapped by Matrix A</p>
            </div>
            {canTransform && (
              <span className="font-mono text-xs text-cyan-300 bg-space-950 px-2 py-1 rounded-lg border border-cyan-500/20">
                det = {formatNum(det2, 2)}
              </span>
            )}
          </div>

          {canTransform ? (
            <svg viewBox="-150 -150 300 300" className="w-full flex-1 min-h-[300px] rounded-xl bg-space-950 border border-slate-700/40">
              {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
                <g key={k}>
                  <line x1={k * 36} y1="-150" x2={k * 36} y2="150" stroke={k === 0 ? 'rgba(148,163,184,0.4)' : 'rgba(56,189,248,0.08)'} />
                  <line x1="-150" y1={k * 36} x2="150" y2={k * 36} stroke={k === 0 ? 'rgba(148,163,184,0.4)' : 'rgba(56,189,248,0.08)'} />
                </g>
              ))}
              {/* Original unit square */}
              <polygon points="0,0 36,0 36,-36 0,-36" fill="rgba(148,163,184,0.12)" stroke="rgba(148,163,184,0.45)" strokeDasharray="3 3" />
              {/* Transformed unit square */}
              {(() => {
                const p0 = [0, 0];
                const p1 = tx(1, 0);
                const p2 = tx(1, 1);
                const p3 = tx(0, 1);
                const s = 36;
                const pts = `${p0[0] * s},${-p0[1] * s} ${p1[0] * s},${-p1[1] * s} ${p2[0] * s},${-p2[1] * s} ${p3[0] * s},${-p3[1] * s}`;
                return (
                  <>
                    <polygon points={pts} fill="rgba(14,165,233,0.28)" stroke="#22d3ee" strokeWidth="2.2" />
                    <line x1="0" y1="0" x2={p1[0] * s} y2={-p1[1] * s} stroke="#34d399" strokeWidth="3" />
                    <line x1="0" y1="0" x2={p3[0] * s} y2={-p3[1] * s} stroke="#f43f5e" strokeWidth="3" />
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="flex-1 min-h-[260px] rounded-xl bg-space-950/70 border border-slate-700/35 flex items-center justify-center p-6 text-center text-xs text-slate-400">
              Select a <strong className="text-white mx-1">2×2</strong> Matrix A to inspect the live 2D space transformation of the unit square and basis vectors î, ĵ.
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-emerald-300">● î → ({formatNum(matA[0][0], 1)}, {formatNum(matA[1]?.[0] ?? 0, 1)})</span>
            <span className="text-rose-300">● ĵ → ({formatNum(matA[0][1] ?? 0, 1)}, {formatNum(matA[1]?.[1] ?? 0, 1)})</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
