import { useI18n } from '../i18n';

export function Contact() {
    const { t } = useI18n();
    const rows = [
        { label: t.contactEmail, value: 'operation@babilticaret.com', href: 'mailto:operation@babilticaret.com' },
        { label: t.contactPhone, value: '+90 545 470 92 33', href: 'tel:+905454709233' },
        { label: t.contactWeb, value: 'babilticaret.com', href: 'https://www.babilticaret.com' },
        { label: t.contactCompany, value: t.contactCompanyValue },
    ];
    return (
        <section className="section section--contact" id="contact">
            <div className="container contact">
                <div data-reveal>
                    <p className="label"><span className="label__hash">#</span>{t.contactLabel}</p>
                    <h2 className="section__title">{t.contactTitle}</h2>
                    <p className="section__lead">{t.contactLead}</p>
                    <a className="btn btn--primary btn--lg contact__mail" href="mailto:operation@babilticaret.com">
                        <span className="tok-p">$</span> mail operation@babilticaret.com
                    </a>
                </div>
                <dl className="contact__list card" data-reveal>
                    {rows.map(r => (
                        <div key={r.label}>
                            <dt>{r.label}</dt>
                            <dd>
                                {r.href ? (
                                    <a href={r.href} {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                                        {r.value}
                                    </a>
                                ) : r.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
