import { compile, derivative } from 'mathjs';

/** Safely compile a user-entered math expression into an evaluator function. */
export function compileExpression(rawExpr: string): {
  fn: ((scope: Record<string, number>) => number) | null;
  error: string | null;
} {
  const cleaned = rawExpr
    .trim()
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/π/g, 'pi')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√\(/g, 'sqrt(')
    .replace(/ln\(/g, 'log(')
    .replace(/cosec\(/g, 'csc(')
    .replace(/arcsin\(/g, 'asin(')
    .replace(/arccos\(/g, 'acos(')
    .replace(/arctan\(/g, 'atan(');

  if (!cleaned) return { fn: null, error: 'Empty expression' };

  try {
    const compiled = compile(cleaned);
    // Test evaluation to catch obvious syntax errors early
    compiled.evaluate({ x: 1, t: 1, theta: 1, a: 1, b: 1, c: 1, y: 1 });
    return {
      fn: (scope: Record<string, number>) => {
        try {
          const result = compiled.evaluate(scope);
          if (typeof result === 'number') return result;
          if (typeof result === 'boolean') return result ? 1 : 0;
          if (result && typeof result.re === 'number' && Math.abs(result.im ?? 0) < 1e-8) {
            return result.re;
          }
          return NaN;
        } catch {
          return NaN;
        }
      },
      error: null,
    };
  } catch (err) {
    return {
      fn: null,
      error: err instanceof Error ? err.message : 'Invalid mathematical expression',
    };
  }
}

export function numericalDerivative(
  fn: (scope: Record<string, number>) => number,
  x: number,
  params: Record<string, number> = {},
  h = 1e-5
): number {
  const f1 = fn({ ...params, x: x + h });
  const f2 = fn({ ...params, x: x - h });
  if (!Number.isFinite(f1) || !Number.isFinite(f2)) return NaN;
  return (f1 - f2) / (2 * h);
}

export function numericalSecondDerivative(
  fn: (scope: Record<string, number>) => number,
  x: number,
  params: Record<string, number> = {},
  h = 1e-3
): number {
  const fPlus = fn({ ...params, x: x + h });
  const f0 = fn({ ...params, x });
  const fMinus = fn({ ...params, x: x - h });
  if (!Number.isFinite(fPlus) || !Number.isFinite(f0) || !Number.isFinite(fMinus)) return NaN;
  return (fPlus - 2 * f0 + fMinus) / (h * h);
}

export function symbolicDerivative(expr: string, variable = 'x'): string | null {
  try {
    const cleaned = expr.replace(/π/g, 'pi').replace(/ln\(/g, 'log(');
    return derivative(cleaned, variable).toString();
  } catch {
    return null;
  }
}

export function riemannSum(
  fn: (scope: Record<string, number>) => number,
  a: number,
  b: number,
  n: number,
  method: 'left' | 'right' | 'midpoint' | 'trapezoid',
  params: Record<string, number> = {}
): { total: number; rects: { x0: number; x1: number; y0: number; y1: number; sampleX: number; h: number }[] } {
  const count = Math.max(1, Math.min(200, Math.round(n)));
  const dx = (b - a) / count;
  let total = 0;
  const rects: { x0: number; x1: number; y0: number; y1: number; sampleX: number; h: number }[] = [];

  for (let i = 0; i < count; i++) {
    const x0 = a + i * dx;
    const x1 = x0 + dx;
    if (method === 'trapezoid') {
      const y0 = fn({ ...params, x: x0 });
      const y1 = fn({ ...params, x: x1 });
      const safeY0 = Number.isFinite(y0) ? y0 : 0;
      const safeY1 = Number.isFinite(y1) ? y1 : 0;
      total += ((safeY0 + safeY1) / 2) * dx;
      rects.push({ x0, x1, y0: safeY0, y1: safeY1, sampleX: (x0 + x1) / 2, h: (safeY0 + safeY1) / 2 });
    } else {
      const sampleX = method === 'left' ? x0 : method === 'right' ? x1 : (x0 + x1) / 2;
      const y = fn({ ...params, x: sampleX });
      const safeY = Number.isFinite(y) ? y : 0;
      total += safeY * dx;
      rects.push({ x0, x1, y0: safeY, y1: safeY, sampleX, h: safeY });
    }
  }
  return { total, rects };
}

export function findRootsInRange(
  fn: (scope: Record<string, number>) => number,
  xMin: number,
  xMax: number,
  params: Record<string, number> = {},
  samples = 300
): { x: number; y: number }[] {
  const roots: { x: number; y: number }[] = [];
  const step = (xMax - xMin) / samples;
  let prevX = xMin;
  let prevY = fn({ ...params, x: prevX });

  for (let i = 1; i <= samples; i++) {
    const currX = xMin + i * step;
    const currY = fn({ ...params, x: currX });
    if (Number.isFinite(prevY) && Number.isFinite(currY)) {
      if (Math.abs(currY) < 1e-6) {
        if (!roots.some((r) => Math.abs(r.x - currX) < step * 1.5)) {
          roots.push({ x: currX, y: 0 });
        }
      } else if (prevY * currY < 0 && Math.abs(currY - prevY) < 50) {
        // Bisection refinement
        let lo = prevX;
        let hi = currX;
        let fLo = prevY;
        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2;
          const fMid = fn({ ...params, x: mid });
          if (!Number.isFinite(fMid)) break;
          if (fLo * fMid <= 0) {
            hi = mid;
          } else {
            lo = mid;
            fLo = fMid;
          }
        }
        const rootX = (lo + hi) / 2;
        if (!roots.some((r) => Math.abs(r.x - rootX) < step * 1.5)) {
          roots.push({ x: rootX, y: 0 });
        }
      }
    }
    prevX = currX;
    prevY = currY;
  }
  return roots.slice(0, 12);
}

export function findExtremaInRange(
  fn: (scope: Record<string, number>) => number,
  xMin: number,
  xMax: number,
  params: Record<string, number> = {},
  samples = 300
): { x: number; y: number; type: 'max' | 'min' }[] {
  const extrema: { x: number; y: number; type: 'max' | 'min' }[] = [];
  const step = (xMax - xMin) / samples;
  let prevD = numericalDerivative(fn, xMin, params);

  for (let i = 1; i <= samples; i++) {
    const x = xMin + i * step;
    const d = numericalDerivative(fn, x, params);
    if (Number.isFinite(prevD) && Number.isFinite(d) && prevD * d < 0 && Math.abs(d - prevD) < 20) {
      const y = fn({ ...params, x: x - step / 2 });
      if (Number.isFinite(y) && Math.abs(y) < 1e4) {
        extrema.push({
          x: x - step / 2,
          y,
          type: prevD > 0 ? 'max' : 'min',
        });
      }
    }
    prevD = d;
  }
  return extrema.slice(0, 8);
}

/* ---------- Number Theory ---------- */
export function isPrime(n: number): boolean {
  const num = Math.floor(Math.abs(n));
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let i = 3; i * i <= num; i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

export function primeFactors(n: number): number[] {
  let num = Math.floor(Math.abs(n));
  const factors: number[] = [];
  if (num < 2) return factors;
  while (num % 2 === 0) {
    factors.push(2);
    num /= 2;
  }
  for (let d = 3; d * d <= num; d += 2) {
    while (num % d === 0) {
      factors.push(d);
      num /= d;
    }
  }
  if (num > 1) factors.push(num);
  return factors;
}

export function getDivisors(n: number): number[] {
  const num = Math.floor(Math.abs(n));
  if (num === 0) return [];
  const small: number[] = [];
  const large: number[] = [];
  for (let i = 1; i * i <= num; i++) {
    if (num % i === 0) {
      small.push(i);
      if (i !== num / i) large.push(num / i);
    }
  }
  return [...small, ...large.reverse()];
}

export function gcdWithSteps(a: number, b: number): { gcd: number; steps: string[] } {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  const steps: string[] = [];
  if (x === 0 && y === 0) return { gcd: 0, steps: ['HCF(0, 0) = 0'] };
  while (y !== 0) {
    const q = Math.floor(x / y);
    const r = x % y;
    steps.push(`${x} = ${y} × ${q} + ${r}`);
    x = y;
    y = r;
  }
  return { gcd: x, steps };
}

export function lcm(a: number, b: number): number {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcdWithSteps(x, y).gcd) * y;
}

/* ---------- Linear Algebra / Matrices ---------- */
export type Matrix2D = number[][];

export function matrixTranspose(A: Matrix2D): Matrix2D {
  return A[0].map((_, c) => A.map((row) => row[c]));
}

export function matrixDeterminant(A: Matrix2D): number {
  const n = A.length;
  if (n !== A[0].length) return NaN;
  if (n === 1) return A[0][0];
  if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (n === 3) {
    return (
      A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
      A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
      A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])
    );
  }
  // Gaussian elimination for n >= 4
  const M = A.map((r) => [...r]);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivotRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[pivotRow][i])) pivotRow = r;
    }
    if (Math.abs(M[pivotRow][i]) < 1e-12) return 0;
    if (pivotRow !== i) {
      [M[i], M[pivotRow]] = [M[pivotRow], M[i]];
      det *= -1;
    }
    det *= M[i][i];
    for (let r = i + 1; r < n; r++) {
      const factor = M[r][i] / M[i][i];
      for (let c = i; c < n; c++) M[r][c] -= factor * M[i][c];
    }
  }
  return det;
}

export function matrixMinor(A: Matrix2D, row: number, col: number): Matrix2D {
  return A.filter((_, r) => r !== row).map((r) => r.filter((_, c) => c !== col));
}

export function matrixAdjoint(A: Matrix2D): Matrix2D | null {
  const n = A.length;
  if (n !== A[0].length) return null;
  if (n === 1) return [[1]];
  if (n === 2) {
    return [
      [A[1][1], -A[0][1]],
      [-A[1][0], A[0][0]],
    ];
  }
  const cofactors = A.map((row, r) =>
    row.map((_, c) => {
      const sign = (r + c) % 2 === 0 ? 1 : -1;
      return sign * matrixDeterminant(matrixMinor(A, r, c));
    })
  );
  return matrixTranspose(cofactors);
}

export function matrixInverse(A: Matrix2D): Matrix2D | null {
  const det = matrixDeterminant(A);
  if (!Number.isFinite(det) || Math.abs(det) < 1e-10) return null;
  const adj = matrixAdjoint(A);
  if (!adj) return null;
  return adj.map((row) => row.map((v) => v / det));
}

export function matrixRREF(A: Matrix2D): { rref: Matrix2D; rank: number; steps: string[] } {
  const M = A.map((r) => [...r]);
  const rows = M.length;
  const cols = M[0].length;
  const steps: string[] = [];
  let lead = 0;

  for (let r = 0; r < rows; r++) {
    if (lead >= cols) break;
    let i = r;
    while (Math.abs(M[i][lead]) < 1e-10) {
      i++;
      if (i === rows) {
        i = r;
        lead++;
        if (lead === cols) {
          const rank = M.filter((row) => row.some((v) => Math.abs(v) > 1e-9)).length;
          return { rref: M, rank, steps };
        }
      }
    }
    if (i !== r) {
      [M[i], M[r]] = [M[r], M[i]];
      steps.push(`Swap R${r + 1} ↔ R${i + 1}`);
    }
    const lv = M[r][lead];
    if (Math.abs(lv - 1) > 1e-9) {
      M[r] = M[r].map((v) => v / lv);
      steps.push(`R${r + 1} → R${r + 1} ÷ ${Number(lv.toFixed(3))}`);
    }
    for (let k = 0; k < rows; k++) {
      if (k !== r && Math.abs(M[k][lead]) > 1e-10) {
        const factor = M[k][lead];
        M[k] = M[k].map((v, c) => v - factor * M[r][c]);
        steps.push(`R${k + 1} → R${k + 1} − (${Number(factor.toFixed(3))})·R${r + 1}`);
      }
    }
    lead++;
  }

  const cleaned = M.map((row) => row.map((v) => (Math.abs(v) < 1e-10 ? 0 : v)));
  const rank = cleaned.filter((row) => row.some((v) => Math.abs(v) > 1e-9)).length;
  return { rref: cleaned, rank, steps };
}

export function classifyMatrix(A: Matrix2D): string[] {
  const rows = A.length;
  const cols = A[0].length;
  const tags: string[] = [];
  if (rows === 1 && cols > 1) tags.push('Row Matrix');
  if (cols === 1 && rows > 1) tags.push('Column Matrix');
  if (rows !== cols) tags.push('Rectangular');
  if (rows === cols) tags.push('Square');
  const allZero = A.every((r) => r.every((v) => Math.abs(v) < 1e-10));
  if (allZero) tags.push('Zero Matrix');

  if (rows === cols) {
    const isId = A.every((r, i) => r.every((v, j) => (i === j ? Math.abs(v - 1) < 1e-9 : Math.abs(v) < 1e-9)));
    const isDiag = A.every((r, i) => r.every((v, j) => (i === j ? true : Math.abs(v) < 1e-9)));
    const isScalar = isDiag && A.every((r, i) => Math.abs(r[i] - A[0][0]) < 1e-9);
    const isUpper = A.every((r, i) => r.every((v, j) => (i > j ? Math.abs(v) < 1e-9 : true)));
    const isLower = A.every((r, i) => r.every((v, j) => (i < j ? Math.abs(v) < 1e-9 : true)));
    const isSym = A.every((r, i) => r.every((v, j) => Math.abs(v - A[j][i]) < 1e-9));
    const det = matrixDeterminant(A);

    if (isId) tags.push('Identity');
    else if (isScalar && !allZero) tags.push('Scalar');
    else if (isDiag && !allZero) tags.push('Diagonal');
    if (isUpper && !isDiag) tags.push('Upper Triangular');
    if (isLower && !isDiag) tags.push('Lower Triangular');
    if (isSym) tags.push('Symmetric');
    tags.push(Math.abs(det) < 1e-9 ? 'Singular (det = 0)' : 'Non-Singular');
  }
  return tags;
}

/* ---------- Statistics & Combinatorics ---------- */
export function computeStats(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const counts = new Map<number, number>();
  sorted.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  const maxCount = Math.max(...counts.values());
  const modes = maxCount > 1 ? [...counts.entries()].filter(([, c]) => c === maxCount).map(([v]) => v) : [];
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;
  const variancePop = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n;
  const varianceSample = n > 1 ? sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0;
  return {
    n,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range,
    variancePop,
    stdPop: Math.sqrt(variancePop),
    varianceSample,
    stdSample: Math.sqrt(varianceSample),
    sorted,
    frequency: [...counts.entries()].sort((a, b) => a[0] - b[0]),
  };
}

export function factorial(n: number): number {
  const k = Math.floor(n);
  if (k < 0) return NaN;
  if (k > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
}

export function nPr(n: number, r: number): number {
  if (r < 0 || r > n || n < 0) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  return res;
}

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n || n < 0) return 0;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}
