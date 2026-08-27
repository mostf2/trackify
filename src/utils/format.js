// ══════════════════════════════════════════════
//  FORMATTING HELPERS
// ══════════════════════════════════════════════

export function fmtMAD(value, { decimals = 0 } = {}) {
  const n = Number(value) || 0;
  return n.toLocaleString('ar-MA', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtMADFull(value) {
  return `${fmtMAD(value)} د.م`;
}

// compact axis-style formatting: 15.0K د.م / 0.د.م / -5,000
export function fmtAxis(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs === 0) return '0.د.م';
  if (abs >= 1000) {
    const k = n / 1000;
    return `${k.toFixed(1)}K د.م`;
  }
  return n.toLocaleString('en-US');
}

export function fmtCompact(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return Math.round(n).toString();
}

export function fmtPct(value, decimals = 0) {
  return `${(Number(value) || 0).toFixed(decimals)}%`;
}

export function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}
