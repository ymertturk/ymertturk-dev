const ITEMS = ['Python', 'TypeScript', 'React', 'FastAPI', 'PostgreSQL', 'Playwright', 'SQLite', 'Vite', 'Linux', 'systemd', 'WooCommerce', 'PHP', 'FFmpeg', 'Docker', 'Pazaryeri API’leri', 'Google Merchant'];

export function Marquee() {
    const row = ITEMS.map(i => <li key={i}>{i}</li>);
    return (
        <div className="marquee" aria-hidden="true">
            <ul className="marquee__track">{row}{ITEMS.map(i => <li key={i + '2'}>{i}</li>)}</ul>
        </div>
    );
}
