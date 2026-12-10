import { projects, categories } from '../data/projects.js';
import { ICONS_3D, initThemeToggle, initPushButtons, initScrollReveal } from './ui.js';

let activeCat = 'all';
let searchQuery = '';
let downloadsMap = {};

const CAT_ICONS_3D = {
  desktop: ICONS_3D.laptop,
  ext: ICONS_3D.puzzle,
  web: ICONS_3D.globe,
  auto: ICONS_3D.bolt,
  paid: ICONS_3D.gem,
  channels: ICONS_3D.antenna
};

function renderCategories() {
  const wrap = document.getElementById('sw-category-pills');
  wrap.innerHTML = categories
    .map(
      (c) => `
    <button class="pill ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
      ${c.label}
    </button>
  `
    )
    .join('');

  wrap.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      renderCategories();
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById('software-grid');
  const empty = document.getElementById('sw-empty');
  const q = searchQuery.trim().toLowerCase();

  const filtered = projects.filter((p) => {
    const matchCat =
      activeCat === 'all' ||
      p.category === activeCat ||
      (activeCat === 'paid' && p.isPaid) ||
      (activeCat === 'channels' && p.isChannelExt);
    const matchQ =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.subtitle || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  grid.innerHTML = filtered
    .map((p) => {
      const iconUrl = CAT_ICONS_3D[p.category] || ICONS_3D.sparkles;
      const dlCount = downloadsMap[p.id] || p.downloads || 0;
      const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;

      return `
      <div class="software-card reveal visible">
        <div>
          <div class="software-card-top">
            <div class="software-icon-wrap">
              <img src="${iconUrl}" alt="" class="icon-3d icon-3d-lg" loading="lazy" />
            </div>
            ${dlCount > 0 ? `<span class="dl-badge">⬇️ ${dlCount.toLocaleString('he-IL')}</span>` : ''}
          </div>
          <h3 style="margin:0.85rem 0 0.35rem; font-family:var(--font-display); font-size:1.12rem;">${p.title}</h3>
          <p style="margin:0; color:var(--text-muted); font-size:0.9rem;">${p.subtitle || ''}</p>
        </div>

        <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
          <a class="btn-primary" style="flex:1; font-size:0.86rem;" href="./p/${p.id}.html">פרטים ומדריך</a>
          <a class="btn-secondary" style="font-size:0.86rem;" href="${primaryLink}" target="_blank" rel="noopener" data-dl-project="${p.id}">הורדה</a>
        </div>
      </div>
    `;
    })
    .join('');

  grid.querySelectorAll('[data-dl-project]').forEach((a) => {
    a.addEventListener('click', () => {
      if (window.gtag) {
        window.gtag('event', 'software_download', {
          project_id: a.dataset.dlProject
        });
      }
    });
  });
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initScrollReveal();

  try {
    const res = await fetch('./src/data/github_downloads.json');
    if (res.ok) downloadsMap = await res.json();
  } catch {
    // ignore
  }

  document.getElementById('sw-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  renderCategories();
  renderGrid();
}

init();
