// ===== CHARTS — PMH NOVO VIADUTO | Abr–Mai 2026 =====

// ----- DEFAULTS GLOBAIS ESQUINA LIGHT -----
Chart.defaults.color = '#666666';
Chart.defaults.borderColor = 'rgba(0,0,0,0.06)';
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
Chart.defaults.plugins.legend.labels.padding = 20;
Chart.defaults.animation.duration = 1500;
Chart.defaults.animation.easing = 'easeOutQuart';

// ----- PALETA -----
const C = {
  blue:        '#1A3CFF',
  blueA:       'rgba(26,60,255,0.14)',
  blueA2:      'rgba(26,60,255,0.06)',
  purple:      '#7B2FBE',
  purpleA:     'rgba(123,47,190,0.14)',
  orange:      '#E65100',
  orangeA:     'rgba(230,81,0,0.14)',
  green:       '#00994D',
  greenA:      'rgba(0,153,77,0.13)',
  yellow:      '#CC8800',
  yellowA:     'rgba(204,136,0,0.13)',
  gray:        '#888888',
  grayA:       'rgba(136,136,136,0.15)',
};

// ----- TOOLTIP PADRÃO LIGHT -----
const TT = {
  backgroundColor: '#FFFFFF',
  titleColor: '#111111',
  bodyColor: '#444444',
  borderColor: 'rgba(0,0,0,0.1)',
  borderWidth: 1,
  cornerRadius: 8,
  padding: 12,
};

// Formata número pt-BR
function fNum(v) { return v.toLocaleString('pt-BR'); }
function fPct(v, dec = 1) { return v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + '%'; }

// ===== CHART 1 — METAS OVERVIEW (Horizontal Bar — volume por objetivo) =====
const ctxMetasOverview = document.getElementById('chartMetasOverview');
if (ctxMetasOverview) {
  new Chart(ctxMetasOverview, {
    type: 'bar',
    data: {
      labels: ['Meta CPM', 'Meta CPV', 'Google YouTube', 'Google Search', 'TikTok CPM'],
      datasets: [
        {
          label: 'Entregue',
          data: [347859, 15119, 37913, 2127, 248269],
          backgroundColor: [C.blueA, C.blueA, C.orangeA, C.greenA, C.purpleA],
          borderColor:      [C.blue,  C.blue,  C.orange,  C.green,  C.purple],
          borderWidth: 2,
          borderRadius: 6,
        },
        {
          label: 'Meta',
          data: [280000, 14000, 25000, 640, 250000],
          backgroundColor: 'rgba(0,0,0,0.03)',
          borderColor: 'rgba(0,0,0,0.12)',
          borderWidth: 1,
          borderRadius: 6,
          borderDash: [4,4],
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#888888', font: { size: 11 } }
        },
        tooltip: {
          ...TT,
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${fNum(ctx.parsed.x)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: {
            color: '#888888',
            callback: v => v >= 1000 ? (v/1000).toFixed(0) + 'K' : v
          }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#333333', font: { size: 11, weight: '600' } }
        }
      }
    }
  });
}

// ===== CHART 2 — META CPM: Demográfico por Idade (Grouped Horizontal Bar) =====
const ctxMetaCpmDemo = document.getElementById('chartMetaCpmDemo');
if (ctxMetaCpmDemo) {
  new Chart(ctxMetaCpmDemo, {
    type: 'bar',
    data: {
      labels: ['35–44', '45–54', '55–64', '65+'],
      datasets: [
        {
          label: 'Impressões',
          data: [157422, 89135, 63064, 37617],
          backgroundColor: C.blueA,
          borderColor: C.blue,
          borderWidth: 2,
          borderRadius: 4,
        },
        {
          label: 'Alcance',
          data: [58192, 32472, 21307, 12705],
          backgroundColor: C.orangeA,
          borderColor: C.orange,
          borderWidth: 2,
          borderRadius: 4,
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: '#888888', font: { size: 11 } } },
        tooltip: { ...TT, callbacks: { label: ctx => `${ctx.dataset.label}: ${fNum(ctx.parsed.x)}` } }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        },
        y: { grid: { display: false }, ticks: { color: '#333333', font: { size: 12, weight: '600' } } }
      }
    }
  });
}

// ===== CHART 3 — META CPM: Criativos (Horizontal Bar) =====
const ctxMetaCpmAnuncios = document.getElementById('chartMetaCpmAnuncios');
if (ctxMetaCpmAnuncios) {
  new Chart(ctxMetaCpmAnuncios, {
    type: 'bar',
    data: {
      labels: ['VEM AÍ INAUGURAÇÃO', 'ATUALIZA AI, GOOGLE'],
      datasets: [{
        label: 'Impressões',
        data: [128474, 219385],
        backgroundColor: [C.blueA, C.orangeA],
        borderColor: [C.blue, C.orange],
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { ...TT, callbacks: { label: ctx => `Impressões: ${fNum(ctx.parsed.x)}` } }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        },
        y: { grid: { display: false }, ticks: { color: '#333333', font: { size: 12, weight: '600' } } }
      }
    }
  });
}

// ===== CHART 4 — META CPV: Demográfico por Idade (Grouped Horizontal Bar) =====
const ctxMetaCpvDemo = document.getElementById('chartMetaCpvDemo');
if (ctxMetaCpvDemo) {
  new Chart(ctxMetaCpvDemo, {
    type: 'bar',
    data: {
      labels: ['35–44', '45–54', '55–64', '65+'],
      datasets: [
        {
          label: 'ThruPlays',
          data: [8324, 4992, 1045, 733],
          backgroundColor: C.blueA,
          borderColor: C.blue,
          borderWidth: 2,
          borderRadius: 4,
        },
        {
          label: 'Alcance',
          data: [30358, 15824, 3236, 2167],
          backgroundColor: C.orangeA,
          borderColor: C.orange,
          borderWidth: 2,
          borderRadius: 4,
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: '#888888', font: { size: 11 } } },
        tooltip: { ...TT, callbacks: { label: ctx => `${ctx.dataset.label}: ${fNum(ctx.parsed.x)}` } }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        },
        y: { grid: { display: false }, ticks: { color: '#333333', font: { size: 12, weight: '600' } } }
      }
    }
  });
}

// ===== CHART 5 — META CPV: Criativos (Horizontal Bar) =====
const ctxMetaCpvAnuncios = document.getElementById('chartMetaCpvAnuncios');
if (ctxMetaCpvAnuncios) {
  new Chart(ctxMetaCpvAnuncios, {
    type: 'bar',
    data: {
      labels: ['VEM AÍ INAUGURAÇÃO', 'ATUALIZA AI, GOOGLE'],
      datasets: [{
        label: 'ThruPlays',
        data: [5195, 9924],
        backgroundColor: [C.blueA, C.orangeA],
        borderColor: [C.blue, C.orange],
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { ...TT, callbacks: { label: ctx => `ThruPlays: ${fNum(ctx.parsed.x)}` } }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        },
        y: { grid: { display: false }, ticks: { color: '#333333', font: { size: 12, weight: '600' } } }
      }
    }
  });
}

// ===== CHART 6 — YOUTUBE: Retenção de Vídeo (Vertical Bar com opacidade decrescente) =====
const ctxYouTubeRetencao = document.getElementById('chartYouTubeRetencao');
if (ctxYouTubeRetencao) {
  new Chart(ctxYouTubeRetencao, {
    type: 'bar',
    data: {
      labels: ['Assistido 25%', 'Assistido 50%', 'Assistido 75%', 'Assistido 100%'],
      datasets: [{
        label: 'Taxa de visualização',
        data: [13.47, 10.33, 8.66, 6.17],
        backgroundColor: [
          'rgba(230,81,0,0.85)',
          'rgba(230,81,0,0.60)',
          'rgba(230,81,0,0.40)',
          'rgba(230,81,0,0.25)',
        ],
        borderColor: C.orange,
        borderWidth: 1,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TT,
          callbacks: { label: ctx => `Taxa: ${fPct(ctx.parsed.y, 2)}` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#333333', font: { size: 11, weight: '500' } } },
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v + '%' },
          max: 16,
        }
      }
    }
  });
}

// ===== CHART 7 — YOUTUBE: Demográfico por Idade (Grouped Bar) =====
const ctxYouTubeDemo = document.getElementById('chartYouTubeDemo');
if (ctxYouTubeDemo) {
  new Chart(ctxYouTubeDemo, {
    type: 'bar',
    data: {
      labels: ['18–24', '25–34', '35–44', '45–54', '55–64', '65+'],
      datasets: [
        {
          label: 'TrueViews',
          data: [875, 2836, 6829, 7496, 7013, 7768],
          backgroundColor: C.orangeA,
          borderColor: C.orange,
          borderWidth: 2,
          borderRadius: 4,
        },
        {
          label: 'Impressões ÷10',
          data: [664, 2175, 5384, 3584, 2767, 2755],
          backgroundColor: C.grayA,
          borderColor: C.gray,
          borderWidth: 1,
          borderRadius: 4,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: '#888888', font: { size: 11 } } },
        tooltip: {
          ...TT,
          callbacks: {
            label: ctx => {
              if (ctx.datasetIndex === 1) {
                return `Impressões: ${fNum(ctx.parsed.y * 10)}`;
              }
              return `TrueViews: ${fNum(ctx.parsed.y)}`;
            }
          }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#333333', font: { size: 11 } } },
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        }
      }
    }
  });
}


// ===== CHART 9 — TIKTOK: Gênero (Doughnut) =====
const ctxTikTokGenero = document.getElementById('chartTikTokGenero');
if (ctxTikTokGenero) {
  new Chart(ctxTikTokGenero, {
    type: 'doughnut',
    data: {
      labels: ['Feminino', 'Masculino'],
      datasets: [{
        data: [131569, 115815],
        backgroundColor: [C.purple, C.blue],
        borderColor: ['#FFFFFF', '#FFFFFF'],
        borderWidth: 2,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#333333', font: { size: 12, weight: '500' }, padding: 20 }
        },
        tooltip: {
          ...TT,
          callbacks: {
            label: ctx => {
              const total = 247384;
              const pct = ((ctx.parsed / total) * 100).toFixed(1).replace('.',',');
              return `${fNum(ctx.parsed)} imp (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

// ===== CHART 10 — TIKTOK: Idade (Vertical Bar) =====
const ctxTikTokIdade = document.getElementById('chartTikTokIdade');
if (ctxTikTokIdade) {
  new Chart(ctxTikTokIdade, {
    type: 'bar',
    data: {
      labels: ['18–24', '25–34', '35–44', '45–54', '55+'],
      datasets: [{
        label: 'Impressões',
        data: [61882, 95269, 42706, 26965, 21214],
        backgroundColor: [
          C.purpleA,
          C.purple,
          C.purpleA,
          C.purpleA,
          C.purpleA,
        ],
        borderColor: C.purple,
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...TT,
          callbacks: { label: ctx => `Impressões: ${fNum(ctx.parsed.y)}` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#333333', font: { size: 12, weight: '600' } } },
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { color: '#888888', callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v }
        }
      }
    }
  });
}

// ===== ANIMAÇÃO DAS BARRAS DE META (IntersectionObserver) =====
document.addEventListener('DOMContentLoaded', () => {
  const metaObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.meta-bar-fill');
        if (fill) {
          const target = parseFloat(fill.dataset.targetWidth);
          fill.style.width = Math.min(target, 100) + '%';
        }
        metaObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.meta-item').forEach(el => metaObserver.observe(el));
});
