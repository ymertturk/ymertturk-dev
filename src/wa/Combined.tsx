import { useEffect, useMemo, useRef, useState } from 'react';
import { DISCIPLINES, cePoints, type CParam } from './ceScoring';
import { loadTable, pointsFor, type Table } from './engine';
import type { EventDef } from './catalog';
import type { WLang, WText } from './text';
import { RankingCard } from './RankingCard';
import { mergeUrl } from './url';

function parseCe(raw: string, p: CParam): number | null {
  const s = raw.trim().replace(/,/g, '.');
  if (!s) return null;
  if (p.type !== 'track') return /^\d{1,3}(\.\d+)?$/.test(s) ? Number(s) : null;
  const parts = s.split(':');
  if (parts.length > 2 || parts.some(x => !/^\d+(\.\d+)?$/.test(x))) return null;
  if (parts.length === 2 && (parts[0].includes('.') || Number(parts[1]) >= 60)) return null;
  const v = parts.length === 2 ? Number(parts[0]) * 60 + Number(parts[1]) : Number(parts[0]);
  return v > 0 ? v : null;
}

export function Combined({ lang, t }: { lang: WLang; t: WText }) {
  const q = new URLSearchParams(location.search);
  const [dId, setDId] = useState(DISCIPLINES.some(d => d.id === q.get('d')) ? q.get('d')! : 'dec');
  const d = DISCIPLINES.find(x => x.id === dId)!;
  const flat = useMemo(() => d.events.flat(), [d]);
  const ceEv = useMemo<EventDef | null>(() => (d.waTable ? { id: d.id, file: d.waTable.file, group: 'combined', kind: 's', tr: d.tr, en: d.en } : null), [d]);
  const [vals, setVals] = useState<string[]>(() => {
    const c = (q.get('c') || '').split('|');
    return flat.map((_, i) => c[i] ?? '');
  });
  const [hands, setHands] = useState<boolean[]>(() => flat.map(() => false));
  const [waTable, setWaTable] = useState<Table | null>(null);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setVals(flat.map(() => '')); setHands(flat.map(() => false));
  }, [dId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true; setWaTable(null);
    if (d.waTable) {
      const ev = { file: d.waTable.file } as EventDef;
      loadTable(d.waTable.gender, ev).then(tb => { if (live) setWaTable(tb); }).catch(() => {});
    }
    return () => { live = false; };
  }, [d]);

  const scores = flat.map((p, i) => {
    const v = parseCe(vals[i] ?? '', p);
    if (vals[i]?.trim() && v == null) return { pts: null, bad: true };
    return { pts: v == null ? null : cePoints(p, v, hands[i]), bad: false };
  });
  const total = scores.reduce((s, x) => s + (x.pts ?? 0), 0);
  const filled = scores.filter(x => x.pts != null).length;
  const wa = waTable && total > 0 ? pointsFor(waTable, total * 100) : null;

  useEffect(() => {
    mergeUrl({ tab: 'combined', d: dId, c: vals.some(v => v.trim()) ? vals.map(v => v.trim()).join('|') : null },
      ['category', 'gender', 'event', 'mark', 'points', 'handTimed', 'wind', 'nwi', 'drop', 'rg']);
  }, [dId, vals]);

  let idx = 0;
  return (
    <div className="wa-grid">
      <div className="wa-col">
      <section className="card wa-panel">
        <label className="wa-field">
          <span className="wa-label">{t.discipline}</span>
          <select value={dId} onChange={e => setDId(e.target.value)}>
            {DISCIPLINES.map(x => <option key={x.id} value={x.id}>{x[lang]}</option>)}
          </select>
        </label>
        <p className="wa-hint">{t.ceHint}</p>
        {d.events.map((day, di) => (
          <div key={di} className="ce-day">
            {d.events.length > 1 && <p className="wa-label">{t.day(di + 1)}</p>}
            {day.map(p => {
              const i = idx++;
              const s = scores[i];
              return (
                <div key={p.key + i} className={`ce-row${s.bad ? ' is-bad' : ''}`}>
                  <span className="ce-name">{p[lang]}</span>
                  <input
                    inputMode="decimal" autoComplete="off" spellCheck={false}
                    placeholder={p.type === 'track' ? (p.b > 100 ? '4:30.00' : '11.20') : p.type === 'jump' ? (p.key === 'HJ' ? '1.90' : p.key === 'PV' ? '4.50' : '6.80') : '14.00'}
                    value={vals[i] ?? ''}
                    onChange={e => setVals(v => v.map((x, j) => (j === i ? e.target.value : x)))}
                    aria-label={p[lang]}
                  />
                  {p.hand ? (
                    <label className="ce-hand" title={t.hand}>
                      <input type="checkbox" checked={!!hands[i]} onChange={e => setHands(h => h.map((x, j) => (j === i ? e.target.checked : x)))} />
                      <span>{lang === 'tr' ? 'elle' : 'hand'}</span>
                    </label>
                  ) : <span />}
                  <span className="ce-pts">{s.pts ?? '—'}</span>
                </div>
              );
            })}
          </div>
        ))}
      </section>
      {d.waTable && ceEv && (
        <RankingCard lang={lang} category={d.indoor ? 'indoor' : 'outdoor'}
          ev={ceEv}
          tablePoints={wa && wa.status !== 'below' ? wa.points : null} />
      )}
      </div>
      <aside className="card wa-result" aria-live="polite">
        <span className="label"><span className="label__hash">#</span>{d[lang]} · {filled}/{flat.length}</span>
        <div className="wa-big">{total || '—'}</div>
        <span className="wa-big__unit">{t.ceTotal}</span>
        <div className="ce-wa">
          <span className="wa-label">{t.ceWa}</span>
          {d.waTable
            ? <strong>{wa && wa.status !== 'below' ? wa.points : '—'}</strong>
            : <span className="wa-hint">{t.ceWaNone}</span>}
        </div>
      </aside>
    </div>
  );
}
