import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects, categories } from '../src/data/projects.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catLabels = Object.fromEntries(categories.map(c => [c.id, c.label]));

// Output directory
const outputDir = path.join(__dirname, '..', 'p');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Load pre-fetched GitHub downloads snapshot
const downloadsPath = path.join(__dirname, '..', 'src', 'data', 'github_downloads.json');
let downloadsData = { projects: {} };
if (fs.existsSync(downloadsPath)) {
  try {
    downloadsData = JSON.parse(fs.readFileSync(downloadsPath, 'utf8'));
  } catch (e) {
    console.warn('Could not parse github_downloads.json:', e);
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Generate an individual landing page for each project
projects.forEach((p, idx) => {
  const catLabel = catLabels[p.category] || p.category;
  const canonicalUrl = `https://digital.levtov.uk/p/${p.id}.html`;
  
  // Find related projects (from same category, or next/prev)
  const related = projects
    .filter(other => other.id !== p.id && (other.category === p.category || projects.length < 5))
    .slice(0, 3);
  if (related.length < 3) {
    const extra = projects.filter(other => other.id !== p.id && !related.includes(other)).slice(0, 3 - related.length);
    related.push(...extra);
  }

  // Schema Type
  let schemaType = 'SoftwareApplication';
  let appCategory = 'UtilitiesApplication';
  if (p.category === 'web') {
    schemaType = 'WebApplication';
    appCategory = 'WebApplication';
  } else if (p.category === 'ext' || p.category === 'channels') {
    schemaType = 'SoftwareApplication';
    appCategory = 'BrowserExtension';
  } else if (p.category === 'auto') {
    schemaType = 'SoftwareApplication';
    appCategory = 'BusinessApplication';
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    "name": p.title,
    "headline": `${p.title} — ${p.subtitle}`,
    "description": p.description,
    "applicationCategory": appCategory,
    "operatingSystem": p.category === 'desktop' ? 'Windows' : ((p.category === 'ext' || p.category === 'channels') ? 'Chrome, Edge, Brave' : 'Any'),
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "ILS"
    },
    "author": {
      "@type": "ProfessionalService",
      "name": "לב טוב דיגיטל",
      "url": "https://digital.levtov.uk/"
    },
    "inLanguage": "he"
  };

  // Render Action Links with latest release information
  const relInfo = (downloadsData.latestReleases && downloadsData.latestReleases[p.id]) || null;
  const projectLinks = (p.links || []).map(l => {
    let url = l.url;
    let text = l.text;
    const isExe = url.endsWith('.exe') || url.includes('/releases/latest') || (url.includes('/releases/download/') && !url.endsWith('.zip'));
    const isZip = url.endsWith('.zip');
    if (relInfo && relInfo.exeUrl && isExe) {
      url = relInfo.exeUrl;
      if (relInfo.version) {
        if (text.includes('(v')) {
          text = text.replace(/\(v[^)]+\)/, `(v${relInfo.version})`);
        } else {
          text = text.replace(/(הורדה[^(<]+)/, `$1(v${relInfo.version}) `);
        }
      }
    } else if (relInfo && relInfo.zipUrl && isZip) {
      url = relInfo.zipUrl;
      if (relInfo.version) {
        text = text.replace(/\(ZIP v[^)]+\)/i, `(ZIP v${relInfo.version})`);
      }
    }
    return { ...l, url, text };
  });

  const actionButtons = projectLinks.map(l => {
    const isPrimary = l.className === 'btn-primary';
    const btnCls = isPrimary ? 'lp-btn lp-btn-primary' : 'lp-btn lp-btn-secondary';
    const isExternal = /^https?:/i.test(l.url) || l.url.startsWith('mailto:');
    const target = isExternal && !l.url.startsWith('mailto:') ? ' target="_blank" rel="noopener noreferrer"' : '';
    let finalUrl = l.url;
    // Fix relative links like work-clock.html to ../work-clock.html
    if (!l.url.startsWith('http') && !l.url.startsWith('mailto:') && !l.url.startsWith('/') && !l.url.startsWith('../')) {
      finalUrl = `../${l.url}`;
    }
    return `<a href="${escapeAttr(finalUrl)}"${target} class="${btnCls}">${l.text}</a>`;
  }).join('\n            ');

  // Render Download Badge if project has GitHub releases
  const hasDl = Array.isArray(p.githubRepos) && p.githubRepos.length > 0;
  const initialDlCount = hasDl ? (downloadsData.projects[p.id] ?? '–') : null;
  const dlBadgeHtml = hasDl ? `
          <span class="lp-dl-badge" title="סך הורדות מ-GitHub Releases">
            <i class="fa-solid fa-download" aria-hidden="true"></i>
            <span><strong id="lp-dl-count">${initialDlCount}</strong> הורדות ב-GitHub</span>
          </span>` : '';

  // Render Alert if exists
  const alertHtml = p.alert?.text ? `
        <div class="lp-alert lp-alert-${escapeAttr(p.alert.type || 'warning')}">
          <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
          <div>${p.alert.text}</div>
        </div>` : '';

  // Render Guide if exists
  const guideHtml = p.guide ? `
        <section class="lp-section">
          <h2 class="lp-section-title"><i class="fa-solid fa-compass" aria-hidden="true"></i> מדריך שימוש והוראות הפעלה</h2>
          <div class="lp-guide-card">
            ${p.guide}
          </div>
        </section>` : '';

  // Related cards HTML
  const relatedCardsHtml = related.map(rel => `
          <a href="./${rel.id}.html" class="lp-related-card accent-${rel.colorClass || 'bl'}">
            <div class="lp-related-icon"><i class="${rel.icon}"></i></div>
            <div class="lp-related-info">
              <span class="lp-related-cat">${escapeHtml(catLabels[rel.category] || rel.category)}</span>
              <h4 class="lp-related-title">${escapeHtml(rel.title)}</h4>
              <p class="lp-related-sub">${escapeHtml(rel.subtitle)}</p>
            </div>
            <i class="fa-solid fa-arrow-left lp-related-arrow" aria-hidden="true"></i>
          </a>
  `).join('\n');

    // Live GitHub download & release updater for LP
  const lpLiveScript = hasDl ? `
  <script>
    (async function() {
      const dlCountEl = document.getElementById('lp-dl-count');
      const CACHE_KEY = 'levtov_gh_dl_${p.id}';
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.count !== undefined && dlCountEl) {
            dlCountEl.textContent = String(parsed.count);
          }
          if (parsed && (Date.now() - (parsed.time || 0) < 6 * 3600 * 1000)) return;
        }
      } catch(e) {}
      
      const repos = ${JSON.stringify(p.githubRepos)};
      let total = 0;
      let latestExe = null;
      let latestZip = null;
      let latestVer = null;
      let latestDate = 0;

      for (const r of repos) {
        try {
          const res = await fetch('https://api.github.com/repos/' + r + '/releases?per_page=100');
          if (res.ok) {
            const rels = await res.json();
            if (Array.isArray(rels)) {
              const published = rels.filter(x => !x.draft);
              if (published.length > 0) {
                const latest = published[0];
                const exeAsset = (latest.assets || []).find(a => a.name.endsWith('.exe') && !a.name.endsWith('.blockmap'));
                const zipAsset = (latest.assets || []).find(a => a.name.endsWith('.zip'));
                const pubTime = new Date(latest.published_at || 0).getTime();
                if (exeAsset && pubTime >= latestDate) {
                  latestDate = pubTime;
                  latestExe = exeAsset.browser_download_url;
                  latestZip = zipAsset ? zipAsset.browser_download_url : null;
                  latestVer = latest.tag_name ? latest.tag_name.replace(/^v/, '') : '';
                }
              }

              rels.forEach(rel => (rel.assets || []).forEach(a => total += (a.download_count || 0)));
            }
          }
        } catch(e) {}
      }

      if (dlCountEl && total > 0) {
        dlCountEl.textContent = String(total);
      }

      if (latestExe) {
        const btns = document.querySelectorAll('.lp-hero-actions a');
        btns.forEach(btn => {
          const href = btn.getAttribute('href') || '';
          const isExe = href.endsWith('.exe') || href.includes('/releases/latest') || (href.includes('/releases/download/') && !href.endsWith('.zip'));
          const isZip = href.endsWith('.zip');
          if (isExe && latestExe) {
            btn.href = latestExe;
            if (latestVer) {
              if (btn.innerHTML.includes('(v')) {
                btn.innerHTML = btn.innerHTML.replace(/\\(v[^)]+\\)/, '(v' + latestVer + ')');
              } else {
                btn.innerHTML = btn.innerHTML.replace(/(הורדה[^(<]+)/, '$1(v' + latestVer + ') ');
              }
            }
          } else if (isZip && latestZip) {
            btn.href = latestZip;
            if (latestVer && btn.innerHTML.includes('(ZIP v')) {
              btn.innerHTML = btn.innerHTML.replace(/\\(ZIP v[^)]+\\)/i, '(ZIP v' + latestVer + ')');
            }
          }
        });
      }

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ count: total, time: Date.now() }));
      } catch(e) {}
    })();
  </script>` : '';

  const pageHtml = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(p.title)} — ${escapeHtml(p.subtitle)} | לב טוב דיגיטל</title>
  
  <!-- SEO & Optimization Meta Tags -->
  <meta name="description" content="${escapeAttr(p.description)}" />
  <meta name="keywords" content="${escapeAttr(p.title)}, ${escapeAttr(catLabel)}, לב טוב דיגיטל, תוכנות חינם, כלים לציבור החרדי, טכנולוגיה עם נשמה" />
  <meta name="author" content="לב טוב דיגיטל" />
  <meta name="theme-color" content="#030712" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="icon" type="image/png" href="../favicon.png" />

  <!-- Open Graph / Social Media -->
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="he_IL" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:title" content="${escapeAttr(p.title)} — ${escapeAttr(p.subtitle)} | לב טוב דיגיטל" />
  <meta property="og:description" content="${escapeAttr(p.description)}" />
  <meta property="og:site_name" content="לב טוב דיגיטל" />
  <meta property="og:image" content="https://digital.levtov.uk/favicon.png" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeAttr(p.title)} — לב טוב דיגיטל" />
  <meta name="twitter:description" content="${escapeAttr(p.description)}" />
  <meta name="twitter:image" content="https://digital.levtov.uk/favicon.png" />

  <!-- JSON-LD Schema Markup -->
  <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
  </script>

  <!-- Breadcrumbs Schema -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "דף הבית",
        "item": "https://digital.levtov.uk/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "${escapeAttr(catLabel)}",
        "item": "https://digital.levtov.uk/#projects"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "${escapeAttr(p.title)}",
        "item": "${canonicalUrl}"
      }
    ]
  }
  </script>

  <!-- Fonts & Icons -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;600;700;800&family=Heebo:wght@500;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
  <link rel="stylesheet" href="../src/styles/main.css?v=2.5.0" />

  <!-- Google tag (gtag.js) / Google Analytics -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-EPXMHXC2SW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-EPXMHXC2SW');
  </script>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NCWH7BZB"></script>

  <style>
    /* Styling specific to landing page layout */
    .lp-wrap {
      max-width: 960px;
      margin: 0 auto;
      padding: 2.5rem 1.25rem 5rem;
      position: relative;
      z-index: 1;
    }
    .lp-breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: var(--tx-3);
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }
    .lp-breadcrumb a {
      color: var(--tx-2);
      transition: color 0.2s;
    }
    .lp-breadcrumb a:hover {
      color: var(--gold-bright);
    }
    .lp-hero-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border-strong);
      border-radius: calc(var(--radius) + 4px);
      padding: clamp(1.5rem, 4vw, 2.5rem);
      backdrop-filter: var(--glass);
      box-shadow: var(--shadow);
      position: relative;
      overflow: hidden;
      margin-bottom: 2rem;
    }
    .lp-hero-card::before {
      content: '';
      position: absolute;
      inset: 0 0 auto 0;
      height: 4px;
      background: var(--accent, var(--gold));
    }
    .lp-header-top {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .lp-icon-wrap {
      width: 64px;
      height: 64px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      font-size: 1.8rem;
      background: color-mix(in srgb, var(--accent, var(--gold)) 18%, transparent);
      color: var(--accent, var(--gold));
      border: 1px solid color-mix(in srgb, var(--accent, var(--gold)) 28%, transparent);
      flex-shrink: 0;
    }
    .lp-badge-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 0.35rem;
    }
    .lp-pill {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--tx-3);
      background: var(--border);
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
      display: inline-block;
    }
    .lp-price-tag {
      font-size: 0.82rem;
      font-weight: 800;
      color: #b45309;
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.35);
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    [data-theme="dark"] .lp-price-tag {
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.2);
      border-color: rgba(245, 158, 11, 0.4);
    }
    .lp-dl-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--tx-2);
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.25);
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
    }
    .lp-dl-badge i {
      color: var(--emerald);
    }
    .lp-title {
      font-family: var(--display);
      font-weight: 800;
      font-size: clamp(1.8rem, 4vw, 2.4rem);
      line-height: 1.2;
      color: var(--tx);
      margin: 0;
    }
    .lp-sub {
      font-size: 1.15rem;
      color: var(--gold-bright);
      font-weight: 600;
      margin-top: 0.35rem;
    }
    .lp-desc {
      font-size: 1.05rem;
      color: var(--tx-2);
      line-height: 1.75;
      margin: 1.5rem 0 2rem;
    }
    .lp-actions {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .lp-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      padding: 0.85rem 1.6rem;
      border-radius: 999px;
      font-weight: 700;
      font-size: 1rem;
      transition: transform 0.2s var(--ease), box-shadow 0.2s, background 0.2s, color 0.2s;
      text-decoration: none;
      cursor: pointer;
    }
    .lp-btn-primary {
      background: linear-gradient(135deg, var(--gold-bright), var(--gold));
      color: #111;
      box-shadow: 0 8px 24px var(--gold-glow);
    }
    .lp-btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 30px var(--gold-glow);
    }
    .lp-btn-secondary {
      background: var(--bg-elevated);
      border: 1px solid var(--border-strong);
      color: var(--tx);
    }
    .lp-btn-secondary:hover {
      transform: translateY(-2px);
      background: var(--bg-elevated-hover);
      border-color: var(--gold-bright);
      color: var(--gold-bright);
    }
    .lp-alert {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-radius: var(--radius-sm);
      margin-bottom: 2rem;
      font-size: 0.95rem;
      line-height: 1.6;
    }
    .lp-alert-warning {
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #fde68a;
    }
    .lp-alert-info {
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: #bae6fd;
    }
    .lp-section {
      margin-top: 2.5rem;
    }
    .lp-section-title {
      font-family: var(--display);
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--tx);
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin-bottom: 1.25rem;
    }
    .lp-section-title i {
      color: var(--gold-bright);
    }
    .lp-guide-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.75rem;
      color: var(--tx-2);
      font-size: 1rem;
      line-height: 1.8;
      backdrop-filter: var(--glass);
    }
    .lp-guide-card ul {
      list-style: disc;
      padding-right: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .lp-guide-card code {
      font-family: ui-monospace, monospace;
      font-size: 0.88em;
      direction: ltr;
      display: inline-block;
      background: var(--border);
      border-radius: 6px;
      padding: 0 0.4rem;
    }
    .lp-guide-card a {
      color: var(--gold-bright);
      text-decoration: underline;
    }
    .lp-related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1rem;
      margin-top: 1.25rem;
    }
    .lp-related-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      text-decoration: none;
      color: var(--tx);
      transition: transform 0.25s var(--ease), border-color 0.25s, box-shadow 0.25s;
    }
    .lp-related-card:hover {
      transform: translateY(-3px);
      border-color: var(--gold-bright);
      box-shadow: 0 10px 24px rgba(0,0,0,0.3);
    }
    .lp-related-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      font-size: 1.2rem;
      background: color-mix(in srgb, var(--accent, var(--gold)) 16%, transparent);
      color: var(--accent, var(--gold));
      flex-shrink: 0;
    }
    .lp-related-info {
      flex: 1;
      min-width: 0;
    }
    .lp-related-cat {
      font-size: 0.72rem;
      color: var(--tx-3);
      display: block;
      margin-bottom: 0.2rem;
    }
    .lp-related-title {
      font-family: var(--display);
      font-weight: 700;
      font-size: 1rem;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lp-related-sub {
      font-size: 0.82rem;
      color: var(--tx-3);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lp-related-arrow {
      color: var(--tx-3);
      font-size: 0.85rem;
      transition: transform 0.2s, color 0.2s;
    }
    .lp-related-card:hover .lp-related-arrow {
      transform: translateX(-4px);
      color: var(--gold-bright);
    }
    .lp-footer-cta {
      margin-top: 3.5rem;
      text-align: center;
      padding: 2.5rem 1.5rem;
      background: linear-gradient(180deg, rgba(217,119,6,0.08), rgba(99,102,241,0.05));
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .lp-footer-cta h3 {
      font-family: var(--display);
      font-size: 1.5rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
      color: var(--gold-bright);
    }
    .lp-footer-cta p {
      color: var(--tx-2);
      max-width: 540px;
      margin: 0 auto 1.5rem;
      font-size: 0.98rem;
    }
  </style>

  <script>
    const theme = localStorage.getItem('theme');
    if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
  </script>
</head>
<body class="accent-${p.colorClass || 'bl'}">

  <!-- Ambient Background Glows -->
  <div class="ambient" aria-hidden="true">
    <div class="glow glow-indigo"></div>
    <div class="glow glow-rose"></div>
    <div class="glow glow-gold"></div>
  </div>

  <!-- Navigation Bar -->
  <header id="navbar" class="navbar scrolled">
    <a class="logo" href="../index.html" aria-label="חזרה לדף הבית של לב טוב דיגיטל">
      <img src="../assets/logo.png" alt="" class="logo-img" aria-hidden="true" />
      <span>לב טוב דיגיטל</span>
    </a>
    <nav class="nav-links" id="nav-links" aria-label="ניווט ראשי">
      <a href="../index.html#projects">כל הפרויקטים</a>
      <a href="../index.html#pricing">מחירון</a>
      <a href="../index.html#contact">צור קשר</a>
    </nav>
    <div class="nav-actions">
      <button type="button" class="icon-btn" id="theme-toggle" aria-label="החלף מצב תצוגה" title="החלף מצב תצוגה">
        <i class="fa-solid fa-moon" aria-hidden="true"></i>
      </button>
      <a href="../index.html" class="nav-cta"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> לכל הפורטפוליו</a>
    </div>
  </header>

  <main class="lp-wrap" id="main-content">
    
    <!-- Breadcrumbs -->
    <nav class="lp-breadcrumb" aria-label="מיקום באתר">
      <a href="../index.html"><i class="fa-solid fa-house" aria-hidden="true"></i> דף הבית</a>
      <span><i class="fa-solid fa-angle-left" aria-hidden="true"></i></span>
      <a href="../index.html#projects">${escapeHtml(catLabel)}</a>
      <span><i class="fa-solid fa-angle-left" aria-hidden="true"></i></span>
      <span aria-current="page" style="color: var(--tx);">${escapeHtml(p.title)}</span>
    </nav>

    ${alertHtml}

    <!-- Hero Card -->
    <article class="lp-hero-card">
      <div class="lp-header-top">
        <div class="lp-icon-wrap" aria-hidden="true">
          <i class="${p.icon}"></i>
        </div>
        <div>
          <div class="lp-badge-row">
            ${p.price ? `<span class="lp-price-tag"><i class="fa-solid fa-tag"></i> ${escapeHtml(p.price)}</span>` : ''}
            <span class="lp-pill">${escapeHtml(catLabel)}</span>${dlBadgeHtml}
          </div>
          <h1 class="lp-title">${escapeHtml(p.title)}</h1>
          <div class="lp-sub">${escapeHtml(p.subtitle)}</div>
        </div>
      </div>

      <p class="lp-desc">${escapeHtml(p.description)}</p>

      <div class="lp-actions">
        ${actionButtons}
      </div>
    </article>

    ${guideHtml}

    <!-- Related Projects -->
    <section class="lp-section">
      <h3 class="lp-section-title"><i class="fa-solid fa-cubes" aria-hidden="true"></i> פרויקטים נוספים שעשויים לעניין אותך</h3>
      <div class="lp-related-grid">
        ${relatedCardsHtml}
      </div>
    </section>

    <!-- EasyClick Ads -->
    <div style="margin: 1.75rem 0; padding: 0.85rem; border-radius: 10px; border: 1px solid rgba(148,163,184,0.22); text-align: center;" aria-label="פרסומת EasyClick">
      <div style="font-size: 0.72rem; opacity: 0.65; margin-bottom: 0.45rem;"><i class="fa-solid fa-bullhorn" aria-hidden="true"></i> פרסום • EasyClick</div>
      <script defer src="https://easy-click.online/wp-content/plugins/easy-click/ads.js?ref=153&slot=header"></script>
    </div>

    <!-- Bottom CTA Banner -->
    <div class="lp-footer-cta">
      <h3>צריכים מערכת מותאמת אישית או כלי ייעודי?</h3>
      <p>ב"לב טוב דיגיטל" אנו מפתחים אתרים, תוכנות שולחן עבודה, תוספי כרום ואוטומציות מתקדמות המותאמות אישית לצרכים שלכם.</p>
      <a href="mailto:mytovmail@gmail.com?subject=פניה בנוגע לפרויקט ${encodeURIComponent(p.title)}" class="lp-btn lp-btn-primary">
        <i class="fa-regular fa-envelope" aria-hidden="true"></i> דברו איתי במייל
      </a>
    </div>

  </main>

  <footer class="footer" style="margin-top: 2rem;">
    <div class="footer-wrap">
      <p>© 2026 לב טוב דיגיטל — כל הזכויות שמורות. מערכות טכנולוגיות עם נשמה לציבור הירא לדבר ה'.</p>
      <div class="footer-links">
        <a href="../index.html">דף הבית</a>
        <a href="../privacy.html">מדיניות פרטיות</a>
        <a href="mailto:mytovmail@gmail.com">צור קשר</a>
        <span class="sep">•</span>
        <a href="https://mitmachim.top/user/%D7%9C%D7%91-%D7%98%D7%95%D7%91" target="_blank" rel="noopener noreferrer">מתמחים טופ</a>
        <a href="https://www.prog.co.il/members/%D7%9C%D7%91-%D7%98%D7%95%D7%91-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C.163749/" target="_blank" rel="noopener noreferrer">פרוג</a>
        <a href="https://tora-forum.co.il/members/%D7%9C%D7%91-%D7%98%D7%95%D7%91-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C.22183/" target="_blank" rel="noopener noreferrer">פורום לתורה</a>
      </div>
    </div>
  </footer>

  <script>
    // Theme toggle logic
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn?.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const newTheme = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      const icon = themeBtn.querySelector('i');
      if (icon) icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });
  </script>${lpLiveScript}
</body>
</html>
`;

  const targetPath = path.join(outputDir, `${p.id}.html`);
  fs.writeFileSync(targetPath, pageHtml, 'utf8');
  console.log(`Generated: p/${p.id}.html`);
});

console.log(`\nSuccessfully generated ${projects.length} SEO landing pages in /p directory!`);
