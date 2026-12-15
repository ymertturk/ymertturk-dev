import { useEffect, useMemo, useState } from 'react';
import type { Category, EventDef } from './catalog';
import {
  CE_NWI, CE_WIND, NWI_TF, dropMod, fmtNum, loadRanking, placingTable, placingValue, rankingInfo, round1, windMod,
  type RankingData, type Round,
} from './ranking';
import { mergeUrl, qp } from './url';
import type { WLang } from './text';

const T = {
  tr: {
    title: 'Dünya Sıralaması puanı',
    sub: 'Performans puanı = sonuç puanı + derece (yer) puanı · 2026 kuralları',
    open: 'Hesapla', close: 'Gizle',
    notRanked: 'Bu branş Dünya Sıralaması’nda puanlanmıyor (bayraklar, 3000 m yürüyüş, 100 km ve benzerleri).',
    group: 'Sıralama grubu',
    wind: 'Rüzgâr (m/s)', windHint: 'Arkadan +, karşıdan −. +2,0’a kadar düzeltme yok.',
    nwi: 'Rüzgâr ölçümü yok (NWI)',
    drop: 'Parkurun net düşüşü (m/km)', dropHint: 'Yokuş aşağı parkur: 1 m/km’nin üstünde her m/km −6 puan.',
    ceWind: 'Bir ölçüm +4,0’ı aşıyor ve ortalama +2,0’ın üstünde',
    ceNwi: 'Bir ya da daha fazla branşta rüzgâr ölçümü yok (NWI)',
    cat: 'Yarışma kategorisi', round: 'Tur', final: 'Final', b9: 'Final öncesi tur (final ≤ 9 kişi)', b10: 'Final öncesi tur (final ≥ 10 kişi)',
    place: 'Sıra', noPlace: 'Derece puanı yok (seri, eleme ya da yarışma dışı)',
    tablePts: 'Tablo puanı', windMod: 'Rüzgâr düzeltmesi', nwiMod: 'Rüzgâr ölçümü yok', dropMod: 'Parkur düşüşü', ceMod: 'Çoklu yarış rüzgârı',
    result: 'Sonuç puanı', placing: 'Derece puanı', perf: 'Performans puanı',
    needMark: 'Önce derece ya da puan gir.',
    beforeOnly: 'Final öncesi tur puanı yalnız OW, DF, GW ve GL kategorilerinde verilir.',
    notes: [
      'Derece puanı yalnız finalde verilir; OW, DF, GW ve GL’de final öncesi turda da verilir.',
      'Bölge, oyun ve ulusal şampiyonalarda yalnız o bölgeyi/ülkeyi temsil eden sporcu derece puanı alır.',
      'Uzun ve üç adımda rüzgârlı derece yerine, düzeltmeden sonra daha yüksek puan veriyorsa en iyi geçerli atlayış sayılabilir.',
      'Sıralama puanı, performans puanlarının ortalamasıdır ve aşağı yuvarlanır; dünya rekoru bonusu ortalamaya eklenir.',
    ],
    source: 'Kaynak: World Athletics World Rankings kuralları (1 Ocak 2026’dan itibaren)',
  },
  en: {
    title: 'World Rankings score',
    sub: 'Performance score = result score + placing score · 2026 rules',
    open: 'Calculate', close: 'Hide',
    notRanked: 'This event is not scored in the World Rankings (relays, 3000m race walk, 100 km and similar).',
    group: 'Ranking group',
    wind: 'Wind (m/s)', windHint: 'Tailwind +, headwind −. No change up to +2.0.',
    nwi: 'No wind information (NWI)',
    drop: 'Course net drop (m/km)', dropHint: 'Downhill course: above 1 m/km, −6 points per m/km.',
    ceWind: 'One reading above +4.0 and the average above +2.0',
    ceNwi: 'No wind information in one or more events (NWI)',
    cat: 'Competition category', round: 'Round', final: 'Final', b9: 'Round before the final (final ≤ 9)', b10: 'Round before the final (final ≥ 10)',
    place: 'Place', noPlace: 'No placing score (heats, qualification or out of competition)',
    tablePts: 'Table points', windMod: 'Wind modification', nwiMod: 'No wind information', dropMod: 'Course drop', ceMod: 'Combined events wind',
    result: 'Result score', placing: 'Placing score', perf: 'Performance score',
    needMark: 'Enter a performance or points first.',
    beforeOnly: 'Round-before-final placing scores exist only in OW, DF, GW and GL.',
    notes: [
      'Placing scores are awarded in the final; in OW, DF, GW and GL also in the round before the final.',
      'At area, games and national championships only athletes representing that area/country get placing scores.',
      'In long and triple jump, the best legal jump may count instead of a wind-aided mark if it scores higher after the modification.',
      'The ranking score is the average of performance scores, rounded down; world record bonus points are added to the average.',
    ],
    source: 'Source: World Athletics World Rankings rules (in force from 1 January 2026)',
  },
};

function placeLabel(p: string, lang: WLang): string {
  if (/^Q or q/.test(p)) return lang === 'tr' ? 'Finale kalan (Q / q)' : 'Qualified (Q / q)';
  if (lang === 'en') return p;
  const m = p.match(/^(\d+)(?:-(\d+))?(st|nd|rd|th)$/);
  return m ? (m[2] ? `${m[1]}.–${m[2]}.` : `${m[1]}.`) : p;
}

export function RankingCard({ lang, category, ev, tablePoints }: { lang: WLang; category: Category; ev: EventDef; tablePoints: number | null }) {
  const t = T[lang];
  const info = useMemo(() => rankingInfo(category, ev), [category, ev]);
  const [open, setOpen] = useState(qp('rk') === '1');
  const [data, setData] = useState<RankingData | null>(null);
  const [err, setErr] = useState(false);
  const [optKey, setOptKey] = useState(qp('rg') || '');
  const [cat, setCat] = useState(qp('rc') || 'F');
  const [round, setRound] = useState<Round>((['final', 'b9', 'b10'].includes(qp('rr') || '') ? qp('rr') : 'final') as Round);
  const [placeIdx, setPlaceIdx] = useState<number>(qp('rp') != null ? Number(qp('rp')) : 0);
  const [wind, setWind] = useState(qp('wind') || '');
  const [nwi, setNwi] = useState(qp('nwi') === '1');
  const [drop, setDrop] = useState(qp('drop') || '');
  const [ceWind, setCeWind] = useState(qp('cew') === '1');
  const [ceNwi, setCeNwi] = useState(qp('cen') === '1');

  useEffect(() => {
    if (!open || data) return;
    loadRanking().then(setData).catch(() => setErr(true));
  }, [open, data]);

  const opt = info?.options.find(o => o.key === optKey) ?? info?.options[0];
  const cats = data && opt ? Object.keys(data.placing[opt.final].cols.reduce((a, c) => ({ ...a, [c]: 1 }), {} as Record<string, number>)) : [];
  const catNames = data && opt ? data.categories[opt.discipline] : {};
  const catOk = cats.includes(cat) ? cat : (cats[cats.length - 1] ?? 'F');
  const beforeAvailable = !!opt?.before;
  const effRound: Round = beforeAvailable ? round : 'final';
  const ptable = data && opt ? placingTable(data, opt, effRound, catOk) : null;

  useEffect(() => {
    if (placeIdx >= 0 && ptable && placingValue(ptable, catOk, placeIdx) == null) setPlaceIdx(0);
  }, [ptable, catOk, placeIdx]);

  useEffect(() => {
    mergeUrl(open ? {
      rk: '1', rg: info && info.options.length > 1 ? opt?.key ?? null : null, rc: catOk, rr: effRound === 'final' ? null : effRound,
      rp: placeIdx >= 0 ? String(placeIdx) : '-1', wind: info?.wind && !nwi ? wind || null : null, nwi: info?.wind && nwi ? '1' : null,
      drop: info?.drop ? drop || null : null, cew: info?.ceWind && ceWind ? '1' : null, cen: info?.ceWind && ceNwi ? '1' : null,
    } : { rk: null, rg: null, rc: null, rr: null, rp: null, wind: null, nwi: null, drop: null, cew: null, cen: null });
  }, [open, info, opt, catOk, effRound, placeIdx, wind, nwi, drop, ceWind, ceNwi]);

  // hesap
  const mods: { label: string; v: number }[] = [];
  let windBad = false;
  if (info?.wind) {
    if (nwi) mods.push({ label: t.nwiMod, v: NWI_TF });
    else if (wind.trim()) {
      const w = Number(wind.trim().replace(',', '.').replace(/^\+/, ''));
      if (Number.isFinite(w) && Math.abs(w) < 20) { const m = windMod(w); if (m) mods.push({ label: t.windMod, v: m }); }
      else windBad = true;
    }
  }
  let dropBad = false;
  if (info?.drop && drop.trim()) {
    const d = Number(drop.trim().replace(',', '.'));
    if (Number.isFinite(d) && d >= 0 && d < 50) { const m = dropMod(d); if (m) mods.push({ label: t.dropMod, v: m }); }
    else dropBad = true;
  }
  if (info?.ceWind) {
    if (ceNwi) mods.push({ label: t.nwiMod, v: CE_NWI });
    else if (ceWind) mods.push({ label: t.ceMod, v: CE_WIND });
  }
  const resultScore = tablePoints != null ? round1(tablePoints + mods.reduce((s, m) => s + m.v, 0)) : null;
  const placing = placeIdx >= 0 ? placingValue(ptable, catOk, placeIdx) ?? 0 : 0;
  const perf = resultScore != null ? round1(resultScore + placing) : null;
  const f = (x: number) => fmtNum(x, lang);

  return (
    <section className="card wa-rank">
      <button type="button" className="wa-rank__head" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span>
          <span className="wa-rank__title">{t.title}</span>
          <span className="wa-hint">{t.sub}</span>
        </span>
        <span className="wa-rank__toggle">{open ? t.close : t.open}</span>
      </button>

      {open && (
        !info ? <p className="wa-status wa-status--muted">{t.notRanked}</p>
        : err ? <p className="wa-status wa-status--warn">{lang === 'tr' ? 'Sıralama tabloları yüklenemedi.' : 'Could not load ranking tables.'}</p>
        : !data ? <p className="wa-status wa-status--muted">…</p>
        : (
          <div className="wa-rank__body">
            {info.options.length > 1 && (
              <label className="wa-field">
                <span className="wa-label">{t.group}</span>
                <select value={opt!.key} onChange={e => { setOptKey(e.target.value); setPlaceIdx(0); }}>
                  {info.options.map(o => <option key={o.key} value={o.key}>{o[lang]}</option>)}
                </select>
              </label>
            )}

            {info.wind && (
              <div className="wa-row2">
                <label className="wa-field">
                  <span className="wa-label">{t.wind}</span>
                  <input inputMode="decimal" placeholder="+1.2 / -0.8" value={nwi ? '' : wind} disabled={nwi}
                    className={windBad ? 'is-bad' : ''} onChange={e => setWind(e.target.value)} />
                  <span className="wa-hint">{t.windHint}</span>
                </label>
                <label className="wa-check wa-check--top">
                  <input type="checkbox" checked={nwi} onChange={e => setNwi(e.target.checked)} />
                  <span>{t.nwi}</span><span className="wa-hint">{f(NWI_TF)}</span>
                </label>
              </div>
            )}
            {info.drop && (
              <label className="wa-field">
                <span className="wa-label">{t.drop}</span>
                <input inputMode="decimal" placeholder="0" value={drop} className={dropBad ? 'is-bad' : ''} onChange={e => setDrop(e.target.value)} />
                <span className="wa-hint">{t.dropHint}</span>
              </label>
            )}
            {info.ceWind && (
              <div className="wa-checks">
                <label className="wa-check"><input type="checkbox" checked={ceWind} disabled={ceNwi} onChange={e => setCeWind(e.target.checked)} /><span>{t.ceWind}</span><span className="wa-hint">{f(CE_WIND)}</span></label>
                <label className="wa-check"><input type="checkbox" checked={ceNwi} onChange={e => setCeNwi(e.target.checked)} /><span>{t.ceNwi}</span><span className="wa-hint">{f(CE_NWI)}</span></label>
              </div>
            )}

            <div className="wa-row2">
              <label className="wa-field">
                <span className="wa-label">{t.cat}</span>
                <select value={catOk} onChange={e => { setCat(e.target.value); }}>
                  {cats.map(c => <option key={c} value={c}>{c} · {(catNames[c] ?? [])[0] ?? ''}</option>)}
                </select>
              </label>
              <label className="wa-field">
                <span className="wa-label">{t.round}</span>
                <select value={effRound} onChange={e => { setRound(e.target.value as Round); setPlaceIdx(0); }} disabled={!beforeAvailable}>
                  <option value="final">{t.final}</option>
                  {beforeAvailable && <option value="b9">{t.b9}</option>}
                  {beforeAvailable && <option value="b10">{t.b10}</option>}
                </select>
              </label>
            </div>
            {(catNames[catOk] ?? []).length > 0 && (
              <ul className="wa-catlist">{(catNames[catOk] ?? []).map(n => <li key={n}>{n}</li>)}</ul>
            )}

            <label className="wa-field">
              <span className="wa-label">{t.place}</span>
              {ptable ? (
                <select value={placeIdx} onChange={e => setPlaceIdx(Number(e.target.value))}>
                  {ptable.rows.map((r, i) => {
                    const v = placingValue(ptable, catOk, i);
                    return v == null ? null : <option key={i} value={i}>{placeLabel(r.place, lang)} · {v}</option>;
                  })}
                  <option value={-1}>{t.noPlace}</option>
                </select>
              ) : <span className="wa-status wa-status--muted">{t.beforeOnly}</span>}
            </label>

            {tablePoints == null ? <p className="wa-status wa-status--muted">{t.needMark}</p> : (
              <dl className="wa-break">
                <div><dt>{t.tablePts}</dt><dd>{f(tablePoints)}</dd></div>
                {mods.map(m => <div key={m.label}><dt>{m.label}</dt><dd className={m.v < 0 ? 'neg' : 'pos'}>{m.v > 0 ? '+' : ''}{f(m.v)}</dd></div>)}
                <div className="wa-break__sum"><dt>{t.result}</dt><dd>{f(resultScore!)}</dd></div>
                <div><dt>{t.placing}{ptable ? ` · ${catOk}` : ''}</dt><dd className="pos">+{f(placing)}</dd></div>
                <div className="wa-break__total"><dt>{t.perf}</dt><dd>{f(perf!)}</dd></div>
              </dl>
            )}

            <ul className="wa-rank__notes">{t.notes.map(n => <li key={n}>{n}</li>)}</ul>
            <p className="wa-hint"><a href={data.source} target="_blank" rel="noopener noreferrer">{t.source} ↗</a></p>
          </div>
        )
      )}
    </section>
  );
}
