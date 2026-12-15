import { useI18n } from '../i18n';
import { Terminal } from './Terminal';

export function Hero() {
    const { t } = useI18n();
    return (
        <section className="hero" id="top">
            <div className="container hero__grid">
                <div className="hero__main">
                    <p className="eyebrow hero__in" style={{ ['--d' as string]: '0ms' }}>
                        <span className="pulse" aria-hidden="true" /> {t.heroEyebrow}
                    </p>
                    <h1 className="hero__title">
                        {t.heroTitle.split(' ').map((w, i, a) =>
                            i >= a.length - 2 ? <span key={i} className="grad">{w}{i < a.length - 1 ? ' ' : ''}</span> : w + ' ')}
                    </h1>
                    <p className="hero__lead">{t.heroLead}</p>
                    <div className="hero__actions hero__in" style={{ ['--d' as string]: '240ms' }}>
                        <a className="btn btn--primary" href="#work">{t.heroCtaWork}</a>
                        <a className="btn btn--ghost" href="/wa-calculator">
                            {t.heroCtaTool} <span aria-hidden="true">→</span>
                        </a>
                    </div>
                    <ul className="hero__now hero__in" style={{ ['--d' as string]: '320ms' }} aria-label={t.nowLabel}>
                        {t.now.map(n => (
                            <li key={n.place}>
                                <span className="hero__role">{n.role}</span>
                                <span className="hero__place">{n.place}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="hero__side hero__in" style={{ ['--d' as string]: '200ms' }}>
                    <Terminal />
                </div>
            </div>
        </section>
    );
}
