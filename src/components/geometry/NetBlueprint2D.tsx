import React from 'react';
import { formatNum } from '../../utils/cn';

interface NetBlueprint2DProps {
  solidId: string;
  solidName: string;
  dimA: number;
  dimB: number;
  dimC: number;
  sa: number;
  unfold: number;
  color: string;
}

export const NetBlueprint2D: React.FC<NetBlueprint2DProps> = ({
  solidId,
  solidName,
  dimA,
  dimB,
  dimC,
  sa,
  unfold,
  color,
}) => {
  const fillSoft = `${color}33`;
  const stroke = '#67e8f9';

  const renderDiagram = () => {
    switch (solidId) {
      case 'cube': {
        const s = 42;
        const faceArea = formatNum(dimA * dimA);
        return (
          <g transform="translate(150, 12)">
            {[
              [s, 0],
              [0, s],
              [s, s],
              [2 * s, s],
              [3 * s, s],
              [s, 2 * s],
            ].map(([x, y], i) => (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={s}
                  height={s}
                  fill={i === 2 ? `${color}55` : fillSoft}
                  stroke={stroke}
                  strokeWidth="1.5"
                />
                <text
                  x={x + s / 2}
                  y={y + s / 2 + 4}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {faceArea}
                </text>
              </g>
            ))}
            <text x={s * 2} y={3 * s + 16} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              6 congruent squares · side a = {formatNum(dimA)} u · total = {formatNum(sa)} u²
            </text>
          </g>
        );
      }

      case 'cuboid': {
        const l = 58;
        const w = 36;
        const h = 38;
        const ox = 128;
        const oy = 18;
        return (
          <g transform={`translate(${ox}, ${oy})`}>
            {/* Top */}
            <rect x={w} y={0} width={l} height={w} fill="rgba(129,140,248,0.28)" stroke="#a5b4fc" strokeWidth="1.5" />
            <text x={w + l / 2} y={w / 2 + 3} textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">l×w={formatNum(dimA * dimB)}</text>
            {/* Left, Front, Right, Back */}
            <rect x={0} y={w} width={w} height={h} fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
            <text x={w / 2} y={w + h / 2 + 3} textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">{formatNum(dimB * dimC)}</text>
            <rect x={w} y={w} width={l} height={h} fill={`${color}55`} stroke={stroke} strokeWidth="1.5" />
            <text x={w + l / 2} y={w + h / 2 + 3} textAnchor="middle" fill="#fff" fontSize="8.5" fontFamily="monospace">l×h={formatNum(dimA * dimC)}</text>
            <rect x={w + l} y={w} width={w} height={h} fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
            <text x={w + l + w / 2} y={w + h / 2 + 3} textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">{formatNum(dimB * dimC)}</text>
            <rect x={w + l + w} y={w} width={l} height={h} fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
            <text x={w + l + w + l / 2} y={w + h / 2 + 3} textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">{formatNum(dimA * dimC)}</text>
            {/* Base */}
            <rect x={w} y={w + h} width={l} height={w} fill="rgba(34,211,238,0.28)" stroke={stroke} strokeWidth="1.5" />
            <text x={w + l / 2} y={w + h + w / 2 + 3} textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">l×w={formatNum(dimA * dimB)}</text>
          </g>
        );
      }

      case 'cylinder': {
        const circum = 2 * Math.PI * dimA;
        const lat = circum * dimB;
        const cap = Math.PI * dimA * dimA;
        return (
          <g transform="translate(0, 8)">
            <circle cx="240" cy="24" r="20" fill="rgba(129,140,248,0.3)" stroke="#a5b4fc" strokeWidth="1.5" />
            <text x="240" y="27" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">πr²</text>
            <rect x="135" y="44" width="210" height="58" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
            <text x="240" y="70" textAnchor="middle" fill="#fff" fontSize="9.5" fontFamily="monospace">
              2πr = {formatNum(circum)} u × h = {formatNum(dimB)} u
            </text>
            <text x="240" y="84" textAnchor="middle" fill="#67e8f9" fontSize="8.5" fontFamily="monospace">
              lateral area = {formatNum(lat)} u²
            </text>
            <circle cx="240" cy="122" r="20" fill="rgba(34,211,238,0.3)" stroke={stroke} strokeWidth="1.5" />
            <text x="240" y="125" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">{formatNum(cap)}</text>
          </g>
        );
      }

      case 'cone': {
        const slant = Math.hypot(dimA, dimB);
        const arcDeg = Math.min(350, (dimA / slant) * 360);
        const lat = Math.PI * dimA * slant;
        const cap = Math.PI * dimA * dimA;
        const rad = (arcDeg * Math.PI) / 180;
        const R = 64;
        const sx = 240 - R * Math.sin(rad / 2);
        const sy = 14 + R * Math.cos(rad / 2);
        const ex = 240 + R * Math.sin(rad / 2);
        const ey = 14 + R * Math.cos(rad / 2);
        const large = arcDeg > 180 ? 1 : 0;
        return (
          <g>
            <path
              d={`M 240 14 L ${sx.toFixed(1)} ${sy.toFixed(1)} A ${R} ${R} 0 ${large} 0 ${ex.toFixed(1)} ${ey.toFixed(1)} Z`}
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="1.6"
            />
            <circle cx="240" cy="116" r="24" fill="rgba(34,211,238,0.3)" stroke={stroke} strokeWidth="1.5" />
            <text x="240" y="119" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontFamily="monospace">
              {formatNum(cap)}
            </text>
            <text x="240" y="152" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              sector θ ≈ {formatNum(arcDeg, 1)}° · l = {formatNum(slant)} u · lateral = {formatNum(lat)} u²
            </text>
          </g>
        );
      }

      case 'sq-pyramid': {
        const slant = Math.hypot(dimA / 2, dimB);
        const triA = 0.5 * dimA * slant;
        const cx = 240;
        const cy = 78;
        const s = 42;
        const h = 38;
        return (
          <g>
            <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} fill="rgba(34,211,238,0.3)" stroke={stroke} strokeWidth="1.5" />
            <text x={cx} y={cy + 3} textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">{formatNum(dimA * dimA)}</text>
            <polygon points={`${cx - s / 2},${cy - s / 2} ${cx + s / 2},${cy - s / 2} ${cx},${cy - s / 2 - h}`} fill={fillSoft} stroke={stroke} strokeWidth="1.4" />
            <polygon points={`${cx - s / 2},${cy + s / 2} ${cx + s / 2},${cy + s / 2} ${cx},${cy + s / 2 + h}`} fill={fillSoft} stroke={stroke} strokeWidth="1.4" />
            <polygon points={`${cx - s / 2},${cy - s / 2} ${cx - s / 2},${cy + s / 2} ${cx - s / 2 - h},${cy}`} fill="rgba(129,140,248,0.28)" stroke="#a5b4fc" strokeWidth="1.4" />
            <polygon points={`${cx + s / 2},${cy - s / 2} ${cx + s / 2},${cy + s / 2} ${cx + s / 2 + h},${cy}`} fill="rgba(129,140,248,0.28)" stroke="#a5b4fc" strokeWidth="1.4" />
            <text x="240" y="152" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              4 triangles (each {formatNum(triA)} u²) + 1 square ({formatNum(dimA * dimA)} u²)
            </text>
          </g>
        );
      }

      case 'octahedron': {
        const triA = (Math.sqrt(3) / 4) * dimA * dimA;
        const drawStar = (cx: number, fillA: string, fillB: string, label: string) => (
          <g transform={`translate(${cx}, 74)`}>
            <polygon points="0,0 -44,0 -22,-38" fill={fillA} stroke={stroke} strokeWidth="1.3" />
            <polygon points="0,0 44,0 22,-38" fill={fillB} stroke={stroke} strokeWidth="1.3" />
            <polygon points="0,0 -22,-38 22,-38" fill={fillA} stroke={stroke} strokeWidth="1.3" />
            <polygon points="0,0 -22,38 22,38" fill={fillB} stroke={stroke} strokeWidth="1.3" />
            <text x="0" y="56" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">{label}</text>
          </g>
        );
        return (
          <g>
            {drawStar(150, fillSoft, 'rgba(56,189,248,0.32)', 'Upper 4 faces')}
            {drawStar(330, 'rgba(129,140,248,0.28)', 'rgba(167,139,250,0.32)', 'Lower 4 faces')}
            <text x="240" y="152" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              8 equilateral triangles · each = {formatNum(triA)} u² · total SA = {formatNum(sa)} u²
            </text>
          </g>
        );
      }

      case 'tri-pyramid':
      case 'tetrahedron': {
        const triA = (Math.sqrt(3) / 4) * dimA * dimA;
        return (
          <g transform="translate(240, 78)">
            <polygon points="0,-54 -48,28 48,28" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
            <polygon points="-24,-13 24,-13 0,28" fill="rgba(34,211,238,0.38)" stroke={stroke} strokeWidth="1.5" />
            <text x="0" y="8" textAnchor="middle" fill="#fff" fontSize="8" fontFamily="monospace">{formatNum(triA)}</text>
            <text x="0" y="64" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              4 equilateral triangles · each = {formatNum(triA)} u² · total = {formatNum(sa)} u²
            </text>
          </g>
        );
      }

      default: {
        // Triangular, Pentagonal, Hexagonal prisms
        const sides = solidId === 'pent-prism' ? 5 : solidId === 'hex-prism' ? 6 : 3;
        const w = 210 / sides;
        const ox = 135;
        return (
          <g>
            {Array.from({ length: sides }).map((_, i) => (
              <rect
                key={i}
                x={ox + i * w}
                y={50}
                width={w}
                height={56}
                fill={i % 2 === 0 ? fillSoft : 'rgba(56,189,248,0.28)'}
                stroke={stroke}
                strokeWidth="1.4"
              />
            ))}
            <circle cx={ox + sides * w * 0.5} cy={30} r="17" fill="rgba(129,140,248,0.3)" stroke="#a5b4fc" strokeWidth="1.4" />
            <circle cx={ox + sides * w * 0.5} cy={126} r="17" fill="rgba(34,211,238,0.3)" stroke={stroke} strokeWidth="1.4" />
            <text x="240" y="154" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              {sides} rectangular faces + 2 {sides}-gon bases · total SA = {formatNum(sa)} u²
            </text>
          </g>
        );
      }
    }
  };

  return (
    <div className="mt-4 rounded-xl bg-space-950/75 border border-slate-700/40 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          2D Flat Net Blueprint — {solidName}
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          3D Unfold Sync: <strong className="text-cyan-300">{Math.round(unfold * 100)}%</strong> · SA = {formatNum(sa)} u²
        </span>
      </div>
      <svg viewBox="0 0 480 162" className="w-full h-36 sm:h-40 rounded-lg bg-space-950 border border-slate-800/80">
        {renderDiagram()}
      </svg>
    </div>
  );
};
