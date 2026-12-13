import { SITE_CONFIG } from './config.js?v=5.1.0';
import {
  fetchPosts,
  fetchPostBySlug,
  fetchReactions,
  toggleReaction,
  fetchComments,
  submitComment
} from './supabase.js?v=5.1.0';
import {
  initThemeToggle,
  initPushButtons,
  initGlobalSearch,
  initBackToTop,
  initMobileBottomBar,
  initContactEdgeButton,
  initAutoHideEmptyAds,
  initReadingProgress,
  showToast,
  formatHebrewDate
} from './ui.js?v=5.3.0';

let currentSlug = '';
let isPrivateMode = false;
let replyingToId = null;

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
    return null;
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
  return post;
}

async function renderPrevNextAndRelated(currentPost) {
  const navWrap = document.getElementById('post-nav-wrap');
  const relatedWrap = document.getElementById('related-posts-wrap');
  if (!navWrap && !relatedWrap) return;

  const allPosts = await fetchPosts();
  const idx = allPosts.findIndex((p) => p.slug === currentSlug);

  if (navWrap && idx !== -1) {
    const prevPost = allPosts[idx + 1] || null;
    const nextPost = allPosts[idx - 1] || null;

    if (prevPost || nextPost) {
      navWrap.innerHTML = `
        <div class="post-nav-grid">
          ${
            nextPost
              ? `<a class="post-nav-card" href="./post.html?slug=${encodeURIComponent(nextPost.slug)}">
                  <span class="post-nav-label"><i class="fa-solid fa-arrow-right"></i> הפוסט הבא</span>
                  <span class="post-nav-title">${escapeHtml(nextPost.title)}</span>
                </a>`
              : '<div></div>'
          }
          ${
            prevPost
              ? `<a class="post-nav-card" style="text-align:left;" href="./post.html?slug=${encodeURIComponent(prevPost.slug)}">
                  <span class="post-nav-label">הפוסט הקודם <i class="fa-solid fa-arrow-left"></i></span>
                  <span class="post-nav-title">${escapeHtml(prevPost.title)}</span>
                </a>`
              : '<div></div>'
          }
        </div>
      `;
    }
  }

  if (relatedWrap) {
    const others = allPosts.filter((p) => p.slug !== currentSlug);
    const sameCat = others.filter((p) => currentPost && p.category === currentPost.category);
    const related = [...sameCat, ...others.filter((p) => !sameCat.includes(p))].slice(0, 2);

    if (related.length) {
      relatedWrap.innerHTML = `
        <div style="margin:2rem 0 0.5rem;">
          <h3 style="margin:0; font-family:var(--font-display); font-size:1.15rem;">
            <i class="fa-solid fa-bookmark" style="color:var(--accent);"></i> פוסטים נוספים שעשויים לעניין אותך
          </h3>
          <div class="related-posts-grid">
            ${related
              .map(
                (p) => `
              <a class="post-card structural-card" href="./post.html?slug=${encodeURIComponent(p.slug)}">
                <div class="post-card-body">
                  <div class="post-meta-row">
                    <span class="category-badge">${escapeHtml(p.category || 'בלוג')}</span>
                    <span>${formatHebrewDate(p.created_at)}</span>
                  </div>
                  <h3>${escapeHtml(p.title)}</h3>
                  <p>${escapeHtml(p.excerpt || '')}</p>
                </div>
              </a>`
              )
              .join('')}
          </div>
        </div>
      `;
    }
  }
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

function buildCommentCardHtml(c, isReply = false) {
  return `
    <div class="comment-card ${isReply ? 'reply' : ''}">
      <div class="comment-head">
        <div class="comment-author">
          <i class="fa-regular fa-circle-user" style="color:var(--text-subtle);"></i>
          <span>${escapeHtml(c.author_name)}</span>
          ${c.is_author_reply ? '<span class="author-badge">מחבר הפוסט</span>' : ''}
        </div>
        <div style="display:flex; align-items:center; gap:0.65rem;">
          <span class="comment-date">${formatHebrewDate(c.created_at)}</span>
          ${
            !isReply
              ? `<button type="button" class="reply-btn" data-reply-id="${c.id}" data-reply-name="${escapeHtml(c.author_name)}">
                  <i class="fa-solid fa-reply"></i> השב
                </button>`
              : ''
          }
        </div>
      </div>
      <p class="comment-body">${escapeHtml(c.content)}</p>
    </div>
  `;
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

  const roots = comments.filter((c) => !c.parent_id);
  const repliesByParent = {};
  comments
    .filter((c) => c.parent_id)
    .forEach((r) => {
      (repliesByParent[r.parent_id] ||= []).push(r);
    });

  listEl.innerHTML = roots
    .map((root) => {
      const children = (repliesByParent[root.id] || [])
        .map((rep) => buildCommentCardHtml(rep, true))
        .join('');
      return buildCommentCardHtml(root, false) + children;
    })
    .join('');

  listEl.querySelectorAll('[data-reply-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      replyingToId = btn.dataset.replyId;
      const banner = document.getElementById('replying-banner');
      const label = document.getElementById('replying-to-name');
      if (banner && label) {
        label.textContent = btn.dataset.replyName;
        banner.classList.add('show');
      }
      document.getElementById('tab-public')?.click();
      document.getElementById('comment-text')?.focus();
    });
  });
}

function initCommentForm() {
  const tabPublic = document.getElementById('tab-public');
  const tabPrivate = document.getElementById('tab-private');
  const hint = document.getElementById('privacy-hint');
  const submitBtn = document.getElementById('comment-submit-btn');
  const form = document.getElementById('comment-form');
  const cancelReplyBtn = document.getElementById('cancel-reply-btn');

  const clearReply = () => {
    replyingToId = null;
    document.getElementById('replying-banner')?.classList.remove('show');
  };

  cancelReplyBtn?.addEventListener('click', clearReply);

  const setMode = (priv) => {
    isPrivateMode = priv;
    if (priv) clearReply();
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
        parentId: isPrivateMode ? null : replyingToId,
        authorName,
        authorEmail,
        content,
        isPrivate: isPrivateMode
      });
      form.reset();
      clearReply();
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

function initPostTools(post) {
  const body = document.getElementById('post-body');
  let fontSize = Number(localStorage.getItem('lt_post_font_size') || 18);
  const applyFont = () => {
    if (body) body.style.fontSize = `${fontSize}px`;
    localStorage.setItem('lt_post_font_size', String(fontSize));
  };
  applyFont();

  document.getElementById('font-inc')?.addEventListener('click', () => {
    fontSize = Math.min(24, fontSize + 1);
    applyFont();
  });
  document.getElementById('font-dec')?.addEventListener('click', () => {
    fontSize = Math.max(14, fontSize - 1);
    applyFont();
  });
  document.getElementById('btn-print-post')?.addEventListener('click', () => window.print());

  const url = window.location.href;
  const title = post?.title || document.title;
  document.getElementById('share-wa')?.setAttribute('href', `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`);
  document.getElementById('share-tg')?.setAttribute('href', `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
  document.getElementById('share-mail')?.setAttribute('href', `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`);

  document.getElementById('share-copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('הקישור הועתק ללוח.');
    } catch {
      showToast('לא ניתן להעתיק קישור בדפדפן זה.');
    }
  });

  // הוספת כפתור העתקת קוד לכל בלוק <pre> במאמר
  body?.querySelectorAll('pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-block-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.innerHTML = '<i class="fa-regular fa-copy"></i> העתק';
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.innerHTML = '<i class="fa-solid fa-check"></i> הועתק';
        setTimeout(() => (btn.innerHTML = '<i class="fa-regular fa-copy"></i> העתק'), 1800);
      } catch {
        // ignore
      }
    });
    wrap.appendChild(btn);
  });
}

async function init() {
  initThemeToggle();
  initPushButtons();
  initMobileBottomBar('blog');
  initGlobalSearch();
  initBackToTop();
  initContactEdgeButton();
  initAutoHideEmptyAds();
  initReadingProgress();
  const post = await renderPost();
  initPostTools(post);
  await Promise.all([
    renderReactions(),
    renderComments(),
    renderPrevNextAndRelated(post)
  ]);
  initCommentForm();
}

init();
