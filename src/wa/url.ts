/** Adres çubuğundaki parametreleri günceller (diğer parametrelere dokunmadan). null = sil. */
export function mergeUrl(update: Record<string, string | null>, drop: string[] = []) {
  const q = new URLSearchParams(location.search);
  for (const k of drop) q.delete(k);
  for (const [k, v] of Object.entries(update)) {
    if (v == null || v === '') q.delete(k); else q.set(k, v);
  }
  const s = q.toString();
  history.replaceState(null, '', `${location.pathname}${s ? '?' + s : ''}`);
}
export const qp = (k: string) => new URLSearchParams(location.search).get(k);
