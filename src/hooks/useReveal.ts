import { useEffect } from 'react';

/** [data-reveal] öğelerini görünür olunca .is-in ile açar. Değişen içerik için dep verilir. */
export function useReveal(dep: unknown) {
    useEffect(() => {
        const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
        if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
            els.forEach(e => e.classList.add('is-in'));
            return;
        }
        const io = new IntersectionObserver(entries => {
            for (const en of entries) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-in');
                    io.unobserve(en.target);
                }
            }
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        els.forEach(e => io.observe(e));
        return () => io.disconnect();
    }, [dep]);
}

/** Kartlarda imleç ışığı: --mx/--my değişkenleri. */
export function useSpotlight() {
    useEffect(() => {
        if (matchMedia('(hover: none)').matches) return;
        const onMove = (e: PointerEvent) => {
            const card = (e.target as Element | null)?.closest?.('.card') as HTMLElement | null;
            if (!card) return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
    }, []);
}
