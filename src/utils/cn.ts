export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatNum(value: number, precision = 3): string {
  if (!Number.isFinite(value)) return 'Undefined';
  if (Math.abs(value) < 1e-10) return '0';
  if (Math.abs(value) >= 1e7 || (Math.abs(value) < 1e-4 && value !== 0)) {
    return value.toExponential(Math.max(1, precision - 1));
  }
  const rounded = Number(value.toFixed(precision));
  return rounded.toString();
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const WHATSAPP_NUMBER = '+923483863887';
export const WHATSAPP_URL = 'https://wa.me/923483863887';
export const CREATOR_CREDIT = 'powered by Shoaib Khalid';
