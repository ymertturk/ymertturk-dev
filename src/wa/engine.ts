import type { EventDef, Gender } from './catalog';

export interface Table { k: 't' | 'f'; p: number[]; m: number[] } // p: puan (büyükten küçüğe), m: derece×100

const cache = new Map<string, Promise<Table>>();

export function loadTable(gender: Gender, ev: EventDef): Promise<Table> {
  const key = `${gender}/${ev.file}`;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/wa-data/2025/${key}.json`).then(r => {
      if (!r.ok) throw new Error(`tablo yüklenemedi: ${key}`);
      return r.json() as Promise<Table>;
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export type Lookup =
  | { status: 'ok'; points: number; rowMark: number; exact: boolean }
  | { status: 'above'; points: number; rowMark: number }   // tablonun en iyi derecesinden de iyi
  | { status: 'below' };                                   // 1 puanın altında

/**
 * Derece → puan. Kural (tabloların girişi): derece iki tablo değeri arasındaysa DÜŞÜK puan alınır.
 * mark: derece×100 (süre için yukarı, mesafe için aşağı yuvarlanmış olmalı).
 */
export function pointsFor(tb: Table, mark: number): Lookup {
  const { p, m, k } = tb;
  const n = m.length;
  const better = (a: number, b: number) => (k === 't' ? a < b : a > b);
  if (better(mark, m[0]) || mark === m[0]) {
    return mark === m[0] ? { status: 'ok', points: p[0], rowMark: m[0], exact: true } : { status: 'above', points: p[0], rowMark: m[0] };
  }
  // ikili arama: derecenin "en az bu kadar iyi" olduğu ilk satır (puan azalan sırada)
  let lo = 0, hi = n - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const ok = k === 't' ? m[mid] >= mark : m[mid] <= mark;
    if (ok) { ans = mid; hi = mid - 1; } else lo = mid + 1;
  }
  if (ans < 0) return { status: 'below' };
  return { status: 'ok', points: p[ans], rowMark: m[ans], exact: m[ans] === mark };
}

/** Puan → bu puanı almak için gereken (en zayıf) derece. */
export function markFor(tb: Table, points: number): { mark: number; points: number } | null {
  const { p, m } = tb;
  if (points > p[0]) return null;
  // puanı >= hedef olan en son satır (en düşük yeterli puan)
  let lo = 0, hi = p.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (p[mid] >= points) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans < 0 ? null : { mark: m[ans], points: p[ans] };
}

/* ---------- Derece okuma / yazma ---------- */

/**
 * Girilen dereceyi ×100 tam sayıya çevirir.
 *  - süre: "10.27", "10,27", "1:45.2", "2:05:30" ; tablonun çözünürlüğünden ince değer YUKARI yuvarlanır (kural 19.24)
 *  - mesafe: "8.95" m ; aşağı yuvarlanır (ölçüm 1 cm'ye aşağı)
 *  - toplam puan: "8500"
 */
export function parseMark(raw: string, ev: EventDef, roadSeconds = false): number | null {
  const s = raw.trim().replace(/,/g, '.');
  if (!s) return null;
  if (ev.kind === 's') {
    if (!/^\d{1,5}$/.test(s)) return null;
    return Number(s) * 100;
  }
  if (ev.kind === 'f') {
    if (!/^\d{1,3}(\.\d+)?$/.test(s)) return null;
    const v = Number(s);
    return v > 0 ? Math.floor(v * 100 + 1e-7) : null;
  }
  const parts = s.split(':');
  if (parts.length > 3 || parts.some(x => x === '' || !/^\d+(\.\d+)?$/.test(x))) return null;
  if (parts.slice(0, -1).some(x => x.includes('.'))) return null;
  for (let i = 1; i < parts.length; i++) if (Number(parts[i]) >= 60) return null;
  let sec = 0;
  for (const x of parts) sec = sec * 60 + Number(x);
  if (!(sec > 0)) return null;
  const step = roadSeconds ? 100 : 1;
  return Math.ceil((sec * 100 - 1e-7) / step) * step;
}

export function formatMark(h: number, ev: EventDef, roadSeconds = false): string {
  if (ev.kind === 's') return String(Math.round(h / 100));
  if (ev.kind === 'f') return (h / 100).toFixed(2);
  const totalCs = Math.round(h);
  const cs = totalCs % 100;
  let sec = Math.floor(totalCs / 100);
  const hrs = Math.floor(sec / 3600); sec -= hrs * 3600;
  const min = Math.floor(sec / 60); sec -= min * 60;
  const ss = String(sec).padStart(min || hrs ? 2 : 1, '0');
  const frac = roadSeconds ? '' : '.' + String(cs).padStart(2, '0');
  if (hrs) return `${hrs}:${String(min).padStart(2, '0')}:${ss}${frac}`;
  if (min) return `${min}:${ss}${frac}`;
  return `${ss}${frac}`;
}

/** Yol branşları ve tam saniyeli tablolar: tablodaki tüm değerler tam saniye mi? */
export function isWholeSeconds(tb: Table): boolean {
  return tb.k === 't' && tb.m.every(v => v % 100 === 0);
}

export function placeholderFor(ev: EventDef, tr: boolean): string {
  const e = tr ? 'ör.' : 'e.g.';
  if (ev.kind === 's') return `${e} 8150`;
  if (ev.kind === 'f') return `${e} ${ev.group === 'jumps' ? (ev.id === 'HJ' ? '2.10' : ev.id === 'PV' ? '5.20' : '7.45') : '16.50'}`;
  if (['sprint', 'hurdles'].includes(ev.group)) return `${e} ${ev.id.startsWith('4') ? '40.10' : ev.id.includes('400') ? '48.50' : ev.id.includes('300') ? '36.10' : ev.id.startsWith('5') ? '6.10' : ev.id.startsWith('6') ? '7.10' : ev.id.startsWith('2') ? '21.30' : '10.80'}`;
  if (ev.group === 'relay') return `${e} ${ev.id === '4x100m' ? '40.50' : '3:10.00'}`;
  if (ev.group === 'road' || ev.group === 'roadwalk') return `${e} ${ev.id.includes('Marathon') || ev.id.includes('Mar') ? '2:15:00' : ev.id.includes('HM') ? '1:05:00' : '30:00'}`;
  return `${e} 3:45.00`;
}
