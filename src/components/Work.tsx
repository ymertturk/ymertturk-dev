import { useI18n, type Work as WorkItem } from '../i18n';
import { Pipeline } from './Pipeline';

export function Work() {
    const { t } = useI18n();
    const current = t.works.filter(w => !w.archived);
    const archived = t.works.filter(w => w.archived);

    return (
        <section className="section" id="work">
            <div className="container">
                <header className="section__head" data-reveal>
                    <p className="label"><span className="label__hash">#</span>{t.workLabel}</p>
                    <h2 className="section__title">{t.workTitle}</h2>
                    <p className="section__lead">{t.workLead}</p>
                </header>

                <ol className="works">
                    {current.map((w, i) => <WorkCard key={w.id} w={w} n={i + 1} />)}
                </ol>

                {archived.length > 0 && (
                    <div className="archive" data-reveal>
                        <h3 className="label"><span className="label__hash">#</span>{t.archiveTitle}</h3>
                        <ul>
                            {archived.map(w => (
                                <li key={w.id}>
                                    <span className="archive__title">{w.title}</span>
                                    <span className="archive__text">{w.summary}</span>
                                    <span className="archive__tech">{w.tech.join(' · ')}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}

function WorkCard({ w, n }: { w: WorkItem; n: number }) {
    const { t } = useI18n();
    const wide = n === 1 || !!w.wide;
    const live = !!w.status && /canlı|live/i.test(w.status);
    return (
        <li className={`work card${wide ? ' work--wide' : ''}`} id={w.id} data-reveal>
            <div className="work__top">
                <span className="work__num">{String(n).padStart(2, '0')}</span>
                <span className="work__area">{w.area}</span>
                {w.status && (
                    <span className={`status${live ? ' status--live' : ''}`}>
                        {live && <span className="pulse" aria-hidden="true" />}{w.status}
                    </span>
                )}
            </div>
            <div className={wide ? 'work__split' : undefined}>
                <div>
                    <h3 className="work__title">{w.title}</h3>
                    <p className="work__summary">{w.summary}</p>
                    {w.points && (
                        <ul className="work__points">
                            {w.points.map(p => <li key={p}>{p}</li>)}
                        </ul>
                    )}
                </div>
                {n === 1 && <Pipeline />}
                {w.shots && (
                    <a className="devices" href={w.url} target="_blank" rel="noopener noreferrer" aria-label={w.shots.alt}>
                        <img className="devices__pc" src={w.shots.pc} width={1040} height={650} loading="lazy" decoding="async" alt={w.shots.alt} />
                        <img className="devices__tel" src={w.shots.tel} width={360} height={780} loading="lazy" decoding="async" alt="" />
                    </a>
                )}
            </div>
            <div className="work__foot">
                <ul className="tags">
                    {w.tech.map(x => <li key={x}>{x}</li>)}
                </ul>
                <div className="work__links">
                    {w.tryUrl && (
                        <a className="btn btn--primary btn--sm" href={w.tryUrl}>
                            {t.tryLabel} <span aria-hidden="true">→</span>
                        </a>
                    )}
                    {w.url && (
                        <a className="link" href={w.url} target="_blank" rel="noopener noreferrer">
                            {w.urlLabel ?? t.visitLabel} <span aria-hidden="true">↗</span>
                        </a>
                    )}
                    {w.extra && (
                        <a className="link" href={w.extra.url} target="_blank" rel="noopener noreferrer">
                            {w.extra.label} <span aria-hidden="true">↗</span>
                        </a>
                    )}
                </div>
            </div>
        </li>
    );
}
