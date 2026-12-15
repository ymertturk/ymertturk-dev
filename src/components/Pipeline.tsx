import { useI18n } from '../i18n';

export function Pipeline() {
    const { t } = useI18n();
    return (
        <figure className="pipe" aria-label={t.pipelineTitle}>
            <figcaption className="pipe__title">{t.pipelineTitle}</figcaption>
            <ol className="pipe__steps">
                {t.pipeline.map((p, i) => (
                    <li key={p.label} className={i === 2 ? 'is-gate' : ''} style={{ ['--i' as string]: i }}>
                        <span className="pipe__label">{p.label}</span>
                        <span className="pipe__sub">{p.sub}</span>
                    </li>
                ))}
            </ol>
        </figure>
    );
}
