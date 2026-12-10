import { fetchPosts } from './supabase.js?v=3.5.0';
import {
  hydrate3dIcons,
  initThemeToggle,
  initPushButtons,
  initScrollReveal,
  initSpotlightCards,
  renderAliExpressWidget,
  formatHebrewDate
} from './ui.js?v=3.5.0';

let allPosts = [];
let activeCategory = 'all';
let searchQuery = '';

function renderCategoryPills(posts) {
  const container = document.getElementById('category-pills');
  if (!container) return;

  const categories = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  container.innerHTML = [
    `<button class="pill ${activeCategory === 'all' ? 'active' : ''}" data-cat="all">הכל</button>`,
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

function renderFeed() {
  const heroContainer = document.getElementById('hero-post-container');
  const gridContainer = document.getElementById('posts-grid');
  const emptyState = document.getElementById('empty-state');

  const q = searchQuery.trim().toLowerCase();
  const filtered = allPosts.filter((post) => {
    const matchCat = activeCategory === 'all' || post.category === activeCategory;
    const matchSearch =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.excerpt || '').toLowerCase().includes(q) ||
      (post.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  if (!filtered.length) {
    heroContainer.innerHTML = '';
    gridContainer.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  let heroPost = null;
  let restPosts = filtered;

  if (activeCategory === 'all' && !q) {
    heroPost = filtered.find((p) => p.featured) || filtered[0];
    restPosts = filtered.filter((p) => p.slug !== heroPost.slug);
  }

  if (heroPost) {
    heroContainer.innerHTML = `
      <a class="hero-post-card spotlight-card reveal visible" href="./post.html?slug=${encodeURIComponent(heroPost.slug)}">
        <div class="hero-post-media">
          <span class="featured-ribbon">✨ פוסט מובלט</span>
          <img src="${heroPost.cover_image || './assets/blog/cover-welcome.svg'}" alt="${heroPost.title}" />
        </div>
        <div class="hero-post-body">
          <div class="post-meta-row">
            <span class="category-badge">${heroPost.category || 'בלוג'}</span>
            <span>${formatHebrewDate(heroPost.created_at)}</span>
            <span>• ${heroPost.reading_time || 3} דק׳ קריאה</span>
          </div>
          <h2>${heroPost.title}</h2>
          <p>${heroPost.excerpt || ''}</p>
          <div class="card-footer-meta">
            <span class="mini-reactions">❤️ 🔥 👏 תגובות ואימוג׳ים</span>
            <span class="read-more-cta">קריאה מלאה <span>←</span></span>
          </div>
        </div>
      </a>
    `;
  } else {
    heroContainer.innerHTML = '';
  }

  gridContainer.innerHTML = restPosts
    .map(
      (post, idx) => `
    <a class="post-card spotlight-card reveal visible" style="transition-delay:${idx * 60}ms" href="./post.html?slug=${encodeURIComponent(post.slug)}">
      <div class="post-card-media">
        <img src="${post.cover_image || './assets/blog/cover-ai.svg'}" alt="${post.title}" loading="lazy" />
      </div>
      <div class="post-card-body">
        <div class="post-meta-row">
          <span class="category-badge">${post.category || 'בלוג'}</span>
          <span>${formatHebrewDate(post.created_at)}</span>
        </div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
        <div class="card-footer-meta" style="margin-top:auto;">
          <span class="mini-reactions">⏱️ ${post.reading_time || 3} דק׳ קריאה</span>
          <span class="read-more-cta">קרא ←</span>
        </div>
      </div>
    </a>
  `
    )
    .join('');

  initSpotlightCards();
}

async function init() {
  hydrate3dIcons();
  initThemeToggle();
  initPushButtons();
  initScrollReveal();
  renderAliExpressWidget('ali-deals-list');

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
}

init();
