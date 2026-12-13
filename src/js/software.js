import { projects, categories } from '../data/projects.js';
import {
  initThemeToggle,
  initPushButtons,
  initGlobalSearch,
  initBackToTop,
  initMobileBottomBar,
  initContactEdgeButton,
  initAutoHideEmptyAds,
  getBookmarks,
  toggleBookmark,
  showToast
} from './ui.js?v=5.3.0';

let activeCat = 'all';
let searchQuery = '';
let sortBy = 'default';
let viewMode = localStorage.getItem('lt_sw_view') || 'grid';
let downloadsMap = {};
let currentFiltered = [];
let renderedCount = 0;
const BATCH_SIZE = 12;
let observer = null;

const PLATFORM_MAP = {
  desktop: { icon: 'fa-brands fa-windows', label: 'תוכנת מחשב' },
  ext: { icon: 'fa-brands fa-chrome', label: 'תוסף דפדפן' },
  channels: { icon: 'fa-brands fa-chrome', label: 'תוסף ערוצים' },
  web: { icon: 'fa-solid fa-globe', label: 'כלי רשת' },
  auto: { icon: 'fa-solid fa-terminal', label: 'אוטומציה' },
  paid: { icon: 'fa-solid fa-gem', label: 'פרימיום' }
};

function renderCategories() {
  const wrap = document.getElementById('sw-category-pills');
  const savedCount = getBookmarks('software').length;

  wrap.innerHTML = [
    ...categories.map(
      (c) => `
    <button class="pill ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
      <i class="${c.icon || 'fa-solid fa-cube'}" aria-hidden="true"></i>
      <span>${c.label}</span>
    </button>
  `
    ),
    `<button class="pill ${activeCat === '__saved__' ? 'active' : ''}" data-cat="__saved__">
      <i class="fa-solid fa-bookmark" aria-hidden="true"></i>
      <span>שמורים (${savedCount})</span>
    </button>`
  ].join('');

  wrap.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      renderCategories();
      renderGrid();
    });
  });
}

function buildProjectCardHtml(p) {
  const iconClass = p.icon || 'fa-solid fa-cube';
  const colorClass = p.colorClass || 'bl';
  const dlCount = downloadsMap[p.id] || p.downloads || 0;
  const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;
  const plat = PLATFORM_MAP[p.category] || PLATFORM_MAP.web;
  const saved = getBookmarks('software').includes(p.id);

  return `
    <div class="software-card structural-card">
      <div class="sw-card-main">
        <div class="software-card-top">
          <div class="proj-icon-box ${colorClass}">
            <i class="${iconClass}" aria-hidden="true"></i>
          </div>
          <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap; justify-content:flex-end;">
            <span class="platform-badge"><i class="${plat.icon}"></i> ${plat.label}</span>
            ${
              dlCount > 0
                ? `<span class="dl-badge"><i class="fa-solid fa-download"></i> ${dlCount.toLocaleString('he-IL')}</span>`
                : ''
            }
            <button type="button" class="bookmark-btn ${saved ? 'saved' : ''}" data-bm-sw="${p.id}" title="${saved ? 'הסר משמורים' : 'שמור למועדפים'}" aria-label="שמור תוכנה">
              <i class="${saved ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i>
            </button>
          </div>
        </div>
        <div>
          <h3 style="margin:0.85rem 0 0.35rem; font-family:var(--font-display); font-size:1.1rem; font-weight:800;">${p.title}</h3>
          <p style="margin:0; color:var(--text-muted); font-size:0.89rem; line-height:1.55;">${p.subtitle || ''}</p>
        </div>
      </div>

      <div class="sw-card-actions" style="display:flex; gap:0.5rem; margin-top:0.4rem;">
        <a class="btn-primary" style="flex:1; font-size:0.85rem; padding:0.5rem 0.8rem;" href="./p/${p.id}.html">
          <i class="fa-solid fa-circle-info"></i> פרטים ומדריך
        </a>
        <a class="btn-secondary" style="font-size:0.85rem; padding:0.5rem 0.8rem;" href="${primaryLink}" target="_blank" rel="noopener" data-dl-project="${p.id}">
          <i class="fa-solid fa-download"></i> הורדה
        </a>
      </div>
    </div>
  `;
}

function appendNextBatch() {
  const grid = document.getElementById('software-grid');
  const sentinel = document.getElementById('sw-sentinel');
  if (!grid) return;

  const nextItems = currentFiltered.slice(renderedCount, renderedCount + BATCH_SIZE);
  if (nextItems.length) {
    grid.insertAdjacentHTML('beforeend', nextItems.map(buildProjectCardHtml).join(''));
    renderedCount += nextItems.length;
  }

  if (sentinel) {
    sentinel.style.display = renderedCount < currentFiltered.length ? 'block' : 'none';
  }
}

function renderGrid() {
  const grid = document.getElementById('software-grid');
  const empty = document.getElementById('sw-empty');
  const sentinel = document.getElementById('sw-sentinel');
  const counterEl = document.getElementById('sw-counter');
  const resetBtn = document.getElementById('sw-reset-btn');
  const q = searchQuery.trim().toLowerCase();
  const savedIds = getBookmarks('software');

  currentFiltered = projects.filter((p) => {
    const matchCat =
      activeCat === 'all' ||
      (activeCat === '__saved__' ? savedIds.includes(p.id) : p.category === activeCat) ||
      (activeCat === 'paid' && p.isPaid) ||
      (activeCat === 'channels' && p.isChannelExt);
    const matchQ =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.subtitle || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (sortBy === 'downloads') {
    currentFiltered.sort(
      (a, b) => (downloadsMap[b.id] || b.downloads || 0) - (downloadsMap[a.id] || a.downloads || 0)
    );
  } else if (sortBy === 'alpha') {
    currentFiltered.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'he'));
  }

  if (counterEl) {
    counterEl.textContent = `מציג ${currentFiltered.length} מתוך ${projects.length} כלים`;
  }
  if (resetBtn) {
    resetBtn.style.display = activeCat !== 'all' || q || sortBy !== 'default' ? 'inline-flex' : 'none';
  }

  grid.classList.toggle('list-view', viewMode === 'list');

  if (!currentFiltered.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    if (sentinel) sentinel.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = '';
  renderedCount = 0;

  // רינדור מיידי של 16 ראשונים, ושאר הפרויקטים מיד בפריים הבא כדי שלא ייעלמו בקפיצה מהירה למטה
  const firstBatch = currentFiltered.slice(0, 16);
  grid.innerHTML = firstBatch.map(buildProjectCardHtml).join('');
  renderedCount = firstBatch.length;

  if (renderedCount < currentFiltered.length) {
    const remaining = currentFiltered.slice(renderedCount);
    requestAnimationFrame(() => {
      if (renderedCount < currentFiltered.length) {
        grid.insertAdjacentHTML('beforeend', remaining.map(buildProjectCardHtml).join(''));
        renderedCount = currentFiltered.length;
      }
    });
  }
  if (sentinel) sentinel.style.display = 'none';
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initMobileBottomBar('software');
  initGlobalSearch();
  initBackToTop();
  initContactEdgeButton();
  initAutoHideEmptyAds();

  const btnGrid = document.getElementById('view-grid');
  const btnList = document.getElementById('view-list');
  const applyViewButtons = () => {
    btnGrid?.classList.toggle('active', viewMode === 'grid');
    btnList?.classList.toggle('active', viewMode === 'list');
  };
  applyViewButtons();

  btnGrid?.addEventListener('click', () => {
    viewMode = 'grid';
    localStorage.setItem('lt_sw_view', 'grid');
    applyViewButtons();
    renderGrid();
  });
  btnList?.addEventListener('click', () => {
    viewMode = 'list';
    localStorage.setItem('lt_sw_view', 'list');
    applyViewButtons();
    renderGrid();
  });

  document.getElementById('sw-sort')?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderGrid();
  });

  document.getElementById('sw-reset-btn')?.addEventListener('click', () => {
    activeCat = 'all';
    searchQuery = '';
    sortBy = 'default';
    const searchInput = document.getElementById('sw-search');
    const sortSelect = document.getElementById('sw-sort');
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'default';
    renderCategories();
    renderGrid();
  });

  renderCategories();
  renderGrid();

  document.getElementById('software-grid')?.addEventListener('click', (e) => {
    const bm = e.target.closest('[data-bm-sw]');
    if (bm) {
      e.preventDefault();
      const saved = toggleBookmark('software', bm.dataset.bmSw);
      showToast(saved ? 'התוכנה נשמרה למועדפים.' : 'התוכנה הוסרה מהמועדפים.');
      renderCategories();
      renderGrid();
      return;
    }

    const a = e.target.closest('[data-dl-project]');
    if (a && window.gtag) {
      window.gtag('event', 'software_download', {
        project_id: a.dataset.dlProject
      });
    }
  });

  document.getElementById('sw-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  try {
    const res = await fetch('./src/data/github_downloads.json');
    if (res.ok) {
      const json = await res.json();
      downloadsMap = json.projects || json || {};
      renderGrid();
    }
  } catch {
    // ignore
  }
}

init();
