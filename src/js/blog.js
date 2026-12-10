import { fetchPosts } from './supabase.js?v=4.1.0';
import {
  initThemeToggle,
  initPushButtons,
  initGlobalSearch,
  renderAliExpressWidget,
  formatHebrewDate
} from './ui.js?v=4.1.0';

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
  container.innerHTML = [
    `<button class="pill ${activeCategory === 'all' ? 'active' : ''}" data-cat="all"><i class="fa-solid fa-layer-group"></i> הכל</button>`,
    ...categories.map(
      (cat) =>
        `<button class="pill ${activeCategory === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
    )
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
  return `
    <a class="post-card structural-card" href="./post.html?slug=${encodeURIComponent(post.slug)}">
      <div class="post-card-media">
        <img src="${post.cover_image || './assets/blog/cover-ai.svg'}" alt="${post.title}" loading="lazy" decoding="async" />
      </div>
      <div class="post-card-body">
        <div class="post-meta-row">
          <span class="category-badge">${post.category || 'בלוג'}</span>
          <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(post.created_at)}</span>
        </div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
        <div class="card-footer-meta" style="margin-top:auto;">
          <span><i class="fa-regular fa-clock"></i> ${post.reading_time || 3} דק׳ קריאה</span>
          <span class="read-more-cta">קרא <i class="fa-solid fa-arrow-left"></i></span>
        </div>
      </div>
    </a>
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

  const q = searchQuery.trim().toLowerCase();
  filteredPosts = allPosts.filter((post) => {
    const matchCat = activeCategory === 'all' || post.category === activeCategory;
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

  // טעינה מיידית של החלק העליון (Above-the-fold)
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

  // טעינה מדורגת לשאר הפוסטים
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
  initGlobalSearch();

  const searchInput = document.getElementById('blog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderFeed();
    });
  }

  // טעינת הפוסטים קודם (חלק עליון בעדיפות ראשונה)
  allPosts = await fetchPosts();
  renderCategoryPills(allPosts);
  renderFeed();

  // טעינת באנר הדילים של אליאקספרס לאחר שהתוכן העליון כבר מרונדר
  const deferSidebar = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
  deferSidebar(() => renderAliExpressWidget('ali-deals-card'));
}

init();
