/**
 * מזריק את כל כרטיסי התוכנות וכפתורי הקטגוריות כ-HTML סטטי ישירות לתוך software.html,
 * כולל כל נתוני הסינון/חיפוש/מיון כ-data-attributes על הכרטיסים,
 * כך שהדף עובד במלואו גם אם projects.js נחסם (למשל בנטפרי), וגם ל-SEO.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects, categories } from '../src/data/projects.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const swHtmlPath = path.join(rootDir, 'software.html');
const dlPath = path.join(rootDir, 'src', 'data', 'github_downloads.json');

let downloadsMap = {};
try {
  const raw = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
  downloadsMap = raw.projects || raw || {};
} catch {
  // ignore
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const stripTags = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const PLATFORM_MAP = {
  desktop: { icon: 'fa-brands fa-windows', label: 'תוכנת מחשב' },
  ext: { icon: 'fa-brands fa-chrome', label: 'תוסף דפדפן' },
  channels: { icon: 'fa-brands fa-chrome', label: 'תוסף ערוצים' },
  web: { icon: 'fa-solid fa-globe', label: 'כלי רשת' },
  auto: { icon: 'fa-solid fa-terminal', label: 'אוטומציה' },
  paid: { icon: 'fa-solid fa-gem', label: 'פרימיום' }
};

const pillsHtml =
  categories
    .map(
      (c, idx) =>
        `<button class="pill ${idx === 0 ? 'active' : ''}" data-cat="${esc(c.id)}"><i class="${esc(c.icon || 'fa-solid fa-cube')}" aria-hidden="true"></i><span>${esc(c.label)}</span></button>`
    )
    .join('') +
  `<button class="pill" data-cat="__saved__"><i class="fa-solid fa-bookmark" aria-hidden="true"></i><span>שמורים (<span id="sw-saved-count">0</span>)</span></button>`;

const cardsHtml = projects
  .map((p, idx) => {
    const iconClass = p.icon || 'fa-solid fa-cube';
    const colorClass = p.colorClass || 'bl';
    const dlCount = downloadsMap[p.id] || p.downloads || 0;
    const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;
    const plat = PLATFORM_MAP[p.category] || PLATFORM_MAP.web;
    const cats = [p.category, p.isPaid ? 'paid' : '', p.isChannelExt ? 'channels' : '']
      .filter(Boolean)
      .join(' ');
    const searchText = stripTags(`${p.title} ${p.subtitle} ${p.description}`).toLowerCase().slice(0, 700);

    return `
    <div class="software-card structural-card" data-id="${esc(p.id)}" data-cats="${esc(cats)}" data-title="${esc(p.title)}" data-dl="${Number(dlCount) || 0}" data-order="${idx}" data-search="${esc(searchText)}">
      <div class="sw-card-main">
        <div class="software-card-top">
          <div class="proj-icon-box ${esc(colorClass)}">
            <i class="${esc(iconClass)}" aria-hidden="true"></i>
          </div>
          <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap; justify-content:flex-end;">
            <span class="platform-badge"><i class="${plat.icon}"></i> ${plat.label}</span>
            ${dlCount > 0 ? `<span class="dl-badge"><i class="fa-solid fa-download"></i> ${dlCount.toLocaleString('he-IL')}</span>` : ''}
            <button type="button" class="bookmark-btn" data-bm-sw="${esc(p.id)}" title="שמור למועדפים" aria-label="שמור תוכנה">
              <i class="fa-regular fa-bookmark"></i>
            </button>
          </div>
        </div>
        <div>
          <h3 style="margin:0.85rem 0 0.35rem; font-family:var(--font-display); font-size:1.1rem; font-weight:800;">${esc(p.title)}</h3>
          <p style="margin:0; color:var(--text-muted); font-size:0.89rem; line-height:1.55;">${esc(p.subtitle || '')}</p>
        </div>
      </div>
      <div class="sw-card-actions" style="display:flex; gap:0.5rem; margin-top:0.4rem;">
        <a class="btn-primary" style="flex:1; font-size:0.85rem; padding:0.5rem 0.8rem;" href="./p/${esc(p.id)}.html">
          <i class="fa-solid fa-circle-info"></i> פרטים ומדריך
        </a>
        <a class="btn-secondary" style="font-size:0.85rem; padding:0.5rem 0.8rem;" href="${esc(primaryLink)}" target="_blank" rel="noopener" data-dl-project="${esc(p.id)}">
          <i class="fa-solid fa-download"></i> הורדה
        </a>
      </div>
    </div>`;
  })
  .join('\n');

let html = fs.readFileSync(swHtmlPath, 'utf8');

html = html.replace(
  /<div id="sw-category-pills" class="pills">[\s\S]*?<\/div>/,
  () => `<div id="sw-category-pills" class="pills">${pillsHtml}</div>`
);

html = html.replace(
  /<div id="software-grid" class="software-grid">[\s\S]*?<\/div>\s*(?=<div id="sw-sentinel")/,
  () => `<div id="software-grid" class="software-grid">\n${cardsHtml}\n      </div>\n      `
);

html = html.replace(/קטלוג מלא • \d+ פרויקטים/, `קטלוג מלא • ${projects.length} פרויקטים`);

fs.writeFileSync(swHtmlPath, html, 'utf8');
console.log(`Pre-rendered ${projects.length} software cards (with data-attributes) into software.html`);
