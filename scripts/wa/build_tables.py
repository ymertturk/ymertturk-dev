#!/usr/bin/env python3
"""
World Athletics Scoring Tables (2025 Revised Edition) → public/wa-data/2025/*.json

Kullanım:
  swift scripts/wa/pdftext.swift "<WA Scoring Tables PDF>" 7 845 > /tmp/wa2025.txt
  python3 scripts/wa/build_tables.py /tmp/wa2025.txt public/wa-data/2025

PDF'te her sayfa "Points <branşlar>" (ya da sağda "<branşlar> Points") başlıklı bir tablodur;
satırlar puan ve her branş için o puanı veren derece ("-" = yok). Çift sayfalarda puan sütunu
sağdadır. Başlıksız sayfalar bir önceki bölümün (cinsiyet/yol/yürüyüş) devamıdır.

Çıktı (branş başına bir dosya): {"k": "t"|"f", "p": [puanlar, büyükten küçüğe], "m": [derece×100]}
  t = süre (küçük iyi), f = mesafe/yükseklik/puan toplamı (büyük iyi).
"""
import re, json, sys, collections, os

NAMES = ["Pent. sh","Hept. sh","4x400mix sh","4x200m sh","4x400m sh","2000m SC","3000m SC","2 Miles sh","10 Miles","2 Miles",
 "200m sh","300m sh","400m sh","500m sh","600m sh","800m sh","1000m sh","1500m sh","Mile sh","2000m sh","3000m sh","5000m sh",
 "35 km W","30km W","35km W","50km W","3km W","5km W","10km W","15km W","20km W","5 km","10 km","15 km","20 km","25 km","30 km","100 km",
 "4x400mix","Marathon","MarW","HMW","HM","Mile","Hept.","Dec.","Pent.",
 "10,000mW","15,000mW","20,000mW","30,000mW","35,000mW","50,000mW","3000mW","5000mW",
 "50mH","55mH","60mH","100mH","110mH","300mH","400mH","4x100m","4x200m","4x400m",
 "10000m","5000m","3000m","2000m","1500m","1000m","800m","600m","500m","400m","300m","200m","100m","60m","55m","50m",
 "HJ","PV","LJ","TJ","SP","DT","HT","JT"]
FIELD = {"HJ","PV","LJ","TJ","SP","DT","HT","JT","Dec.","Hept.","Hept. sh","Pent. sh","Pent."}

def cols(h):
    out = []; h = h.strip()
    while h:
        for n in NAMES:
            if h.startswith(n) and (len(h) == len(n) or h[len(n)] == ' '):
                out.append(n); h = h[len(n):].strip(); break
        else:
            raise ValueError("bilinmeyen başlık: " + h)
    return out

def hundredths(s):
    parts = s.split(':')
    sec = 0.0
    for p in parts:
        sec = sec * 60 + float(p)
    return int(round(sec * 100))

def slug(key):
    k = key.replace('road:', 'road-').replace('rwalk:', 'rwalk-').replace(' sh', '-sh')
    return re.sub(r'[ ,.]', '', k).lower()

def main(src, outdir):
    pages = re.split(r'=== PAGE \d+\n', open(src, encoding='utf-8').read())[1:]
    tables = collections.defaultdict(dict)
    g = None; pre = ''
    for p in pages:
        lines = [l.strip() for l in p.splitlines() if l.strip()]
        if not lines: continue
        T = lines[0].upper().replace('’', "'")
        if T.startswith(("WOMEN", "MEN")):
            g = 'women' if T.startswith("WOMEN") else 'men'
            pre = 'road:' if 'ROAD RUNNING' in T else ('rwalk:' if 'WALKING ON ROAD' in T else '')
        hdr = [l for l in lines if l.startswith('Points ') or l.endswith(' Points')]
        if not hdr: continue
        h = hdr[0]; right = h.endswith(' Points')
        cs = [pre + c for c in cols(h[:-7] if right else h[7:])]
        for l in lines:
            t = l.split(' ')
            if len(t) != len(cs) + 1: continue
            pt = t[-1] if right else t[0]
            if not re.fullmatch(r'\d{1,4}', pt): continue
            for c, v in zip(cs, t[:-1] if right else t[1:]):
                if v == '-': continue
                x = hundredths(v)
                old = tables[(g, c)].get(int(pt))
                if old is not None and old != x:
                    raise SystemExit(f"çakışma {g} {c} {pt}: {old} != {x}")
                tables[(g, c)][int(pt)] = x
    n = 0
    for (gender, ev), m in sorted(tables.items()):
        pts = sorted(m, reverse=True)
        marks = [m[p] for p in pts]
        field = ev.split(':')[-1] in FIELD
        for a, b in zip(marks, marks[1:]):
            if (field and not b < a) or (not field and not b > a):
                raise SystemExit(f"monoton değil: {gender} {ev}")
        os.makedirs(os.path.join(outdir, gender), exist_ok=True)
        with open(os.path.join(outdir, gender, slug(ev) + '.json'), 'w') as f:
            json.dump({"k": "f" if field else "t", "p": pts, "m": marks}, f, separators=(',', ':'))
        n += 1
    print(f"{n} tablo yazıldı → {outdir}")

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
