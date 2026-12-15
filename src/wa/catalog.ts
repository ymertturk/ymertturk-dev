/**
 * Branş kataloğu — World Athletics Scoring Tables of Athletics, 2025 Revised Edition.
 * Kimlikler eski hesaplayıcıyla aynıdır (paylaşılmış bağlantılar çalışmaya devam eder).
 */
export type Gender = 'men' | 'women';
export type Category = 'outdoor' | 'indoor';
export type Kind = 't' | 'f' | 's'; // süre, mesafe/yükseklik, çoklu yarış toplam puanı
export type Group =
  | 'sprint' | 'middle' | 'long' | 'hurdles' | 'steeple' | 'relay'
  | 'trackwalk' | 'jumps' | 'throws' | 'combined' | 'road' | 'roadwalk';

export interface EventDef {
  id: string;
  file: string;        // public/wa-data/2025/<gender>/<file>.json
  group: Group;
  kind: Kind;
  tr: string;
  en: string;
  hand?: number;       // elle ölçüm düzeltmesi (sn) — tabloların girişindeki kurala göre
  genders?: Gender[];  // yalnız bir cinsiyette varsa
  wind?: boolean;
}

const t = (id: string, file: string, group: Group, tr: string, en: string, extra: Partial<EventDef> = {}): EventDef =>
  ({ id, file, group, kind: 't', tr, en, ...extra });
const f = (id: string, file: string, group: Group, tr: string, en: string, extra: Partial<EventDef> = {}): EventDef =>
  ({ id, file, group, kind: 'f', tr, en, ...extra });

const FIELD: EventDef[] = [
  f('HJ', 'hj', 'jumps', 'Yüksek Atlama', 'High Jump'),
  f('PV', 'pv', 'jumps', 'Sırıkla Atlama', 'Pole Vault'),
  f('LJ', 'lj', 'jumps', 'Uzun Atlama', 'Long Jump'),
  f('TJ', 'tj', 'jumps', 'Üç Adım Atlama', 'Triple Jump'),
  f('SP', 'sp', 'throws', 'Gülle Atma', 'Shot Put'),
];

export const OUTDOOR: EventDef[] = [
  t('100m', '100m', 'sprint', '100 m', '100m', { hand: 0.24 }),
  t('200m', '200m', 'sprint', '200 m', '200m', { hand: 0.24 }),
  t('300m', '300m', 'sprint', '300 m', '300m', { hand: 0.14 }),
  t('400m', '400m', 'sprint', '400 m', '400m', { hand: 0.14 }),
  t('500m', '500m', 'middle', '500 m', '500m'),
  t('600m', '600m', 'middle', '600 m', '600m'),
  t('800m', '800m', 'middle', '800 m', '800m'),
  t('1000m', '1000m', 'middle', '1000 m', '1000m'),
  t('1500m', '1500m', 'middle', '1500 m', '1500m'),
  t('Mile', 'mile', 'middle', '1 Mil', 'Mile'),
  t('2000m', '2000m', 'middle', '2000 m', '2000m'),
  t('3000m', '3000m', 'long', '3000 m', '3000m'),
  t('2Miles', '2miles', 'long', '2 Mil', '2 Miles'),
  t('5000m', '5000m', 'long', '5000 m', '5000m'),
  t('10000m', '10000m', 'long', '10.000 m', '10,000m'),
  t('100mH', '100mh', 'hurdles', '100 m Engelli', '100m Hurdles', { hand: 0.24, genders: ['women'] }),
  t('110mH', '110mh', 'hurdles', '110 m Engelli', '110m Hurdles', { hand: 0.24, genders: ['men'] }),
  t('300mH', '300mh', 'hurdles', '300 m Engelli', '300m Hurdles'),
  t('400mH', '400mh', 'hurdles', '400 m Engelli', '400m Hurdles', { hand: 0.14 }),
  t('2000mSC', '2000msc', 'steeple', '2000 m Engelli (SC)', '2000m Steeplechase'),
  t('3000mSC', '3000msc', 'steeple', '3000 m Engelli (SC)', '3000m Steeplechase'),
  t('4x100m', '4x100m', 'relay', '4x100 m Bayrak', '4x100m Relay'),
  t('4x200m', '4x200m', 'relay', '4x200 m Bayrak', '4x200m Relay'),
  t('4x400m', '4x400m', 'relay', '4x400 m Bayrak', '4x400m Relay'),
  t('4x400mix', '4x400mix', 'relay', '4x400 m Karma Bayrak', '4x400m Mixed Relay'),
  t('3000mW', '3000mw', 'trackwalk', '3000 m Yürüyüş', '3000m Race Walk'),
  t('5000mW', '5000mw', 'trackwalk', '5000 m Yürüyüş', '5000m Race Walk'),
  t('10000mW', '10000mw', 'trackwalk', '10.000 m Yürüyüş', '10,000m Race Walk'),
  t('15000mW', '15000mw', 'trackwalk', '15.000 m Yürüyüş', '15,000m Race Walk'),
  t('20000mW', '20000mw', 'trackwalk', '20.000 m Yürüyüş', '20,000m Race Walk'),
  t('30000mW', '30000mw', 'trackwalk', '30.000 m Yürüyüş', '30,000m Race Walk'),
  t('35000mW', '35000mw', 'trackwalk', '35.000 m Yürüyüş', '35,000m Race Walk'),
  t('50000mW', '50000mw', 'trackwalk', '50.000 m Yürüyüş', '50,000m Race Walk'),
  ...FIELD,
  f('DT', 'dt', 'throws', 'Disk Atma', 'Discus Throw'),
  f('HT', 'ht', 'throws', 'Çekiç Atma', 'Hammer Throw'),
  f('JT', 'jt', 'throws', 'Cirit Atma', 'Javelin Throw'),
  { id: 'Dec', file: 'dec', group: 'combined', kind: 's', tr: 'Dekatlon (toplam puan)', en: 'Decathlon (total score)', genders: ['men'] },
  { id: 'Hept', file: 'hept', group: 'combined', kind: 's', tr: 'Heptatlon (toplam puan)', en: 'Heptathlon (total score)', genders: ['women'] },
  t('RoadMile', 'road-mile', 'road', 'Yol 1 Mil', 'Road Mile'),
  t('Road5km', 'road-5km', 'road', 'Yol 5 km', 'Road 5 km'),
  t('Road10km', 'road-10km', 'road', 'Yol 10 km', 'Road 10 km'),
  t('Road15km', 'road-15km', 'road', 'Yol 15 km', 'Road 15 km'),
  t('Road10Miles', 'road-10miles', 'road', 'Yol 10 Mil', 'Road 10 Miles'),
  t('RoadHM', 'road-hm', 'road', 'Yarı Maraton', 'Half Marathon'),
  t('Road20km', 'road-20km', 'road', 'Yol 20 km', 'Road 20 km'),
  t('Road25km', 'road-25km', 'road', 'Yol 25 km', 'Road 25 km'),
  t('Road30km', 'road-30km', 'road', 'Yol 30 km', 'Road 30 km'),
  t('RoadMarathon', 'road-marathon', 'road', 'Maraton', 'Marathon'),
  t('Road100km', 'road-100km', 'road', 'Yol 100 km', 'Road 100 km'),
  t('Road3kmW', 'rwalk-3kmw', 'roadwalk', 'Yol 3 km Yürüyüş', 'Road 3 km Race Walk'),
  t('Road5kmW', 'rwalk-5kmw', 'roadwalk', 'Yol 5 km Yürüyüş', 'Road 5 km Race Walk'),
  t('Road10kmW', 'rwalk-10kmw', 'roadwalk', 'Yol 10 km Yürüyüş', 'Road 10 km Race Walk'),
  t('Road15kmW', 'rwalk-15kmw', 'roadwalk', 'Yol 15 km Yürüyüş', 'Road 15 km Race Walk'),
  t('Road20kmW', 'rwalk-20kmw', 'roadwalk', 'Yol 20 km Yürüyüş', 'Road 20 km Race Walk'),
  t('RoadHMW', 'rwalk-hmw', 'roadwalk', 'Yarı Maraton Yürüyüş', 'Half Marathon Race Walk'),
  t('Road30kmW', 'rwalk-30kmw', 'roadwalk', 'Yol 30 km Yürüyüş', 'Road 30 km Race Walk'),
  t('Road35kmW', 'rwalk-35kmw', 'roadwalk', 'Yol 35 km Yürüyüş', 'Road 35 km Race Walk'),
  t('RoadMarW', 'rwalk-marw', 'roadwalk', 'Maraton Yürüyüş', 'Marathon Race Walk'),
  t('Road50kmW', 'rwalk-50kmw', 'roadwalk', 'Yol 50 km Yürüyüş', 'Road 50 km Race Walk'),
];

export const INDOOR: EventDef[] = [
  t('50m', '50m', 'sprint', '50 m', '50m', { hand: 0.24 }),
  t('55m', '55m', 'sprint', '55 m', '55m', { hand: 0.24 }),
  t('60m', '60m', 'sprint', '60 m', '60m', { hand: 0.24 }),
  t('200m', '200m-sh', 'sprint', '200 m', '200m', { hand: 0.24 }),
  t('300m', '300m-sh', 'sprint', '300 m', '300m', { hand: 0.14 }),
  t('400m', '400m-sh', 'sprint', '400 m', '400m', { hand: 0.14 }),
  t('500m', '500m-sh', 'middle', '500 m', '500m'),
  t('600m', '600m-sh', 'middle', '600 m', '600m'),
  t('800m', '800m-sh', 'middle', '800 m', '800m'),
  t('1000m', '1000m-sh', 'middle', '1000 m', '1000m'),
  t('1500m', '1500m-sh', 'middle', '1500 m', '1500m'),
  t('Mile', 'mile-sh', 'middle', '1 Mil', 'Mile'),
  t('2000m', '2000m-sh', 'middle', '2000 m', '2000m'),
  t('3000m', '3000m-sh', 'long', '3000 m', '3000m'),
  t('2Miles', '2miles-sh', 'long', '2 Mil', '2 Miles'),
  t('5000m', '5000m-sh', 'long', '5000 m', '5000m'),
  t('50mH', '50mh', 'hurdles', '50 m Engelli', '50m Hurdles', { hand: 0.24 }),
  t('55mH', '55mh', 'hurdles', '55 m Engelli', '55m Hurdles', { hand: 0.24 }),
  t('60mH', '60mh', 'hurdles', '60 m Engelli', '60m Hurdles', { hand: 0.24 }),
  t('4x200m', '4x200m-sh', 'relay', '4x200 m Bayrak', '4x200m Relay'),
  t('4x400m', '4x400m-sh', 'relay', '4x400 m Bayrak', '4x400m Relay'),
  t('4x400mix', '4x400mix-sh', 'relay', '4x400 m Karma Bayrak', '4x400m Mixed Relay'),
  t('3000mW', '3000mw', 'trackwalk', '3000 m Yürüyüş', '3000m Race Walk'),
  t('5000mW', '5000mw', 'trackwalk', '5000 m Yürüyüş', '5000m Race Walk'),
  ...FIELD,
  { id: 'Hept', file: 'hept-sh', group: 'combined', kind: 's', tr: 'Heptatlon (toplam puan)', en: 'Heptathlon (total score)', genders: ['men'] },
  { id: 'Pent', file: 'pent-sh', group: 'combined', kind: 's', tr: 'Pentatlon (toplam puan)', en: 'Pentathlon (total score)', genders: ['women'] },
];

export const GROUP_LABEL: Record<Group, { tr: string; en: string }> = {
  sprint: { tr: 'Sürat', en: 'Sprints' },
  middle: { tr: 'Orta mesafe', en: 'Middle distance' },
  long: { tr: 'Uzun mesafe', en: 'Long distance' },
  hurdles: { tr: 'Engelli', en: 'Hurdles' },
  steeple: { tr: 'Engelli koşu (SC)', en: 'Steeplechase' },
  relay: { tr: 'Bayrak', en: 'Relays' },
  trackwalk: { tr: 'Pist yürüyüşü', en: 'Race walk (track)' },
  jumps: { tr: 'Atlamalar', en: 'Jumps' },
  throws: { tr: 'Atmalar', en: 'Throws' },
  combined: { tr: 'Çoklu yarışlar', en: 'Combined events' },
  road: { tr: 'Yol koşuları', en: 'Road running' },
  roadwalk: { tr: 'Yol yürüyüşü', en: 'Race walk (road)' },
};

export function eventsFor(category: Category, gender: Gender): EventDef[] {
  return (category === 'indoor' ? INDOOR : OUTDOOR).filter(e => !e.genders || e.genders.includes(gender));
}

/** Kimlikten branş bul; eski bağlantılar için seçilen ortamda yoksa diğerine bakar. */
export function findEvent(category: Category, gender: Gender, id: string): { ev: EventDef; category: Category } | null {
  const own = eventsFor(category, gender).find(e => e.id === id);
  if (own) return { ev: own, category };
  const other: Category = category === 'indoor' ? 'outdoor' : 'indoor';
  const alt = eventsFor(other, gender).find(e => e.id === id);
  return alt ? { ev: alt, category: other } : null;
}

/** "Bu puanın karşılığı" listesinde gösterilen branşlar. */
export const EQUIV: Record<Category, string[]> = {
  outdoor: ['100m', '200m', '400m', '800m', '1500m', '5000m', '10000m', 'RoadHM', 'RoadMarathon', 'LJ', 'HJ', 'SP', 'JT'],
  indoor: ['60m', '200m', '400m', '800m', '1500m', '3000m', '60mH', 'LJ', 'HJ', 'PV', 'SP'],
};
