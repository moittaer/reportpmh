#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gerador de PDF — PMH Novo Viaduto | Abr–Mai 2026
Uso: python3 generate-pdf.py
"""

import os, base64, subprocess, math, tempfile, sys

DIR    = os.path.dirname(os.path.abspath(__file__))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
OUTPUT = os.path.join(DIR, 'PMH_Novo_Viaduto_Abr-Mai_2026.pdf')
FONT   = "-apple-system,'Helvetica Neue',Arial,sans-serif"

# ── Utilitários ───────────────────────────────────────────────────────────────

def b64img(relpath):
    with open(os.path.join(DIR, relpath), 'rb') as f:
        data = f.read()
    ext  = relpath.lower().rsplit('.', 1)[-1]
    mime = 'image/jpeg' if ext in ('jpg', 'jpeg') else 'image/png'
    return f'data:{mime};base64,{base64.b64encode(data).decode()}'

# ── Gráficos SVG ──────────────────────────────────────────────────────────────

def h_bar(labels, datasets, w=400, h=155):
    """Barras horizontais agrupadas."""
    PL, PR, PT, PB = 64, 8, (18 if len(datasets) > 1 else 6), 14
    cw, ch = w - PL - PR, h - PT - PB
    n, nd  = len(labels), len(datasets)
    maxv   = max(v for ds in datasets for v in ds['data']) * 1.06

    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="width:100%;height:100%;display:block;">']

    # Legenda
    if nd > 1:
        lx = PL
        for ds in datasets:
            p.append(f'<rect x="{lx}" y="3" width="9" height="9" rx="2" fill="{ds["s"]}"/>')
            p.append(f'<text x="{lx+12}" y="11" font-size="8" fill="#888" font-family="{FONT}">{ds["l"]}</text>')
            lx += 80

    # Grade vertical
    for i in range(1, 5):
        pct = i / 4
        x   = PL + pct * cw
        val = maxv * pct
        p.append(f'<line x1="{x:.1f}" y1="{PT}" x2="{x:.1f}" y2="{PT+ch}" stroke="rgba(0,0,0,0.05)" stroke-width="0.8"/>')
        vt = f'{val/1000:.0f}K' if val >= 1000 else f'{val:.0f}'
        p.append(f'<text x="{x:.1f}" y="{h-2}" font-size="7.5" fill="#bbb" text-anchor="middle" font-family="{FONT}">{vt}</text>')
    p.append(f'<line x1="{PL}" y1="{PT}" x2="{PL}" y2="{PT+ch}" stroke="rgba(0,0,0,0.08)" stroke-width="0.8"/>')

    # Barras
    gh   = ch / n
    bpad = 3
    bh   = max((gh - bpad * (nd + 1)) / nd, 4)

    for i, lbl in enumerate(labels):
        gy = PT + i * gh
        p.append(f'<text x="{PL-5}" y="{gy+gh/2+3.5:.1f}" font-size="8.5" fill="#444" font-weight="600" text-anchor="end" font-family="{FONT}">{lbl}</text>')
        for j, ds in enumerate(datasets):
            val = ds['data'][i]
            bw  = (val / maxv) * cw if maxv > 0 else 0
            by  = gy + bpad * (j + 1) + bh * j
            f_  = ds.get('f', ds['s'])
            p.append(f'<rect x="{PL}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="2.5" fill="{f_}" stroke="{ds["s"]}" stroke-width="1"/>')
            if bw > 28:
                vt = f'{val/1000:.0f}K' if val >= 1000 else str(int(val))
                p.append(f'<text x="{PL+bw+2:.1f}" y="{by+bh/2+3:.1f}" font-size="7.5" fill="#666" font-family="{FONT}">{vt}</text>')

    p.append('</svg>')
    return ''.join(p)


def v_bar(labels, datasets, w=350, h=160, max_y=None, y_fmt=None):
    """Barras verticais agrupadas."""
    PL, PR, PT, PB = 36, 6, (16 if len(datasets) > 1 else 6), 20
    cw, ch = w - PL - PR, h - PT - PB
    n, nd  = len(labels), len(datasets)
    allv   = [v for ds in datasets for v in ds['data']]
    maxv   = max_y if max_y else (max(allv) * 1.1 if allv else 1)

    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="width:100%;height:100%;display:block;">']

    # Legenda
    if nd > 1:
        lx = PL
        for ds in datasets:
            p.append(f'<rect x="{lx}" y="3" width="9" height="9" rx="2" fill="{ds["s"]}"/>')
            p.append(f'<text x="{lx+12}" y="11" font-size="8" fill="#888" font-family="{FONT}">{ds["l"]}</text>')
            lx += 80

    # Grade horizontal
    for i in range(1, 5):
        pct = i / 4
        y   = PT + (1 - pct) * ch
        val = maxv * pct
        p.append(f'<line x1="{PL}" y1="{y:.1f}" x2="{PL+cw}" y2="{y:.1f}" stroke="rgba(0,0,0,0.05)" stroke-width="0.8"/>')
        vt  = y_fmt(val) if y_fmt else (f'{val/1000:.0f}K' if val >= 1000 else f'{val:.0f}')
        p.append(f'<text x="{PL-3}" y="{y+3:.1f}" font-size="7.5" fill="#bbb" text-anchor="end" font-family="{FONT}">{vt}</text>')
    p.append(f'<line x1="{PL}" y1="{PT+ch}" x2="{PL+cw}" y2="{PT+ch}" stroke="rgba(0,0,0,0.08)" stroke-width="0.8"/>')

    # Barras
    gw   = cw / n
    bpad = 4
    bw   = max((gw - bpad * (nd + 1)) / nd, 4)

    for i, lbl in enumerate(labels):
        gx = PL + i * gw
        p.append(f'<text x="{gx+gw/2:.1f}" y="{h-4}" font-size="8.5" fill="#444" text-anchor="middle" font-family="{FONT}">{lbl}</text>')
        for j, ds in enumerate(datasets):
            val  = ds['data'][i]
            bh_  = (val / maxv) * ch if maxv > 0 else 0
            bx   = gx + bpad * (j + 1) + bw * j
            by   = PT + ch - bh_
            fill = ds['f'][i] if isinstance(ds['f'], list) else ds.get('f', ds['s'])
            strk = ds['s'][i] if isinstance(ds['s'], list) else ds['s']
            p.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh_:.1f}" rx="2.5" fill="{fill}" stroke="{strk}" stroke-width="1"/>')

    p.append('</svg>')
    return ''.join(p)


def donut(labels, values, colors, w=250, h=185):
    """Gráfico de rosca com legenda."""
    LEGY   = 30
    cx, cy = w // 2, (h - LEGY) // 2
    ro     = min(cx, cy) - 4
    ri     = ro * 0.64
    total  = sum(values)

    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="width:100%;height:100%;display:block;">']

    start = -math.pi / 2
    for val, color in zip(values, colors):
        angle = 2 * math.pi * (val / total)
        end   = start + angle
        large = 1 if angle > math.pi else 0

        x1 = cx + ro * math.cos(start); y1 = cy + ro * math.sin(start)
        x2 = cx + ro * math.cos(end);   y2 = cy + ro * math.sin(end)
        x3 = cx + ri * math.cos(end);   y3 = cy + ri * math.sin(end)
        x4 = cx + ri * math.cos(start); y4 = cy + ri * math.sin(start)

        d = (f'M {x1:.2f},{y1:.2f} A {ro:.1f},{ro:.1f} 0 {large},1 {x2:.2f},{y2:.2f} '
             f'L {x3:.2f},{y3:.2f} A {ri:.1f},{ri:.1f} 0 {large},0 {x4:.2f},{y4:.2f} Z')
        p.append(f'<path d="{d}" fill="{color}" stroke="white" stroke-width="2.5"/>')

        mid   = start + angle / 2
        lr    = (ro + ri) / 2
        lx, ly = cx + lr * math.cos(mid), cy + lr * math.sin(mid)
        pct   = f'{val/total*100:.1f}%'.replace('.', ',')
        p.append(f'<text x="{lx:.1f}" y="{ly+4:.1f}" font-size="9.5" fill="white" font-weight="700" text-anchor="middle" font-family="{FONT}">{pct}</text>')

        start = end

    # Legenda
    legy = h - LEGY + 8
    items = [(lbl, f'{v/total*100:.1f}%'.replace('.', ','), c) for lbl, v, c in zip(labels, values, colors)]
    lx = (w - len(items) * 110) // 2
    for lbl, pct, color in items:
        p.append(f'<rect x="{lx}" y="{legy}" width="9" height="9" rx="2" fill="{color}"/>')
        p.append(f'<text x="{lx+13}" y="{legy+9}" font-size="9" fill="#444" font-weight="500" font-family="{FONT}">{lbl} ({pct})</text>')
        lx += 110

    p.append('</svg>')
    return ''.join(p)


# ── Dados ─────────────────────────────────────────────────────────────────────

BLU  = '#1A3CFF'; BLUA = 'rgba(26,60,255,.14)'
ORA  = '#E65100'; ORAA = 'rgba(230,81,0,.14)'
PUR  = '#7B2FBE'; PURA = 'rgba(123,47,190,.14)'
GRN  = '#00994D'; GRNA = 'rgba(0,153,77,.13)'
GRA  = '#888';    GRAA = 'rgba(136,136,136,.15)'

CHT_CPM_DEMO   = h_bar(['35–44','45–54','55–64','65+'],
    [{'l':'Impressões','data':[157422,89135,63064,37617],'f':BLUA,'s':BLU},
     {'l':'Alcance',   'data':[58192,32472,21307,12705], 'f':ORAA,'s':ORA}])

CHT_CPM_ANUN   = h_bar(['VEM AÍ','ATUALIZA AI'],
    [{'l':'Impressões','data':[128474,219385],'f':[BLUA,ORAA],'s':[BLU,ORA]}])

CHT_CPV_DEMO   = h_bar(['35–44','45–54','55–64','65+'],
    [{'l':'ThruPlays','data':[8324,4992,1045,733], 'f':BLUA,'s':BLU},
     {'l':'Alcance',  'data':[30358,15824,3236,2167],'f':ORAA,'s':ORA}])

CHT_CPV_ANUN   = h_bar(['VEM AÍ','ATUALIZA AI'],
    [{'l':'ThruPlays','data':[5195,9924],'f':[BLUA,ORAA],'s':[BLU,ORA]}])

CHT_YT_RET     = v_bar(['25%','50%','75%','100%'],
    [{'l':'','data':[13.47,10.33,8.66,6.17],
      'f':['rgba(230,81,0,.85)','rgba(230,81,0,.60)','rgba(230,81,0,.40)','rgba(230,81,0,.22)'],
      's':['rgba(230,81,0,.85)','rgba(230,81,0,.60)','rgba(230,81,0,.40)','rgba(230,81,0,.22)']}],
    max_y=16, y_fmt=lambda v: f'{v:.0f}%')

CHT_YT_DEMO    = v_bar(['18–24','25–34','35–44','45–54','55–64','65+'],
    [{'l':'TrueViews', 'data':[875,2836,6829,7496,7013,7768],'f':ORAA,'s':ORA},
     {'l':'Imp ÷10',  'data':[664,2175,5384,3584,2767,2755],'f':GRAA,'s':GRA}])

CHT_TT_GEN     = donut(['Feminino','Masculino'],[131569,115815],[PUR,BLU])

CHT_TT_AGE     = v_bar(['18–24','25–34','35–44','45–54','55+'],
    [{'l':'','data':[61882,95269,42706,26965,21214],
      'f':[PURA,PUR,PURA,PURA,PURA],
      's':[PUR,PUR,PUR,PUR,PUR]}])


# ── CSS ───────────────────────────────────────────────────────────────────────

CSS = """
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{--blue:#1A3CFF;--purple:#7B2FBE;--orange:#E65100;--green:#00994D;
  --warn:#CC8800;--bg:#F4F5F8;--card:#FFFFFF;--border:rgba(0,0,0,0.08);}
html,body{background:var(--bg);font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;
  font-size:12px;color:#111;}
@page{size:1775px 1264px;margin:0;}
.page{width:1775px;height:1264px;overflow:hidden;padding:36px 56px;background:var(--bg);
  page-break-after:always;display:flex;flex-direction:column;}
.page:last-child{page-break-after:avoid;}
.topbar{display:flex;align-items:center;justify-content:space-between;
  padding-bottom:10px;border-bottom:1.5px solid var(--border);margin-bottom:16px;flex:0 0 auto;}
.tlogos{display:flex;align-items:center;gap:14px;}
.sep{width:1px;height:26px;background:rgba(0,0,0,0.13);}
.tinfo{font-size:10px;color:#aaa;text-align:right;line-height:1.6;}
.badge{display:inline-flex;align-items:center;padding:4px 11px;border-radius:20px;
  font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}
.b-meta{background:rgba(26,60,255,.10);color:var(--blue);}
.b-google{background:rgba(230,81,0,.10);color:var(--orange);}
.b-yt{background:rgba(230,81,0,.10);color:var(--orange);}
.b-search{background:rgba(0,153,77,.10);color:var(--green);}
.b-tiktok{background:rgba(123,47,190,.10);color:var(--purple);}
.b-report{background:rgba(26,60,255,.07);border:1px solid rgba(26,60,255,.18);color:var(--blue);}
.card{background:var(--card);border-radius:9px;
  box-shadow:0 1px 4px rgba(0,0,0,.06),0 3px 12px rgba(0,0,0,.04);}
.chart-box{background:var(--card);border-radius:8px;padding:11px 13px;
  box-shadow:0 1px 4px rgba(0,0,0,.05);}
.chart-box svg{display:block;}
.clabel{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;
  color:#666;margin-bottom:7px;}
.kpi-row{display:flex;gap:7px;margin-bottom:11px;}
.kpi{flex:1;min-width:0;background:var(--card);border-radius:7px;padding:9px 11px;
  box-shadow:0 1px 3px rgba(0,0,0,.05);}
.kl{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;
  color:#999;margin-bottom:2px;}
.kv{font-size:17px;font-weight:800;color:#111;letter-spacing:-.01em;line-height:1.1;}
.kc{font-size:9.5px;color:#888;margin-top:2px;}
.kc.pos{color:var(--green);} .kc.warn{color:var(--warn);}
.meta-item{background:var(--card);border-radius:9px;padding:12px 16px;
  box-shadow:0 1px 3px rgba(0,0,0,.05);}
.meta-hdr{display:flex;align-items:center;gap:7px;margin-bottom:5px;}
.mbadge{font-size:8.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;
  padding:2px 7px;border-radius:10px;}
.mb-meta{background:rgba(26,60,255,.10);color:var(--blue);}
.mb-google{background:rgba(230,81,0,.10);color:var(--orange);}
.mb-tiktok{background:rgba(123,47,190,.10);color:var(--purple);}
.mlabel{font-size:11.5px;font-weight:600;color:#333;flex:1;}
.mstatus{font-size:10.5px;font-weight:700;}
.mstatus.ok{color:var(--green);} .mstatus.warn{color:var(--warn);}
.mvals{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:7px;}
.mval{font-size:21px;font-weight:800;color:#111;letter-spacing:-.01em;}
.munit{font-size:10px;color:#888;margin-left:3px;font-weight:500;}
.mgoal{font-size:10px;color:#bbb;}
.mbar{height:7px;background:#EDEDED;border-radius:4px;position:relative;overflow:visible;}
.mfill{height:100%;border-radius:4px;}
.mfill.ok{background:linear-gradient(90deg,#00CC66,#00994D);}
.mfill.warn{background:linear-gradient(90deg,#FFB300,#CC8800);}
.mmark{position:absolute;top:-3px;width:2px;height:13px;background:rgba(0,0,0,.28);border-radius:1px;}
.insight{border-radius:7px;padding:9px 13px;font-size:10.5px;line-height:1.5;color:#444;}
.insight.neutral{background:rgba(26,60,255,.05);border-left:3px solid var(--blue);}
.insight.success{background:rgba(0,153,77,.06);border-left:3px solid var(--green);}
.insight.warning{background:rgba(204,136,0,.07);border-left:3px solid var(--warn);}
.ilabel{font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;
  color:#aaa;margin-bottom:2px;}
.sub-hdr{display:flex;align-items:center;gap:7px;margin-bottom:5px;}
.sub-title{font-size:13px;font-weight:700;color:#222;}
.sub-desc{font-size:10px;color:#888;margin-bottom:9px;line-height:1.4;}
.ccard{background:var(--card);border-radius:9px;overflow:hidden;
  box-shadow:0 2px 8px rgba(0,0,0,.06);}
.ctag{font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;
  color:#999;margin-bottom:2px;}
.cname{font-size:12px;font-weight:700;color:#111;margin-bottom:4px;}
.cdesc{font-size:10.5px;color:#555;line-height:1.45;}
.diag-card{background:var(--card);border-radius:10px;padding:18px 22px;
  box-shadow:0 1px 4px rgba(0,0,0,.05);}
.diag-title{font-size:13px;font-weight:700;margin-bottom:12px;
  display:flex;align-items:center;gap:7px;}
.diag-list{list-style:none;}
.diag-list li{font-size:11px;line-height:1.55;color:#444;padding:9px 0 9px 14px;
  border-bottom:1px solid rgba(0,0,0,.05);position:relative;}
.diag-list li:last-child{border-bottom:none;}
.diag-list li::before{content:'';position:absolute;left:0;top:15px;
  width:6px;height:6px;border-radius:50%;}
.positive .diag-list li::before{background:var(--green);}
.attention .diag-list li::before{background:var(--warn);}
.accent{color:var(--blue);} .accent-p{color:var(--purple);}
.vdiv{width:1px;background:var(--border);align-self:stretch;flex:0 0 1px;}
.pfooter{display:flex;align-items:center;justify-content:space-between;
  border-top:1px solid var(--border);padding-top:10px;margin-top:14px;flex:0 0 auto;}
.pft{font-size:9.5px;color:#bbb;}
"""


# ── Páginas HTML ──────────────────────────────────────────────────────────────

def topbar(right, logo_pmh, logo_esq):
    return f"""
<div class="topbar">
  <div class="tlogos">
    <img src="{logo_pmh}" style="height:34px;width:auto;">
    <div class="sep"></div>
    <img src="{logo_esq}" style="height:27px;width:auto;">
  </div>
  <div class="tinfo">Novo Viaduto &nbsp;·&nbsp; {right}</div>
</div>"""


def page1(lpmh, lesq):
    return f"""
<div class="page">
  {topbar('Relatório de Campanha &nbsp;·&nbsp; Prefeitura Municipal de Hortolândia &nbsp;·&nbsp; Abr–Mai 2026', lpmh, lesq)}
  <div style="display:flex;gap:32px;flex:1;min-height:0;">

    <!-- HERO -->
    <div style="width:620px;flex:0 0 620px;display:flex;flex-direction:column;">
      <span class="badge b-report" style="margin-bottom:12px;align-self:flex-start;">Esquina · Relatório de Campanha</span>
      <p style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#666;margin-bottom:6px;">Prefeitura Municipal de Hortolândia</p>
      <h1 style="font-size:84px;font-weight:800;line-height:.93;letter-spacing:-.04em;color:#111;margin-bottom:12px;">Novo<br><span class="accent">Viaduto</span></h1>
      <p style="font-size:11.5px;color:#888;margin-bottom:32px;">9 de abril – 5 de maio de 2026 &nbsp;·&nbsp; 3 plataformas &nbsp;·&nbsp; 5 objetivos de compra</p>
      <div style="display:flex;flex-direction:column;gap:11px;">
        <div class="card" style="padding:17px 22px;border-left:4px solid #1A3CFF;">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">Impressões Totais</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">983.044</div>
        </div>
        <div class="card" style="padding:17px 22px;border-left:4px solid #E65100;">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">Cliques Totais</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">4.711</div>
        </div>
        <div class="card" style="padding:17px 22px;border-left:4px solid #7B2FBE;">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">ThruPlays + TrueViews</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">53.032</div>
        </div>
      </div>
    </div>

    <!-- METAS -->
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#bbb;margin-bottom:3px;">Performance Geral</div>
      <div style="font-size:34px;font-weight:800;letter-spacing:-.02em;color:#111;margin-bottom:6px;">Metas <span class="accent">Batidas</span></div>
      <p style="font-size:10.5px;color:#999;margin-bottom:16px;line-height:1.5;">5 objetivos de compra monitorados individualmente. A linha indica onde estava a meta.</p>
      <div style="display:flex;flex-direction:column;gap:9px;flex:1;">
        <div class="meta-item">
          <div class="meta-hdr"><span class="mbadge mb-meta">Meta Ads</span><span class="mlabel">CPM — Impressões</span><span class="mstatus ok">+24,2% ✓</span></div>
          <div class="mvals"><div><span class="mval">347.859</span><span class="munit">impressões</span></div><span class="mgoal">meta: 280.000</span></div>
          <div class="mbar"><div class="mfill ok" style="width:100%"></div><div class="mmark" style="left:80.5%"></div></div>
        </div>
        <div class="meta-item">
          <div class="meta-hdr"><span class="mbadge mb-meta">Meta Ads</span><span class="mlabel">CPV — ThruPlays</span><span class="mstatus ok">+8,0% ✓</span></div>
          <div class="mvals"><div><span class="mval">15.119</span><span class="munit">ThruPlays</span></div><span class="mgoal">meta: 14.000</span></div>
          <div class="mbar"><div class="mfill ok" style="width:100%"></div><div class="mmark" style="left:92.6%"></div></div>
        </div>
        <div class="meta-item">
          <div class="meta-hdr"><span class="mbadge mb-google">Google</span><span class="mlabel">YouTube CPV — TrueViews</span><span class="mstatus ok">+51,7% ✓</span></div>
          <div class="mvals"><div><span class="mval">37.913</span><span class="munit">TrueViews</span></div><span class="mgoal">meta: 25.000</span></div>
          <div class="mbar"><div class="mfill ok" style="width:100%"></div><div class="mmark" style="left:65.9%"></div></div>
        </div>
        <div class="meta-item">
          <div class="meta-hdr"><span class="mbadge mb-google">Google</span><span class="mlabel">Search CPC — Cliques</span><span class="mstatus ok">+232,3% ✓</span></div>
          <div class="mvals"><div><span class="mval">2.127</span><span class="munit">cliques</span></div><span class="mgoal">meta: 640</span></div>
          <div class="mbar"><div class="mfill ok" style="width:100%"></div><div class="mmark" style="left:30.1%"></div></div>
        </div>
        <div class="meta-item">
          <div class="meta-hdr"><span class="mbadge mb-tiktok">TikTok</span><span class="mlabel">CPM — Impressões</span><span class="mstatus warn">99,3% ⚠</span></div>
          <div class="mvals"><div><span class="mval">248.269</span><span class="munit">impressões</span></div><span class="mgoal">meta: 250.000</span></div>
          <div class="mbar"><div class="mfill warn" style="width:99.3%"></div><div class="mmark" style="left:99.3%"></div></div>
        </div>
      </div>
      <div class="insight success" style="margin-top:12px;">
        <div class="ilabel">Destaque da campanha</div>
        4 de 5 objetivos superados. Search CPC entregou 3,3× a meta de cliques com CTR de 10,34%.
      </div>
    </div>

  </div>
</div>"""


def page2(lpmh, lesq, img_at, img_vem):
    return f"""
<div class="page">
  {topbar('Meta Ads', lpmh, lesq)}
  <div style="display:flex;align-items:center;gap:11px;margin-bottom:13px;flex:0 0 auto;">
    <span class="badge b-meta" style="font-size:11px;padding:5px 14px;">Meta Ads</span>
    <span style="font-size:11px;color:#999;">Facebook &amp; Instagram &nbsp;·&nbsp; Campanha Viaduto Vila Real &nbsp;·&nbsp; Público 35+</span>
  </div>

  <div style="display:flex;gap:0;flex:0 0 auto;margin-bottom:16px;">
    <!-- CPM -->
    <div style="flex:1;min-width:0;padding-right:18px;">
      <div class="sub-hdr"><span class="badge b-meta" style="font-size:9px;">CPM</span><span class="sub-title">Cobertura / Reconhecimento</span></div>
      <div class="sub-desc">Meta: 280.000 impressões → Entregue: <strong>347.859</strong> (+24,2%)</div>
      <div class="kpi-row">
        <div class="kpi"><div class="kl">Impressões</div><div class="kv">347.859</div><div class="kc pos">↑ +24,2%</div></div>
        <div class="kpi"><div class="kl">Alcance</div><div class="kv">118.847</div><div class="kc">pessoas</div></div>
        <div class="kpi"><div class="kl">Frequência</div><div class="kv">2,93</div><div class="kc">exp/pessoa</div></div>
        <div class="kpi"><div class="kl">ThruPlays</div><div class="kv">6.781</div><div class="kc pos">bônus</div></div>
        <div class="kpi"><div class="kl">CTR</div><div class="kv">0,052%</div><div class="kc">link</div></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:9px;">
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Demográfico — Idade</div>{CHT_CPM_DEMO}</div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Criativos — Impressões</div>{CHT_CPM_ANUN}</div>
      </div>
      <div class="insight neutral" style="font-size:10px;">
        <div class="ilabel">Insight</div>
        35–44 anos: 45,2% das impressões (157.422). "ATUALIZA AI, GOOGLE" capturou 63% do volume total (219.385 imp).
      </div>
    </div>
    <div class="vdiv"></div>
    <!-- CPV -->
    <div style="flex:1;min-width:0;padding-left:18px;">
      <div class="sub-hdr"><span class="badge b-meta" style="font-size:9px;">CPV</span><span class="sub-title">Visualizações Completas</span></div>
      <div class="sub-desc">Meta: 14.000 ThruPlays → Entregue: <strong>15.119</strong> (+8,0%)</div>
      <div class="kpi-row">
        <div class="kpi"><div class="kl">ThruPlays</div><div class="kv">15.119</div><div class="kc pos">↑ +8,0%</div></div>
        <div class="kpi"><div class="kl">Alcance</div><div class="kv">50.535</div><div class="kc">pessoas</div></div>
        <div class="kpi"><div class="kl">Impressões</div><div class="kv">120.807</div><div class="kc">veiculações</div></div>
        <div class="kpi"><div class="kl">Engajamentos</div><div class="kv">44.806</div><div class="kc pos">interact.</div></div>
        <div class="kpi"><div class="kl">CTR</div><div class="kv">0,162%</div><div class="kc">link</div></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:9px;">
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Demográfico — Idade</div>{CHT_CPV_DEMO}</div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Criativos — ThruPlays</div>{CHT_CPV_ANUN}</div>
      </div>
      <div class="insight neutral" style="font-size:10px;">
        <div class="ilabel">Insight</div>
        35–44 anos liderou ThruPlays: 8.324 (55%). "ATUALIZA AI, GOOGLE" gerou 9.924 ThruPlays — 65,6% do total CPV.
      </div>
    </div>
  </div>

  <!-- CRIATIVOS -->
  <div style="flex:1;min-height:0;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
      <span style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#999;">Criativos da Campanha</span>
      <div style="flex:1;height:1px;background:var(--border);"></div>
      <span style="font-size:9.5px;color:#ccc;">Ambos os vídeos veicularam em CPM e CPV</span>
    </div>
    <div style="display:flex;gap:16px;height:calc(100% - 29px);">
      <div class="ccard" style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <img src="{img_at}" style="width:100%;height:270px;object-fit:cover;display:block;">
        <div style="padding:11px 14px;">
          <div class="ctag">Criativo A · CPM + CPV</div>
          <div class="cname">ATUALIZA AI, GOOGLE</div>
          <div class="cdesc">Formato "busca do Google". Dominante em ambas as modalidades: <strong>219.385 imp CPM</strong> (63%) e <strong>9.924 ThruPlays CPV</strong> (65,6%).</div>
        </div>
      </div>
      <div class="ccard" style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <img src="{img_vem}" style="width:100%;height:270px;object-fit:cover;display:block;">
        <div style="padding:11px 14px;">
          <div class="ctag">Criativo B · CPM + CPV</div>
          <div class="cname">VEM AÍ INAUGURAÇÃO</div>
          <div class="cdesc">Anúncio da inauguração em 13 de abril. <strong>128.474 imp CPM</strong> e <strong>5.195 ThruPlays CPV</strong>. Forte engajamento faixa 35–44.</div>
        </div>
      </div>
    </div>
  </div>
</div>"""


def page3(lpmh, lesq, img_yt, img_tt):
    return f"""
<div class="page">
  {topbar('Google Ads + TikTok Ads', lpmh, lesq)}
  <div style="display:flex;gap:0;flex:1;min-height:0;">

    <!-- GOOGLE -->
    <div style="flex:1;min-width:0;padding-right:20px;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;gap:11px;margin-bottom:11px;">
        <span class="badge b-google" style="font-size:11px;padding:5px 14px;">Google Ads</span>
        <span style="font-size:11px;color:#999;">YouTube &amp; Search</span>
      </div>
      <div style="margin-bottom:12px;">
        <div class="sub-hdr"><span class="badge b-yt" style="font-size:9px;">YouTube CPV</span><span class="sub-title">TrueViews</span></div>
        <div class="sub-desc">Meta: 25.000 TrueViews → Entregue: <strong>37.913</strong> (+51,7%)</div>
        <div class="kpi-row">
          <div class="kpi"><div class="kl">TrueViews</div><div class="kv">37.913</div><div class="kc pos">↑ +51,7%</div></div>
          <div class="kpi"><div class="kl">Impressões</div><div class="kv">245.535</div><div class="kc">YouTube</div></div>
          <div class="kpi"><div class="kl">Engajamentos</div><div class="kv">54.653</div><div class="kc pos">interações</div></div>
          <div class="kpi"><div class="kl">Conclusão</div><div class="kv">6,17%</div><div class="kc">até o fim</div></div>
          <div class="kpi"><div class="kl">CTR</div><div class="kv">0,86%</div><div class="kc pos">vídeo</div></div>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:9px;">
          <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Retenção do vídeo (1m13s)</div>{CHT_YT_RET}</div>
          <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">TrueViews por faixa etária</div>{CHT_YT_DEMO}</div>
        </div>
        <div class="insight warning" style="font-size:10px;margin-bottom:10px;">
          <div class="ilabel">Padrão de audiência</div>
          65+ e 45–54 lideraram em TrueViews (7.768 e 7.496). Engajamento cresce com a idade.
        </div>
        <div style="display:flex;gap:10px;align-items:center;background:var(--card);border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.05);">
          <img src="{img_yt}" style="height:90px;width:140px;object-fit:cover;flex:0 0 140px;display:block;">
          <div style="padding:0 12px;">
            <div class="ctag">Vídeo YouTube</div>
            <div class="cname" style="font-size:11px;">Inauguração Viaduto Monsenhor Décio Ravagnani</div>
            <div class="cdesc" style="font-size:10px;">1m13s · 37.913 TrueViews · 6,17% assistiram até o fim sobre 245.535 impressões.</div>
          </div>
        </div>
      </div>
      <div style="height:1px;background:var(--border);margin:10px 0;"></div>
      <div>
        <div class="sub-hdr"><span class="badge b-search" style="font-size:9px;">Search CPC</span><span class="sub-title">Cliques de Alta Intenção</span></div>
        <div class="sub-desc">Meta: 640 cliques → Entregue: <strong>2.127</strong> (+232,3%)</div>
        <div class="kpi-row">
          <div class="kpi"><div class="kl">Cliques</div><div class="kv">2.127</div><div class="kc pos">↑ +232,3%</div></div>
          <div class="kpi"><div class="kl">Impressões</div><div class="kv">20.574</div><div class="kc">buscas</div></div>
          <div class="kpi"><div class="kl">CTR médio</div><div class="kv">10,34%</div><div class="kc pos">Pesquisa</div></div>
          <div class="kpi"><div class="kl">Realização</div><div class="kv">332%</div><div class="kc pos">3,3× meta</div></div>
        </div>
        <div class="insight success" style="font-size:10px;">
          <div class="ilabel">Resultado expressivo</div>
          Campanha de Pesquisa capturou alta intenção de busca por "Viaduto Hortolândia" com CTR de 10,34%.
        </div>
      </div>
    </div>

    <div class="vdiv"></div>

    <!-- TIKTOK -->
    <div style="width:680px;flex:0 0 680px;padding-left:20px;display:flex;flex-direction:column;">
      <div style="display:flex;align-items:center;gap:11px;margin-bottom:11px;">
        <span class="badge b-tiktok" style="font-size:11px;padding:5px 14px;">TikTok Ads</span>
        <span style="font-size:11px;color:#999;">Carrossel</span>
      </div>
      <div style="font-size:24px;font-weight:800;letter-spacing:-.02em;margin-bottom:4px;">Cobertura <span class="accent-p">Jovem Adulto</span></div>
      <div class="sub-desc">Meta: 250.000 impressões → Entregue: <strong style="color:#CC8800;">248.269</strong> (99,3%)</div>
      <div class="kpi-row" style="margin-bottom:11px;">
        <div class="kpi"><div class="kl">Impressões</div><div class="kv" style="font-size:16px;">248.269</div><div class="kc warn">⚠ 99,3%</div></div>
        <div class="kpi"><div class="kl">Alcance</div><div class="kv" style="font-size:16px;">51.375</div><div class="kc">pessoas</div></div>
        <div class="kpi"><div class="kl">Frequência</div><div class="kv" style="font-size:16px;">4,83</div><div class="kc">exp/pessoa</div></div>
        <div class="kpi"><div class="kl">CTR</div><div class="kv" style="font-size:16px;">1,93%</div><div class="kc pos">acima média</div></div>
        <div class="kpi"><div class="kl">Cliques</div><div class="kv" style="font-size:16px;">1.982</div><div class="kc pos">destino</div></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Distribuição por gênero</div>{CHT_TT_GEN}</div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="clabel">Impressões por faixa etária</div>{CHT_TT_AGE}</div>
      </div>
      <div class="insight warning" style="font-size:10px;margin-bottom:12px;">
        <div class="ilabel">Diferencial demográfico</div>
        25–34 anos: 38,4% das impressões. Perfil complementar ao Meta/YouTube. CTR 1,93% — mais de 2× a média de mercado.
      </div>
      <div class="ccard" style="flex:1;display:flex;overflow:hidden;min-height:0;">
        <img src="{img_tt}" style="width:180px;flex:0 0 180px;object-fit:cover;display:block;">
        <div style="padding:14px 16px;display:flex;flex-direction:column;justify-content:center;">
          <div class="ctag">Criativo TikTok</div>
          <div class="cname">Explicando o Viaduto da Vila Real com Gatinhos</div>
          <div class="cdesc">Carrossel educativo com humor. 248.269 impressões · CTR 1,93% · Frequência 4,83×.</div>
        </div>
      </div>
    </div>

  </div>
</div>"""


def page4(lpmh, lesq):
    return f"""
<div class="page">
  {topbar('Diagnóstico da Campanha', lpmh, lesq)}
  <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#ccc;margin-bottom:3px;">Análise</div>
  <div style="font-size:34px;font-weight:800;letter-spacing:-.02em;color:#111;margin-bottom:18px;">Diagnóstico <span class="accent">da Campanha</span></div>
  <div style="display:flex;gap:20px;flex:1;min-height:0;">
    <div class="diag-card positive" style="flex:1;">
      <div class="diag-title" style="color:#00994D;">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#00994D" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        Pontos Fortes
      </div>
      <ul class="diag-list">
        <li>Search CPC superou a meta em 232% — 2.127 cliques com CTR de 10,34%, reflexo de altíssima intenção de busca pelo tema "Viaduto Hortolândia" no período da inauguração.</li>
        <li>YouTube CPV entregou +51,7% da meta (37.913 TrueViews), com engajamento crescente nas faixas 45–54 e 65+, confirmando relevância do tema para moradores mais estabelecidos.</li>
        <li>O criativo "ATUALIZA AI, GOOGLE" foi dominante em ambas as modalidades Meta: 63% das impressões CPM e 65,6% dos ThruPlays CPV, mostrando consistência de performance.</li>
        <li>Distribuição demográfica complementar: Meta e YouTube concentraram 35–64 anos; TikTok atingiu 25–34 com 38,4%, ampliando a cobertura etária total da campanha.</li>
        <li>TikTok com CTR de 1,93% — mais de 2× acima da média de mercado para CPM nativo — indicando alta relevância do carrossel com formato educativo/humor.</li>
      </ul>
    </div>
    <div class="diag-card attention" style="flex:1;">
      <div class="diag-title" style="color:#CC8800;">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#CC8800" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        Pontos de Atenção
      </div>
      <ul class="diag-list">
        <li>Search Alternativo e Search #2 IG somaram apenas 68 cliques (3,2% do total Search) com CTR de 3–4%. Campanhas de Pesquisa tradicional mostraram baixa eficiência frente ao formato de Geração de Demanda.</li>
        <li>Retenção YouTube cai de 13,47% (25% do vídeo) para 6,17% (100%) — drop de 54% entre o primeiro e o último quartil. Padrão esperado para 1m13s em formato skippable, mas indica oportunidade para versões mais curtas.</li>
        <li>A faixa 18–34 no YouTube gerou apenas 875 TrueViews (2,3% do total), evidenciando menor engajamento jovem nessa plataforma e reforçando a importância do TikTok para complementar esse perfil etário.</li>
      </ul>
    </div>
  </div>
  <div class="pfooter">
    <div style="display:flex;align-items:center;gap:10px;">
      <img src="{lpmh}" style="height:26px;">
      <span class="pft">Prefeitura Municipal de Hortolândia</span>
    </div>
    <div class="pft">Relatório de Campanha · Novo Viaduto · Abr–Mai 2026</div>
    <div style="display:flex;align-items:center;gap:7px;">
      <span class="pft">Produzido por</span>
      <img src="{lesq}" style="height:20px;">
    </div>
  </div>
</div>"""


# ── Builder principal ─────────────────────────────────────────────────────────

def build_html():
    lpmh   = b64img('assets/logoPMH.png')
    lesq   = b64img('assets/logo-esquina.png')
    img_at = b64img('assets/META ADS | ATUALIZA AI, GOOGLE.jpeg')
    img_vem= b64img('assets/META ADS | VEM AÍ INAUGURAÇÃO VIADUTO.jpeg')
    img_yt = b64img('assets/PRINT - YOUTUBE.jpeg')
    img_tt = b64img('assets/PRINT - TIKTOK.jpeg')

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>PMH Novo Viaduto — PDF</title>
<style>{CSS}</style>
</head>
<body>
{page1(lpmh, lesq)}
{page2(lpmh, lesq, img_at, img_vem)}
{page3(lpmh, lesq, img_yt, img_tt)}
{page4(lpmh, lesq)}
</body>
</html>"""


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    if not os.path.exists(CHROME):
        print('❌ Google Chrome não encontrado em:', CHROME)
        sys.exit(1)

    print('⏳ Montando HTML...')
    html = build_html()

    tmp = tempfile.NamedTemporaryFile(suffix='.html', mode='w',
                                      encoding='utf-8', delete=False)
    tmp.write(html)
    tmp.close()

    print('⏳ Gerando PDF via Chrome...')
    result = subprocess.run([
        CHROME,
        '--headless=new',
        f'--print-to-pdf={OUTPUT}',
        '--print-to-pdf-no-header',
        '--no-sandbox',
        '--disable-gpu',
        '--run-all-compositor-stages-before-draw',
        f'file://{tmp.name}'
    ], capture_output=True, text=True)

    os.unlink(tmp.name)

    if result.returncode != 0:
        print('❌ Erro no Chrome:')
        print(result.stderr)
        sys.exit(1)

    if os.path.exists(OUTPUT):
        size = os.path.getsize(OUTPUT) / 1024
        print(f'✅ PDF gerado: {OUTPUT} ({size:.0f} KB)')
    else:
        print('❌ PDF não foi gerado. Erro:', result.stderr)


if __name__ == '__main__':
    main()
