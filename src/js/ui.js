import { subscribeToPushNotifications } from './supabase.js?v=4.0.0';

export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const updateIcon = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = `<i class="fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;
    btn.setAttribute('aria-label', isDark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה');
    btn.setAttribute('title', isDark ? 'מצב בהיר' : 'מצב כהה');
  };

  updateIcon();

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateIcon();
  });
}

export function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = `${pct}%`;
    },
    { passive: true }
  );
}

export function showToast(message) {
  let el = document.getElementById('lt-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'lt-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 3200);
}

async function detectPushSubscription() {
  if (localStorage.getItem('lt_push_subscribed') === '1') return true;
  if ('Notification' in window && Notification.permission === 'granted') {
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && (await reg.pushManager.getSubscription())) return true;
      } catch {
        // ignore
      }
    }
    return true;
  }
  return false;
}

export async function initPushButtons() {
  const buttons = document.querySelectorAll('[data-push-subscribe]');
  const sidebarBanner = document.getElementById('push-sidebar-card');

  const applySubscribedUI = () => {
    // הסתרת הבאנר הצדדי אוטומטית למי שכבר רשום!
    if (sidebarBanner) {
      sidebarBanner.style.display = 'none';
    }
    // בסרגל העליון — אייקון בלבד עם סימון סטטוס עדין
    buttons.forEach((btn) => {
      btn.classList.add('subscribed');
      btn.setAttribute('title', 'רשום להתראות דפדפן');
      btn.setAttribute('aria-label', 'רשום להתראות דפדפן');
    });
  };

  if (await detectPushSubscription()) {
    applySubscribedUI();
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (btn.classList.contains('subscribed')) {
        showToast('אתה כבר רשום להתראות על פוסטים חדשים.');
        return;
      }
      try {
        await subscribeToPushNotifications();
        applySubscribedUI();
        showToast('נרשמת בהצלחה להתראות דפדפן על תוכן חדש.');
      } catch (err) {
        showToast(err.message || 'לא ניתן להפעיל התראות בדפדפן זה');
      }
    });
  });
}

/**
 * שחזור מלא של באנר הדילים מאליאקספרס מהאתר הישן:
 * דפדוף בין דילים, דפדוף בין כל התמונות של המוצר, תיאור מלא, דירוג, הזמנות ומחירים
 */
export async function renderAliExpressWidget(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const res = await fetch('./src/data/aliexpress_deals.json');
    if (!res.ok) return;
    const raw = await res.json();
    const deals = Array.isArray(raw) ? raw : raw.deals || [];
    if (!deals.length) return;

    let dealIdx = 0;
    let imgIdx = 0;

    const stripEmojis = (str) =>
      String(str || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();

    const renderCurrent = () => {
      const d = deals[dealIdx];
      const imgs = Array.isArray(d.images) && d.images.length ? d.images : [d.media_url].filter(Boolean);
      if (imgIdx >= imgs.length) imgIdx = 0;
      const activeImg = imgs[imgIdx] || '';
      const hasMultiImg = imgs.length > 1;
      const discount = d.discount ? (String(d.discount).startsWith('-') ? d.discount : `-${d.discount}`) : '';

      container.innerHTML = `
        <div class="side-card-head">
          <div class="side-card-title-wrap">
            <i class="fa-solid fa-bag-shopping" style="color:#ea580c;" aria-hidden="true"></i>
            <div>
              <h3>מציאות מאליאקספרס</h3>
              <div style="font-size:0.75rem; color:var(--text-subtle);">דיל ${dealIdx + 1} מתוך ${deals.length}</div>
            </div>
          </div>
          <div class="ali-nav">
            <button type="button" class="ali-nav-btn" id="ali-prev-deal" title="הדיל הקודם" aria-label="הדיל הקודם">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
            <button type="button" class="ali-nav-btn" id="ali-next-deal" title="הדיל הבא" aria-label="הדיל הבא">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
          </div>
        </div>

        <div class="ali-img-container">
          ${activeImg ? `<img src="${activeImg}" alt="${stripEmojis(d.title)}" class="ali-img" loading="lazy" decoding="async" />` : ''}
          ${discount ? `<span class="ali-badge-discount">${discount}</span>` : ''}
          ${
            hasMultiImg
              ? `
            <button type="button" class="ali-img-nav-btn ali-img-prev" id="ali-prev-img" aria-label="תמונה קודמת">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
            <button type="button" class="ali-img-nav-btn ali-img-next" id="ali-next-img" aria-label="תמונה הבאה">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <span class="ali-img-counter">${imgIdx + 1} / ${imgs.length}</span>
          `
              : ''
          }
        </div>

        <h4 class="ali-deal-title-full">${stripEmojis(d.title)}</h4>
        ${d.description ? `<p class="ali-deal-desc-full">${d.description}</p>` : ''}

        <div class="ali-meta-stats">
          ${d.evaluate_rate ? `<span><i class="fa-solid fa-star" style="color:#f59e0b;"></i> ${d.evaluate_rate}</span>` : ''}
          ${d.lastest_volume ? `<span><i class="fa-solid fa-fire" style="color:#ea580c;"></i> ${Number(d.lastest_volume).toLocaleString('he-IL')} הזמנות</span>` : ''}
        </div>

        <div class="ali-pricing-row">
          <div>
            ${d.target_sale_price ? `<span class="ali-price-new">₪${d.target_sale_price}</span>` : ''}
            ${d.target_original_price ? `<span class="ali-price-old">₪${d.target_original_price}</span>` : ''}
          </div>
          <a class="btn-ali" href="${d.promotion_link || '#'}" target="_blank" rel="noopener sponsored">
            <span>לרכישה בדיל</span>
            <i class="fa-solid fa-arrow-up-left-from-square" style="font-size:0.75rem;"></i>
          </a>
        </div>
      `;

      container.querySelector('#ali-prev-deal')?.addEventListener('click', () => {
        dealIdx = (dealIdx - 1 + deals.length) % deals.length;
        imgIdx = 0;
        renderCurrent();
      });
      container.querySelector('#ali-next-deal')?.addEventListener('click', () => {
        dealIdx = (dealIdx + 1) % deals.length;
        imgIdx = 0;
        renderCurrent();
      });
      container.querySelector('#ali-prev-img')?.addEventListener('click', () => {
        imgIdx = (imgIdx - 1 + imgs.length) % imgs.length;
        renderCurrent();
      });
      container.querySelector('#ali-next-img')?.addEventListener('click', () => {
        imgIdx = (imgIdx + 1) % imgs.length;
        renderCurrent();
      });
    };

    renderCurrent();
  } catch {
    // ignore
  }
}

export function formatHebrewDate(isoString) {
  try {
    return new Intl.DateTimeFormat('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

/**
 * חיפוש גלובלי מהיר (Ctrl+K) — מחפש בו-זמנית בבלוג ובכל 46 התוכנות
 */
export function initGlobalSearch() {
  if (document.getElementById('cmd-search-backdrop')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'cmd-search-backdrop';
  backdrop.className = 'cmd-backdrop';
  backdrop.innerHTML = `
    <div class="cmd-modal" role="dialog" aria-label="חיפוש מהיר באתר">
      <div class="cmd-input-row">
        <i class="fa-solid fa-magnifying-glass" style="color:var(--text-subtle);"></i>
        <input id="cmd-search-input" class="cmd-input" type="search" placeholder="חפש פוסטים בבלוג או תוכנות ופרויקטים..." autocomplete="off" />
        <span class="cmd-kbd">ESC</span>
      </div>
      <div id="cmd-search-results" class="cmd-results">
        <div style="padding:1rem; text-align:center; color:var(--text-muted); font-size:0.9rem;">
          הקלד מילת חיפוש כדי למצוא פוסטים ותוכנות...
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('#cmd-search-input');
  const resultsEl = backdrop.querySelector('#cmd-search-results');
  let cachedPosts = null;
  let cachedProjects = null;

  const ensureData = async () => {
    if (!cachedPosts) {
      try {
        const { fetchPosts } = await import('./supabase.js?v=4.1.0');
        cachedPosts = await fetchPosts();
      } catch {
        cachedPosts = [];
      }
    }
    if (!cachedProjects) {
      try {
        const { projects } = await import('../data/projects.js');
        cachedProjects = projects;
      } catch {
        // נטפרי חסם את projects.js — נשתמש בכרטיסים שכבר קיימים בדף (אם יש)
        cachedProjects = Array.from(document.querySelectorAll('.software-card[data-id]')).map((c) => ({
          id: c.dataset.id,
          title: c.dataset.title,
          subtitle: c.querySelector('p')?.textContent || ''
        }));
      }
    }
  };

  const renderResults = (q) => {
    const query = q.trim().toLowerCase();
    if (!query) {
      resultsEl.innerHTML = `
        <div style="padding:1rem; text-align:center; color:var(--text-muted); font-size:0.9rem;">
          הקלד מילת חיפוש (למשל: AI, אוטומציה, זמן עבודה, תוסף...)
        </div>`;
      return;
    }

    const matchedPosts = (cachedPosts || [])
      .filter(
        (p) =>
          (p.title || '').toLowerCase().includes(query) ||
          (p.excerpt || '').toLowerCase().includes(query)
      )
      .slice(0, 5);

    const matchedProjects = (cachedProjects || [])
      .filter(
        (p) =>
          (p.title || '').toLowerCase().includes(query) ||
          (p.subtitle || '').toLowerCase().includes(query)
      )
      .slice(0, 6);

    if (!matchedPosts.length && !matchedProjects.length) {
      resultsEl.innerHTML = `<div style="padding:1rem; text-align:center; color:var(--text-muted);">לא נמצאו תוצאות עבור "${q}"</div>`;
      return;
    }

    let html = '';
    if (matchedPosts.length) {
      html += `<div class="cmd-group-title"><i class="fa-solid fa-pen-nib"></i> פוסטים בבלוג</div>`;
      html += matchedPosts
        .map(
          (p) => `
        <a class="cmd-item" href="./post.html?slug=${encodeURIComponent(p.slug)}">
          <div>
            <div style="font-weight:700;">${p.title}</div>
            <div class="cmd-item-sub">${p.category || 'בלוג'}</div>
          </div>
          <i class="fa-solid fa-arrow-left" style="font-size:0.8rem; opacity:0.6;"></i>
        </a>`
        )
        .join('');
    }

    if (matchedProjects.length) {
      html += `<div class="cmd-group-title"><i class="fa-solid fa-cubes"></i> תוכנות ופרויקטים</div>`;
      html += matchedProjects
        .map(
          (p) => `
        <a class="cmd-item" href="./p/${p.id}.html">
          <div>
            <div style="font-weight:700;">${p.title}</div>
            <div class="cmd-item-sub">${p.subtitle || ''}</div>
          </div>
          <i class="fa-solid fa-arrow-left" style="font-size:0.8rem; opacity:0.6;"></i>
        </a>`
        )
        .join('');
    }

    resultsEl.innerHTML = html;
  };

  const openModal = async () => {
    backdrop.classList.add('open');
    input.focus();
    await ensureData();
    if (input.value) renderResults(input.value);
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
  };

  document.querySelectorAll('[data-open-search]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const inInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop.classList.contains('open') ? closeModal() : openModal();
    } else if (e.key === '/' && !inInput && !backdrop.classList.contains('open')) {
      e.preventDefault();
      openModal();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
    }
  });

  input.addEventListener('input', (e) => renderResults(e.target.value));
}

/**
 * שמירת מועדפים (Bookmarks) ב-localStorage ללא הרשמה
 */
export function getBookmarks(type) {
  try {
    return JSON.parse(localStorage.getItem(`lt_bookmarks_${type}`) || '[]');
  } catch {
    return [];
  }
}

export function toggleBookmark(type, id) {
  const list = getBookmarks(type);
  const idx = list.indexOf(id);
  let saved = false;
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(id);
    saved = true;
  }
  localStorage.setItem(`lt_bookmarks_${type}`, JSON.stringify(list));
  return saved;
}

/**
 * כפתור "חזרה לראש העמוד" מרובע עם אינדיקטור גלילה
 */
export function initBackToTop() {
  if (document.getElementById('lt-back-to-top')) return;
  const btn = document.createElement('button');
  btn.id = 'lt-back-to-top';
  btn.className = 'back-to-top';
  btn.title = 'חזרה לראש העמוד';
  btn.setAttribute('aria-label', 'חזרה לראש העמוד');
  btn.innerHTML = '<span class="back-to-top-fill"></span><i class="fa-solid fa-arrow-up"></i>';
  document.body.appendChild(btn);

  const fill = btn.querySelector('.back-to-top-fill');
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      btn.classList.toggle('show', y > 400);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      fill.style.height = `${pct}%`;
    },
    { passive: true }
  );

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/**
 * סרגל ניווט תחתון למובייל (< 720px)
 */
export function initMobileBottomBar(activePage = 'blog') {
  if (document.getElementById('lt-mobile-bar')) return;
  const nav = document.createElement('nav');
  nav.id = 'lt-mobile-bar';
  nav.className = 'mobile-bottom-bar';
  nav.setAttribute('aria-label', 'ניווט מהיר במובייל');
  nav.innerHTML = `
    <a href="./index.html" class="${activePage === 'blog' ? 'active' : ''}">
      <i class="fa-solid fa-pen-nib"></i><span>בלוג</span>
    </a>
    <a href="./software.html" class="${activePage === 'software' ? 'active' : ''}">
      <i class="fa-solid fa-cubes"></i><span>תוכנות</span>
    </a>
    <button type="button" data-open-search>
      <i class="fa-solid fa-magnifying-glass"></i><span>חיפוש</span>
    </button>
    <a href="./about.html" class="${activePage === 'about' ? 'active' : ''}">
      <i class="fa-solid fa-user"></i><span>אודות</span>
    </a>
  `;
  document.body.appendChild(nav);
}

/**
 * רצועת נתונים חיה (Telemetry Strip) צמודה ל-Hero
 */
export async function renderTelemetryStrip(containerId, postsCount = 0) {
  const el = document.getElementById(containerId);
  if (!el) return;
  let totalDownloads = 0;
  let totalProjects = 46;

  try {
    const [{ projects }, dlRes] = await Promise.all([
      import('../data/projects.js'),
      fetch('./src/data/github_downloads.json').catch(() => null)
    ]);
    totalProjects = projects.length;
    if (dlRes && dlRes.ok) {
      const map = await dlRes.json();
      totalDownloads =
        Number(map.totalDownloads) ||
        Object.values(map.projects || map).reduce((s, v) => s + (Number(v) || 0), 0);
    }
  } catch {
    // ignore
  }

  const today = new Intl.DateTimeFormat('he-IL', { month: 'short', year: 'numeric' }).format(new Date());
  el.innerHTML = `
    <div class="telemetry-item">
      <span class="telemetry-icon"><i class="fa-solid fa-cubes"></i></span>
      <div><div class="telemetry-val">${totalProjects}</div><div class="telemetry-lbl">תוכנות וכלים</div></div>
    </div>
    <div class="telemetry-item">
      <span class="telemetry-icon" style="color:var(--success); background:rgba(5,150,105,0.1);"><i class="fa-solid fa-download"></i></span>
      <div><div class="telemetry-val">${totalDownloads > 0 ? totalDownloads.toLocaleString('he-IL') + '+' : 'אלפי'}</div><div class="telemetry-lbl">הורדות מצטברות</div></div>
    </div>
    <div class="telemetry-item">
      <span class="telemetry-icon" style="color:var(--accent-violet); background:rgba(109,40,217,0.1);"><i class="fa-solid fa-pen-nib"></i></span>
      <div><div class="telemetry-val">${postsCount || 3}</div><div class="telemetry-lbl">פוסטים בבלוג</div></div>
    </div>
    <div class="telemetry-item">
      <span class="telemetry-icon" style="color:var(--accent-gold); background:rgba(245,158,11,0.12);"><i class="fa-regular fa-clock"></i></span>
      <div><div class="telemetry-val">${today}</div><div class="telemetry-lbl">עדכון אחרון</div></div>
    </div>
  `;
}

/**
 * כרטיס "הכלי המומלץ השבוע" בסיידבר של הבלוג (Cross-Promotion)
 */
export async function renderFeaturedToolWidget(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  try {
    const { projects } = await import('../data/projects.js');
    if (!projects.length) return;
    const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    const tool = projects[weekNum % projects.length];
    el.innerHTML = `
      <div class="side-card-head">
        <div class="side-card-title-wrap">
          <span class="side-icon-badge" style="background:rgba(5,150,105,0.12); color:var(--success);"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
          <h3>הכלי המומלץ השבוע</h3>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
        <div class="proj-icon-box ${tool.colorClass || 'bl'}"><i class="${tool.icon || 'fa-solid fa-cube'}"></i></div>
        <div>
          <div style="font-family:var(--font-display); font-weight:800; font-size:0.98rem;">${tool.title}</div>
          <div style="font-size:0.82rem; color:var(--text-muted);">${tool.subtitle || ''}</div>
        </div>
      </div>
      <a class="btn-secondary w-full" href="./p/${tool.id}.html">
        <i class="fa-solid fa-arrow-left"></i> לצפייה והורדת הכלי
      </a>
    `;
  } catch {
    // ignore
  }
}

/**
 * כפתור "צור קשר" מרובע צמוד לקצה האתר + חלונית שליחת הודעה ישירה
 */
export function initContactEdgeButton() {
  if (document.getElementById('lt-contact-edge-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'lt-contact-edge-btn';
  btn.type = 'button';
  btn.className = 'contact-edge-btn';
  btn.innerHTML = '<i class="fa-solid fa-envelope"></i><span>צור קשר</span>';
  document.body.appendChild(btn);

  const backdrop = document.createElement('div');
  backdrop.id = 'lt-contact-backdrop';
  backdrop.className = 'cmd-backdrop';
  backdrop.innerHTML = `
    <div class="contact-modal-box" role="dialog" aria-label="צור קשר עם לב טוב דיגיטל">
      <div class="contact-modal-head">
        <h3><i class="fa-solid fa-paper-plane" style="color:var(--accent); margin-left:0.45rem;"></i>כתוב לי ישירות</h3>
        <button type="button" id="lt-contact-close" class="icon-btn" style="width:32px; height:32px;" aria-label="סגור">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <p style="margin:0 0 1rem; font-size:0.88rem; color:var(--text-muted);">
        שאלה, הצעה, בקשה לכלי חדש או הצעת מחיר? כתוב כאן ואחזור אליך בהקדם.
      </p>
      <form id="lt-contact-form" style="display:flex; flex-direction:column; gap:0.75rem;">
        <input id="lt-c-name" class="input-field" type="text" placeholder="השם שלך *" required />
        <input id="lt-c-email" class="input-field" type="email" placeholder="המייל שלך (כדי שאוכל להשיב) *" required />
        <textarea id="lt-c-msg" class="textarea-field" style="margin:0; min-height:105px;" placeholder="תוכן ההודעה..." required></textarea>
        <div style="display:flex; gap:0.55rem; align-items:center; justify-content:space-between; flex-wrap:wrap;">
          <button type="submit" id="lt-c-submit" class="btn-primary" style="flex:1;">
            <i class="fa-solid fa-paper-plane"></i> שליחת הודעה
          </button>
          <a class="btn-secondary" href="mailto:mytovmail@gmail.com" title="פתיחת תוכנת המייל">
            <i class="fa-regular fa-envelope"></i> מייל ישיר
          </a>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(backdrop);

  const close = () => backdrop.classList.remove('open');
  btn.addEventListener('click', () => {
    backdrop.classList.add('open');
    backdrop.querySelector('#lt-c-name')?.focus();
  });
  backdrop.querySelector('#lt-contact-close')?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  backdrop.querySelector('#lt-contact-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = backdrop.querySelector('#lt-c-submit');
    const authorName = backdrop.querySelector('#lt-c-name').value.trim();
    const authorEmail = backdrop.querySelector('#lt-c-email').value.trim();
    const content = backdrop.querySelector('#lt-c-msg').value.trim();
    if (!authorName || !content) return;

    submitBtn.disabled = true;
    try {
      const { submitComment } = await import('./supabase.js?v=5.1.0');
      await submitComment({
        postSlug: '__contact__',
        authorName,
        authorEmail,
        content,
        isPrivate: true
      });
      e.target.reset();
      close();
      showToast('ההודעה נשלחה אליי בהצלחה! אחזור אליך בהקדם.');
    } catch (err) {
      showToast('שגיאה בשליחה: ' + err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/**
 * הסתרה אוטומטית של תיבות פרסומת ריקות או חסומות (כולל נטפרי)
 */
export function initAutoHideEmptyAds() {
  const check = () => {
    document.querySelectorAll('.ad-card, .easyclick-inline-wrap').forEach((box) => {
      const imgs = [...box.querySelectorAll('img')];
      const iframes = [...box.querySelectorAll('iframe')];
      const hasLoadedImg = imgs.some((img) => img.complete && img.naturalWidth > 10 && img.naturalHeight > 10);
      const hasIframe = iframes.length > 0;
      if (!hasLoadedImg && !hasIframe) {
        box.style.display = 'none';
      } else {
        box.style.display = '';
      }
    });
  };
  setTimeout(check, 2800);
  setTimeout(check, 6000);
}
