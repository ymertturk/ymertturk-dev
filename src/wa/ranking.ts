/**
 * World Athletics World Rankings (2026 kuralları) — performans puanı = sonuç puanı + derece (yer) puanı.
 * Kaynak: https://worldathletics.org/world-ranking-rules/basics  (tablolar public/wa-data/ranking-2026.json,
 * scripts/wa/build_ranking.py ile sayfadan birebir çıkarılır).
 */
import type { Category, EventDef } from './catalog';

export type Discipline = 'tf' | 'ce' | 'road' | 'rw';
export interface PTable { table: string; title: string; cols: string[]; rows: { place: string; v: (number | null)[] }[] }
export interface RankingData { source: string; inForce: string; placing: Record<string, PTable>; categories: Record<Discipline, Record<string, string[]>> }

let dataP: Promise<RankingData> | null = null;
export function loadRanking(): Promise<RankingData> {
  if (!dataP) {
    dataP = fetch('/wa-data/ranking-2026.json').then(r => { if (!r.ok) throw new Error('ranking'); return r.json(); });
    dataP.catch(() => { dataP = null; });
  }
  return dataP;
}

export interface GroupOption {
  key: string;
  tr: string; en: string;
  discipline: Discipline;
  final: string;                                  // derece puanı tablosu (final)
  before?: { b9?: string; b10?: string; ow?: string }; // final öncesi tur tabloları
}
export interface RankingInfo { options: GroupOption[]; wind: boolean; drop: boolean; ceWind: boolean }

const TF = (tr: string, en: string): GroupOption => ({ key: 'tf', tr, en, discipline: 'tf', final: 'tf_final', before: { b9: 'tf_before9', b10: 'tf_before10' } });
const D5000 = (key = 'd5000'): GroupOption => ({ key, tr: '5000 m / 3000 m engelli grubu', en: '5000m / 3000mSC group', discipline: 'tf', final: 'd5000_final', before: { ow: 'd5000_beforeOW', b9: 'd5000_before9', b10: 'd5000_before10' } });
const ROAD = (tr: string, en: string): GroupOption => ({ key: 'road', tr, en, discipline: 'road', final: 'road_final' });

const WIND_EVENTS = new Set(['100m', '200m', '100mH', '110mH', 'LJ', 'TJ']);
const TF_GROUP = new Set(['100m', '200m', '300m', '400m', '500m', '600m', '800m', '1000m', '1500m', 'Mile', '2000m',
  '50m', '55m', '60m', '100mH', '110mH', '300mH', '400mH', '50mH', '55mH', '60mH',
  'HJ', 'PV', 'LJ', 'TJ', 'SP', 'DT', 'HT', 'JT', 'RoadMile']);
const D5000_GROUP = new Set(['3000m', '2Miles', '5000m', '3000mSC', '2000mSC']);
const RW_HM = new Set(['Road5kmW', 'Road10kmW', 'Road15kmW', 'Road20kmW', 'RoadHMW', '5000mW', '10000mW', '15000mW', '20000mW']);
const RW_MAR_SIM = new Set(['Road30kmW', 'Road35kmW', 'Road50kmW', '30000mW', '35000mW', '50000mW']);

/** Branşın sıralamadaki grubu; null = Dünya Sıralaması'nda yok (bayraklar, 3000 m yürüyüş, 100 km…). */
export function rankingInfo(category: Category, ev: EventDef): RankingInfo | null {
  const id = ev.id;
  const base = { wind: category === 'outdoor' && WIND_EVENTS.has(id), drop: ev.group === 'road', ceWind: false };
  if (ev.kind === 's') return { ...base, ceWind: true, options: [{ key: 'ce', tr: 'Çoklu yarış', en: 'Combined events', discipline: 'ce', final: 'ce_final' }] };
  if (TF_GROUP.has(id)) return { ...base, options: [TF('Pist ve alan', 'Track & field')] };
  if (D5000_GROUP.has(id)) return { ...base, options: [D5000()] };
  if (id === '10000m') return { ...base, options: [{ key: 'd10000', tr: '10.000 m grubu', en: '10,000m group', discipline: 'tf', final: 'd10000_final' }] };
  if (id === 'Road5km') return { ...base, options: [{ ...D5000('d5000'), tr: '5000 m grubu (benzer branş)', en: '5000m group (similar event)' }, ROAD('Yol koşusu grubu', 'Road running group')] };
  if (id === 'Road10km') return { ...base, options: [
    { key: 'r10tf', tr: '10.000 m grubu (benzer branş)', en: '10,000m group (similar event)', discipline: 'tf', final: 'road10k_tf_final' },
    ROAD('Yol koşusu grubu (ana branş)', 'Road running group (main event)')] };
  if (id === 'RoadHM') return { ...base, options: [
    ROAD('Yol koşusu grubu (ana branş)', 'Road running group (main event)'),
    { key: 'marsim', tr: 'Maraton grubu (benzer branş)', en: 'Marathon group (similar event)', discipline: 'road', final: 'mar_similar' }] };
  if (['Road15km', 'Road10Miles', 'Road20km'].includes(id)) return { ...base, options: [ROAD('Yol koşusu grubu', 'Road running group')] };
  if (['Road25km', 'Road30km'].includes(id)) return { ...base, options: [{ key: 'marsim', tr: 'Maraton grubu (benzer branş)', en: 'Marathon group (similar event)', discipline: 'road', final: 'mar_similar' }] };
  if (id === 'RoadMarathon') return { ...base, options: [{ key: 'mar', tr: 'Maraton grubu', en: 'Marathon group', discipline: 'road', final: 'mar_final' }] };
  if (RW_HM.has(id)) return { ...base, options: [{ key: 'rwhm', tr: 'Yarı maraton yürüyüş grubu', en: 'Half marathon race walk group', discipline: 'rw', final: 'rwhm_final' }] };
  if (id === 'RoadMarW') return { ...base, options: [{ key: 'rwmar', tr: 'Maraton yürüyüş grubu', en: 'Marathon race walk group', discipline: 'rw', final: 'rwmar_main' }] };
  if (RW_MAR_SIM.has(id)) return { ...base, options: [{ key: 'rwmarsim', tr: 'Maraton yürüyüş grubu (benzer branş)', en: 'Marathon race walk group (similar event)', discipline: 'rw', final: 'rwmar_similar' }] };
  return null;
}

/** Rüzgâr düzeltmesi (2.2.1): 0…+2,0 arası 0; +2,0 üstü −6 × rüzgâr (0'dan hesap); karşıdan rüzgârda +6 × |rüzgâr|. */
export function windMod(wind: number): number {
  if (wind > 2.0) return round1(-6 * wind);
  if (wind < 0) return round1(-6 * wind);
  return 0;
}
/** Yokuş aşağı parkur (4.2.1): net düşüş 1 m/km'ye kadar 0; üstünde −6 × düşüş. */
export function dropMod(drop: number): number {
  return drop > 1.0 ? round1(-6 * drop) : 0;
}
export const NWI_TF = -30;
export const CE_WIND = -24;
export const CE_NWI = -24;

export function round1(x: number) { return Math.round(x * 10) / 10; }

export type Round = 'final' | 'b9' | 'b10';

/** Seçilen tur ve kategori için derece puanı tablosu (yoksa null). */
export function placingTable(data: RankingData, opt: GroupOption, round: Round, cat: string): PTable | null {
  if (round === 'final') return data.placing[opt.final] ?? null;
  if (!opt.before) return null;
  if (opt.before.ow && cat === 'OW') return data.placing[opt.before.ow] ?? null; // 5000 m/SC: OW için tek tablo
  const key = round === 'b9' ? opt.before.b9 : opt.before.b10;
  const t = key ? data.placing[key] : null;
  return t && t.cols.includes(cat) ? t : null;
}

export function placingValue(t: PTable | null, cat: string, rowIdx: number): number | null {
  if (!t) return null;
  const ci = t.cols.indexOf(cat);
  if (ci < 0) return null;
  return t.rows[rowIdx]?.v[ci] ?? null;
}

export function fmtNum(x: number, lang: 'tr' | 'en'): string {
  const s = Number.isInteger(x) ? String(x) : x.toFixed(1);
  return lang === 'tr' ? s.replace('.', ',') : s;
}
