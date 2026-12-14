/**
 * מזריק את כל כרטיסי התוכנות וכפתורי הקטגוריות כ-HTML סטטי ישירות לתוך software.html
 * מבטיח תצוגה מיידית ב-0ms בכל דפדפן וסינון (כולל נטפרי) ו-SEO מושלם לגוגל!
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

const PLATFORM_MAP = {
  desktop: { icon: 'fa-brands fa-windows', label: 'תוכנת מחשב' },
  ext: { icon: 'fa-brands fa-chrome', label: 'תוסף דפדפן' },
  channels: { icon: 'fa-brands fa-chrome', label: 'תוסף ערוצים' },
  web: { icon: 'fa-solid fa-globe', label: 'כלי רשת' },
  auto: { icon: 'fa-solid fa-terminal', label: 'אוטומציה' },
  paid: { icon: 'fa-solid fa-gem', label: 'פרימיום' }
};

const pillsHtml = categories
  .map(
    (c, idx) =>
      `<button class="pill ${idx === 0 ? 'active' : ''}" data-cat="${c.id}"><i class="${c.icon || 'fa-solid fa-cube'}" aria-hidden="true"></i><span>${c.label}</span></button>`
  )
  .join('');

const cardsHtml = projects
  .map((p) => {
    const iconClass = p.icon || 'fa-solid fa-cube';
    const colorClass = p.colorClass || 'bl';
    const dlCount = downloadsMap[p.id] || p.downloads || 0;
    const primaryLink = p.links?.[0]?.url || `./p/${p.id}.html`;
    const plat = PLATFORM_MAP[p.category] || PLATFORM_MAP.web;

    return `
    <div class="software-card structural-card">
      <div class="sw-card-main">
        <div class="software-card-top">
          <div class="proj-icon-box ${colorClass}">
            <i class="${iconClass}" aria-hidden="true"></i>
          </div>
          <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap; justify-content:flex-end;">
            <span class="platform-badge"><i class="${plat.icon}"></i> ${plat.label}</span>
            ${dlCount > 0 ? `<span class="dl-badge"><i class="fa-solid fa-download"></i> ${dlCount.toLocaleString('he-IL')}</span>` : ''}
          </div>
        </div>
        <div>
          <h3 style="margin:0.85rem 0 0.35rem; font-family:var(--font-display); font-size:1.1rem; font-weight:800;">${p.title}</h3>
          <p style="margin:0; color:var(--text-muted); font-size:0.89rem; line-height:1.55;">${p.subtitle || ''}</p>
        </div>
      </div>
      <div class="sw-card-actions" style="display:flex; gap:0.5rem; margin-top:0.4rem;">
        <a class="btn-primary" style="flex:1; font-size:0.85rem; padding:0.5rem 0.8rem;" href="./p/${p.id}.html">
          <i class="fa-solid fa-circle-info"></i> פרטים ומדריך
        </a>
        <a class="btn-secondary" style="font-size:0.85rem; padding:0.5rem 0.8rem;" href="${primaryLink}" target="_blank" rel="noopener" data-dl-project="${p.id}">
          <i class="fa-solid fa-download"></i> הורדה
        </a>
      </div>
    </div>`;
  })
  .join('\n');

let html = fs.readFileSync(swHtmlPath, 'utf8');

html = html.replace(
  /<div id="sw-category-pills" class="pills">[\s\S]*?<\/div>/,
  `<div id="sw-category-pills" class="pills">${pillsHtml}</div>`
);

html = html.replace(
  /<div id="software-grid" class="software-grid">[\s\S]*?<\/div>\s*(?=<div id="sw-sentinel")/,
  `<div id="software-grid" class="software-grid">\n${cardsHtml}\n      </div>\n      `
);

fs.writeFileSync(swHtmlPath, html, 'utf8');
console.log(`Pre-rendered ${projects.length} software cards statically into software.html!`);
