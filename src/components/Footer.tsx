import { useI18n } from '../i18n';

export function Footer() {
    const { t } = useI18n();
    return (
        <footer className="footer">
            <div className="container footer__inner">
                <span>© {new Date().getFullYear()} Yusuf Mert Türk. {t.footerRights}</span>
                <span className="footer__build"><span className="pulse" aria-hidden="true" /> React · TypeScript · Vite — <a href="https://www.babilticaret.com" target="_blank" rel="noopener noreferrer">BabilSoft</a></span>
            </div>
        </footer>
    );
}
