import { fetchPosts } from './supabase.js?v=5.1.0';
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
  showToast,
  renderTelemetryStrip,
  renderFeaturedToolWidget,
  renderAliExpressWidget,
  formatHebrewDate
} from './ui.js?v=5.2.5';

let allPosts = [];
let filteredPosts = [];
let activeCategory = 'all';
let searchQuery = '';
let renderedCount = 0;
const BATCH_SIZE = 6;
let scrollObserver = null;

function renderCategoryPills(posts) {
  const container = document.getElementById('category-pills');
  if (!container) return;

  const categories = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const savedCount = getBookmarks('posts').length;

  container.innerHTML = [
    `<button class="pill ${activeCategory === 'all' ? 'active' : ''}" data-cat="all"><i class="fa-solid fa-layer-group"></i> הכל</button>`,
    ...categories.map(
      (cat) =>
        `<button class="pill ${activeCategory === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
    ),
    `<button class="pill ${activeCategory === '__saved__' ? 'active' : ''}" data-cat="__saved__"><i class="fa-solid fa-bookmark"></i> שמורים (${savedCount})</button>`
  ].join('');

  container.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCategoryPills(allPosts);
      renderFeed();
    });
  });
}

function buildPostCardHtml(post) {
  const saved = getBookmarks('posts').includes(post.slug);
  return `
    <article class="post-card structural-card">
      <a class="post-card-media" href="./post.html?slug=${encodeURIComponent(post.slug)}">
        <img src="${post.cover_image || './assets/blog/cover-ai.svg'}" alt="${post.title}" loading="lazy" decoding="async" />
      </a>
      <div class="post-card-body">
        <div class="post-meta-row" style="justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:0.55rem; flex-wrap:wrap;">
            <span class="category-badge">${post.category || 'בלוג'}</span>
            <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(post.created_at)}</span>
          </div>
          <button type="button" class="bookmark-btn ${saved ? 'saved' : ''}" data-bm-post="${post.slug}" title="${saved ? 'הסר משמורים' : 'שמור לקריאה מאוחרת'}" aria-label="שמור פוסט">
            <i class="${saved ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i>
          </button>
        </div>
        <a href="./post.html?slug=${encodeURIComponent(post.slug)}">
          <h3>${post.title}</h3>
          <p>${post.excerpt || ''}</p>
        </a>
        <div class="card-footer-meta" style="margin-top:auto;">
          <span><i class="fa-regular fa-clock"></i> ${post.reading_time || 3} דק׳ קריאה</span>
          <a class="read-more-cta" href="./post.html?slug=${encodeURIComponent(post.slug)}">קרא <i class="fa-solid fa-arrow-left"></i></a>
        </div>
      </div>
    </article>
  `;
}

function appendNextBatch(restPosts) {
  const gridContainer = document.getElementById('posts-grid');
  const sentinel = document.getElementById('posts-sentinel');
  if (!gridContainer) return;

  const nextItems = restPosts.slice(renderedCount, renderedCount + BATCH_SIZE);
  if (nextItems.length) {
    gridContainer.insertAdjacentHTML('beforeend', nextItems.map(buildPostCardHtml).join(''));
    renderedCount += nextItems.length;
  }

  if (sentinel) {
    sentinel.style.display = renderedCount < restPosts.length ? 'block' : 'none';
  }
}

function renderFeed() {
  const heroContainer = document.getElementById('hero-post-container');
  const gridContainer = document.getElementById('posts-grid');
  const emptyState = document.getElementById('empty-state');
  const sentinel = document.getElementById('posts-sentinel');

  const savedSlugs = getBookmarks('posts');
  const q = searchQuery.trim().toLowerCase();
  filteredPosts = allPosts.filter((post) => {
    const matchCat =
      activeCategory === 'all' ||
      (activeCategory === '__saved__' ? savedSlugs.includes(post.slug) : post.category === activeCategory);
    const matchSearch =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.excerpt || '').toLowerCase().includes(q) ||
      (post.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  if (!filteredPosts.length) {
    heroContainer.innerHTML = '';
    gridContainer.innerHTML = '';
    emptyState.style.display = 'block';
    if (sentinel) sentinel.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';

  let heroPost = null;
  let restPosts = filteredPosts;

  if (activeCategory === 'all' && !q) {
    heroPost = filteredPosts.find((p) => p.featured) || filteredPosts[0];
    restPosts = filteredPosts.filter((p) => p.slug !== heroPost.slug);
  }

  if (heroPost) {
    heroContainer.innerHTML = `
      <a class="hero-post-card structural-card" href="./post.html?slug=${encodeURIComponent(heroPost.slug)}">
        <div class="hero-post-media">
          <span class="featured-ribbon"><i class="fa-solid fa-thumbtack"></i> פוסט מובלט</span>
          <img src="${heroPost.cover_image || './assets/blog/cover-welcome.svg'}" alt="${heroPost.title}" fetchpriority="high" />
        </div>
        <div class="hero-post-body">
          <div class="post-meta-row">
            <span class="category-badge">${heroPost.category || 'בלוג'}</span>
            <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(heroPost.created_at)}</span>
            <span><i class="fa-regular fa-clock"></i> ${heroPost.reading_time || 3} דק׳ קריאה</span>
          </div>
          <h2>${heroPost.title}</h2>
          <p>${heroPost.excerpt || ''}</p>
          <div class="card-footer-meta">
            <span><i class="fa-regular fa-comments"></i> תגובות ודיון</span>
            <span class="read-more-cta">לקריאת הפוסט המלא <i class="fa-solid fa-arrow-left"></i></span>
          </div>
        </div>
      </a>
    `;
  } else {
    heroContainer.innerHTML = '';
  }

  gridContainer.innerHTML = '';
  renderedCount = 0;
  appendNextBatch(restPosts);

  if (scrollObserver) scrollObserver.disconnect();
  if (sentinel && 'IntersectionObserver' in window) {
    scrollObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && renderedCount < restPosts.length) {
          appendNextBatch(restPosts);
        }
      },
      { rootMargin: '250px' }
    );
    scrollObserver.observe(sentinel);
  }
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initMobileBottomBar('blog');
  initGlobalSearch();
  initBackToTop();
  initContactEdgeButton();
  initAutoHideEmptyAds();

  document.getElementById('posts-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bm-post]');
    if (!btn) return;
    e.preventDefault();
    const saved = toggleBookmark('posts', btn.dataset.bmPost);
    showToast(saved ? 'הפוסט נשמר למועדפים.' : 'הפוסט הוסר מהמועדפים.');
    renderCategoryPills(allPosts);
    renderFeed();
  });

  const searchInput = document.getElementById('blog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderFeed();
    });
  }

  allPosts = await fetchPosts();
  renderCategoryPills(allPosts);
  renderFeed();
  renderTelemetryStrip('telemetry-strip', allPosts.length);

  const deferSidebar = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
  deferSidebar(() => {
    renderFeaturedToolWidget('featured-tool-card');
    renderAliExpressWidget('ali-deals-card');
  });
}

init();
