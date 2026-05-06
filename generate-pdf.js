/**
 * Gerador de PDF — PMH Novo Viaduto | Abr–Mai 2026
 *
 * Uso:
 *   npm install          (primeira vez)
 *   node generate-pdf.js
 *
 * Output: PMH_Novo_Viaduto_Abr-Mai_2026.pdf
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const DIR = __dirname;

// ─── Converte imagem local em data URI base64 ────────────────────────────────
function b64(relPath) {
  const full = path.join(DIR, relPath);
  const ext  = path.extname(relPath).slice(1).toLowerCase();
  const mime = (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,` + fs.readFileSync(full).toString('base64');
}

const LOGO_PMH    = b64('assets/logoPMH.png');
const LOGO_ESQ    = b64('assets/logo-esquina.png');
const IMG_ATUALIZA = b64('assets/META ADS | ATUALIZA AI, GOOGLE.jpeg');
const IMG_VEMAI    = b64('assets/META ADS | VEM AÍ INAUGURAÇÃO VIADUTO.jpeg');
const IMG_YOUTUBE  = b64('assets/PRINT - YOUTUBE.jpeg');
const IMG_TIKTOK   = b64('assets/PRINT - TIKTOK.jpeg');

// ─── HTML ────────────────────────────────────────────────────────────────────
function buildHTML() {
  const CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --blue:#1A3CFF;--purple:#7B2FBE;--orange:#E65100;
  --green:#00994D;--warn:#CC8800;
  --bg:#F4F5F8;--card:#FFFFFF;--border:rgba(0,0,0,0.08);
}
html,body{background:var(--bg);font-family:'Inter',-apple-system,sans-serif;font-size:12px;color:#111;}
@page{size:1775px 1264px;margin:0;}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}

/* PAGE */
.page{width:1775px;height:1264px;overflow:hidden;padding:36px 56px;background:var(--bg);
  page-break-after:always;display:flex;flex-direction:column;}
.page:last-child{page-break-after:avoid;}

/* TOPBAR */
.topbar{display:flex;align-items:center;justify-content:space-between;
  padding-bottom:10px;border-bottom:1.5px solid var(--border);margin-bottom:16px;flex:0 0 auto;}
.tlogos{display:flex;align-items:center;gap:14px;}
.sep{width:1px;height:26px;background:rgba(0,0,0,0.13);}
.tinfo{font-size:10px;color:#aaa;text-align:right;line-height:1.6;}

/* BADGES */
.badge{display:inline-flex;align-items:center;padding:4px 11px;border-radius:20px;
  font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}
.b-meta{background:rgba(26,60,255,.10);color:var(--blue);}
.b-google{background:rgba(230,81,0,.10);color:var(--orange);}
.b-yt{background:rgba(230,81,0,.10);color:var(--orange);}
.b-search{background:rgba(0,153,77,.10);color:var(--green);}
.b-tiktok{background:rgba(123,47,190,.10);color:var(--purple);}
.b-report{background:rgba(26,60,255,.07);border:1px solid rgba(26,60,255,.18);color:var(--blue);}

/* CARDS */
.card{background:var(--card);border-radius:9px;box-shadow:0 1px 4px rgba(0,0,0,.06),0 3px 12px rgba(0,0,0,.04);}
.chart-box{background:var(--card);border-radius:8px;padding:11px 13px;box-shadow:0 1px 4px rgba(0,0,0,.05);}
.chart-label{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#666;margin-bottom:7px;}

/* KPI */
.kpi-row{display:flex;gap:7px;margin-bottom:11px;}
.kpi{flex:1;min-width:0;background:var(--card);border-radius:7px;padding:9px 11px;box-shadow:0 1px 3px rgba(0,0,0,.05);}
.kl{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:2px;}
.kv{font-size:17px;font-weight:800;color:#111;letter-spacing:-.01em;line-height:1.1;}
.kc{font-size:9.5px;color:#888;margin-top:2px;}
.kc.pos{color:var(--green);} .kc.warn{color:var(--warn);}

/* META BARS */
.meta-item{background:var(--card);border-radius:9px;padding:12px 16px;box-shadow:0 1px 3px rgba(0,0,0,.05);}
.meta-hdr{display:flex;align-items:center;gap:7px;margin-bottom:5px;}
.mbadge{font-size:8.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 7px;border-radius:10px;}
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

/* INSIGHT */
.insight{border-radius:7px;padding:9px 13px;font-size:10.5px;line-height:1.5;color:#444;}
.insight.neutral{background:rgba(26,60,255,.05);border-left:3px solid var(--blue);}
.insight.success{background:rgba(0,153,77,.06);border-left:3px solid var(--green);}
.insight.warning{background:rgba(204,136,0,.07);border-left:3px solid var(--warn);}
.ilabel{font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#aaa;margin-bottom:2px;}

/* SUB */
.sub-hdr{display:flex;align-items:center;gap:7px;margin-bottom:5px;}
.sub-title{font-size:13px;font-weight:700;color:#222;}
.sub-desc{font-size:10px;color:#888;margin-bottom:9px;line-height:1.4;}

/* CREATIVE */
.creative-card{background:var(--card);border-radius:9px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.06);}
.ctag{font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#999;margin-bottom:2px;}
.cname{font-size:12px;font-weight:700;color:#111;margin-bottom:4px;}
.cdesc{font-size:10.5px;color:#555;line-height:1.45;}

/* DIAG */
.diag-card{background:var(--card);border-radius:10px;padding:18px 22px;box-shadow:0 1px 4px rgba(0,0,0,.05);}
.diag-title{font-size:13px;font-weight:700;margin-bottom:12px;display:flex;align-items:center;gap:7px;}
.diag-list{list-style:none;}
.diag-list li{font-size:11px;line-height:1.55;color:#444;padding:9px 0 9px 14px;
  border-bottom:1px solid rgba(0,0,0,.05);position:relative;}
.diag-list li:last-child{border-bottom:none;}
.diag-list li::before{content:'';position:absolute;left:0;top:15px;width:6px;height:6px;border-radius:50%;}
.positive .diag-list li::before{background:var(--green);}
.attention .diag-list li::before{background:var(--warn);}

/* MISC */
.accent{color:var(--blue);} .accent-p{color:var(--purple);}
.vdiv{width:1px;background:var(--border);align-self:stretch;flex:0 0 1px;}
.pfooter{display:flex;align-items:center;justify-content:space-between;
  border-top:1px solid var(--border);padding-top:10px;margin-top:14px;flex:0 0 auto;}
.pft{font-size:9.5px;color:#bbb;}
`;

  const TOPBAR = (right) => `
<div class="topbar">
  <div class="tlogos">
    <img src="${LOGO_PMH}" style="height:34px;width:auto;">
    <div class="sep"></div>
    <img src="${LOGO_ESQ}" style="height:27px;width:auto;">
  </div>
  <div class="tinfo">Novo Viaduto &nbsp;·&nbsp; ${right}</div>
</div>`;

  // ── PAGE 1: CAPA + METAS ──────────────────────────────────────────────────
  const PAGE1 = `
<div class="page">
  ${TOPBAR('Relatório de Campanha &nbsp;·&nbsp; Prefeitura Municipal de Hortolândia &nbsp;·&nbsp; Abr–Mai 2026')}
  <div style="display:flex;gap:32px;flex:1;min-height:0;">

    <!-- HERO -->
    <div style="width:620px;flex:0 0 620px;display:flex;flex-direction:column;">
      <span class="badge b-report" style="margin-bottom:12px;align-self:flex-start;">Esquina · Relatório de Campanha</span>
      <p style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#666;margin-bottom:6px;">Prefeitura Municipal de Hortolândia</p>
      <h1 style="font-size:84px;font-weight:800;line-height:.93;letter-spacing:-.04em;color:#111;margin-bottom:12px;">Novo<br><span class="accent">Viaduto</span></h1>
      <p style="font-size:11.5px;color:#888;margin-bottom:32px;">9 de abril – 5 de maio de 2026 &nbsp;·&nbsp; 3 plataformas &nbsp;·&nbsp; 5 objetivos de compra</p>
      <div style="display:flex;flex-direction:column;gap:11px;">
        <div class="card" style="padding:17px 22px;border-left:4px solid var(--blue);">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">Impressões Totais</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">983.044</div>
        </div>
        <div class="card" style="padding:17px 22px;border-left:4px solid var(--orange);">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">Cliques Totais</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">4.711</div>
        </div>
        <div class="card" style="padding:17px 22px;border-left:4px solid var(--purple);">
          <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#999;margin-bottom:4px;">ThruPlays + TrueViews</div>
          <div style="font-size:44px;font-weight:800;letter-spacing:-.02em;color:#111;">53.032</div>
        </div>
      </div>
    </div>

    <!-- METAS -->
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#bbb;margin-bottom:3px;">Performance Geral</div>
      <div style="font-size:34px;font-weight:800;letter-spacing:-.02em;color:#111;margin-bottom:6px;">Metas <span class="accent">Batidas</span></div>
      <p style="font-size:10.5px;color:#999;margin-bottom:16px;line-height:1.5;">5 objetivos de compra monitorados individualmente. A linha indica onde estava a meta — o preenchimento mostra o entregue.</p>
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
        4 de 5 objetivos superados. Search CPC entregou 3,3× a meta de cliques com CTR de 10,34% — reflexo de alta intenção de busca durante a inauguração do Viaduto Vila Real.
      </div>
    </div>

  </div>
</div>`;

  // ── PAGE 2: META ADS ──────────────────────────────────────────────────────
  const PAGE2 = `
<div class="page">
  ${TOPBAR('Meta Ads')}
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
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Demográfico — Idade</div><canvas id="cpmDemo" style="height:150px;"></canvas></div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Criativos — Impressões</div><canvas id="cpmAnun" style="height:150px;"></canvas></div>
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
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Demográfico — Idade</div><canvas id="cpvDemo" style="height:150px;"></canvas></div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Criativos — ThruPlays</div><canvas id="cpvAnun" style="height:150px;"></canvas></div>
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
      <div class="creative-card" style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <img src="${IMG_ATUALIZA}" style="width:100%;height:270px;object-fit:cover;display:block;">
        <div style="padding:11px 14px;">
          <div class="ctag">Criativo A · CPM + CPV</div>
          <div class="cname">ATUALIZA AI, GOOGLE</div>
          <div class="cdesc">Formato "busca do Google". Dominante em ambas as modalidades: <strong>219.385 imp CPM</strong> (63%) e <strong>9.924 ThruPlays CPV</strong> (65,6%).</div>
        </div>
      </div>
      <div class="creative-card" style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <img src="${IMG_VEMAI}" style="width:100%;height:270px;object-fit:cover;display:block;">
        <div style="padding:11px 14px;">
          <div class="ctag">Criativo B · CPM + CPV</div>
          <div class="cname">VEM AÍ INAUGURAÇÃO</div>
          <div class="cdesc">Anúncio da inauguração em 13 de abril. <strong>128.474 imp CPM</strong> e <strong>5.195 ThruPlays CPV</strong>. Forte engajamento faixa 35–44.</div>
        </div>
      </div>
    </div>
  </div>
</div>`;

  // ── PAGE 3: GOOGLE + TIKTOK ───────────────────────────────────────────────
  const PAGE3 = `
<div class="page">
  ${TOPBAR('Google Ads + TikTok Ads')}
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
          <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Retenção do vídeo (1m13s)</div><canvas id="ytRet" style="height:145px;"></canvas></div>
          <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">TrueViews por faixa etária</div><canvas id="ytDemo" style="height:145px;"></canvas></div>
        </div>
        <div class="insight warning" style="font-size:10px;margin-bottom:10px;">
          <div class="ilabel">Padrão de audiência</div>
          65+ e 45–54 lideraram em TrueViews (7.768 e 7.496). Engajamento cresce com a idade — perfil inverso ao Meta Ads.
        </div>
        <div style="display:flex;gap:10px;align-items:center;background:var(--card);border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.05);">
          <img src="${IMG_YOUTUBE}" style="height:90px;width:140px;object-fit:cover;flex:0 0 140px;display:block;">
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
          A campanha de Pesquisa capturou alta intenção de busca por "Viaduto Hortolândia" com CTR de 10,34% — bem acima da média institucional.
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
      <div class="sub-desc">Meta: 250.000 impressões → Entregue: <strong style="color:var(--warn)">248.269</strong> (99,3%)</div>
      <div class="kpi-row" style="margin-bottom:11px;">
        <div class="kpi"><div class="kl">Impressões</div><div class="kv" style="font-size:16px;">248.269</div><div class="kc warn">⚠ 99,3%</div></div>
        <div class="kpi"><div class="kl">Alcance</div><div class="kv" style="font-size:16px;">51.375</div><div class="kc">pessoas</div></div>
        <div class="kpi"><div class="kl">Frequência</div><div class="kv" style="font-size:16px;">4,83</div><div class="kc">exp/pessoa</div></div>
        <div class="kpi"><div class="kl">CTR</div><div class="kv" style="font-size:16px;">1,93%</div><div class="kc pos">acima média</div></div>
        <div class="kpi"><div class="kl">Cliques</div><div class="kv" style="font-size:16px;">1.982</div><div class="kc pos">destino</div></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Distribuição por gênero</div><canvas id="ttGen" style="height:170px;"></canvas></div>
        <div class="chart-box" style="flex:1;min-width:0;"><div class="chart-label">Impressões por faixa etária</div><canvas id="ttAge" style="height:170px;"></canvas></div>
      </div>
      <div class="insight warning" style="font-size:10px;margin-bottom:12px;">
        <div class="ilabel">Diferencial demográfico</div>
        25–34 anos: 38,4% das impressões. Perfil complementar ao Meta/YouTube (35–64). CTR 1,93% — mais de 2× a média de mercado.
      </div>
      <div class="creative-card" style="flex:1;display:flex;overflow:hidden;min-height:0;">
        <img src="${IMG_TIKTOK}" style="width:180px;flex:0 0 180px;object-fit:cover;display:block;">
        <div style="padding:14px 16px;display:flex;flex-direction:column;justify-content:center;">
          <div class="ctag">Criativo TikTok</div>
          <div class="cname">Explicando o Viaduto da Vila Real com Gatinhos</div>
          <div class="cdesc">Carrossel educativo com humor em formato nativo. 248.269 impressões · CTR 1,93% · Frequência 4,83×.</div>
        </div>
      </div>
    </div>

  </div>
</div>`;

  // ── PAGE 4: DIAGNÓSTICO ───────────────────────────────────────────────────
  const PAGE4 = `
<div class="page">
  ${TOPBAR('Diagnóstico da Campanha')}
  <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#ccc;margin-bottom:3px;">Análise</div>
  <div style="font-size:34px;font-weight:800;letter-spacing:-.02em;color:#111;margin-bottom:18px;">Diagnóstico <span class="accent">da Campanha</span></div>
  <div style="display:flex;gap:20px;flex:1;min-height:0;">
    <div class="diag-card positive" style="flex:1;">
      <div class="diag-title" style="color:var(--green);">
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
      <div class="diag-title" style="color:var(--warn);">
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
      <img src="${LOGO_PMH}" style="height:26px;">
      <span class="pft">Prefeitura Municipal de Hortolândia</span>
    </div>
    <div class="pft">Relatório de Campanha · Novo Viaduto · Abr–Mai 2026</div>
    <div style="display:flex;align-items:center;gap:7px;">
      <span class="pft">Produzido por</span>
      <img src="${LOGO_ESQ}" style="height:20px;">
    </div>
  </div>
</div>`;

  // ── CHARTS JS ─────────────────────────────────────────────────────────────
  const CHARTS = `
const C={
  blue:'#1A3CFF',blueA:'rgba(26,60,255,.14)',
  purple:'#7B2FBE',purpleA:'rgba(123,47,190,.14)',
  orange:'#E65100',orangeA:'rgba(230,81,0,.14)',
  green:'#00994D',grayA:'rgba(136,136,136,.15)',gray:'#888'
};
const TT={backgroundColor:'#FFF',titleColor:'#111',bodyColor:'#444',
  borderColor:'rgba(0,0,0,.1)',borderWidth:1,cornerRadius:5,padding:7};
Chart.defaults.animation=false;
Chart.defaults.color='#666';
Chart.defaults.borderColor='rgba(0,0,0,0.06)';
Chart.defaults.font.family="'Inter',-apple-system,sans-serif";
Chart.defaults.plugins.legend.labels.usePointStyle=true;
Chart.defaults.plugins.legend.labels.pointStyle='circle';
Chart.defaults.plugins.legend.labels.padding=10;

function hBar(id,labels,datasets){
  const el=document.getElementById(id);if(!el)return;
  new Chart(el,{type:'bar',data:{labels,datasets},options:{
    indexAxis:'y',responsive:true,maintainAspectRatio:false,
    plugins:{legend:{display:datasets.length>1,position:'top',labels:{color:'#888',font:{size:8.5},padding:8}},tooltip:{...TT}},
    scales:{
      x:{grid:{color:'rgba(0,0,0,.04)'},ticks:{color:'#aaa',font:{size:8},callback:v=>v>=1000?(v/1000).toFixed(0)+'K':v}},
      y:{grid:{display:false},ticks:{color:'#444',font:{size:8.5,weight:'600'}}}
    }
  }});
}
function vBar(id,labels,datasets,extra={}){
  const el=document.getElementById(id);if(!el)return;
  new Chart(el,{type:'bar',data:{labels,datasets},options:{
    responsive:true,maintainAspectRatio:false,
    plugins:{legend:{display:datasets.length>1,position:'top',labels:{color:'#888',font:{size:8.5},padding:8}},tooltip:{...TT}},
    scales:{
      x:{grid:{display:false},ticks:{color:'#444',font:{size:8.5}}},
      y:{grid:{color:'rgba(0,0,0,.04)'},ticks:{color:'#aaa',font:{size:8},callback:v=>v>=1000?(v/1000).toFixed(0)+'K':v}}
    },...extra
  }});
}

hBar('cpmDemo',['35–44','45–54','55–64','65+'],[
  {label:'Impressões',data:[157422,89135,63064,37617],backgroundColor:C.blueA,borderColor:C.blue,borderWidth:1.5,borderRadius:3},
  {label:'Alcance',data:[58192,32472,21307,12705],backgroundColor:C.orangeA,borderColor:C.orange,borderWidth:1.5,borderRadius:3}
]);
hBar('cpmAnun',['VEM AÍ','ATUALIZA AI'],[
  {data:[128474,219385],backgroundColor:[C.blueA,C.orangeA],borderColor:[C.blue,C.orange],borderWidth:1.5,borderRadius:3}
]);
hBar('cpvDemo',['35–44','45–54','55–64','65+'],[
  {label:'ThruPlays',data:[8324,4992,1045,733],backgroundColor:C.blueA,borderColor:C.blue,borderWidth:1.5,borderRadius:3},
  {label:'Alcance',data:[30358,15824,3236,2167],backgroundColor:C.orangeA,borderColor:C.orange,borderWidth:1.5,borderRadius:3}
]);
hBar('cpvAnun',['VEM AÍ','ATUALIZA AI'],[
  {data:[5195,9924],backgroundColor:[C.blueA,C.orangeA],borderColor:[C.blue,C.orange],borderWidth:1.5,borderRadius:3}
]);
vBar('ytRet',['25%','50%','75%','100%'],[{
  data:[13.47,10.33,8.66,6.17],
  backgroundColor:['rgba(230,81,0,.85)','rgba(230,81,0,.60)','rgba(230,81,0,.40)','rgba(230,81,0,.25)'],
  borderColor:C.orange,borderWidth:1,borderRadius:4
}],{plugins:{legend:{display:false}},scales:{y:{max:16,ticks:{callback:v=>v+'%',color:'#aaa',font:{size:8}}},x:{ticks:{color:'#444',font:{size:8.5}}}}});
vBar('ytDemo',['18–24','25–34','35–44','45–54','55–64','65+'],[
  {label:'TrueViews',data:[875,2836,6829,7496,7013,7768],backgroundColor:C.orangeA,borderColor:C.orange,borderWidth:1.5,borderRadius:3},
  {label:'Imp÷10',data:[664,2175,5384,3584,2767,2755],backgroundColor:C.grayA,borderColor:C.gray,borderWidth:1,borderRadius:3}
]);
const ttG=document.getElementById('ttGen');
if(ttG)new Chart(ttG,{type:'doughnut',data:{
  labels:['Feminino','Masculino'],
  datasets:[{data:[131569,115815],backgroundColor:['#7B2FBE','#1A3CFF'],borderColor:['#FFF','#FFF'],borderWidth:2}]
},options:{responsive:true,maintainAspectRatio:false,cutout:'65%',
  plugins:{legend:{position:'bottom',labels:{color:'#444',font:{size:9,weight:'500'},padding:8}},tooltip:{...TT}}
}});
vBar('ttAge',['18–24','25–34','35–44','45–54','55+'],[{
  data:[61882,95269,42706,26965,21214],
  backgroundColor:[C.purpleA,'#7B2FBE',C.purpleA,C.purpleA,C.purpleA],
  borderColor:'#7B2FBE',borderWidth:1.5,borderRadius:4
}],{plugins:{legend:{display:false}}});
`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1775">
<title>PMH Novo Viaduto — PDF</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
${PAGE1}
${PAGE2}
${PAGE3}
${PAGE4}
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
<script>${CHARTS}</script>
</body>
</html>`;
}

// ─── Runner ──────────────────────────────────────────────────────────────────
async function run() {
  console.log('⏳ Gerando PDF...');

  const html    = buildHTML();
  const tmpPath = path.join(DIR, '_pdf-temp.html');
  fs.writeFileSync(tmpPath, html, 'utf8');

  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    await page.setViewport({ width: 1775, height: 1264 });
    await page.goto(`file://${tmpPath}`, { waitUntil: 'networkidle2', timeout: 30000 });

    // Aguarda Chart.js renderizar
    await page.waitForFunction(() => typeof Chart !== 'undefined', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2500));

    const out = path.join(DIR, 'PMH_Novo_Viaduto_Abr-Mai_2026.pdf');
    await page.pdf({
      path: out,
      width:  '1775px',
      height: '1264px',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    console.log('✅ PDF gerado:', out);
  } finally {
    if (browser) await browser.close();
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  }
}

run().catch(err => { console.error('❌ Erro:', err.message); process.exit(1); });
