import { useEffect, useMemo, useRef, useState } from 'react';
import { EQUIV, GROUP_LABEL, eventsFor, findEvent, type Category, type EventDef, type Gender, type Group } from './catalog';
import { formatMark, isWholeSeconds, loadTable, markFor, parseMark, placeholderFor, pointsFor, type Table } from './engine';
import type { WLang, WText } from './text';
import { RankingCard } from './RankingCard';
import { mergeUrl } from './url';

interface Props { lang: WLang; t: WText; onToast: (s: string) => void }

function readUrl() {
  const q = new URLSearchParams(location.search);
  const category = (q.get('category') === 'indoor' ? 'indoor' : 'outdoor') as Category;
  const gender = (q.get('gender') === 'women' ? 'women' : 'men') as Gender;
  return { category, gender, event: q.get('event') || '', mark: q.get('mark') || '', points: q.get('points') || '', hand: q.get('handTimed') === 'true' };
}

export function Single({ lang, t, onToast }: Props) {
  const init = useMemo(readUrl, []);
  const resolved = findEvent(init.category, init.gender, init.event);
  const [category, setCategory] = useState<Category>(resolved?.category ?? init.category);
  const [gender, setGender] = useState<Gender>(init.gender);
  const [eventId, setEventId] = useState<string>(resolved?.ev.id ?? (init.category === 'indoor' ? '60m' : '100m'));
  const [markText, setMarkText] = useState(init.mark);
  const [pointsText, setPointsText] = useState(init.points && !init.mark ? init.points : '');
  const [driver, setDriver] = useState<'mark' | 'points'>(init.points && !init.mark ? 'points' : 'mark');
  const [hand, setHand] = useState(init.hand);
  const [table, setTable] = useState<Table | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [equiv, setEquiv] = useState<{ ev: EventDef; mark: string }[]>([]);

  const events = eventsFor(category, gender);
  const ev = events.find(e => e.id === eventId) ?? events[0];

  // ortam/cinsiyet değişince branşı koru, yoksa ilkini seç
  const lastGroup = useRef<Group | null>(null);
  useEffect(() => {
    if (events.some(e => e.id === eventId)) return;
    const g = lastGroup.current;
    const pref: Partial<Record<Group, string[]>> = { sprint: ['60m', '100m'], hurdles: ['60mH', '110mH', '100mH'] };
    const same = g ? (pref[g] ?? []).map(id => events.find(e => e.id === id)).find(Boolean) ?? events.find(e => e.group === g) : undefined;
    setEventId((same ?? events[0]).id);
  }, [category, gender]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true;
    setTable(null); setLoadErr(false);
    loadTable(gender, ev).then(tb => { if (live) setTable(tb); }).catch(() => { if (live) setLoadErr(true); });
    return () => { live = false; };
  }, [gender, ev]);

  if (events.some(e => e.id === eventId)) lastGroup.current = ev.group;
  const road = table ? isWholeSeconds(table) : false;
  const handOn = hand && !!ev.hand;
  const fmt = (h: number) => formatMark(h, ev, road);

  // hesap
  const calc = useMemo(() => {
    if (!table) return null;
    if (driver === 'mark') {
      if (!markText.trim()) return { kind: 'empty' as const };
      let m = parseMark(markText, ev, road);
      if (m == null) return { kind: 'invalid' as const };
      if (handOn && ev.hand) m = m + Math.round(ev.hand * 100);
      const r = pointsFor(table, m);
      return { kind: 'fromMark' as const, r, effMark: m };
    }
    if (!pointsText.trim()) return { kind: 'empty' as const };
    const p = Number(pointsText);
    if (!Number.isInteger(p) || p < 1 || p > 1400) return { kind: 'range' as const };
    const r = markFor(table, p);
    if (!r) return { kind: 'range' as const };
    let need = r.mark;
    if (handOn && ev.hand) need = Math.floor((r.mark - Math.round(ev.hand * 100)) / 10) * 10; // elle ölçüm 1/10 sn
    return { kind: 'fromPoints' as const, points: p, need, row: r };
  }, [table, driver, markText, pointsText, ev, road, handOn]);

  const shownPoints = calc?.kind === 'fromMark'
    ? (calc.r.status === 'below' ? '0' : String(calc.r.points))
    : pointsText;
  const shownMark = calc?.kind === 'fromPoints' ? fmt(calc.need) : markText;
  const resultPoints = calc?.kind === 'fromMark' && calc.r.status !== 'below' ? calc.r.points : calc?.kind === 'fromPoints' ? calc.points : null;

  // eşdeğerler
  useEffect(() => {
    let live = true;
    if (resultPoints == null) { setEquiv([]); return; }
    const list = EQUIV[category].map(id => events.find(e => e.id === id)).filter((e): e is EventDef => !!e && e.id !== ev.id).slice(0, 10);
    Promise.all(list.map(async e => {
      const tb = await loadTable(gender, e);
      const r = markFor(tb, resultPoints);
      return r ? { ev: e, mark: formatMark(r.mark, e, isWholeSeconds(tb)) } : null;
    })).then(rs => { if (live) setEquiv(rs.filter((x): x is { ev: EventDef; mark: string } => !!x)); }).catch(() => { if (live) setEquiv([]); });
    return () => { live = false; };
  }, [resultPoints, category, gender, ev.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // URL'yi eski hesaplayıcıyla uyumlu tut
  useEffect(() => {
    mergeUrl({
      category, gender, event: ev.id,
      mark: driver === 'mark' && markText.trim() ? markText.trim() : null,
      points: driver === 'points' && pointsText.trim() ? pointsText.trim() : null,
      handTimed: handOn ? 'true' : null,
    }, ['tab', 'd', 'c']);
  }, [category, gender, ev.id, driver, markText, pointsText, handOn]);

  const groups = useMemo(() => {
    const m = new Map<Group, EventDef[]>();
    for (const e of events) { const a = m.get(e.group) ?? []; a.push(e); m.set(e.group, a); }
    return [...m.entries()];
  }, [events]);

  const markLabel = ev.kind === 's' ? t.total : ev.kind === 'f' ? (ev.id === 'HJ' || ev.id === 'PV' ? t.height : t.distance) : t.time;
  const formatHint = ev.kind === 's' ? t.formatTotal : ev.kind === 'f' ? t.formatField : t.formatTime;

  let status: { tone: 'ok' | 'warn' | 'muted'; text: string } | null = null;
  if (loadErr) status = { tone: 'warn', text: t.loadError };
  else if (!table) status = { tone: 'muted', text: t.loading };
  else if (calc?.kind === 'invalid') status = { tone: 'warn', text: t.invalid + placeholderFor(ev, lang === 'tr').replace(/^(ör\.|e\.g\.) /, '') };
  else if (calc?.kind === 'range') status = { tone: 'warn', text: t.pointsRange };
  else if (calc?.kind === 'fromMark') {
    const r = calc.r;
    status = r.status === 'above' ? { tone: 'ok', text: t.above }
      : r.status === 'below' ? { tone: 'warn', text: t.below }
      : { tone: 'ok', text: r.exact ? t.exact(fmt(r.rowMark), r.points) : t.between(fmt(r.rowMark), r.points) };
  } else if (calc?.kind === 'fromPoints') {
    status = { tone: 'ok', text: t.needs(calc.points, fmt(calc.need)) + (calc.row.points !== calc.points ? ` (${calc.row.points})` : '') };
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(location.href); onToast(t.copied); }
    catch { onToast(location.href); }
  };

  return (
    <div className="wa-grid">
      <div className="wa-col">
      <section className="card wa-panel" aria-label={t.tabSingle}>
        <div className="wa-row2">
          <Segmented label={t.env} value={category} onChange={v => setCategory(v as Category)}
            options={[{ v: 'outdoor', l: t.outdoor }, { v: 'indoor', l: t.indoor }]} />
          <Segmented label={t.gender} value={gender} onChange={v => setGender(v as Gender)}
            options={[{ v: 'men', l: t.men }, { v: 'women', l: t.women }]} />
        </div>

        <label className="wa-field">
          <span className="wa-label">{t.event}</span>
          <select value={ev.id} onChange={e => { setEventId(e.target.value); setHand(false); }}>
            {groups.map(([g, list]) => (
              <optgroup key={g} label={GROUP_LABEL[g][lang]}>
                {list.map(e => <option key={e.id} value={e.id}>{e[lang]}</option>)}
              </optgroup>
            ))}
          </select>
        </label>

        <div className="wa-io">
          <label className="wa-field">
            <span className="wa-label">{t.mark} · {markLabel}</span>
            <input
              inputMode="decimal" autoComplete="off" spellCheck={false}
              className={driver === 'mark' ? 'is-driver' : ''}
              placeholder={placeholderFor(ev, lang === 'tr')}
              value={shownMark}
              onChange={e => { setDriver('mark'); setMarkText(e.target.value); }}
              onFocus={() => { if (driver !== 'mark') { setMarkText(shownMark); setDriver('mark'); } }}
            />
            <span className="wa-hint">{formatHint}</span>
          </label>
          <span className="wa-swap" aria-hidden="true">⇄</span>
          <label className="wa-field">
            <span className="wa-label">{t.points}</span>
            <input
              inputMode="numeric" autoComplete="off"
              className={`wa-points${driver === 'points' ? ' is-driver' : ''}`}
              placeholder="1–1400"
              value={shownPoints}
              onChange={e => { setDriver('points'); setPointsText(e.target.value.replace(/\D/g, '').slice(0, 4)); }}
              onFocus={() => { if (driver !== 'points') { setPointsText(shownPoints === '0' ? '' : shownPoints); setDriver('points'); } }}
            />
            <span className="wa-hint">1–1400</span>
          </label>
        </div>

        {ev.hand && (
          <label className="wa-check">
            <input type="checkbox" checked={hand} onChange={e => setHand(e.target.checked)} />
            <span>{t.hand}</span><span className="wa-hint">{t.handNote(lang === 'tr' ? ev.hand.toFixed(2).replace('.', ',') : ev.hand.toFixed(2))}</span>
          </label>
        )}

        <div className={`wa-status wa-status--${status?.tone ?? 'muted'}`} role="status" aria-live="polite">
          {status?.text ?? ' '}
        </div>

        <div className="wa-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>{t.copy}</button>
        </div>
      </section>
      <RankingCard lang={lang} category={category} ev={ev} tablePoints={resultPoints} />
      </div>

      <aside className="card wa-result" aria-live="polite">
        <span className="label"><span className="label__hash">#</span>{ev[lang]} · {gender === 'men' ? t.men : t.women} · {category === 'indoor' ? t.indoor : t.outdoor}</span>
        <div className="wa-big">{resultPoints ?? '—'}</div>
        <span className="wa-big__unit">{t.points}</span>
        {equiv.length > 0 && resultPoints != null && (
          <div className="wa-equiv">
            <p className="wa-equiv__title">{t.equivTitle(resultPoints)}</p>
            <ul>
              {equiv.map(x => (
                <li key={x.ev.id}>
                  <button type="button" onClick={() => { setEventId(x.ev.id); setDriver('points'); setPointsText(String(resultPoints)); }}>
                    <span>{x.ev[lang]}</span><span className="wa-equiv__mark">{x.mark}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="wa-hint">{t.equivNote}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

export function Segmented({ label, value, options, onChange }: { label: string; value: string; options: { v: string; l: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="wa-field">
      <span className="wa-label">{label}</span>
      <div className="seg" role="radiogroup" aria-label={label}>
        {options.map(o => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} className={value === o.v ? 'is-on' : ''} onClick={() => onChange(o.v)}>{o.l}</button>
        ))}
      </div>
    </div>
  );
}
