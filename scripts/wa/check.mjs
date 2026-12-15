// Hesap motoru doğrulaması: node scripts/wa/check.mjs  (önce esbuild ile paketlenir)
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
const out = buildSync({ entryPoints: ['scripts/wa/check-entry.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const { pointsFor, markFor, parseMark, formatMark, isWholeSeconds, cePoints, DISCIPLINES, OUTDOOR, INDOOR, windMod, dropMod, rankingInfo, placingTable, placingValue } = mod;
const tb = (g, f) => JSON.parse(readFileSync(`public/wa-data/2025/${g}/${f}.json`, 'utf8'));
const ev = (id, cat = 'outdoor') => (cat === 'indoor' ? INDOOR : OUTDOOR).find(e => e.id === id);
let fail = 0, n = 0;
const eq = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { fail++; console.log('HATA', name, 'beklenen', want, 'gelen', got); } };

const m100 = tb('men', '100m'), e100 = ev('100m');
eq('100m 10.27', pointsFor(m100, parseMark('10.27', e100)).points, 1115);
eq('100m 9.58', pointsFor(m100, parseMark('9.58', e100)).points, 1356);
eq('100m 9.46 = 1400', pointsFor(m100, parseMark('9.46', e100)).points, 1400);
eq('100m 9.40 üstünde', pointsFor(m100, parseMark('9.40', e100)).status, 'above');
eq('100m 25.00 altında', pointsFor(m100, parseMark('25.00', e100)).status, 'below');
eq('100m 10.274 → 10.28 yukarı', parseMark('10.274', e100), 1028);
eq('100m 10,27 virgül', parseMark('10,27', e100), 1027);
eq('ters 1115 → 10.27', formatMark(markFor(m100, 1115).mark, e100), '10.27');
eq('ters 1397 → 9.46 (1397 satırı yok)', formatMark(markFor(m100, 1397).mark, e100), '9.46');
// aradaki değer: 9.465 → 9.47 satırı (1396), 1400 değil
eq('arada düşük puan', pointsFor(m100, parseMark('9.465', e100)).points, 1396);
// alan: mesafe aşağı yuvarlanır
const lj = tb('men', 'lj'), elj = ev('LJ');
eq('LJ 8.955 → 8.95', parseMark('8.955', elj), 895);
eq('LJ tablo tutarlı', pointsFor(lj, lj.m[100]).points, lj.p[100]);
// süre biçimleri
const mar = tb('men', 'road-marathon'), emar = ev('RoadMarathon');
eq('maraton tam saniye', isWholeSeconds(mar), true);
eq('maraton 2:03:00 ayrıştır', parseMark('2:03:00', emar, true), 738000);
eq('maraton 2:03:00.4 → yukarı saniye', parseMark('2:03:00.4', emar, true), 738100);
eq('maraton biçim', formatMark(738000, emar, true), '2:03:00');
eq('800m biçim', formatMark(10391, ev('800m')), '1:43.91');
eq('geçersiz 1:75', parseMark('1:75', ev('800m')), null);
eq('geçersiz harf', parseMark('abc', e100), null);
// her tablo: tablo satırı kendi puanını vermeli (rastgele örnek)
for (const g of ['men', 'women']) for (const e of [...OUTDOOR, ...INDOOR]) {
  if (e.genders && !e.genders.includes(g)) continue;
  const t = tb(g, e.file);
  for (const i of [0, 7, Math.floor(t.p.length / 2), t.p.length - 1]) {
    n++; const r = pointsFor(t, t.m[i]);
    if (r.points !== t.p[i]) { fail++; console.log('HATA satır', g, e.id, i, r, t.p[i]); }
    const back = markFor(t, t.p[i]);
    n++; if (back.mark !== t.m[i]) { fail++; console.log('HATA ters', g, e.id, i); }
  }
}
// çoklu yarış (PDF s.23 örneği + 1000 puan dereceleri)
const dec = DISCIPLINES.find(d => d.id === 'dec').events.flat();
const p = k => dec.find(x => x.key === k);
eq('Dek 100m 10.40 otomatik = 999', cePoints(p('100m'), 10.40), 999);
eq('Dek 100m 10.4 elle = 942', cePoints(p('100m'), 10.4, true), 942);
eq('Dek uzun 7.76 = 1000', cePoints(p('LJ'), 7.76), 1000);
eq('Dek gülle 18.40 = 1000', cePoints(p('SP'), 18.40), 1000);
eq('Dek yüksek 2.21 = 1002', cePoints(p('HJ'), 2.21), 1002);
eq('Dek 400m 46.17 = 1000', cePoints(p('400m'), 46.17), 1000);
eq('Dek 1500m 3:53.79 = 1000', cePoints(p('1500m'), 233.79), 1000);
// PDF s.20 örnekleri: erkek 1500m 4:10.37 = 879, kadın gülle 13.11 = 735
eq('Dek 1500m 4:10.37 = 879', cePoints(p('1500m'), 250.37), 879);
const hep = DISCIPLINES.find(d => d.id === 'hept').events.flat();
eq('Hep gülle 13.11 = 735', cePoints(hep.find(x => x.key === 'SP'), 13.11), 735);

// Dünya Sıralaması (2026 kuralları, worldathletics.org/world-ranking-rules/basics)
eq('rüzgâr +2.0 = 0', windMod(2.0), 0);
eq('rüzgâr +1.5 = 0', windMod(1.5), 0);
eq('rüzgâr +2.1 = -12.6 (0’dan hesap)', windMod(2.1), -12.6);
eq('rüzgâr +3 = -18 (tablo 2.1)', windMod(3), -18);
eq('rüzgâr +4 = -24 (tablo 2.1)', windMod(4), -24);
eq('rüzgâr -0.5 = +3', windMod(-0.5), 3);
eq('düşüş 1.0 = 0', dropMod(1.0), 0);
eq('düşüş 1.1 = -6.6 (4.2.1 örneği)', dropMod(1.1), -6.6);
eq('düşüş 1.2 = -7.2 (4.2.1 örneği)', dropMod(1.2), -7.2);
const RK = JSON.parse(readFileSync('public/wa-data/ranking-2026.json', 'utf8'));
const opt = (cat, id) => rankingInfo(cat, (cat === 'indoor' ? INDOOR : OUTDOOR).find(e => e.id === id));
eq('100m rüzgârlı', opt('outdoor', '100m').wind, true);
eq('salon 60m rüzgârsız', opt('indoor', '60m').wind, false);
eq('salon LJ rüzgârsız', opt('indoor', 'LJ').wind, false);
eq('4x100m sıralamada yok', opt('outdoor', '4x100m'), null);
eq('3000mW sıralamada yok', opt('outdoor', '3000mW'), null);
eq('Yarı maraton iki grup', opt('outdoor', 'RoadHM').options.length, 2);
eq('Maraton yokuş düşüşü', opt('outdoor', 'RoadMarathon').drop, true);
const tf = opt('outdoor', '100m').options[0];
eq('OW 1. = 260 (tablo 2.2)', placingValue(placingTable(RK, tf, 'final', 'OW'), 'OW', 0), 260);
eq('F 3. = 4 (tablo 2.2)', placingValue(placingTable(RK, tf, 'final', 'F'), 'F', 2), 4);
eq('final öncesi OW Q = 100 (tablo 2.3)', placingValue(placingTable(RK, tf, 'b9', 'OW'), 'OW', 0), 100);
eq('final öncesi A yok', placingTable(RK, tf, 'b9', 'A'), null);
const d5 = opt('outdoor', '5000m').options[0];
eq('5000m OW final öncesi Q = 56 (tablo 2.6)', placingValue(placingTable(RK, d5, 'b10', 'OW'), 'OW', 0), 56);
eq('5000m DF final öncesi ≤9 Q = 60 (tablo 2.7)', placingValue(placingTable(RK, d5, 'b9', 'DF'), 'DF', 0), 60);
eq('maraton OW 1. = 200 (tablo 4.1)', placingValue(placingTable(RK, opt('outdoor', 'RoadMarathon').options[0], 'final', 'OW'), 'OW', 0), 200);
eq('dekatlon OW 1. = 200 (tablo 3.1)', placingValue(placingTable(RK, { final: 'ce_final' }, 'final', 'OW'), 'OW', 0), 200);
console.log(`${n} kontrol, ${fail} hata`);
process.exit(fail ? 1 : 0);
