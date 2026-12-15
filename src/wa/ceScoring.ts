/**
 * Çoklu yarış puanlaması — IAAF Scoring Tables for Combined Events (2001, 2016 baskısı), s. 22-23.
 *   Koşular:  P = a·(b − T)^c   (T saniye)
 *   Atlamalar: P = a·(M − b)^c  (M santimetre)
 *   Atmalar:  P = a·(D − b)^c   (D metre)
 * Puan aşağı yuvarlanır. Elle ölçümde 400 m'ye kadar (400 hariç) +0,24 sn, 400 m'de +0,14 sn.
 */
export type CType = 'track' | 'jump' | 'throw';
export interface CParam { key: string; tr: string; en: string; type: CType; a: number; b: number; c: number; hand?: number }

const P = (key: string, tr: string, en: string, type: CType, a: number, b: number, c: number, hand?: number): CParam =>
  ({ key, tr, en, type, a, b, c, hand });

const M = {
  m100: P('100m', '100 m', '100m', 'track', 25.4347, 18.0, 1.81, 0.24),
  m200: P('200m', '200 m', '200m', 'track', 5.8425, 38.0, 1.81, 0.24),
  m400: P('400m', '400 m', '400m', 'track', 1.53775, 82.0, 1.81, 0.14),
  m1500: P('1500m', '1500 m', '1500m', 'track', 0.03768, 480.0, 1.85),
  m110h: P('110mH', '110 m Engelli', '110m Hurdles', 'track', 5.74352, 28.5, 1.92, 0.24),
  hj: P('HJ', 'Yüksek Atlama', 'High Jump', 'jump', 0.8465, 75.0, 1.42),
  pv: P('PV', 'Sırıkla Atlama', 'Pole Vault', 'jump', 0.2797, 100.0, 1.35),
  lj: P('LJ', 'Uzun Atlama', 'Long Jump', 'jump', 0.14354, 220.0, 1.40),
  sp: P('SP', 'Gülle Atma', 'Shot Put', 'throw', 51.39, 1.5, 1.05),
  dt: P('DT', 'Disk Atma', 'Discus Throw', 'throw', 12.91, 4.0, 1.10),
  jt: P('JT', 'Cirit Atma', 'Javelin Throw', 'throw', 10.14, 7.0, 1.08),
  m60: P('60m', '60 m', '60m', 'track', 58.015, 11.5, 1.81, 0.24),
  m1000: P('1000m', '1000 m', '1000m', 'track', 0.08713, 305.5, 1.85),
  m60h: P('60mH', '60 m Engelli', '60m Hurdles', 'track', 20.5173, 15.5, 1.92, 0.24),
};
const W = {
  w200: P('200m', '200 m', '200m', 'track', 4.99087, 42.5, 1.81, 0.24),
  w800: P('800m', '800 m', '800m', 'track', 0.11193, 254.0, 1.88),
  w100h: P('100mH', '100 m Engelli', '100m Hurdles', 'track', 9.23076, 26.7, 1.835, 0.24),
  hj: P('HJ', 'Yüksek Atlama', 'High Jump', 'jump', 1.84523, 75.0, 1.348),
  lj: P('LJ', 'Uzun Atlama', 'Long Jump', 'jump', 0.188807, 210.0, 1.41),
  sp: P('SP', 'Gülle Atma', 'Shot Put', 'throw', 56.0211, 1.5, 1.05),
  jt: P('JT', 'Cirit Atma', 'Javelin Throw', 'throw', 15.9803, 3.8, 1.04),
  w100: P('100m', '100 m', '100m', 'track', 17.857, 21.0, 1.81, 0.24),
  w400: P('400m', '400 m', '400m', 'track', 1.34285, 91.7, 1.81, 0.14),
  w1500: P('1500m', '1500 m', '1500m', 'track', 0.02883, 535.0, 1.88),
  pv: P('PV', 'Sırıkla Atlama', 'Pole Vault', 'jump', 0.44125, 100.0, 1.35),
  dt: P('DT', 'Disk Atma', 'Discus Throw', 'throw', 12.3311, 3.0, 1.10),
  w60h: P('60mH', '60 m Engelli', '60m Hurdles', 'track', 20.0479, 17.0, 1.835, 0.24),
};

export interface Discipline {
  id: string; tr: string; en: string; gender: 'men' | 'women'; indoor: boolean;
  events: CParam[][];            // günlere göre
  waTable?: { file: string; gender: 'men' | 'women' }; // toplam puanın 2025 WA puan tablosu
}

export const DISCIPLINES: Discipline[] = [
  { id: 'dec', tr: 'Dekatlon (Erkek)', en: 'Decathlon (Men)', gender: 'men', indoor: false,
    events: [[M.m100, M.lj, M.sp, M.hj, M.m400], [M.m110h, M.dt, M.pv, M.jt, M.m1500]], waTable: { file: 'dec', gender: 'men' } },
  { id: 'hept', tr: 'Heptatlon (Kadın)', en: 'Heptathlon (Women)', gender: 'women', indoor: false,
    events: [[W.w100h, W.hj, W.sp, W.w200], [W.lj, W.jt, W.w800]], waTable: { file: 'hept', gender: 'women' } },
  { id: 'hept-i', tr: 'Salon Heptatlonu (Erkek)', en: 'Indoor Heptathlon (Men)', gender: 'men', indoor: true,
    events: [[M.m60, M.lj, M.sp, M.hj], [M.m60h, M.pv, M.m1000]], waTable: { file: 'hept-sh', gender: 'men' } },
  { id: 'pent-i', tr: 'Salon Pentatlonu (Kadın)', en: 'Indoor Pentathlon (Women)', gender: 'women', indoor: true,
    events: [[W.w60h, W.hj, W.sp, W.lj, W.w800]], waTable: { file: 'pent-sh', gender: 'women' } },
  { id: 'dec-w', tr: 'Dekatlon (Kadın)', en: 'Decathlon (Women)', gender: 'women', indoor: false,
    events: [[W.w100, W.dt, W.pv, W.jt, W.w400], [W.w100h, W.lj, W.sp, W.hj, W.w1500]] },
  { id: 'pent-m', tr: 'Pentatlon (Erkek)', en: 'Pentathlon (Men)', gender: 'men', indoor: false,
    events: [[M.lj, M.jt, M.m200, M.dt, M.m1500]] },
];

/** Derece: koşu için saniye, atlama/atma için metre. */
export function cePoints(p: CParam, value: number, hand = false): number {
  let x: number;
  if (p.type === 'track') x = p.b - (value + (hand && p.hand ? p.hand : 0));
  else if (p.type === 'jump') x = Math.round(value * 100) - p.b;
  else x = value - p.b;
  if (x <= 0) return 0;
  return Math.floor(p.a * Math.pow(x, p.c) + 1e-9);
}
