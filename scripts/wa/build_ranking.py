#!/usr/bin/env python3
"""
World Athletics World Rankings kuralları (2026, https://worldathletics.org/world-ranking-rules/basics)
→ public/wa-data/ranking-2026.json

Kullanım:
  curl -sL -A "Mozilla/5.0" https://worldathletics.org/world-ranking-rules/basics -o /tmp/basics.html
  python3 scripts/wa/build_ranking.py /tmp/basics.html public/wa-data/ranking-2026.json
Sayfadaki "Table x.y" tabloları hücre hücre okunur; derece puanı tabloları (place × kategori) ve
kategori örnekleri çıkarılır. Rakamlar elle yazılmaz.
"""
import re, json, sys, html

def text_of(page):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', page, flags=re.S)
    t = re.sub(r'<(br|/p|/tr|/h\d|/li|/div)[^>]*>', '\n', t)
    t = re.sub(r'<(td|th)[^>]*>', ' | ', t)
    t = html.unescape(re.sub(r'<[^>]+>', '', t))
    return re.sub(r'\n\s*\n+', '\n', t)

def tables_of(t):
    L = t.split('\n'); out = {}; i = 0
    while i < len(L):
        m = re.match(r'\s*Table (\d+\.\d+)\.\s*(.*)', L[i])
        if m:
            cells = []; j = i + 1
            while j < len(L) and L[j].startswith(' | '):
                cells.append(L[j][3:].strip().replace('\xa0', ' ')); j += 1
            if m[1] not in out:  # 7.x tekrarları değil, ilk görülen
                out[m[1]] = {'title': m[2].strip(), 'cells': cells}
            i = j; continue
        i += 1
    return out

def placing(tb):
    c = tb['cells']
    assert c[0] == '' and c[1] == 'Place', tb['title']
    k = 2
    cols = []
    while not re.match(r'^(\d|Q or q)', c[k]):
        cols.append(c[k]); k += 1
    rows = []
    rest = c[k:]
    w = len(cols) + 1
    assert len(rest) % w == 0, (tb['title'], len(rest), w)
    for r in range(0, len(rest), w):
        place = rest[r].replace('*', '').strip()
        vals = []
        for v in rest[r + 1:r + w]:
            v = v.replace('*', '').strip()
            vals.append(int(v) if v else None)
        rows.append({'place': place, 'v': vals})
    return {'cols': cols, 'rows': rows}

def categories(tb):
    c = tb['cells'][1:]
    assert c[:2] == ['Category', 'Details'], tb['title']
    out = {}; cur = None
    for x in c[2:]:
        if re.fullmatch(r'OW|DF|GW|GL|[A-F]', x): cur = x; out.setdefault(cur, []); continue
        if x and cur and not x.startswith('|'): out[cur].append(x.strip(' *'))
    return out

def main(src, dst):
    T = tables_of(text_of(open(src, encoding='utf-8', errors='ignore').read()))
    P = {
        'tf_final': '2.2', 'tf_before9': '2.3', 'tf_before10': '2.4',
        'd5000_final': '2.5', 'd5000_beforeOW': '2.6', 'd5000_before9': '2.7', 'd5000_before10': '2.8',
        'd10000_final': '2.9', 'road10k_tf_final': '2.10',
        'ce_final': '3.1',
        'mar_final': '4.1', 'mar_similar': '4.2', 'road_final': '4.3',
        'rwhm_final': '5.1', 'rwmar_main': '5.2', 'rwmar_similar': '5.3',
    }
    out = {'source': 'https://worldathletics.org/world-ranking-rules/basics', 'inForce': '2026-01-01', 'placing': {}, 'categories': {}}
    for k, tid in P.items():
        out['placing'][k] = {'table': tid, 'title': T[tid]['title'], **placing(T[tid])}
    for k, tid in {'tf': '2.11', 'ce': '3.2', 'road': '4.4', 'rw': '5.4'}.items():
        out['categories'][k] = categories(T[tid])
    json.dump(out, open(dst, 'w'), ensure_ascii=False, indent=1)
    for k, v in out['placing'].items():
        print(f"{k:18} {v['table']:5} cols={','.join(v['cols'])} rows={len(v['rows'])} 1st={v['rows'][0]}")

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
