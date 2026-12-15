import { useI18n } from '../i18n';

export function Tools() {
    const { t } = useI18n();
    return (
        <section className="section" id="tools">
            <div className="container">
                <header className="section__head" data-reveal>
                    <p className="label"><span className="label__hash">#</span>{t.toolsLabel}</p>
                    <h2 className="section__title">{t.toolsTitle}</h2>
                </header>

                <article className="tool card" data-reveal>
                    <div className="tool__body">
                        <span className="status status--live"><span className="pulse" aria-hidden="true" />{t.works.find(w => w.tryUrl)?.status}</span>
                        <h3 className="tool__title">{t.toolTitle}</h3>
                        <p className="tool__lead">{t.toolLead}</p>
                        <ul className="tool__features">
                            {t.toolFeatures.map(f => <li key={f}>{f}</li>)}
                        </ul>
                        <div className="tool__actions">
                            <a className="btn btn--primary btn--lg" href="/wa-calculator">
                                {t.toolCta} <span aria-hidden="true">→</span>
                            </a>
                            <span className="tool__note">{t.toolNote}</span>
                        </div>
                        <p className="tool__same">{t.toolSame}</p>
                    </div>

                    <a className="shot" href="/wa-calculator" aria-label={t.toolCta}>
                        <div className="shot__bar">
                            <span className="term__dot" /><span className="term__dot" /><span className="term__dot" />
                            <span className="shot__url">ymertturk.dev/wa-calculator</span>
                        </div>
                        <img
                            src="/img/wa-calculator.jpg"
                            width={800}
                            height={520}
                            loading="lazy"
                            decoding="async"
                            alt={`${t.toolTitle}: 100 m, 10.27 → 1115`}
                        />
                    </a>
                </article>
            </div>
        </section>
    );
}
