/**
 * מחולל Pre-render לבלוג — לב טוב דיגיטל
 * 1. שולף פוסטים מפורסמים מ-Supabase (עם Fallback לפוסטים המקומיים)
 * 2. מייצר דף HTML סטטי מלא לכל פוסט ב-blog/[slug].html (SEO + נטפרי 100%)
 * 3. מזריק את הפוסט המובלט וכרטיסי הפוסטים כ-HTML סטטי ישירות לתוך index.html
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SITE_CONFIG, FALLBACK_POSTS } from '../src/js/supabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const blogDir = path.join(rootDir, 'blog');
const indexPath = path.join(rootDir, 'index.html');

if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const formatHebrewDate = (iso) => {
  try {
    return new Intl.DateTimeFormat('he-IL', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
  } catch {
    return '';
  }
};

async function loadPosts() {
  try {
    const res = await fetch(
      `${SITE_CONFIG.supabaseUrl}/rest/v1/posts?published=eq.true&order=created_at.desc&select=*`,
      {
        headers: {
          apikey: SITE_CONFIG.supabaseAnonKey,
          Authorization: `Bearer ${SITE_CONFIG.supabaseAnonKey}`
        }
      }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {
    // fallback
  }
  return FALLBACK_POSTS;
}

function buildStaticPostPage(post, allPosts) {
  const cover = (post.cover_image || './assets/blog/cover-welcome.svg').replace(/^\.\//, '../');
  const canonical = `https://digital.levtov.uk/blog/${encodeURIComponent(post.slug)}.html`;
  const ogImage = cover.startsWith('http') ? cover : `https://digital.levtov.uk/${cover.replace(/^\.\.\//, '')}`;
  const contentHtml = (post.content_html || '').replace(/href="\.\/software\.html"/g, 'href="../software.html"');

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const relatedHtml = related
    .map(
      (p) => `
      <a class="post-card structural-card" href="./${encodeURIComponent(p.slug)}.html">
        <div class="post-card-body">
          <div class="post-meta-row">
            <span class="category-badge">${esc(p.category || 'בלוג')}</span>
            <span>${formatHebrewDate(p.created_at)}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.excerpt || '')}</p>
        </div>
      </a>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="he" dir="rtl" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <script>
    (function() {
      try {
        var t = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
      } catch (e) {}
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(post.title)} — לב טוב דיגיטל</title>
  <meta name="description" content="${esc(post.excerpt || post.title)}" />
  <meta name="author" content="לב טוב דיגיטל" />
  <link rel="canonical" href="${canonical}" />
  <link rel="icon" type="image/png" href="../favicon.png" />

  <meta property="og:type" content="article" />
  <meta property="og:locale" content="he_IL" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${esc(post.title)}" />
  <meta property="og:description" content="${esc(post.excerpt || post.title)}" />
  <meta property="og:site_name" content="לב טוב דיגיטל" />
  <meta property="og:image" content="${ogImage}" />

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": ${JSON.stringify(post.title)},
    "description": ${JSON.stringify(post.excerpt || post.title)},
    "image": ${JSON.stringify(ogImage)},
    "datePublished": ${JSON.stringify(post.created_at)},
    "dateModified": ${JSON.stringify(post.updated_at || post.created_at)},
    "author": { "@type": "Organization", "name": "לב טוב דיגיטל", "url": "https://digital.levtov.uk/" },
    "publisher": { "@type": "Organization", "name": "לב טוב דיגיטל", "logo": { "@type": "ImageObject", "url": "https://digital.levtov.uk/assets/logo.png" } },
    "mainEntityOfPage": { "@type": "WebPage", "@id": ${JSON.stringify(canonical)} }
  }
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Heebo:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />

  <script async src="https://www.googletagmanager.com/gtag/js?id=G-EPXMHXC2SW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-EPXMHXC2SW');
  </script>

  <link rel="stylesheet" href="../src/styles/v3.css?v=5.5.0" />
</head>
<body>
  <header class="site-nav">
    <div class="nav-inner">
      <a class="brand" href="../index.html">
        <img src="../assets/logo-animated.gif" alt="לוגו לב טוב דיגיטל" class="brand-logo-gif" />
        <span class="brand-text-wrap">
          <span>לב טוב דיגיטל</span>
          <span class="brand-sub">בלוג אישי • פיתוח ותוכנות</span>
        </span>
      </a>
      <nav class="nav-links" aria-label="ניווט ראשי">
        <a class="nav-link active" href="../index.html"><i class="fa-solid fa-pen-nib"></i> בלוג</a>
        <a class="nav-link" href="../software.html"><i class="fa-solid fa-cubes"></i> תוכנות ופרויקטים</a>
        <a class="nav-link" href="../about.html"><i class="fa-solid fa-user"></i> אודות</a>
      </nav>
    </div>
  </header>

  <main class="page-main">
    <div class="container">
      <article class="article-wrap">
        <div class="post-top-bar">
          <a href="../index.html" class="btn-secondary"><i class="fa-solid fa-arrow-right"></i> חזרה לכל הפוסטים</a>
          <div class="post-breadcrumb">
            <a href="../index.html"><i class="fa-solid fa-house"></i> ראשי</a>
            <i class="fa-solid fa-angle-left"></i>
            <span>${esc(post.category || 'בלוג')}</span>
          </div>
        </div>

        <header class="article-header">
          <div class="post-meta-row">
            <span class="category-badge">${esc(post.category || 'בלוג')}</span>
            <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(post.created_at)}</span>
            <span><i class="fa-regular fa-clock"></i> ${post.reading_time || 3} דק׳ קריאה</span>
          </div>
          <h1>${esc(post.title)}</h1>
          ${post.excerpt ? `<p style="color:var(--text-muted); font-size:1.08rem; margin:0;">${esc(post.excerpt)}</p>` : ''}
        </header>

        ${post.cover_image ? `<img class="article-cover" src="${cover}" alt="${esc(post.title)}" />` : ''}

        <div class="article-content">
          ${contentHtml}
        </div>

        <div style="margin:2rem 0; padding:1rem; background:var(--surface-2); border:1px solid var(--border); border-radius:var(--radius-sm); display:flex; align-items:center; justify-content:space-between; gap:1rem; flex-wrap:wrap;">
          <span>רוצה להשאיר תגובה ציבורית, הודעה פרטית או לייק לפוסט?</span>
          <a class="btn-primary" href="../post.html?slug=${encodeURIComponent(post.slug)}"><i class="fa-solid fa-comments"></i> פתיחת אזור התגובות</a>
        </div>

        ${
          relatedHtml
            ? `<div style="margin-top:2rem;">
                <h3 style="margin:0 0 0.75rem; font-family:var(--font-display); font-size:1.15rem;"><i class="fa-solid fa-bookmark" style="color:var(--accent);"></i> פוסטים נוספים</h3>
                <div class="related-posts-grid">${relatedHtml}</div>
              </div>`
            : ''
        }
      </article>
    </div>
  </main>

  <footer class="site-footer">
    <div class="footer-bottom">
      <div class="container footer-inner">
        <div>© 2026 לב טוב דיגיטל — מערכות טכנולוגיות עם נשמה</div>
        <div class="footer-links">
          <a href="../index.html">בלוג</a>
          <a href="../software.html">תוכנות ופרויקטים</a>
          <a href="../about.html">אודות</a>
          <a href="../privacy.html">מדיניות פרטיות</a>
        </div>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

async function run() {
  const posts = await loadPosts();

  // 1. יצירת דפי HTML סטטיים לכל פוסט ב-blog/[slug].html
  for (const post of posts) {
    const outPath = path.join(blogDir, `${post.slug}.html`);
    fs.writeFileSync(outPath, buildStaticPostPage(post, posts), 'utf8');
    console.log(`Generated static blog post: blog/${post.slug}.html`);
  }

  // 2. הזרקת הפוסטים כ-HTML סטטי ישירות לתוך index.html (לנטפרי + SEO)
  const heroPost = posts.find((p) => p.featured) || posts[0];
  const restPosts = posts.filter((p) => p.slug !== heroPost.slug);

  const heroHtml = heroPost
    ? `
      <a class="hero-post-card structural-card" href="./blog/${encodeURIComponent(heroPost.slug)}.html">
        <div class="hero-post-media">
          <span class="featured-ribbon"><i class="fa-solid fa-thumbtack"></i> פוסט מובלט</span>
          <img src="${heroPost.cover_image || './assets/blog/cover-welcome.svg'}" alt="${esc(heroPost.title)}" fetchpriority="high" />
        </div>
        <div class="hero-post-body">
          <div class="post-meta-row">
            <span class="category-badge">${esc(heroPost.category || 'בלוג')}</span>
            <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(heroPost.created_at)}</span>
            <span><i class="fa-regular fa-clock"></i> ${heroPost.reading_time || 3} דק׳ קריאה</span>
          </div>
          <h2>${esc(heroPost.title)}</h2>
          <p>${esc(heroPost.excerpt || '')}</p>
          <div class="card-footer-meta">
            <span><i class="fa-regular fa-comments"></i> תגובות ודיון</span>
            <span class="read-more-cta">לקריאת הפוסט המלא <i class="fa-solid fa-arrow-left"></i></span>
          </div>
        </div>
      </a>`
    : '';

  const gridHtml = restPosts
    .map(
      (post) => `
      <article class="post-card structural-card">
        <a class="post-card-media" href="./blog/${encodeURIComponent(post.slug)}.html">
          <img src="${post.cover_image || './assets/blog/cover-ai.svg'}" alt="${esc(post.title)}" loading="lazy" decoding="async" />
        </a>
        <div class="post-card-body">
          <div class="post-meta-row">
            <span class="category-badge">${esc(post.category || 'בלוג')}</span>
            <span><i class="fa-regular fa-calendar"></i> ${formatHebrewDate(post.created_at)}</span>
          </div>
          <a href="./blog/${encodeURIComponent(post.slug)}.html">
            <h3>${esc(post.title)}</h3>
            <p>${esc(post.excerpt || '')}</p>
          </a>
          <div class="card-footer-meta" style="margin-top:auto;">
            <span><i class="fa-regular fa-clock"></i> ${post.reading_time || 3} דק׳ קריאה</span>
            <a class="read-more-cta" href="./blog/${encodeURIComponent(post.slug)}.html">קרא <i class="fa-solid fa-arrow-left"></i></a>
          </div>
        </div>
      </article>`
    )
    .join('\n');

  let indexHtml = fs.readFileSync(indexPath, 'utf8');
  indexHtml = indexHtml.replace(
    /<div id="hero-post-container">[\s\S]*?<\/div>\s*(?=<div id="posts-grid")/,
    () => `<div id="hero-post-container">${heroHtml}\n          </div>\n          `
  );
  indexHtml = indexHtml.replace(
    /<div id="posts-grid" class="posts-grid">[\s\S]*?<\/div>\s*(?=<div id="posts-sentinel")/,
    () => `<div id="posts-grid" class="posts-grid">${gridHtml}\n          </div>\n          `
  );

  fs.writeFileSync(indexPath, indexHtml, 'utf8');
  console.log(`Pre-rendered ${posts.length} blog posts statically into index.html!`);
}

run();
