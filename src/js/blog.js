import { fetchPosts } from './supabase.js';
import {
  initThemeToggle,
  initPushButtons,
  initScrollReveal,
  renderAliExpressWidget,
  formatHebrewDate
} from './ui.js';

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

  // Hero post (featured or newest when viewing all without search)
  let heroPost = null;
  let restPosts = filtered;

  if (activeCategory === 'all' && !q) {
    heroPost = filtered.find((p) => p.featured) || filtered[0];
    restPosts = filtered.filter((p) => p.slug !== heroPost.slug);
  }

  if (heroPost) {
    heroContainer.innerHTML = `
      <a class="hero-post-card reveal visible" href="./post.html?slug=${encodeURIComponent(heroPost.slug)}">
        <div class="hero-post-media">
          <img src="${heroPost.cover_image || './assets/glowing_tech_heart.png'}" alt="${heroPost.title}" />
        </div>
        <div class="hero-post-body">
          <div class="post-meta-row">
            <span class="category-badge">${heroPost.category || 'בלוג'}</span>
            <span>${formatHebrewDate(heroPost.created_at)}</span>
            <span>• ${heroPost.reading_time || 3} דק׳ קריאה</span>
          </div>
          <h2>${heroPost.title}</h2>
          <p>${heroPost.excerpt || ''}</p>
          <div class="post-meta-row" style="margin-top:0.25rem; color:var(--accent); font-weight:700;">
            <span>לקריאת הפוסט המלא ←</span>
          </div>
        </div>
      </a>
    `;
  } else {
    heroContainer.innerHTML = '';
  }

  gridContainer.innerHTML = restPosts
    .map(
      (post) => `
    <a class="post-card reveal visible" href="./post.html?slug=${encodeURIComponent(post.slug)}">
      <div class="post-card-media">
        <img src="${post.cover_image || './assets/glowing_tech_brain.png'}" alt="${post.title}" loading="lazy" />
      </div>
      <div class="post-card-body">
        <div class="post-meta-row">
          <span class="category-badge">${post.category || 'בלוג'}</span>
          <span>${formatHebrewDate(post.created_at)}</span>
        </div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
        <div class="post-meta-row" style="margin-top:auto; padding-top:0.4rem;">
          <span>⏱️ ${post.reading_time || 3} דק׳ קריאה</span>
        </div>
      </div>
    </a>
  `
    )
    .join('');
}

async function init() {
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
