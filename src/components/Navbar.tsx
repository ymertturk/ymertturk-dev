import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

export function Navbar() {
    const { lang, setLang, t } = useI18n();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const items = [
        { href: '#tools', label: t.navTools },
        { href: '#work', label: t.navWork },
        { href: '#about', label: t.navAbout },
        { href: '#contact', label: t.navContact },
    ];

    return (
        <header className={`nav${scrolled ? ' nav--scrolled' : ''}`}>
            <div className="container nav__inner">
                <a href="#top" className="nav__brand" onClick={() => setOpen(false)} aria-label="Yusuf Mert Türk">
                    <span className="tok-p">~/</span>ymertturk<span className="nav__caret" aria-hidden="true" />
                </a>

                <nav className={`nav__links${open ? ' is-open' : ''}`} aria-label={t.menu}>
                    {items.map((i, idx) => (
                        <a key={i.href} href={i.href} onClick={() => setOpen(false)}>
                            <span className="nav__idx">0{idx + 1}.</span>{i.label}
                        </a>
                    ))}
                </nav>

                <div className="nav__end">
                    <div className="lang" role="group" aria-label="Dil / Language">
                        {(['tr', 'en'] as const).map(l => (
                            <button key={l} type="button" className={lang === l ? 'is-active' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
                                {l.toUpperCase()}
                            </button>
                        ))}
                    </div>
                    <button type="button" className="nav__toggle" aria-expanded={open} aria-label={t.menu} onClick={() => setOpen(o => !o)}>
                        <span /><span />
                    </button>
                </div>
            </div>
        </header>
    );
}
