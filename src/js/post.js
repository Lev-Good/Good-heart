import { SITE_CONFIG } from './config.js?v=4.0.0';
import {
  fetchPostBySlug,
  fetchReactions,
  toggleReaction,
  fetchComments,
  submitComment
} from './supabase.js?v=4.0.0';
import {
  initThemeToggle,
  initPushButtons,
  initReadingProgress,
  showToast,
  formatHebrewDate
} from './ui.js?v=4.0.0';

let currentSlug = '';
let isPrivateMode = false;

function getSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('slug') || 'welcome-to-the-new-blog';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function renderPost() {
  currentSlug = getSlugFromUrl();
  const post = await fetchPostBySlug(currentSlug);

  if (!post) {
    document.getElementById('post-header').innerHTML = '<h1>הפוסט לא נמצא</h1>';
    return;
  }

  document.title = `${post.title} — לב טוב דיגיטל`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', post.excerpt || post.title);

  if (window.gtag) {
    window.gtag('event', 'post_view', {
      post_slug: post.slug,
      post_title: post.title
    });
  }

  document.getElementById('post-header').innerHTML = `
    <div class="post-meta-row">
      <span class="category-badge">${escapeHtml(post.category || 'בלוג')}</span>
      <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(post.created_at)}</span>
      <span><i class="fa-regular fa-clock"></i> ${post.reading_time || 3} דק׳ קריאה</span>
    </div>
    <h1>${escapeHtml(post.title)}</h1>
    ${post.excerpt ? `<p style="color:var(--text-muted); font-size:1.08rem; margin:0;">${escapeHtml(post.excerpt)}</p>` : ''}
  `;

  if (post.cover_image) {
    document.getElementById('post-cover-wrap').innerHTML = `
      <img class="article-cover" src="${post.cover_image}" alt="${escapeHtml(post.title)}" fetchpriority="high" />
    `;
  }

  document.getElementById('post-body').innerHTML = post.content_html || '';
}

async function renderReactions() {
  const bar = document.getElementById('reactions-bar');
  const { counts, userReactions } = await fetchReactions(currentSlug);

  bar.innerHTML = SITE_CONFIG.reactions
    .map((r) => {
      const active = userReactions.includes(r.key);
      const count = counts[r.key] || 0;
      return `
        <button class="reaction-btn ${active ? 'active' : ''}" data-emoji="${r.key}" title="${r.label}">
          <i class="${r.icon}" style="${active ? '' : `color:${r.color};`}"></i>
          <span>${r.label}</span>
          <span style="opacity:0.85;">(${count})</span>
        </button>
      `;
    })
    .join('');

  bar.querySelectorAll('.reaction-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.emoji;
      const active = btn.classList.contains('active');
      await toggleReaction(currentSlug, key, active);
      await renderReactions();
    });
  });
}

async function renderComments() {
  const listEl = document.getElementById('comments-list');
  const comments = await fetchComments(currentSlug);

  if (!comments.length) {
    listEl.innerHTML = `
      <p style="text-align:center; color:var(--text-muted); padding:1.25rem 0;">
        עדיין אין תגובות ציבוריות. היה הראשון להגיב.
      </p>
    `;
    return;
  }

  listEl.innerHTML = comments
    .map(
      (c) => `
    <div class="comment-card ${c.parent_id ? 'reply' : ''}">
      <div class="comment-head">
        <div class="comment-author">
          <i class="fa-regular fa-circle-user" style="color:var(--text-subtle);"></i>
          <span>${escapeHtml(c.author_name)}</span>
          ${c.is_author_reply ? '<span class="author-badge">מחבר הפוסט</span>' : ''}
        </div>
        <span class="comment-date">${formatHebrewDate(c.created_at)}</span>
      </div>
      <p class="comment-body">${escapeHtml(c.content)}</p>
    </div>
  `
    )
    .join('');
}

function initCommentForm() {
  const tabPublic = document.getElementById('tab-public');
  const tabPrivate = document.getElementById('tab-private');
  const hint = document.getElementById('privacy-hint');
  const submitBtn = document.getElementById('comment-submit-btn');
  const form = document.getElementById('comment-form');

  const setMode = (priv) => {
    isPrivateMode = priv;
    tabPublic.classList.toggle('active', !priv);
    tabPrivate.classList.toggle('active', priv);
    tabPrivate.classList.toggle('private-mode', priv);
    hint.textContent = priv
      ? 'הודעה זו תישלח ישירות ובאופן פרטי לבעל האתר בלבד — היא לא תוצג באתר.'
      : 'התגובה תוצג לכולם מתחת לפוסט.';
    submitBtn.innerHTML = priv
      ? '<i class="fa-solid fa-lock"></i> שליחת הודעה פרטית'
      : '<i class="fa-regular fa-paper-plane"></i> שליחת תגובה ציבורית';
  };

  tabPublic.addEventListener('click', () => setMode(false));
  tabPrivate.addEventListener('click', () => setMode(true));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const authorName = document.getElementById('comment-name').value.trim();
    const authorEmail = document.getElementById('comment-email').value.trim();
    const content = document.getElementById('comment-text').value.trim();
    if (!authorName || !content) return;

    submitBtn.disabled = true;
    try {
      await submitComment({
        postSlug: currentSlug,
        authorName,
        authorEmail,
        content,
        isPrivate: isPrivateMode
      });
      form.reset();
      showToast(
        isPrivateMode
          ? 'ההודעה הפרטית נשלחה בהצלחה.'
          : 'התגובה שלך נוספה בהצלחה.'
      );
      if (!isPrivateMode) await renderComments();
    } catch (err) {
      showToast('אירעה שגיאה בשליחת התגובה: ' + err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initReadingProgress();
  await renderPost();
  await renderReactions();
  await renderComments();
  initCommentForm();
}

init();
