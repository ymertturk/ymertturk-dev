/**
 * Özel araçlar (FBA takip, Tedarik, İkinci Beyin) ve onların veri ucu (/api/sync)
 * HTTP Basic Auth ile korunur. Kullanıcı adı/şifre Vercel ortam değişkenlerinden okunur:
 *   PRIVATE_USER, PRIVATE_PASSWORD  (Vercel → Project → Settings → Environment Variables)
 * Değişkenler tanımlı değilse erişim tamamen kapalıdır (kapalı-güvenli).
 */
import { next } from '@vercel/functions/middleware';
import { timingSafeEqual } from 'node:crypto';

export const config = {
  matcher: [
    '/fba-tracker', '/fba-tracker/:path*',
    '/tedarik', '/tedarik/:path*',
    '/brain', '/brain/:path*',
    '/api/sync', '/api/sync/:path*',
  ],
};

const REALM = 'ymertturk-ozel';

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  if (x.length !== y.length) {
    timingSafeEqual(x, x); // süre farkı sızdırmasın
    return false;
  }
  return timingSafeEqual(x, y);
}

function deny(status: number, body: string): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  };
  if (status === 401) headers['WWW-Authenticate'] = `Basic realm="${REALM}", charset="UTF-8"`;
  return new Response(body, { status, headers });
}

export default function middleware(request: Request) {
  const user = process.env.PRIVATE_USER;
  const pass = process.env.PRIVATE_PASSWORD;
  if (!user || !pass) return deny(503, 'Bu alan kapalı.');

  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    let decoded = '';
    try { decoded = Buffer.from(header.slice(6), 'base64').toString('utf8'); } catch { decoded = ''; }
    const i = decoded.indexOf(':');
    if (i > 0 && same(decoded.slice(0, i), user) && same(decoded.slice(i + 1), pass)) {
      return next({ headers: { 'X-Robots-Tag': 'noindex, nofollow' } });
    }
  }
  return deny(401, 'Giriş gerekli.');
}
