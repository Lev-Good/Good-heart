import { projects, categories, stats } from '../data/projects.js?v=2.5.4';


/* ============================================================
   Constants & Storage Keys
   ============================================================ */
const LIKES_URL = 'https://script.google.com/macros/s/AKfycbyPJaijoApyNZhdEa8oTiMy-dzsmelCkbqQ15ATMCPm8uj4l23y8P7-gIPXnsC3otI8NA/exec';
const LIKE_STORAGE_KEY = 'levtov_liked_projects';
const VISITOR_STORAGE_KEY = 'levtov_visitor_id';
const CONSENT_STORAGE_KEY = 'levtov_consent';
const THEME_KEY = 'theme';
const GH_DOWNLOADS_CACHE_KEY = 'levtov_gh_downloads_cache_v1';
const GH_DOWNLOADS_TTL = 6 * 60 * 60 * 1000; // 6 hours
const GH_RELEASES_CACHE_KEY = 'levtov_gh_releases_cache_v1';
const CAT_LABELS = Object.fromEntries(categories.map((c) => [c.id, c.label]));

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const prefersReducedMotion = () => true;

const finePointer = () => window.matchMedia('(pointer: fine)').matches;

/* ============================================================
   Privacy Consent & Tracking Control
   ============================================================ */
function getConsent() {
  return localStorage.getItem(CONSENT_STORAGE_KEY); // 'agreed' | 'declined' | null
}

let TRACKING_ALLOWED = getConsent() !== 'declined';

function disableTracking() {
  TRACKING_ALLOWED = false;
  document.body.classList.add('counts-disabled');
}

function initConsentBanner() {
  const banner = $('#cookie-banner');
  if (!banner) return;
  const consent = getConsent();
  if (consent) {
    banner.remove();
    if (consent === 'declined') disableTracking();
    return;
  }
  banner.classList.add('show');
  $('#cookie-accept')?.addEventListener('click', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'agreed');
    banner.remove();
  });
  $('#cookie-decline')?.addEventListener('click', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'declined');
    banner.remove();
    disableTracking();
    try { delete window.levtovCountsCb; } catch (e) {}
  });
}

/* ============================================================
   Likes & Views Server (Google Apps Script + Google Sheets)
   ============================================================ */
let PROJECT_LIKES = {};
let PROJECT_VIEWS = {};
let PROJECT_DOWNLOADS = {};
let PROJECT_RELEASES = {};
let activeProjectId = null;

function getVisitorId() {
  if (!TRACKING_ALLOWED) return '';
  let v = localStorage.getItem(VISITOR_STORAGE_KEY);
  if (!v) {
    v = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(VISITOR_STORAGE_KEY, v);
  }
  return v;
}

function getLikedMap() {
  try {
    return JSON.parse(localStorage.getItem(LIKE_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function isProjectLiked(id) {
  return !!getLikedMap()[id];
}

function setProjectLiked(id, val) {
  const m = getLikedMap();
  if (val) m[id] = true;
  else delete m[id];
  try {
    localStorage.setItem(LIKE_STORAGE_KEY, JSON.stringify(m));
  } catch {}
}

/**
 * טעינת ספירות מהשרת (JSONP עוקף CORS עבור Google Apps Script)
 */
function loadCounts() {
  if (!LIKES_URL || !TRACKING_ALLOWED) {
    document.body.classList.add('counts-disabled');
    return;
  }
  const cb = 'levtovCountsCb';
  window[cb] = function (data) {
    PROJECT_LIKES = (data && data.likes) || {};
    PROJECT_VIEWS = (data && data.views) || {};
    updateAllCounters();
    try { delete window[cb]; } catch {}
  };
  const s = document.createElement('script');
  s.src = `${LIKES_URL}?action=counts&callback=${cb}`;
  s.onerror = function () {
    try { delete window[cb]; } catch {}
  };
  document.head.appendChild(s);
}

/**
 * שליחת ביקון GET לשרת Apps Script
 */
function sendBeacon(action, id) {
  if (!LIKES_URL || !TRACKING_ALLOWED) return;
  try {
    new Image().src = `${LIKES_URL}?action=${encodeURIComponent(action)}&id=${encodeURIComponent(id)}&visitor=${encodeURIComponent(getVisitorId())}`;
  } catch {}
}

function toggleLike(id) {
  if (!LIKES_URL || !TRACKING_ALLOWED) return;
  const project = projects.find((p) => p.id === id);
  if (!project) return;

  const currentlyLiked = isProjectLiked(id);
  const nextLiked = !currentlyLiked;
  setProjectLiked(id, nextLiked);

  PROJECT_LIKES[id] = Math.max(0, (PROJECT_LIKES[id] || 0) + (nextLiked ? 1 : -1));
  sendBeacon(nextLiked ? 'like' : 'unlike', id);
  updateAllCounters();

  // אם המגירה פתוחה, נוסיף אפקט פופ
  if (activeProjectId === id) {
    const btn = $('#like-btn');
    if (nextLiked && btn && !prefersReducedMotion()) {
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
      setTimeout(() => btn.classList.remove('pop'), 480);
    }
  }
}

/**
 * רישום ביקור כללי בדף הבית (site_home) פעם אחת בסשן
 */
function recordHomeVisit() {
  if (!LIKES_URL || !TRACKING_ALLOWED) return;
  const key = 'levtov_home_visited_session';
  if (sessionStorage.getItem(key)) return;
  try {
    sessionStorage.setItem(key, '1');
  } catch {}
  sendBeacon('visit', 'site_home');
}

function registerView(id) {
  if (!LIKES_URL || !TRACKING_ALLOWED) return;
  const key = 'levtov_viewed_session';
  let viewed = {};
  try {
    viewed = JSON.parse(sessionStorage.getItem(key)) || {};
  } catch {}
  if (viewed[id]) return;
  viewed[id] = true;
  try {
    sessionStorage.setItem(key, JSON.stringify(viewed));
  } catch {}
  PROJECT_VIEWS[id] = (PROJECT_VIEWS[id] || 0) + 1;
  sendBeacon('view', id);
  updateAllCounters();
}

function updateAllCounters() {
  if (!LIKES_URL) return;

  // עדכון כפתורי לייקים בכרטיסים
  $$('.card-like-btn').forEach((btn) => {
    const id = btn.getAttribute('data-id');
    const num = btn.querySelector('.lk-num');
    const liked = isProjectLiked(id);
    if (num) num.textContent = String(PROJECT_LIKES[id] || 0);
    btn.classList.toggle('liked', liked);
    const icon = btn.querySelector('i');
    if (icon) icon.className = liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
  });

  // עדכון מונה צפיות בכרטיסים
  $$('.vc-num').forEach((el) => {
    const id = el.getAttribute('data-id');
    el.textContent = String(PROJECT_VIEWS[id] || 0);
  });

  // עדכון מונה הורדות GitHub בכרטיסים
  $$('.dl-num').forEach((el) => {
    const id = el.getAttribute('data-id');
    if (PROJECT_DOWNLOADS[id] !== undefined) {
      el.textContent = String(PROJECT_DOWNLOADS[id]);
    }
  });

  // עדכון מגירת הפרויקט אם פתוחה
  if (activeProjectId) {
    updateDrawerStats(activeProjectId);
  }
}

function updateDrawerStats(id) {
  const statsEl = $('#drawer-stats');
  const likeBtn = $('#like-btn');
  const likeCountEl = $('#like-count');
  if (!id) return;

  if (statsEl) {
    if (!LIKES_URL || !TRACKING_ALLOWED) {
      statsEl.hidden = true;
    } else {
      statsEl.hidden = false;
      const p = projects.find((x) => x.id === id);
      const hasDl = p && Array.isArray(p.githubRepos) && p.githubRepos.length > 0;
      const dlCount = hasDl ? (PROJECT_DOWNLOADS[id] ?? '–') : null;
      statsEl.innerHTML = `
        <span><i class="fa-solid fa-heart" aria-hidden="true"></i> <strong>${PROJECT_LIKES[id] || 0}</strong> אהבו</span>
        <span><i class="fa-regular fa-eye" aria-hidden="true"></i> <strong>${PROJECT_VIEWS[id] || 0}</strong> צפיות</span>
        ${hasDl ? `<span><i class="fa-solid fa-download" aria-hidden="true"></i> <strong>${dlCount}</strong> הורדות</span>` : ''}
      `;
    }
  }

  const liked = isProjectLiked(id);
  if (likeBtn) {
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    const icon = likeBtn.querySelector('i');
    if (icon) icon.className = liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
  }
  if (likeCountEl) {
    likeCountEl.textContent = String(PROJECT_LIKES[id] || 0);
  }
}

/* ============================================================
   GitHub Releases & Download Counters Auto-Updater
   ============================================================ */
function renderDrawerLinks(p) {
  const links = $('#drawer-links');
  if (!links || !p) return;
  const projectButtons = (p.links || []).map((l) => {
    const cls = l.className === 'btn-primary' ? 'btn-primary' : 'btn-secondary';
    const external = /^https?:/i.test(l.url) || l.url.startsWith('mailto:');
    const rel = external && !l.url.startsWith('mailto:') ? 'noopener noreferrer' : undefined;
    const target = external && !l.url.startsWith('mailto:') ? '_blank' : undefined;
    return `<a class="${cls}" href="${escapeAttr(l.url)}"${target ? ` target="${target}"` : ''}${rel ? ` rel="${rel}"` : ''}>${l.text}</a>`;
  });

  // כפתור דף ייעודי מלא
  projectButtons.push(`<a class="btn-secondary" href="./p/${p.id}.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> לפרטים המלאים</a>`);
  links.innerHTML = projectButtons.join('');
}

function applyProjectReleases() {
  for (const [id, rel] of Object.entries(PROJECT_RELEASES)) {
    if (!rel || !rel.exeUrl) continue;
    const p = projects.find((x) => x.id === id);
    if (!p || !Array.isArray(p.links)) continue;

    for (const link of p.links) {
      const url = link.url || '';
      const isExe = url.endsWith('.exe') || url.includes('/releases/latest') || (url.includes('/releases/download/') && !url.endsWith('.zip'));
      const isZip = url.endsWith('.zip');
      if (isExe && rel.exeUrl) {
        link.url = rel.exeUrl;
        if (rel.version) {
          if (link.text.includes('(v')) {
            link.text = link.text.replace(/\(v[^)]+\)/, `(v${rel.version})`);
          } else {
            link.text = link.text.replace(/(הורדה[^(<]+)/, `$1(v${rel.version}) `);
          }
        }
      } else if (isZip && rel.zipUrl) {
        link.url = rel.zipUrl;
        if (rel.version) {
          link.text = link.text.replace(/\(ZIP v[^)]+\)/i, `(ZIP v${rel.version})`);
        }
      }
    }

    if (activeProjectId === id) {
      renderDrawerLinks(p);
    }
  }
}

/**
 * טעינת נתוני הורדות ושחרורים מ-GitHub (מקומי קודם + עדכון חי ברקע עם מטמון של 6 שעות)
 */
async function loadGitHubDownloads() {
  let cacheFresh = false;

  // שלב א': טעינה מיידית מ-localStorage עבור הורדות ושחרורים
  try {
    const cachedRel = localStorage.getItem(GH_RELEASES_CACHE_KEY);
    if (cachedRel) {
      const parsedRel = JSON.parse(cachedRel);
      if (parsedRel && parsedRel.data) {
        PROJECT_RELEASES = parsedRel.data;
        applyProjectReleases();
      }
    }

    const cachedDl = localStorage.getItem(GH_DOWNLOADS_CACHE_KEY);
    if (cachedDl) {
      const parsedDl = JSON.parse(cachedDl);
      if (parsedDl && parsedDl.data) {
        PROJECT_DOWNLOADS = parsedDl.data;
        updateAllCounters();
        if (Date.now() - (parsedDl.timestamp || 0) < GH_DOWNLOADS_TTL) {
          cacheFresh = true;
        }
      }
    }
  } catch (e) {}

  // שלב ב': טעינת קובץ הסנאפשוט github_downloads.json מראש
  try {
    const res = await fetch('./src/data/github_downloads.json?v=2.5.4');
    if (res.ok) {
      const snap = await res.json();
      if (snap) {
        if (snap.projects) {
          PROJECT_DOWNLOADS = Object.assign({}, snap.projects, PROJECT_DOWNLOADS);
          updateAllCounters();
        }
        if (snap.latestReleases) {
          PROJECT_RELEASES = Object.assign({}, snap.latestReleases, PROJECT_RELEASES);
          applyProjectReleases();
        }
      }
    }
  } catch (e) {}

  if (cacheFresh) {
    return;
  }

  // שלב ג': רענון חי ברקע ישירות מ-GitHub API
  try {
    const ghProjects = projects.filter((p) => Array.isArray(p.githubRepos) && p.githubRepos.length > 0);
    const updatedCounts = Object.assign({}, PROJECT_DOWNLOADS);
    const updatedReleases = Object.assign({}, PROJECT_RELEASES);
    let countsChanged = false;
    let releasesChanged = false;

    await Promise.all(
      ghProjects.map(async (p) => {
        let total = 0;
        for (const repo of p.githubRepos) {
          try {
            const r = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`);
            if (r.ok) {
              const rels = await r.json();
              if (Array.isArray(rels)) {
                const published = rels.filter((x) => !x.draft);
                if (published.length > 0) {
                  const latest = published[0];
                  const exeAsset = (latest.assets || []).find((a) => a.name.endsWith('.exe') && !a.name.endsWith('.blockmap'));
                  const zipAsset = (latest.assets || []).find((a) => a.name.endsWith('.zip'));

                  if (exeAsset) {
                    const currentPub = updatedReleases[p.id]?.publishedAt ? new Date(updatedReleases[p.id].publishedAt) : new Date(0);
                    const thisPub = new Date(latest.published_at || 0);

                    if (!updatedReleases[p.id] || thisPub >= currentPub) {
                      updatedReleases[p.id] = {
                        tag: latest.tag_name,
                        version: latest.tag_name ? latest.tag_name.replace(/^v/, '') : '',
                        name: latest.name || latest.tag_name,
                        publishedAt: latest.published_at,
                        exeUrl: exeAsset.browser_download_url,
                        zipUrl: zipAsset ? zipAsset.browser_download_url : null,
                        htmlUrl: latest.html_url
                      };
                      releasesChanged = true;
                    }
                  }
                }

                for (const rel of rels) {
                  if (Array.isArray(rel.assets)) {
                    for (const asset of rel.assets) {
                      total += asset.download_count || 0;
                    }
                  }
                }
              }
            }
          } catch (err) {}
        }
        if (total > 0 && total !== updatedCounts[p.id]) {
          updatedCounts[p.id] = total;
          countsChanged = true;
        }
      })
    );

    PROJECT_DOWNLOADS = updatedCounts;
    PROJECT_RELEASES = updatedReleases;
    localStorage.setItem(
      GH_DOWNLOADS_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data: PROJECT_DOWNLOADS })
    );
    localStorage.setItem(
      GH_RELEASES_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data: PROJECT_RELEASES })
    );
    if (countsChanged) {
      updateAllCounters();
    }
    if (releasesChanged) {
      applyProjectReleases();
    }
  } catch (e) {}
}

/* ============================================================
   Theme Switcher
   ============================================================ */
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const theme = saved || 'light';
  applyTheme(theme, false);
  $('#theme-toggle')?.addEventListener('click', () => {
    const next =
      document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
    localStorage.setItem(THEME_KEY, next);
  });
}

function applyTheme(theme, animate = false) {
  const root = document.documentElement;
  if (animate && !prefersReducedMotion()) {
    root.classList.add('theme-animating');
    window.setTimeout(() => root.classList.remove('theme-animating'), 480);
  }
  if (theme === 'light') root.setAttribute('data-theme', 'light');
  else root.removeAttribute('data-theme');
  const icon = $('#theme-toggle i');
  if (icon) icon.className = theme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'light' ? '#f8fafc' : '#030712';
}

/* ============================================================
   Intro Overlay Loader
   ============================================================ */
function initIntro() {
  const overlay = $('#intro-overlay');
  if (!overlay) return;
  const fill = $('#intro-fill');
  const skip = $('#intro-skip');
  const reduce = prefersReducedMotion();
  const seen = sessionStorage.getItem('levtov_intro_seen');

  const exit = () => {
    if (overlay.classList.contains('exit') || overlay.classList.contains('gone')) return;
    overlay.classList.add('exit');
    sessionStorage.setItem('levtov_intro_seen', '1');
    const done = () => {
      overlay.classList.add('gone');
      document.dispatchEvent(new CustomEvent('intro:done'));
      startCountUpStats();
    };
    if (reduce) {
      done();
      return;
    }
    setTimeout(done, 700);
  };

  skip?.addEventListener('click', exit);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('.intro-mark')) exit();
  });

  if (seen || reduce) {
    overlay.classList.add('gone');
    document.dispatchEvent(new CustomEvent('intro:done'));
    startCountUpStats();
    return;
  }

  let p = 0;
  const timer = setInterval(() => {
    p += 5;
    if (fill) fill.style.width = `${Math.min(p, 100)}%`;
    if (p >= 100) {
      clearInterval(timer);
      setTimeout(exit, 160);
    }
  }, 26);
}

/* ============================================================
   Scroll Progress Bar
   ============================================================ */
function initScrollProgress() {
  const bar = $('#scroll-progress-bar');
  const wrap = $('#scroll-progress');
  if (!bar || !wrap) return;

  let ticking = false;
  const update = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    bar.style.width = `${pct}%`;
    wrap.setAttribute('aria-valuenow', String(Math.round(pct)));
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );
  update();
}

/* ============================================================
   Navigation & Mobile Menu
   ============================================================ */
function initNav() {
  const nav = $('#navbar');
  const toggle = $('#menu-toggle');
  const links = $('#nav-links');
  const hero = $('#hero');

  const onScroll = () => {
    const threshold = hero ? Math.max(48, hero.offsetHeight * 0.55) : 80;
    nav?.classList.toggle('scrolled', window.scrollY > threshold);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle?.addEventListener('click', () => {
    const open = links?.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    const icon = toggle.querySelector('i');
    if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  });

  links?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
      const icon = toggle?.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-bars';
    });
  });
}

/* ============================================================
   Parallax Ambient Glows
   ============================================================ */
function initParallax() {
  if (prefersReducedMotion()) return;
  const glows = $$('.glow[data-parallax]');
  if (!glows.length) return;

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    glows.forEach((el) => {
      const rate = parseFloat(el.dataset.parallax || '0');
      el.style.transform = `translate3d(0, ${y * rate}px, 0)`;
    });
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScroll);
    },
    { passive: true }
  );
}

/* ============================================================
   Scroll Reveals
   ============================================================ */
function initReveal() {
  if (prefersReducedMotion()) {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );

  $$('[data-reveal]').forEach((el) => observer.observe(el));
}

/* ============================================================
   Pointer Glow on Hero & Cards
   ============================================================ */
function initPointerPolish() {
  if (prefersReducedMotion() || !finePointer()) return;

  const hero = $('#hero');
  const spotlight = $('#hero-spotlight');
  hero?.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (spotlight) {
      spotlight.style.opacity = '1';
      spotlight.style.transform = `translate3d(${x - 220}px, ${y - 220}px, 0)`;
    }
  });
  hero?.addEventListener('pointerleave', () => {
    if (spotlight) spotlight.style.opacity = '0';
  });
}

/* ============================================================
   Stats Count-Up Animation
   ============================================================ */
let statsStarted = false;
function startCountUpStats() {
  if (statsStarted) return;
  statsStarted = true;

  const targets = $$('.stat-num[data-count]');
  targets.forEach((el) => {
    const end = parseInt(el.dataset.count || '0', 10);
    if (prefersReducedMotion() || !end) {
      el.textContent = String(end);
      return;
    }
    const duration = 1200;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(ease * end));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(end);
    };
    requestAnimationFrame(tick);
  });
}

function initStats() {
  $$('.stat-num[data-count]').forEach((el) => {
    el.textContent = el.dataset.count || '0';
  });
}

/* ============================================================
   Portfolio: Filtering, Search, & Card Rendering
   ============================================================ */
let activeCategory = 'all';
let searchQuery = '';

function renderFilters() {
  const container = $('#filters');
  if (!container) return;
  container.innerHTML = categories
    .map(
      (c) => `
    <button type="button" class="filter-btn ${c.id === activeCategory ? 'active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${c.id === activeCategory}">
      <i class="${c.icon}" aria-hidden="true"></i>
      <span>${c.label}</span>
    </button>`
    )
    .join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    $$('.filter-btn', container).forEach((b) => {
      const on = b.dataset.cat === activeCategory;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderCards(true);
  });
}

function filterProjects() {
  const q = searchQuery.trim().toLowerCase();
  return projects.filter((p) => {
    const matchCat = activeCategory === 'all' || p.category === activeCategory;
    if (!matchCat) return false;
    if (!q) return true;
    const haystack = `${p.title} ${p.subtitle} ${p.description} ${CAT_LABELS[p.category] || ''}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderCards(isUserFilter = false) {
  const root = $('#bento');
  const empty = $('#empty-state');
  if (!root) return;

  const list = filterProjects();
  if (!list.length) {
    root.innerHTML = '';
    if (empty) empty.hidden = false;
    return;
  }
  if (empty) empty.hidden = true;

  const doStagger = isUserFilter && !prefersReducedMotion();

  const adPositions = new Map([
    [3, 'sidebar'],
    [11, 'sidebar'],
    [19, 'sidebar']
  ]);

  const cardsHtml = [];
  list.forEach((p, idx) => {
    cardsHtml.push(`
    <article class="project-card accent-${p.colorClass || 'bl'} scroll-reveal ${doStagger ? 'is-entering' : ''}" data-id="${p.id}" tabindex="0" role="button" aria-haspopup="dialog">
      <div class="card-head">
        <div class="card-icon" aria-hidden="true"><i class="${p.icon}"></i></div>
        <div class="card-badges-wrap" style="display:flex;align-items:center;gap:0.4rem;">
          ${p.price ? `<span class="card-price-badge"><i class="fa-solid fa-tag"></i> ${escapeHtml(p.price)}</span>` : ''}
          <span class="card-pill">${escapeHtml(CAT_LABELS[p.category] || p.category)}</span>
        </div>
      </div>
      <h3 class="card-title">${escapeHtml(p.title)}</h3>
      <p class="card-sub">${escapeHtml(p.subtitle)}</p>
      
      <div class="card-meta-bar">
        <div class="card-action-links">
          <a href="./p/${p.id}.html" class="card-page-link" title="לפרטים המלאים" aria-label="לפרטים מלאים אודות ${escapeHtml(p.title)}" onclick="event.stopPropagation();">
            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
          <div class="card-action-link">
            <span>לפרטים</span>
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </div>
        </div>
      </div>
    </article>`);

    if (adPositions.has(idx) && list.length > idx + 1) {
      const slot = adPositions.get(idx);
      cardsHtml.push(`
    <article class="project-card easyclick-ad-card scroll-reveal ${doStagger ? 'is-entering' : ''}" aria-label="פרסומת ממומנת">
      <div class="card-head easyclick-ad-head">
        <span class="card-pill easyclick-ad-pill"><i class="fa-solid fa-bullhorn" aria-hidden="true"></i> פרסום • EasyClick</span>
      </div>
      <div class="easyclick-ad-slot" data-ec-slot="${slot}"></div>
    </article>`);
    }
  });

  root.innerHTML = cardsHtml.join('');

  // Execute EasyClick embed scripts sequentially with unique cache-buster per slot
  const adSlots = $$('.easyclick-ad-slot[data-ec-slot]', root);
  adSlots.forEach((slotEl, i) => {
    const slotName = slotEl.dataset.ecSlot || 'sidebar';
    const cardEl = slotEl.closest('.easyclick-ad-card');

    window.setTimeout(() => {
      if (!slotEl.isConnected) return;
      const s = document.createElement('script');
      s.src = `https://easy-click.online/wp-content/plugins/easy-click/ads.js?ref=153&slot=${encodeURIComponent(slotName)}&_cb=${Date.now()}_${i}`;
      slotEl.appendChild(s);

      // Hide card cleanly if ad network returns empty or is blocked
      window.setTimeout(() => {
        if (!slotEl.isConnected || !cardEl) return;
        const hasAd = slotEl.querySelector('.ec-ad, img, iframe, a');
        if (!hasAd) {
          cardEl.style.display = 'none';
        }
      }, 4500);
    }, i * 350);
  });

  if (doStagger) {
    const cards = $$('.project-card.is-entering', root);
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${Math.min(i, 12) * 35}ms`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          card.classList.add('is-in', 'is-visible');
        });
      });
    });
    window.setTimeout(() => {
      cards.forEach((c) => {
        c.style.transitionDelay = '';
        c.classList.remove('is-entering', 'is-in');
      });
    }, 35 * Math.min(cards.length, 12) + 450);
  }

  observeCardReveals();
  bindCardPointerGlow(root);
}

let cardObserver = null;
function observeCardReveals() {
  if (prefersReducedMotion()) {
    $$('.project-card.scroll-reveal').forEach((c) => c.classList.add('is-visible'));
    return;
  }

  if (cardObserver) cardObserver.disconnect();

  cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          cardObserver.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.08
    }
  );

  $$('.project-card.scroll-reveal:not(.is-visible)').forEach((c) => {
    cardObserver.observe(c);
  });
}

function initScrollVelocity() {
  if (prefersReducedMotion()) return;

  const bento = $('#bento');
  if (!bento) return;

  let lastY = window.scrollY;
  let lastTime = performance.now();
  let currentVelocity = 0;
  let targetVelocity = 0;
  let isRunning = false;

  const render = () => {
    currentVelocity += (targetVelocity - currentVelocity) * 0.16;
    targetVelocity *= 0.8;

    const skew = Math.max(-3.2, Math.min(3.2, currentVelocity * 0.08));
    const scale = 1 - Math.min(0.02, Math.abs(currentVelocity) * 0.0004);

    bento.style.setProperty('--bento-skew', `${skew.toFixed(2)}deg`);
    bento.style.setProperty('--bento-scale', `${scale.toFixed(4)}`);

    if (Math.abs(currentVelocity) > 0.01 || Math.abs(targetVelocity) > 0.01) {
      requestAnimationFrame(render);
    } else {
      currentVelocity = 0;
      targetVelocity = 0;
      bento.style.setProperty('--bento-skew', '0deg');
      bento.style.setProperty('--bento-scale', '1');
      isRunning = false;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const deltaY = window.scrollY - lastY;
      lastY = window.scrollY;
      lastTime = now;

      const speed = (deltaY / dt) * 16.6;
      targetVelocity = Math.max(-40, Math.min(40, speed));

      if (!isRunning) {
        isRunning = true;
        requestAnimationFrame(render);
      }
    },
    { passive: true }
  );
}

function bindCardPointerGlow(root) {
  if (prefersReducedMotion() || !finePointer()) return;
  root.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initPortfolio() {
  renderFilters();
  renderCards(false);

  $('#bento')?.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('.card-like-btn');
    if (likeBtn) {
      e.stopPropagation();
      e.preventDefault();
      toggleLike(likeBtn.dataset.id);
      return;
    }
    const card = e.target.closest('[data-id]');
    if (card) openDrawer(card.dataset.id);
  });

  $('#bento')?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-id]');
    if (!card) return;
    e.preventDefault();
    openDrawer(card.dataset.id);
  });

  const search = $('#project-search');
  let t;
  search?.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      searchQuery = search.value;
      renderCards(true);
    }, 120);
  });
}

/* ============================================================
   Slide Drawer Modal
   ============================================================ */
function openDrawer(id) {
  const p = projects.find((x) => x.id === id);
  if (!p) return;
  activeProjectId = id;

  // רישום צפייה בסשן
  registerView(id);

  const drawer = $('#drawer');
  const backdrop = $('#drawer-backdrop');
  const iconWrap = $('#drawer-icon');
  iconWrap.className = `drawer-icon-wrap accent-${p.colorClass || 'bl'}`;
  iconWrap.innerHTML = `<i class="${p.icon}" aria-hidden="true"></i>`;
  $('#drawer-cat').innerHTML = `<span>${escapeHtml(CAT_LABELS[p.category] || p.category)}</span>${p.price ? ` <span class="drawer-price-tag"><i class="fa-solid fa-tag"></i> ${escapeHtml(p.price)}</span>` : ''}`;
  $('#drawer-title').textContent = p.title;
  $('#drawer-sub').textContent = p.subtitle;
  $('#drawer-desc').textContent = p.description;
  $('#drawer-guide').innerHTML = p.guide || '';

  const alertEl = $('#drawer-alert');
  if (p.alert?.text) {
    alertEl.hidden = false;
    alertEl.className = `drawer-alert ${p.alert.type || 'warning'}`;
    alertEl.innerHTML = p.alert.text;
  } else {
    alertEl.hidden = true;
    alertEl.innerHTML = '';
  }

  renderDrawerLinks(p);

  updateDrawerStats(id);

  drawer.hidden = false;
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    drawer.classList.add('open');
    backdrop.classList.add('show');
  });
  document.body.classList.add('drawer-open');
  $('#drawer-close')?.focus();
}

function escapeAttr(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function closeDrawer() {
  const drawer = $('#drawer');
  const backdrop = $('#drawer-backdrop');
  drawer?.classList.remove('open');
  backdrop?.classList.remove('show');
  document.body.classList.remove('drawer-open');
  setTimeout(() => {
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
  }, 400);
  activeProjectId = null;
}

function initDrawer() {
  $('#drawer-close')?.addEventListener('click', closeDrawer);
  $('#drawer-backdrop')?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#drawer')?.hidden) closeDrawer();
  });

  $('#like-btn')?.addEventListener('click', () => {
    if (!activeProjectId) return;
    toggleLike(activeProjectId);
  });
}

/* ============================================================
   Contact Form UX
   ============================================================ */
function initContact() {
  const form = $('#contact-form');
  form?.addEventListener('submit', () => {
    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = 'שולח... <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>';
    }
  });
}

/* ============================================================
   Google Group Updates Popup
   ============================================================ */
function initGroupPopup() {
  const POPUP_STORAGE_KEY = 'levtov_group_popup_dismissed_until';
  const popup = $('#group-popup');
  if (!popup) return;

  const dismissedUntil = localStorage.getItem(POPUP_STORAGE_KEY);
  const now = Date.now();

  // אם המשתמש סגר בשבוע האחרון, לא נציג שוב
  if (dismissedUntil && now < parseInt(dismissedUntil, 10)) {
    return;
  }

  // הצגה לאחר 4.5 שניות של גלישה בעמוד
  setTimeout(() => {
    popup.hidden = false;
  }, 4500);

  // כפתור סגירה
  $('#group-popup-close')?.addEventListener('click', () => {
    popup.style.opacity = '0';
    popup.style.transform = 'translateY(24px)';
    setTimeout(() => {
      popup.hidden = true;
    }, 400);

    // נזכור לא להציג שוב למשך 7 ימים
    const nextWeek = Date.now() + 7 * 24 * 60 * 60 * 1000;
    try {
      localStorage.setItem(POPUP_STORAGE_KEY, nextWeek.toString());
    } catch {}
  });
}

/* ============================================================
   Initialization Boot
   ============================================================ */

/* ============================================================
   Affiliate / Referral Link Clicks Tracking (GA4)
   ============================================================ */
function initAffiliateTracking() {
  const container = document.querySelector('.footer-affiliates');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.href;
    const affiliate = link.getAttribute('data-affiliate') || 
      (href.includes('sumit.co.il') ? 'sumit' : 
       href.includes('cashback.co.il') ? 'cashback' : 
       href.includes('prog.co.il') ? 'prog' : 
       href.includes('lovable.dev') ? 'lovable' : 
       href.includes('base44.com') ? 'base44' : 
       href.includes('freebuff.com') ? 'freebuff' : 'referral');

    const name = link.getAttribute('data-affiliate-name') ||
      (affiliate === 'sumit' ? 'סאמיט (Sumit)' :
       affiliate === 'cashback' ? 'קאשבק (Cashback)' :
       affiliate === 'prog' ? 'אינדקס העסקים בפרוג' : 
       affiliate === 'lovable' ? 'Lovable (בניית אתרים ב-AI)' : 
       affiliate === 'base44' ? 'Base44 (פיתוח מערכות ב-AI)' : 
       affiliate === 'freebuff' ? 'Freebuff (סוכן קוד חינמי)' : 'קישור הפניה');

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_click', {
        event_category: 'affiliate_referral',
        event_label: name,
        affiliate_name: affiliate,
        link_url: href,
        outbound: true
      });
      // Also send recommended select_content event
      window.gtag('event', 'select_content', {
        content_type: 'affiliate_link',
        item_id: affiliate
      });
    }
  });
}

initAffiliateTracking();
initTheme();
// disabled for clean mode: initIntro();
// disabled for clean mode: initScrollProgress();
initNav();
// disabled for clean mode: initParallax();
// disabled for clean mode: initReveal();
// disabled for clean mode: initPointerPolish();
initStats();
initPortfolio();
initDrawer();
// disabled for clean mode: initScrollVelocity();
initContact();
initConsentBanner();
loadCounts();
loadGitHubDownloads();
recordHomeVisit();
// disabled for clean mode: initGroupPopup();


/* ============================================================
   AliExpress Deals Sidebar Widget
   ============================================================ */
function initAliExpressBanner() {
  const card = document.getElementById('ali-deals-card');
  if (!card) return;

  const imgEl = document.getElementById('ali-img');
  const discountEl = document.getElementById('ali-discount');
  const titleEl = document.getElementById('ali-deal-title');
  const descEl = document.getElementById('ali-deal-desc');
  const priceEl = document.getElementById('ali-price');
  const origPriceEl = document.getElementById('ali-orig-price');
  const ratingEl = document.getElementById('ali-rating');
  const salesEl = document.getElementById('ali-sales');
  const linkEl = document.getElementById('ali-cta-link');
  const dotsWrap = document.getElementById('ali-dots-wrap');
  const prevBtn = document.getElementById('ali-prev-btn');
  const nextBtn = document.getElementById('ali-next-btn');
  const imgPrevBtn = document.getElementById('ali-img-prev');
  const imgNextBtn = document.getElementById('ali-img-next');
  const imgCounterEl = document.getElementById('ali-img-counter');

  let deals = [];
  let currentIndex = 0;
  let currentImages = [];
  let currentImgIndex = 0;
  let timer = null;

  function renderProductImage(imgIdx, animate = true) {
    if (!imgEl || !currentImages.length) return;
    currentImgIndex = ((imgIdx % currentImages.length) + currentImages.length) % currentImages.length;
    const src = currentImages[currentImgIndex];

    if (animate) {
      imgEl.style.opacity = '0.3';
      setTimeout(() => {
        imgEl.src = src;
        imgEl.style.opacity = '1';
      }, 120);
    } else {
      imgEl.src = src;
    }

    const hasMultiple = currentImages.length > 1;
    if (imgPrevBtn) imgPrevBtn.hidden = !hasMultiple;
    if (imgNextBtn) imgNextBtn.hidden = !hasMultiple;
    if (imgCounterEl) {
      imgCounterEl.hidden = !hasMultiple;
      imgCounterEl.textContent = `${currentImgIndex + 1} / ${currentImages.length}`;
    }
  }

  function renderDeal(idx, animate = true) {
    if (!deals.length) return;
    const deal = deals[idx];
    if (!deal) return;

    currentImages = Array.isArray(deal.images) && deal.images.length
      ? deal.images
      : [deal.media_url || deal.image || ''].filter(Boolean);
    currentImgIndex = 0;

    if (imgEl) {
      imgEl.alt = deal.title || 'דיל מאליאקספרס';
      renderProductImage(0, animate);
    }

    if (discountEl) {
      const dClean = String(deal.discount || '').replace('-', '').trim();
      discountEl.textContent = dClean ? (dClean.includes('%') ? `-${dClean}` : `-${dClean}%`) : 'מבצע';
    }
    if (titleEl) titleEl.textContent = deal.title || '';
    if (descEl) descEl.textContent = deal.description || '';
    if (priceEl) priceEl.textContent = `₪${deal.target_sale_price || deal.price || ''}`;
    if (origPriceEl) {
      if (deal.target_original_price && Number(deal.target_original_price) > Number(deal.target_sale_price)) {
        origPriceEl.textContent = `₪${deal.target_original_price}`;
        origPriceEl.hidden = false;
      } else {
        origPriceEl.hidden = true;
      }
    }
    if (ratingEl) ratingEl.innerHTML = `<i class="fa-solid fa-star"></i> ${deal.evaluate_rate || '4.8'}`;
    if (salesEl) salesEl.textContent = deal.lastest_volume ? `${Number(deal.lastest_volume).toLocaleString()}+ הזמנות` : 'רב מכר';
    if (linkEl) linkEl.href = deal.promotion_link || deal.url || '#';

    if (dotsWrap) {
      const dots = dotsWrap.querySelectorAll('.ali-dot');
      dots.forEach((dot, dIdx) => {
        dot.classList.toggle('active', dIdx === idx);
        dot.setAttribute('aria-selected', dIdx === idx ? 'true' : 'false');
      });
    }
  }

  function nextDeal() {
    if (!deals.length) return;
    currentIndex = (currentIndex + 1) % deals.length;
    renderDeal(currentIndex);
  }

  function prevDeal() {
    if (!deals.length) return;
    currentIndex = (currentIndex - 1 + deals.length) % deals.length;
    renderDeal(currentIndex);
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(nextDeal, 7500);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevDeal();
      startTimer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextDeal();
      startTimer();
    });
  }

  if (imgPrevBtn) {
    imgPrevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      renderProductImage(currentImgIndex - 1);
      startTimer();
    });
  }

  if (imgNextBtn) {
    imgNextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      renderProductImage(currentImgIndex + 1);
      startTimer();
    });
  }

  card.addEventListener('mouseenter', stopTimer);
  card.addEventListener('mouseleave', startTimer);
  card.addEventListener('touchstart', stopTimer, { passive: true });
  card.addEventListener('touchend', startTimer, { passive: true });

  fetch('./src/data/aliexpress_deals.json')
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        deals = data;
        if (dotsWrap) {
          dotsWrap.innerHTML = deals
            .map(
              (_, i) =>
                `<button type="button" class="ali-dot ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="מעבר למוצר ${i + 1}" role="tab"></button>`
            )
            .join('');
          dotsWrap.addEventListener('click', (e) => {
            const dot = e.target.closest('.ali-dot');
            if (!dot) return;
            const idx = Number(dot.dataset.idx);
            if (!Number.isNaN(idx)) {
              currentIndex = idx;
              renderDeal(currentIndex);
              startTimer();
            }
          });
        }
        renderDeal(0, false);
        startTimer();
      }
    })
    .catch((err) => {
      console.log('[AliExpress Banner] Using fallback embedded deal:', err.message);
    });
}

initAliExpressBanner();
