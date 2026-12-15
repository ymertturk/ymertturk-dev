import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

/** Yazılan terminal: tüm metin baştan yerleşir (kayma yok), görünür kısım ilerler. */
export function Terminal() {
    const { t, lang } = useI18n();
    const lines = t.term;
    const total = lines.reduce((n, l) => n + l.text.length, 0);
    const [shown, setShown] = useState(0);

    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(total); return; }
        setShown(0);
        let i = 0, timer = 0;
        // her karakterin hangi satıra düştüğünü bul
        const kindAt: ('cmd' | 'out')[] = [];
        const lineEnd = new Set<number>();
        let acc = 0;
        for (const l of lines) { for (let k = 0; k < l.text.length; k++) kindAt.push(l.kind); acc += l.text.length; lineEnd.add(acc); }
        const step = () => {
            if (i >= total) return;
            if (kindAt[i] === 'out') {
                // çıktı satırını bütün olarak göster
                let j = i; while (j < total && !lineEnd.has(j)) j++;
                i = Math.min(total, j === i ? i + 1 : j);
                setShown(i);
                timer = window.setTimeout(step, 90);
            } else {
                i += 1; setShown(i);
                timer = window.setTimeout(step, lineEnd.has(i) ? 380 : 34 + Math.random() * 40);
            }
        };
        timer = window.setTimeout(step, 500);
        return () => clearTimeout(timer);
    }, [lang, total, lines]);

    let left = shown;
    const done = shown >= total;
    let cursorPlaced = false;

    return (
        <div className="term" role="img" aria-label={lines.map(l => (l.kind === 'cmd' ? '$ ' : '') + l.text).join('\n')}>
            <div className="term__bar">
                <span className="term__dot" /><span className="term__dot" /><span className="term__dot" />
                <span className="term__title">~/ymertturk — zsh</span>
            </div>
            <pre className="term__body" aria-hidden="true">
                {lines.map((l, idx) => {
                    const vis = Math.max(0, Math.min(l.text.length, left));
                    left -= l.text.length;
                    const active = !cursorPlaced && (vis < l.text.length || (done && idx === lines.length - 1));
                    if (active) cursorPlaced = true;
                    const lineStarted = vis > 0 || active;
                    return (
                        <div key={idx} className={`term__line term__line--${l.kind}`}>
                            {l.kind === 'cmd' && <span className={`term__prompt${lineStarted ? '' : ' is-hidden'}`}>❯ </span>}
                            <span>{l.text.slice(0, vis)}</span>
                            {active && <span className="term__cursor" />}
                            <span className="is-hidden">{l.text.slice(vis)}</span>
                        </div>
                    );
                })}
            </pre>
        </div>
    );
}
