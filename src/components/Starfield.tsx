import { useEffect, useRef } from 'react';

/** Hafif yıldız alanı: az nokta, sekme gizliyken durur, hareket azaltma tercihinde sabit. */
export function Starfield() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let w = 0, h = 0, raf = 0;
        type Star = { x: number; y: number; r: number; v: number; a: number; t: number };
        let stars: Star[] = [];

        const resize = () => {
            w = canvas.clientWidth; h = canvas.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const n = Math.round(Math.min(110, (w * h) / 14000));
            stars = Array.from({ length: n }, () => ({
                x: Math.random() * w, y: Math.random() * h,
                r: Math.random() * 1.1 + 0.3,
                v: Math.random() * 0.12 + 0.03,
                a: Math.random() * 0.5 + 0.2,
                t: Math.random() * Math.PI * 2,
            }));
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            for (const s of stars) {
                if (!still) {
                    s.y -= s.v; s.t += 0.015;
                    if (s.y < -2) { s.y = h + 2; s.x = Math.random() * w; }
                }
                const alpha = s.a * (0.65 + 0.35 * Math.sin(s.t));
                ctx.fillStyle = `rgba(190, 200, 255, ${alpha})`;
                ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
            }
            if (!still) raf = requestAnimationFrame(draw);
        };

        const onVis = () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) draw();
        };

        resize(); draw();
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVis);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVis);
        };
    }, []);

    return (
        <div className="bg" aria-hidden="true">
            <div className="bg__grid" />
            <div className="bg__glow bg__glow--a" />
            <div className="bg__glow bg__glow--b" />
            <canvas ref={ref} className="bg__stars" />
        </div>
    );
}
