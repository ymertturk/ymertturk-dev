import { useI18n } from '../i18n';

export function About() {
    const { t } = useI18n();
    return (
        <section className="section" id="about">
            <div className="container about">
                <div data-reveal>
                    <p className="label"><span className="label__hash">#</span>{t.aboutLabel}</p>
                    <h2 className="section__title">{t.aboutTitle}</h2>
                    <p className="about__text">{t.aboutP1}</p>
                    <p className="about__text">{t.aboutP2}</p>
                </div>
                <div className="card stack-card" data-reveal>
                    <p className="stack-card__head"><span className="tok-k">const</span> <span className="tok-v">stack</span> = {'{'}</p>
                    <dl className="stack">
                        {t.stack.map(s => (
                            <div key={s.group}>
                                <dt><span className="tok-p">{s.group}</span>:</dt>
                                <dd>{s.items.split(', ').map((x, i, a) => (
                                    <span key={x}><span className="tok-s">'{x}'</span>{i < a.length - 1 ? ', ' : ''}</span>
                                ))}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="stack-card__head">{'}'}</p>
                </div>
            </div>
        </section>
    );
}
