import { useEffect, useState } from 'react';
import { Starfield } from '../components/Starfield';
import { Single } from './Single';
import { Combined } from './Combined.tsx';
import { TXT, type WLang } from './text';

function initLang(): WLang {
  try { const s = localStorage.getItem('lang'); if (s === 'tr' || s === 'en') return s; } catch { /* */ }
  return 'tr';
}

export function WaApp() {
  const [lang, setLang] = useState<WLang>(initLang);
  const [tab, setTab] = useState<'single' | 'combined'>(new URLSearchParams(location.search).get('tab') === 'combined' ? 'combined' : 'single');
  const [toast, setToast] = useState('');
  const t = TXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'tr' ? 'WA Puan Hesaplayıcı · World Athletics 2025 puan tabloları' : 'WA Points Calculator · World Athletics 2025 scoring tables';
    try { localStorage.setItem('lang', lang); } catch { /* */ }
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <>
      <Starfield />
      <header className="nav nav--scrolled">
        <div className="container nav__inner">
          <a href="/" className="nav__brand" aria-label="ymertturk.dev">
            <span className="tok-p">~/</span>ymertturk<span className="wa-crumb">/wa-calculator</span>
          </a>
          <div className="nav__end" style={{ marginLeft: 'auto' }}>
            <div className="lang" role="group" aria-label="Dil / Language">
              {(['tr', 'en'] as const).map(l => (
                <button key={l} type="button" className={lang === l ? 'is-active' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="container wa">
        <section className="wa-head">
          <p className="eyebrow"><span className="pulse" aria-hidden="true" /> {t.eyebrow}</p>
          <h1 className="wa-title">{t.title}</h1>
          <p className="wa-lead">{t.lead}</p>
          <div className="wa-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'single'} className={tab === 'single' ? 'is-on' : ''} onClick={() => setTab('single')}>{t.tabSingle}</button>
            <button role="tab" aria-selected={tab === 'combined'} className={tab === 'combined' ? 'is-on' : ''} onClick={() => setTab('combined')}>{t.tabCombined}</button>
          </div>
        </section>

        {tab === 'single' ? <Single lang={lang} t={t} onToast={setToast} /> : <Combined lang={lang} t={t} />}

        <section className="card wa-rules">
          <p className="label"><span className="label__hash">#</span>{t.rulesTitle}</p>
          <ul>{t.rules.map(r => <li key={r}>{r}</li>)}</ul>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span>© {new Date().getFullYear()} Yusuf Mert Türk</span>
          <span className="footer__build">{t.madeBy} <a href="/">ymertturk.dev</a></span>
        </div>
      </footer>
      <div className={`toast${toast ? ' is-on' : ''}`} role="status">{toast}</div>
    </>
  );
}
