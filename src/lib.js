const KEY = 'luna-v1';
export const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
export const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
export const today = () => fmt(new Date());

export const defaults = { settings: { cycleLen: 28, periodLen: 5, onboarded: false }, days: {}, ongoing: false };
export const load = () => {
  try { const r = JSON.parse(localStorage.getItem(KEY)); return r ? { ...defaults, ...r } : defaults; }
  catch { return defaults; }
};
export const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };
export const wipe = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };

// Ak menštruácia prebieha, dopočíta dni od posledného zaznamenaného po dnes.
export function effDays(s) {
  const days = { ...s.days };
  if (!s.ongoing) return days;
  const ks = Object.keys(days).filter((k) => days[k].period).sort();
  if (!ks.length) return days;
  let d = ks[ks.length - 1]; const t = today();
  while (d < t) { d = add(d, 1); days[d] = { ...days[d], period: true }; }
  return days;
}

export function periods(days) {
  const ks = Object.keys(days).filter((k) => days[k].period).sort(); const out = [];
  for (const k of ks) {
    const l = out[out.length - 1];
    if (l && diff(k, l.end) === 1) l.end = k; else out.push({ start: k, end: k });
  }
  return out.map((p) => ({ ...p, len: diff(p.end, p.start) + 1 }));
}

const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
export function stats(days, set) {
  const ps = periods(days);
  const gaps = ps.slice(1).map((p, i) => diff(p.start, ps[i].start)).filter((g) => g >= 15 && g <= 60);
  return { ps, gaps, cycle: avg(gaps) ?? set.cycleLen, period: avg(ps.map((p) => p.len)) ?? set.periodLen, learned: gaps.length > 0 };
}

export function predict(days, set) {
  const { ps, cycle, period } = stats(days, set);
  const pred = new Set(), fert = new Set(), ov = new Set();
  if (!ps.length) return { pred, fert, ov, last: null, cycle, period };
  const last = ps[ps.length - 1].start;
  for (let k = 0; k < 7; k++) {
    const s = add(last, k * cycle), o = add(s, cycle - 14);
    ov.add(o);
    for (let i = -5; i <= 1; i++) fert.add(add(o, i));
    if (k > 0) for (let i = 0; i < period; i++) pred.add(add(s, i));
  }
  return { pred, fert, ov, last, cycle, period };
}
