import { projects, categories } from '../data/projects.js';
import { initThemeToggle, initPushButtons, initGlobalSearch } from './ui.js?v=4.1.0';

let activeCat = 'all';
let searchQuery = '';
let downloadsMap = {};
let currentFiltered = [];
let renderedCount = 0;
const BATCH_SIZE = 12;
let observer = null;

function renderCategories() {
  const wrap = document.getElementById('sw-category-pills');
  wrap.innerHTML = categories
    .map(
      (c) => `
    <button class="pill ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
      <i class="${c.icon || 'fa-solid fa-cube'}" aria-hidden="true"></i>
      <span>${c.label}</span>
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

function buildProjectCardHtml(p) {
  const iconClass = p.icon || 'fa-solid fa-cube';
  const colorClass = p.colorClass || 'bl';
  const dlCount = downloadsMap[p.id] || p.downloads || 0;
  const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;

  return `
    <div class="software-card structural-card">
      <div>
        <div class="software-card-top">
          <div class="proj-icon-box ${colorClass}">
            <i class="${iconClass}" aria-hidden="true"></i>
          </div>
          ${
            dlCount > 0
              ? `<span class="dl-badge"><i class="fa-solid fa-download"></i> ${dlCount.toLocaleString('he-IL')}</span>`
              : ''
          }
        </div>
        <h3 style="margin:0.85rem 0 0.35rem; font-family:var(--font-display); font-size:1.1rem; font-weight:800;">${p.title}</h3>
        <p style="margin:0; color:var(--text-muted); font-size:0.89rem; line-height:1.55;">${p.subtitle || ''}</p>
      </div>

      <div style="display:flex; gap:0.5rem; margin-top:0.4rem;">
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
  const q = searchQuery.trim().toLowerCase();

  currentFiltered = projects.filter((p) => {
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

  if (!currentFiltered.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    if (sentinel) sentinel.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = '';
  renderedCount = 0;

  // רינדור מיידי של 12 הפרויקטים העליונים בלבד (מהירות שיא)
  appendNextBatch();

  // טעינת שאר הפרויקטים בגלילה
  if (observer) observer.disconnect();
  if (sentinel && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && renderedCount < currentFiltered.length) {
          appendNextBatch();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(sentinel);
  }
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initGlobalSearch();

  // רינדור ראשוני מיידי עוד לפני fetch ההורדות
  renderCategories();
  renderGrid();

  // מעקב הורדות ב-GA4 באמצעות event delegation
  document.getElementById('software-grid')?.addEventListener('click', (e) => {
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
      downloadsMap = await res.json();
      renderGrid();
    }
  } catch {
    // ignore
  }
}

init();
