/**
 * דף התוכנות — עובד על הכרטיסים שכבר כתובים ב-HTML (software.html).
 * אין תלות ב-projects.js וגם אין imports סטטיים: אם קובץ כלשהו נחסם (נטפרי),
 * החיפוש, הסינון, המיון ותצוגת הרשימה ימשיכו לעבוד.
 * הנתונים של כל כרטיס נמצאים ב-data-attributes שנוצרים ע"י scripts/prerender_software.mjs
 */

let activeCat = 'all';
let searchQuery = '';
let sortBy = 'default';
let viewMode = 'grid';
try {
  viewMode = localStorage.getItem('lt_sw_view') || 'grid';
} catch {
  // ignore
}

let uiApi = null;
const $ = (id) => document.getElementById(id);
const getCards = () => Array.from(document.querySelectorAll('#software-grid .software-card'));

const toast = (msg) => {
  try {
    uiApi?.showToast?.(msg);
  } catch {
    // ignore
  }
};

function getSaved() {
  try {
    return JSON.parse(localStorage.getItem('lt_bookmarks_software') || '[]');
  } catch {
    return [];
  }
}

function toggleSaved(id) {
  const list = getSaved();
  const idx = list.indexOf(id);
  let saved = false;
  if (idx >= 0) list.splice(idx, 1);
  else {
    list.push(id);
    saved = true;
  }
  try {
    localStorage.setItem('lt_bookmarks_software', JSON.stringify(list));
  } catch {
    // ignore
  }
  return saved;
}

function updateSavedUi() {
  const saved = getSaved();
  getCards().forEach((card) => {
    const btn = card.querySelector('[data-bm-sw]');
    if (!btn) return;
    const on = saved.includes(card.dataset.id);
    btn.classList.toggle('saved', on);
    btn.title = on ? 'הסר משמורים' : 'שמור למועדפים';
    const icon = btn.querySelector('i');
    if (icon) icon.className = `${on ? 'fa-solid' : 'fa-regular'} fa-bookmark`;
  });
  const cnt = $('sw-saved-count');
  if (cnt) cnt.textContent = String(saved.length);
}

function applyFilters() {
  const grid = $('software-grid');
  if (!grid) return;
  const cards = getCards();
  const q = searchQuery.trim().toLowerCase();
  const saved = getSaved();
  let visible = 0;

  cards.forEach((card) => {
    const cats = (card.dataset.cats || '').split(' ');
    const matchCat =
      activeCat === 'all' ||
      (activeCat === '__saved__' ? saved.includes(card.dataset.id) : cats.includes(activeCat));
    const matchQ = !q || (card.dataset.search || '').includes(q);
    const show = matchCat && matchQ;
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });

  const sorted = cards.slice().sort((a, b) => {
    const orderDiff = Number(a.dataset.order) - Number(b.dataset.order);
    if (sortBy === 'downloads') return (Number(b.dataset.dl) || 0) - (Number(a.dataset.dl) || 0) || orderDiff;
    if (sortBy === 'alpha') return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'he');
    return orderDiff;
  });
  sorted.forEach((c) => grid.appendChild(c));

  grid.classList.toggle('list-view', viewMode === 'list');

  const counter = $('sw-counter');
  if (counter) counter.textContent = `מציג ${visible} מתוך ${cards.length} כלים`;
  const resetBtn = $('sw-reset-btn');
  if (resetBtn) resetBtn.style.display = activeCat !== 'all' || q || sortBy !== 'default' ? 'inline-flex' : 'none';
  const empty = $('sw-empty');
  if (empty) empty.style.display = visible ? 'none' : 'block';

  document.querySelectorAll('#sw-category-pills .pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.cat === activeCat);
  });
  $('view-grid')?.classList.toggle('active', viewMode === 'grid');
  $('view-list')?.classList.toggle('active', viewMode === 'list');
}

function bindControls() {
  $('sw-category-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    activeCat = btn.dataset.cat || 'all';
    applyFilters();
  });

  $('sw-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    applyFilters();
  });

  $('sw-sort')?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    applyFilters();
  });

  $('view-grid')?.addEventListener('click', () => {
    viewMode = 'grid';
    try {
      localStorage.setItem('lt_sw_view', 'grid');
    } catch {
      // ignore
    }
    applyFilters();
  });
  $('view-list')?.addEventListener('click', () => {
    viewMode = 'list';
    try {
      localStorage.setItem('lt_sw_view', 'list');
    } catch {
      // ignore
    }
    applyFilters();
  });

  $('sw-reset-btn')?.addEventListener('click', () => {
    activeCat = 'all';
    searchQuery = '';
    sortBy = 'default';
    const s = $('sw-search');
    const o = $('sw-sort');
    if (s) s.value = '';
    if (o) o.value = 'default';
    applyFilters();
  });

  $('software-grid')?.addEventListener('click', (e) => {
    const bm = e.target.closest('[data-bm-sw]');
    if (bm) {
      e.preventDefault();
      const on = toggleSaved(bm.dataset.bmSw);
      toast(on ? 'התוכנה נשמרה למועדפים.' : 'התוכנה הוסרה מהמועדפים.');
      updateSavedUi();
      if (activeCat === '__saved__') applyFilters();
      return;
    }
    const a = e.target.closest('[data-dl-project]');
    if (a && window.gtag) {
      window.gtag('event', 'software_download', { project_id: a.dataset.dlProject });
    }
  });
}

async function loadUiExtras() {
  try {
    uiApi = await import('./ui.js?v=5.5.0');
    const run = (fn, ...args) => {
      try {
        uiApi[fn]?.(...args);
      } catch {
        // ignore a single feature failure
      }
    };
    run('initThemeToggle');
    run('initPushButtons');
    run('initMobileBottomBar', 'software');
    run('initGlobalSearch');
    run('initBackToTop');
    run('initContactEdgeButton');
    run('initAutoHideEmptyAds');
  } catch {
    // ui.js blocked — catalog filtering still works
  }
}

function init() {
  const sortSel = $('sw-sort');
  if (sortSel) sortSel.value = 'default';
  bindControls();
  updateSavedUi();
  applyFilters();
  loadUiExtras();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
