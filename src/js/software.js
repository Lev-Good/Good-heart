import { projects, categories } from '../data/projects.js';
import {
  icon3d,
  hydrate3dIcons,
  initThemeToggle,
  initPushButtons,
  initScrollReveal,
  initSpotlightCards
} from './ui.js?v=3.5.0';

let activeCat = 'all';
let searchQuery = '';
let downloadsMap = {};

const CAT_ICONS_3D = {
  desktop: 'laptop',
  ext: 'puzzle',
  web: 'globe',
  auto: 'bolt',
  paid: 'gem',
  channels: 'antenna'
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
      const iconName = CAT_ICONS_3D[p.category] || 'sparkles';
      const dlCount = downloadsMap[p.id] || p.downloads || 0;
      const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;

      return `
      <div class="software-card spotlight-card reveal visible">
        <div>
          <div class="software-card-top">
            <div class="software-icon-wrap">
              ${icon3d(iconName, 'icon-3d-lg')}
            </div>
            ${dlCount > 0 ? `<span class="dl-badge">⬇️ ${dlCount.toLocaleString('he-IL')}</span>` : ''}
          </div>
          <h3 style="margin:0.95rem 0 0.4rem; font-family:var(--font-display); font-size:1.15rem; font-weight:800;">${p.title}</h3>
          <p style="margin:0; color:var(--text-muted); font-size:0.91rem; line-height:1.55;">${p.subtitle || ''}</p>
        </div>

        <div style="display:flex; gap:0.55rem; margin-top:0.5rem;">
          <a class="btn-primary" style="flex:1; font-size:0.86rem; padding:0.58rem 0.9rem;" href="./p/${p.id}.html">פרטים ומדריך</a>
          <a class="btn-secondary" style="font-size:0.86rem; padding:0.58rem 0.9rem;" href="${primaryLink}" target="_blank" rel="noopener" data-dl-project="${p.id}">הורדה</a>
        </div>
      </div>
    `;
    })
    .join('');

  initSpotlightCards();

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
  hydrate3dIcons();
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
