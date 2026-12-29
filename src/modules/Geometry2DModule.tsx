import React, { useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { formatNum, degToRad } from '../utils/cn';
import type { LearningMode } from '../types/math';

type ShapeCategory = 'Lines & Primitives' | 'Angles' | 'Triangles' | 'Quadrilaterals' | 'Polygons' | 'Circles';

interface ShapeDef {
  id: string;
  name: string;
  category: ShapeCategory;
  formula: string;
  info: string;
}

const SHAPES: ShapeDef[] = [
  // Lines & Primitives
  { id: 'point', name: 'Point', category: 'Lines & Primitives', formula: '0 dimensions (x, y)', info: 'An exact location in space with no length, width, or thickness.' },
  { id: 'line', name: 'Line', category: 'Lines & Primitives', formula: '↔AB  (infinite length)', info: 'Extends endlessly in both opposite directions.' },
  { id: 'segment', name: 'Line Segment', category: 'Lines & Primitives', formula: 'd = √((x₂−x₁)²+(y₂−y₁)²)', info: 'Part of a line bounded by two distinct endpoints.' },
  { id: 'ray', name: 'Ray', category: 'Lines & Primitives', formula: '→AB', info: 'Starts at a fixed endpoint and extends endlessly in one direction.' },
  { id: 'parallel', name: 'Parallel Lines', category: 'Lines & Primitives', formula: 'l₁ ∥ l₂  (m₁ = m₂)', info: 'Coplanar lines that remain equidistant and never intersect.' },
  { id: 'perpendicular', name: 'Perpendicular Lines', category: 'Lines & Primitives', formula: 'l₁ ⊥ l₂  (m₁·m₂ = −1)', info: 'Lines intersecting at exactly 90° (a right angle).' },
  { id: 'intersecting', name: 'Intersecting Lines', category: 'Lines & Primitives', formula: 'Vertically opposite angles equal', info: 'Two lines crossing at a single common point.' },
  // Angles
  { id: 'acute', name: 'Acute Angle', category: 'Angles', formula: '0° < θ < 90°', info: 'Sharper than a right angle.' },
  { id: 'right', name: 'Right Angle', category: 'Angles', formula: 'θ = 90° = π/2 rad', info: 'Forms a square corner between two perpendicular rays.' },
  { id: 'obtuse', name: 'Obtuse Angle', category: 'Angles', formula: '90° < θ < 180°', info: 'Wider than a right angle, narrower than a straight line.' },
  { id: 'straight', name: 'Straight Angle', category: 'Angles', formula: 'θ = 180° = π rad', info: 'Forms a perfectly straight line.' },
  { id: 'reflex', name: 'Reflex Angle', category: 'Angles', formula: '180° < θ < 360°', info: 'Larger than a straight angle but less than a full turn.' },
  // Triangles
  { id: 'equilateral', name: 'Equilateral Triangle', category: 'Triangles', formula: 'P = 3a,  A = (√3/4)a²', info: 'All 3 sides equal and all 3 angles are 60°.' },
  { id: 'isosceles', name: 'Isosceles Triangle', category: 'Triangles', formula: 'P = 2l + b,  A = ½bh', info: 'At least 2 equal sides and 2 equal base angles.' },
  { id: 'scalene', name: 'Scalene Triangle', category: 'Triangles', formula: 'Heron: √(s(s−a)(s−b)(s−c))', info: 'All 3 sides and all 3 angles have different measures.' },
  { id: 'right-tri', name: 'Right-Angled Triangle', category: 'Triangles', formula: 'c = √(a² + b²),  A = ½ab', info: 'Contains one 90° angle opposite the hypotenuse.' },
  // Quadrilaterals
  { id: 'square', name: 'Square', category: 'Quadrilaterals', formula: 'P = 4a,  A = a²,  d = a√2', info: 'Four equal sides and four 90° angles.' },
  { id: 'rectangle', name: 'Rectangle', category: 'Quadrilaterals', formula: 'P = 2(l+w),  A = lw,  d = √(l²+w²)', info: 'Opposite sides equal and all four angles are 90°.' },
  { id: 'parallelogram', name: 'Parallelogram', category: 'Quadrilaterals', formula: 'P = 2(a+b),  A = b·h', info: 'Opposite sides parallel and equal; opposite angles equal.' },
  { id: 'rhombus', name: 'Rhombus', category: 'Quadrilaterals', formula: 'P = 4a,  A = ½·d₁·d₂', info: 'Four equal sides with perpendicular bisecting diagonals.' },
  { id: 'trapezium', name: 'Trapezium', category: 'Quadrilaterals', formula: 'A = ½(a + b)·h', info: 'A quadrilateral with exactly one pair of parallel sides.' },
  { id: 'kite', name: 'Kite', category: 'Quadrilaterals', formula: 'A = ½·d₁·d₂', info: 'Two pairs of adjacent equal sides; diagonals intersect at 90°.' },
  // Regular Polygons
  { id: 'pentagon', name: 'Pentagon (5)', category: 'Polygons', formula: 'Int. angle = 108°,  A = ¼√(5(5+2√5))s²', info: '5-sided polygon; interior angle sum = 540°.' },
  { id: 'hexagon', name: 'Hexagon (6)', category: 'Polygons', formula: 'Int. angle = 120°,  A = (3√3/2)s²', info: '6-sided polygon; interior angle sum = 720°.' },
  { id: 'heptagon', name: 'Heptagon (7)', category: 'Polygons', formula: 'Int. angle ≈ 128.57°', info: '7-sided polygon; interior angle sum = 900°.' },
  { id: 'octagon', name: 'Octagon (8)', category: 'Polygons', formula: 'Int. angle = 135°,  A = 2(1+√2)s²', info: '8-sided polygon; interior angle sum = 1080°.' },
  { id: 'nonagon', name: 'Nonagon (9)', category: 'Polygons', formula: 'Int. angle = 140°', info: '9-sided polygon; interior angle sum = 1260°.' },
  { id: 'decagon', name: 'Decagon (10)', category: 'Polygons', formula: 'Int. angle = 144°', info: '10-sided polygon; interior angle sum = 1440°.' },
  // Circles
  { id: 'circle', name: 'Circle', category: 'Circles', formula: 'C = 2πr,  A = πr²', info: 'Set of all points equidistant from a fixed center.' },
  { id: 'semicircle', name: 'Semicircle', category: 'Circles', formula: 'P = πr + 2r,  A = ½πr²', info: 'Half of a circle bounded by a diameter and arc.' },
  { id: 'quadrant', name: 'Quadrant', category: 'Circles', formula: 'P = ½πr + 2r,  A = ¼πr²', info: 'One quarter (90°) of a full circle.' },
  { id: 'sector', name: 'Sector', category: 'Circles', formula: 'A = (θ/360)πr²,  L = (θ/360)2πr', info: 'Pie-slice region bounded by two radii and an arc.' },
  { id: 'segment-circle', name: 'Circular Segment', category: 'Circles', formula: 'A = ½r²(θ − sin θ)', info: 'Region bounded by a chord and its subtended arc.' },
  { id: 'arc', name: 'Arc & Chord', category: 'Circles', formula: 'Chord = 2r·sin(θ/2)', info: 'A chord connects two points on a circle; an arc runs along the curve.' },
  { id: 'tangent', name: 'Tangent Line', category: 'Circles', formula: 'Tangent ⊥ Radius at touch point', info: 'Touches a circle at exactly one point.' },
  { id: 'secant', name: 'Secant Line', category: 'Circles', formula: 'Intersects circle at 2 points', info: 'A line passing straight through two distinct points on a circle.' },
  { id: 'concentric', name: 'Concentric Circles', category: 'Circles', formula: 'Ring Area = π(R² − r²)', info: 'Two or more circles sharing the exact same center.' },
];

const CATEGORIES: ShapeCategory[] = ['Lines & Primitives', 'Angles', 'Triangles', 'Quadrilaterals', 'Polygons', 'Circles'];

const POLYGON_SIDES: Record<string, number> = {
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
  nonagon: 9,
  decagon: 10,
};

function regularPolygonPoints(n: number, cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export const Geometry2DModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [category, setCategory] = useState<ShapeCategory>('Quadrilaterals');
  const [shapeId, setShapeId] = useState<string>('rectangle');
  const [dimA, setDimA] = useState(8);
  const [dimB, setDimB] = useState(5);
  const [dimC, setDimC] = useState(6);
  const [angleDeg, setAngleDeg] = useState(60);
  const [showLabels, setShowLabels] = useState(true);
  const [showDiagonals, setShowDiagonals] = useState(true);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);

  const shape = useMemo(() => SHAPES.find((s) => s.id === shapeId) ?? SHAPES[0], [shapeId]);
  const categoryShapes = useMemo(() => SHAPES.filter((s) => s.category === category), [category]);

  const handleCategoryChange = (cat: ShapeCategory) => {
    setCategory(cat);
    const first = SHAPES.find((s) => s.category === cat);
    if (first) {
      setShapeId(first.id);
      if (first.id === 'acute') setAngleDeg(48);
      if (first.id === 'right') setAngleDeg(90);
      if (first.id === 'obtuse') setAngleDeg(130);
      if (first.id === 'straight') setAngleDeg(180);
      if (first.id === 'reflex') setAngleDeg(240);
      if (first.id === 'sector' || first.id === 'segment-circle' || first.id === 'arc') setAngleDeg(75);
    }
  };

  // Real-time mathematical calculations
  const metrics = useMemo(() => {
    const out: { label: string; value: string }[] = [];
    if (POLYGON_SIDES[shapeId]) {
      const n = POLYGON_SIDES[shapeId];
      const s = dimA;
      const area = (n * s * s) / (4 * Math.tan(Math.PI / n));
      const peri = n * s;
      const intAngle = ((n - 2) * 180) / n;
      const diags = (n * (n - 3)) / 2;
      out.push(
        { label: 'Perimeter', value: `${formatNum(peri)} u` },
        { label: 'Area', value: `${formatNum(area)} u²` },
        { label: 'Interior Angle', value: `${formatNum(intAngle)}°` },
        { label: 'Angle Sum', value: `${(n - 2) * 180}°` },
        { label: 'Diagonals', value: `${diags}` },
        { label: 'Exterior Angle', value: `${formatNum(360 / n)}°` }
      );
      return out;
    }

    switch (shapeId) {
      case 'square':
        out.push(
          { label: 'Perimeter', value: `${formatNum(4 * dimA)} u` },
          { label: 'Area', value: `${formatNum(dimA * dimA)} u²` },
          { label: 'Diagonal', value: `${formatNum(dimA * Math.SQRT2)} u` },
          { label: 'Angles', value: '90° × 4' }
        );
        break;
      case 'rectangle':
        out.push(
          { label: 'Perimeter', value: `${formatNum(2 * (dimA + dimB))} u` },
          { label: 'Area', value: `${formatNum(dimA * dimB)} u²` },
          { label: 'Diagonal', value: `${formatNum(Math.hypot(dimA, dimB))} u` },
          { label: 'Angles', value: '90° × 4' }
        );
        break;
      case 'parallelogram': {
        const h = dimB * Math.sin(degToRad(Math.max(20, Math.min(85, angleDeg))));
        out.push(
          { label: 'Perimeter', value: `${formatNum(2 * (dimA + dimB))} u` },
          { label: 'Height (h)', value: `${formatNum(h)} u` },
          { label: 'Area', value: `${formatNum(dimA * h)} u²` },
          { label: 'Adjacent Angle', value: `${formatNum(180 - Math.max(20, Math.min(85, angleDeg)))}°` }
        );
        break;
      }
      case 'rhombus': {
        const side = Math.hypot(dimA / 2, dimB / 2);
        out.push(
          { label: 'Side Length', value: `${formatNum(side)} u` },
          { label: 'Perimeter', value: `${formatNum(4 * side)} u` },
          { label: 'Area', value: `${formatNum(0.5 * dimA * dimB)} u²` },
          { label: 'Diagonals', value: `${formatNum(dimA)}, ${formatNum(dimB)}` }
        );
        break;
      }
      case 'trapezium': {
        const leg = Math.hypot((dimA - dimB) / 2, dimC);
        out.push(
          { label: 'Area', value: `${formatNum(0.5 * (dimA + dimB) * dimC)} u²` },
          { label: 'Perimeter (iso.)', value: `${formatNum(dimA + dimB + 2 * leg)} u` },
          { label: 'Midsegment', value: `${formatNum((dimA + dimB) / 2)} u` }
        );
        break;
      }
      case 'kite':
        out.push(
          { label: 'Area', value: `${formatNum(0.5 * dimA * dimB)} u²` },
          { label: 'Diag 1 (d₁)', value: `${formatNum(dimA)} u` },
          { label: 'Diag 2 (d₂)', value: `${formatNum(dimB)} u` },
          { label: 'Diag Angle', value: '90°' }
        );
        break;
      case 'equilateral':
        out.push(
          { label: 'Perimeter', value: `${formatNum(3 * dimA)} u` },
          { label: 'Height', value: `${formatNum((Math.sqrt(3) / 2) * dimA)} u` },
          { label: 'Area', value: `${formatNum((Math.sqrt(3) / 4) * dimA * dimA)} u²` },
          { label: 'Each Angle', value: '60°' }
        );
        break;
      case 'isosceles': {
        const half = dimA / 2;
        const leg = Math.hypot(half, dimB);
        const apex = (2 * Math.atan2(half, dimB) * 180) / Math.PI;
        out.push(
          { label: 'Equal Legs', value: `${formatNum(leg)} u` },
          { label: 'Perimeter', value: `${formatNum(dimA + 2 * leg)} u` },
          { label: 'Area', value: `${formatNum(0.5 * dimA * dimB)} u²` },
          { label: 'Apex / Base ∠', value: `${formatNum(apex)}° / ${formatNum((180 - apex) / 2)}°` }
        );
        break;
      }
      case 'scalene': {
        const a = dimA;
        const b = dimB;
        const c = Math.max(Math.abs(a - b) + 0.5, Math.min(a + b - 0.5, dimC));
        const s = (a + b + c) / 2;
        const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
        out.push(
          { label: 'Sides', value: `${formatNum(a)}, ${formatNum(b)}, ${formatNum(c)}` },
          { label: 'Perimeter', value: `${formatNum(a + b + c)} u` },
          { label: 'Semi-perimeter', value: `${formatNum(s)} u` },
          { label: 'Area (Heron)', value: `${formatNum(area)} u²` }
        );
        break;
      }
      case 'right-tri': {
        const hyp = Math.hypot(dimA, dimB);
        out.push(
          { label: 'Hypotenuse', value: `${formatNum(hyp)} u` },
          { label: 'Perimeter', value: `${formatNum(dimA + dimB + hyp)} u` },
          { label: 'Area', value: `${formatNum(0.5 * dimA * dimB)} u²` },
          { label: 'Angle θ', value: `${formatNum((Math.atan2(dimB, dimA) * 180) / Math.PI)}°` }
        );
        break;
      }
      case 'circle':
      case 'tangent':
      case 'secant':
        out.push(
          { label: 'Radius (r)', value: `${formatNum(dimA)} u` },
          { label: 'Diameter (d)', value: `${formatNum(2 * dimA)} u` },
          { label: 'Circumference', value: `${formatNum(2 * Math.PI * dimA)} u` },
          { label: 'Area', value: `${formatNum(Math.PI * dimA * dimA)} u²` }
        );
        break;
      case 'semicircle':
        out.push(
          { label: 'Radius (r)', value: `${formatNum(dimA)} u` },
          { label: 'Arc Length', value: `${formatNum(Math.PI * dimA)} u` },
          { label: 'Perimeter', value: `${formatNum(Math.PI * dimA + 2 * dimA)} u` },
          { label: 'Area', value: `${formatNum(0.5 * Math.PI * dimA * dimA)} u²` }
        );
        break;
      case 'quadrant':
        out.push(
          { label: 'Radius (r)', value: `${formatNum(dimA)} u` },
          { label: 'Perimeter', value: `${formatNum(0.5 * Math.PI * dimA + 2 * dimA)} u` },
          { label: 'Area', value: `${formatNum(0.25 * Math.PI * dimA * dimA)} u²` }
        );
        break;
      case 'sector':
      case 'segment-circle':
      case 'arc': {
        const rad = degToRad(angleDeg);
        const arcLen = dimA * rad;
        const chord = 2 * dimA * Math.sin(rad / 2);
        const sectorArea = 0.5 * dimA * dimA * rad;
        const segArea = 0.5 * dimA * dimA * (rad - Math.sin(rad));
        out.push(
          { label: 'Arc Length', value: `${formatNum(arcLen)} u` },
          { label: 'Chord Length', value: `${formatNum(chord)} u` },
          { label: 'Sector Area', value: `${formatNum(sectorArea)} u²` },
          { label: 'Segment Area', value: `${formatNum(segArea)} u²` }
        );
        break;
      }
      case 'concentric': {
        const R = Math.max(dimA, dimB);
        const r = Math.min(dimA, dimB) * 0.7;
        out.push(
          { label: 'Outer R / Inner r', value: `${formatNum(R)} / ${formatNum(r)}` },
          { label: 'Annulus Area', value: `${formatNum(Math.PI * (R * R - r * r))} u²` }
        );
        break;
      }
      case 'acute':
      case 'right':
      case 'obtuse':
      case 'straight':
      case 'reflex': {
        const eff = shapeId === 'right' ? 90 : shapeId === 'straight' ? 180 : angleDeg;
        const type =
          eff < 90 ? 'Acute' : eff === 90 ? 'Right' : eff < 180 ? 'Obtuse' : eff === 180 ? 'Straight' : 'Reflex';
        out.push(
          { label: 'Degrees', value: `${formatNum(eff)}°` },
          { label: 'Radians', value: `${formatNum(degToRad(eff))} rad` },
          { label: 'Classification', value: type },
          { label: 'Supplement / Comp.', value: eff <= 90 ? `${formatNum(90 - eff)}° comp.` : eff <= 180 ? `${formatNum(180 - eff)}° supp.` : `${formatNum(360 - eff)}° explem.` }
        );
        break;
      }
      case 'segment':
        out.push({ label: 'Length', value: `${formatNum(dimA)} u` }, { label: 'Midpoint', value: 'x = d/2' });
        break;
      case 'intersecting':
        out.push({ label: 'Acute Pair', value: `${formatNum(angleDeg)}°` }, { label: 'Obtuse Pair', value: `${formatNum(180 - angleDeg)}°` });
        break;
      default:
        out.push({ label: 'Dimensions', value: shapeId === 'point' ? '0D' : '1D' }, { label: 'Type', value: shape.name });
    }
    return out;
  }, [shapeId, dimA, dimB, dimC, angleDeg, shape.name]);

  // SVG Renderer
  const renderSvg = () => {
    const cx = 250;
    const cy = 175;
    const stroke = '#22d3ee';
    const fill = 'rgba(14, 165, 233, 0.22)';

    if (POLYGON_SIDES[shapeId]) {
      const n = POLYGON_SIDES[shapeId];
      const r = 65 + (dimA / 12) * 55;
      return (
        <>
          <polygon points={regularPolygonPoints(n, cx, cy, r)} fill={fill} stroke={stroke} strokeWidth="2.5" />
          {showDiagonals &&
            Array.from({ length: n }).map((_, i) => {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
              return (
                <line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={cx + r * Math.cos(a)}
                  y2={cy + r * Math.sin(a)}
                  stroke="rgba(167,139,250,0.45)"
                  strokeDasharray="4 4"
                />
              );
            })}
          {Array.from({ length: n }).map((_, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
            const px = cx + r * Math.cos(a);
            const py = cy + r * Math.sin(a);
            return (
              <g key={`v-${i}`}>
                <circle cx={px} cy={py} r="4.5" fill="#a78bfa" stroke="#fff" strokeWidth="1.2" />
                {showLabels && (
                  <text x={cx + (r + 16) * Math.cos(a)} y={cy + (r + 16) * Math.sin(a) + 4} textAnchor="middle" fill="#cbd5e1" fontSize="11">
                    V{i + 1}
                  </text>
                )}
              </g>
            );
          })}
          {showLabels && <text x={cx} y={cy + 4} textAnchor="middle" fill="#67e8f9" fontSize="13" fontWeight="600">{n}-gon · s={dimA}</text>}
        </>
      );
    }

    switch (shapeId) {
      case 'point':
        return (
          <>
            <circle cx={cx} cy={cy} r="7" fill="#22d3ee" stroke="#fff" strokeWidth="2" />
            <text x={cx + 14} y={cy - 10} fill="#e2e8f0" fontSize="14" fontWeight="600">P(x, y)</text>
          </>
        );
      case 'line':
        return (
          <>
            <line x1="60" y1={cy} x2="440" y2={cy} stroke={stroke} strokeWidth="3" />
            <polygon points="50,175 66,167 66,183" fill={stroke} />
            <polygon points="450,175 434,167 434,183" fill={stroke} />
            <circle cx="170" cy={cy} r="5" fill="#a78bfa" />
            <circle cx="330" cy={cy} r="5" fill="#a78bfa" />
            {showLabels && <><text x="170" y={cy - 14} textAnchor="middle" fill="#e2e8f0">A</text><text x="330" y={cy - 14} textAnchor="middle" fill="#e2e8f0">B</text></>}
          </>
        );
      case 'segment': {
        const len = Math.min(340, dimA * 28);
        return (
          <>
            <line x1={cx - len / 2} y1={cy} x2={cx + len / 2} y2={cy} stroke={stroke} strokeWidth="3.5" />
            <circle cx={cx - len / 2} cy={cy} r="6" fill="#a78bfa" stroke="#fff" strokeWidth="1.5" />
            <circle cx={cx + len / 2} cy={cy} r="6" fill="#a78bfa" stroke="#fff" strokeWidth="1.5" />
            {showLabels && <text x={cx} y={cy - 18} textAnchor="middle" fill="#67e8f9" fontSize="13">Length = {dimA} u</text>}
          </>
        );
      }
      case 'ray':
        return (
          <>
            <line x1="110" y1={cy} x2="420" y2={cy} stroke={stroke} strokeWidth="3.5" />
            <circle cx="110" cy={cy} r="6" fill="#a78bfa" stroke="#fff" strokeWidth="1.5" />
            <polygon points="432,175 414,166 414,184" fill={stroke} />
            {showLabels && <text x="110" y={cy - 15} textAnchor="middle" fill="#e2e8f0">Origin O</text>}
          </>
        );
      case 'parallel':
        return (
          <>
            <line x1="80" y1="130" x2="420" y2="130" stroke={stroke} strokeWidth="3" />
            <line x1="80" y1="220" x2="420" y2="220" stroke="#818cf8" strokeWidth="3" />
            <text x="250" y="116" textAnchor="middle" fill="#67e8f9" fontSize="12">l₁ ∥ l₂  (same slope)</text>
            <line x1="250" y1="130" x2="250" y2="220" stroke="#94a3b8" strokeDasharray="4 4" />
            <text x="260" y="178" fill="#cbd5e1" fontSize="11">constant d</text>
          </>
        );
      case 'perpendicular':
        return (
          <>
            <line x1="80" y1={cy + 30} x2="420" y2={cy + 30} stroke={stroke} strokeWidth="3" />
            <line x1={cx} y1="60" x2={cx} y2="290" stroke="#818cf8" strokeWidth="3" />
            <rect x={cx} y={cy + 10} width="20" height="20" fill="none" stroke="#34d399" strokeWidth="2" />
            <text x={cx + 30} y={cy + 16} fill="#34d399" fontSize="12">90°</text>
          </>
        );
      case 'intersecting': {
        const rad = degToRad(angleDeg);
        const r = 135;
        return (
          <>
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={stroke} strokeWidth="3" />
            <line x1={cx - r * Math.cos(rad)} y1={cy + r * Math.sin(rad)} x2={cx + r * Math.cos(rad)} y2={cy - r * Math.sin(rad)} stroke="#a78bfa" strokeWidth="3" />
            <circle cx={cx} cy={cy} r="5" fill="#fff" />
            <text x={cx + 42} y={cy - 12} fill="#67e8f9" fontSize="12">{angleDeg}°</text>
            <text x={cx - 60} y={cy - 12} fill="#a78bfa" fontSize="12">{180 - angleDeg}°</text>
          </>
        );
      }
      case 'acute':
      case 'right':
      case 'obtuse':
      case 'straight':
      case 'reflex': {
        const eff = shapeId === 'right' ? 90 : shapeId === 'straight' ? 180 : angleDeg;
        const rad = degToRad(eff);
        const r = 125;
        const arcR = 45;
        const ex = cx + arcR * Math.cos(rad);
        const ey = cy - arcR * Math.sin(rad);
        const largeArc = eff > 180 ? 1 : 0;
        return (
          <>
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={stroke} strokeWidth="3.5" />
            <line x1={cx} y1={cy} x2={cx + r * Math.cos(rad)} y2={cy - r * Math.sin(rad)} stroke="#a78bfa" strokeWidth="3.5" />
            {eff === 90 ? (
              <rect x={cx} y={cy - 24} width="24" height="24" fill="rgba(52,211,153,0.18)" stroke="#34d399" strokeWidth="2" />
            ) : (
              <path
                d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ex} ${ey}`}
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
              />
            )}
            <circle cx={cx} cy={cy} r="5.5" fill="#fff" />
            <text x={cx + 62} y={cy - 22} fill="#34d399" fontSize="15" fontWeight="600">{eff}°</text>
          </>
        );
      }
      case 'square': {
        const s = Math.min(210, dimA * 18);
        const x = cx - s / 2;
        const y = cy - s / 2;
        return (
          <>
            <rect x={x} y={y} width={s} height={s} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showDiagonals && (
              <>
                <line x1={x} y1={y} x2={x + s} y2={y + s} stroke="#a78bfa" strokeDasharray="5 4" strokeWidth="1.6" />
                <line x1={x + s} y1={y} x2={x} y2={y + s} stroke="#a78bfa" strokeDasharray="5 4" strokeWidth="1.6" />
              </>
            )}
            {showLabels && <text x={cx} y={y + s + 22} textAnchor="middle" fill="#67e8f9" fontSize="13">a = {dimA}</text>}
          </>
        );
      }
      case 'rectangle': {
        const w = Math.min(280, dimA * 22);
        const h = Math.min(200, dimB * 22);
        const x = cx - w / 2;
        const y = cy - h / 2;
        return (
          <>
            <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showDiagonals && <line x1={x} y1={y + h} x2={x + w} y2={y} stroke="#a78bfa" strokeDasharray="5 4" strokeWidth="1.8" />}
            {showLabels && (
              <>
                <text x={cx} y={y + h + 22} textAnchor="middle" fill="#67e8f9" fontSize="13">l = {dimA}</text>
                <text x={x - 16} y={cy + 4} textAnchor="end" fill="#67e8f9" fontSize="13">w = {dimB}</text>
              </>
            )}
          </>
        );
      }
      case 'parallelogram': {
        const w = Math.min(210, dimA * 18);
        const h = Math.min(140, dimB * 16);
        const skew = h / Math.tan(degToRad(Math.max(35, Math.min(85, angleDeg))));
        const pts = `${cx - w / 2 - skew / 2},${cy + h / 2} ${cx + w / 2 - skew / 2},${cy + h / 2} ${cx + w / 2 + skew / 2},${cy - h / 2} ${cx - w / 2 + skew / 2},${cy - h / 2}`;
        return (
          <>
            <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showDiagonals && (
              <line x1={cx - w / 2 + skew / 2} y1={cy - h / 2} x2={cx - w / 2 + skew / 2} y2={cy + h / 2} stroke="#34d399" strokeDasharray="4 4" strokeWidth="1.8" />
            )}
            {showLabels && <text x={cx} y={cy + h / 2 + 22} textAnchor="middle" fill="#67e8f9" fontSize="13">b = {dimA}</text>}
          </>
        );
      }
      case 'rhombus':
      case 'kite': {
        const d1 = Math.min(280, dimA * 22);
        const d2 = Math.min(220, dimB * 22);
        const offset = shapeId === 'kite' ? -d2 * 0.16 : 0;
        const pts = `${cx},${cy - d2 / 2} ${cx + d1 / 2},${cy + offset} ${cx},${cy + d2 / 2} ${cx - d1 / 2},${cy + offset}`;
        return (
          <>
            <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showDiagonals && (
              <>
                <line x1={cx - d1 / 2} y1={cy + offset} x2={cx + d1 / 2} y2={cy + offset} stroke="#a78bfa" strokeDasharray="4 4" />
                <line x1={cx} y1={cy - d2 / 2} x2={cx} y2={cy + d2 / 2} stroke="#34d399" strokeDasharray="4 4" />
              </>
            )}
          </>
        );
      }
      case 'trapezium': {
        const a = Math.min(280, dimA * 22);
        const b = Math.min(220, dimB * 18);
        const h = Math.min(170, dimC * 18);
        const pts = `${cx - a / 2},${cy + h / 2} ${cx + a / 2},${cy + h / 2} ${cx + b / 2},${cy - h / 2} ${cx - b / 2},${cy - h / 2}`;
        return (
          <>
            <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showLabels && (
              <>
                <text x={cx} y={cy + h / 2 + 22} textAnchor="middle" fill="#67e8f9" fontSize="12">a = {dimA}</text>
                <text x={cx} y={cy - h / 2 - 10} textAnchor="middle" fill="#67e8f9" fontSize="12">b = {dimB}</text>
                <text x={cx + 8} y={cy + 4} fill="#34d399" fontSize="12">h = {dimC}</text>
              </>
            )}
          </>
        );
      }
      case 'equilateral':
      case 'isosceles':
      case 'scalene': {
        const base = Math.min(260, dimA * 22);
        const height = shapeId === 'equilateral' ? (Math.sqrt(3) / 2) * base : Math.min(200, dimB * 20);
        const apexShift = shapeId === 'scalene' ? -base * 0.18 : 0;
        const pts = `${cx - base / 2},${cy + height / 2} ${cx + base / 2},${cy + height / 2} ${cx + apexShift},${cy - height / 2}`;
        return (
          <>
            <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2.8" />
            {showDiagonals && (
              <line x1={cx + apexShift} y1={cy - height / 2} x2={cx + apexShift} y2={cy + height / 2} stroke="#34d399" strokeDasharray="4 4" />
            )}
            {showLabels && <text x={cx} y={cy + height / 2 + 22} textAnchor="middle" fill="#67e8f9" fontSize="12">Base = {dimA}</text>}
          </>
        );
      }
      case 'right-tri': {
        const w = Math.min(260, dimA * 22);
        const h = Math.min(190, dimB * 22);
        const x0 = cx - w / 2;
        const y0 = cy + h / 2;
        return (
          <>
            <polygon points={`${x0},${y0} ${x0 + w},${y0} ${x0},${y0 - h}`} fill={fill} stroke={stroke} strokeWidth="2.8" />
            <rect x={x0} y={y0 - 18} width="18" height="18" fill="none" stroke="#34d399" strokeWidth="2" />
            {showLabels && (
              <>
                <text x={x0 + w / 2} y={y0 + 22} textAnchor="middle" fill="#67e8f9" fontSize="12">a = {dimA}</text>
                <text x={x0 - 14} y={y0 - h / 2} textAnchor="end" fill="#67e8f9" fontSize="12">b = {dimB}</text>
                <text x={x0 + w / 2 + 12} y={y0 - h / 2 - 8} fill="#a78bfa" fontSize="12">c = {formatNum(Math.hypot(dimA, dimB))}</text>
              </>
            )}
          </>
        );
      }
      case 'circle':
        return (
          <>
            <circle cx={cx} cy={cy} r={Math.min(125, dimA * 12)} fill={fill} stroke={stroke} strokeWidth="2.8" />
            <line x1={cx} y1={cy} x2={cx + Math.min(125, dimA * 12)} y2={cy} stroke="#34d399" strokeWidth="2.2" />
            <circle cx={cx} cy={cy} r="4.5" fill="#fff" />
            {showLabels && <text x={cx + Math.min(62, dimA * 6)} y={cy - 10} textAnchor="middle" fill="#34d399" fontSize="12">r = {dimA}</text>}
          </>
        );
      case 'semicircle': {
        const r = Math.min(125, dimA * 12);
        return (
          <>
            <path d={`M ${cx - r} ${cy + 30} A ${r} ${r} 0 0 1 ${cx + r} ${cy + 30} Z`} fill={fill} stroke={stroke} strokeWidth="2.8" />
            <circle cx={cx} cy={cy + 30} r="4" fill="#fff" />
          </>
        );
      }
      case 'quadrant': {
        const r = Math.min(130, dimA * 13);
        return (
          <>
            <path d={`M ${cx - 40} ${cy + 55} L ${cx - 40 + r} ${cy + 55} A ${r} ${r} 0 0 0 ${cx - 40} ${cy + 55 - r} Z`} fill={fill} stroke={stroke} strokeWidth="2.8" />
            <rect x={cx - 40} y={cy + 37} width="18" height="18" fill="none" stroke="#34d399" strokeWidth="2" />
          </>
        );
      }
      case 'sector':
      case 'segment-circle':
      case 'arc': {
        const r = Math.min(120, dimA * 11);
        const rad = degToRad(angleDeg);
        const sx = cx + r;
        const sy = cy;
        const ex = cx + r * Math.cos(rad);
        const ey = cy - r * Math.sin(rad);
        const large = angleDeg > 180 ? 1 : 0;
        return (
          <>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
            {shapeId === 'sector' && (
              <path d={`M ${cx} ${cy} L ${sx} ${sy} A ${r} ${r} 0 ${large} 0 ${ex} ${ey} Z`} fill={fill} stroke={stroke} strokeWidth="2.5" />
            )}
            {shapeId === 'segment-circle' && (
              <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 0 ${ex} ${ey} Z`} fill="rgba(167,139,250,0.28)" stroke="#a78bfa" strokeWidth="2.5" />
            )}
            {shapeId === 'arc' && (
              <>
                <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 0 ${ex} ${ey}`} fill="none" stroke={stroke} strokeWidth="3.5" />
                <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="#f59e0b" strokeWidth="2.5" />
              </>
            )}
            <circle cx={cx} cy={cy} r="4" fill="#fff" />
            <text x={cx + 28} y={cy - 10} fill="#34d399" fontSize="12">{angleDeg}°</text>
          </>
        );
      }
      case 'tangent': {
        const r = 95;
        return (
          <>
            <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.5" />
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#34d399" strokeWidth="2" />
            <line x1={cx + r} y1={cy - 135} x2={cx + r} y2={cy + 135} stroke="#f59e0b" strokeWidth="3" />
            <rect x={cx + r - 14} y={cy - 14} width="14" height="14" fill="none" stroke="#34d399" strokeWidth="1.8" />
            <circle cx={cx + r} cy={cy} r="5" fill="#f59e0b" />
            <text x={cx + r + 14} y={cy - 80} fill="#fbbf24" fontSize="12">Tangent ⊥ Radius</text>
          </>
        );
      }
      case 'secant': {
        const r = 95;
        return (
          <>
            <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.5" />
            <line x1={cx - 165} y1={cy + 40} x2={cx + 165} y2={cy - 70} stroke="#f43f5e" strokeWidth="3" />
            <text x={cx} y={cy - 110} textAnchor="middle" fill="#fda4af" fontSize="12">Secant cuts circle at 2 points</text>
          </>
        );
      }
      case 'concentric': {
        const R = Math.min(125, Math.max(dimA, dimB) * 11);
        const r = Math.min(R - 18, Math.min(dimA, dimB) * 7.5);
        return (
          <>
            <circle cx={cx} cy={cy} r={R} fill="rgba(56,189,248,0.22)" stroke={stroke} strokeWidth="2.6" />
            <circle cx={cx} cy={cy} r={Math.max(18, r)} fill="#040814" stroke="#a78bfa" strokeWidth="2.6" />
            <circle cx={cx} cy={cy} r="4" fill="#fff" />
          </>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="35+ Interactive Plane Figures"
        title="2D Geometry Laboratory"
        subtitle="Explore points, lines, angles, triangles, quadrilaterals, regular polygons (5–10 sides), and circle geometry with real-time formulas."
        mode={mode}
        onModeChange={setMode}
      />

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              category === cat
                ? 'bg-sky-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-space-900/65 border-slate-700/35 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Shape pills */}
      <div className="flex flex-wrap gap-1.5">
        {categoryShapes.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setShapeId(s.id)}
            className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
              shapeId === s.id
                ? 'bg-cyan-500 text-space-950 font-semibold border-cyan-400'
                : 'bg-space-950/60 text-slate-300 border-slate-700/40 hover:border-cyan-400/40'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {mode === 'learn' && (
        <GlassCard className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">{shape.name}</h2>
          <p className="text-sm text-slate-300">{shape.info}</p>
          <div className="mv-formula inline-block">{shape.formula}</div>
        </GlassCard>
      )}

      {mode === 'practice' && (
        <GlassCard className="space-y-4">
          <h3 className="font-display text-lg font-bold text-white">Quick Visual Challenge</h3>
          <p className="text-sm text-slate-300">
            Which formula matches <strong className="text-cyan-300">{shape.name}</strong>?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[shape.formula, 'A = πr³ / 3', 'P = 2a − b', 'V = l × w × h'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setQuizChoice(opt)}
                className={`p-3 rounded-xl font-mono text-xs border text-left transition-all ${
                  quizChoice === opt
                    ? opt === shape.formula
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-rose-500/20 border-rose-400 text-rose-200'
                    : 'bg-space-950/60 border-slate-700/40 text-slate-200 hover:border-cyan-400/40'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {quizChoice && (
            <p className={`text-xs ${quizChoice === shape.formula ? 'text-emerald-300' : 'text-rose-300'}`}>
              {quizChoice === shape.formula ? 'Correct! Great geometric memory.' : `Not quite — the right formula is: ${shape.formula}`}
            </p>
          )}
        </GlassCard>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Interactive Canvas */}
        <GlassCard className="xl:col-span-8 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">{shape.name}</h2>
              <p className="text-xs text-slate-400">{shape.info}</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-cyan-400" />
                Labels
              </label>
              <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                <input type="checkbox" checked={showDiagonals} onChange={(e) => setShowDiagonals(e.target.checked)} className="accent-cyan-400" />
                Guides
              </label>
            </div>
          </div>

          <div className="flex-1 min-h-[340px] rounded-xl bg-space-950/85 border border-slate-700/40 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 500 350" className="w-full h-full max-h-[380px]">
              <defs>
                <pattern id="g2d-grid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="500" height="350" fill="url(#g2d-grid)" />
              {renderSvg()}
            </svg>
          </div>
          <div className="mv-formula mt-3 text-xs flex flex-wrap items-center justify-between gap-2">
            <span>{shape.formula}</span>
            <span className="text-slate-400">Category: {shape.category}</span>
          </div>
        </GlassCard>

        {/* Controls & Live Readouts */}
        <GlassCard className="xl:col-span-4 space-y-5">
          <div className="space-y-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Dimensions & Parameters</div>
            <ControlSlider label="Primary Side / Radius (a / r)" value={dimA} min={1} max={12} step={0.5} onChange={setDimA} />
            <ControlSlider label="Secondary / Height (b / h / d₂)" value={dimB} min={1} max={12} step={0.5} onChange={setDimB} />
            <ControlSlider label="Height / Third Side (c)" value={dimC} min={1} max={12} step={0.5} onChange={setDimC} />
            <ControlSlider
              label="Angle (θ)"
              value={angleDeg}
              min={shapeId === 'reflex' ? 185 : shapeId === 'obtuse' ? 95 : 10}
              max={shapeId === 'acute' ? 85 : shapeId === 'obtuse' ? 175 : 350}
              step={1}
              unit="°"
              onChange={setAngleDeg}
            />
          </div>

          <div className="pt-4 border-t border-slate-700/35 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Live Calculations</div>
            <div className="grid grid-cols-2 gap-2.5">
              {metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-space-950/75 border border-slate-700/35 p-3">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wide">{m.label}</div>
                  <div className="font-mono text-sm font-semibold text-white mt-0.5">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
