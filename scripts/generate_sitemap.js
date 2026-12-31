import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects } from '../src/data/projects.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const sitemapPath = path.join(rootDir, 'sitemap.xml');
/** דפים שמפנים לדף מלא יותר לא נכנסים למפה */
const SKIP = new Set(['work-clock']);

const urls = [
  { loc: 'https://digital.levtov.uk/' },
  { loc: 'https://digital.levtov.uk/software.html' },
  { loc: 'https://digital.levtov.uk/about.html' },
  { loc: 'https://digital.levtov.uk/work-clock.html' },
  { loc: 'https://digital.levtov.uk/mishnat/' },
  { loc: 'https://digital.levtov.uk/taharah/' },
  { loc: 'https://digital.levtov.uk/privacy.html' },
  { loc: 'https://digital.levtov.uk/work-clock-privacy.html' },
  { loc: 'https://digital.levtov.uk/work-clock-terms.html' },
  { loc: 'https://digital.levtov.uk/taharah/privacy.html' },
  { loc: 'https://digital.levtov.uk/taharah/terms.html' }
];

// Add all static blog post pages (/blog/*.html)
const blogDir = path.join(rootDir, 'blog');
if (fs.existsSync(blogDir)) {
  fs.readdirSync(blogDir)
    .filter((f) => f.endsWith('.html'))
    .forEach((f) => {
      urls.push({
        loc: `https://digital.levtov.uk/blog/${encodeURIComponent(f)}`
      });
    });
}

// Add all individual project landing pages
projects.filter((p) => !SKIP.has(p.id)).forEach((p) => {
  urls.push({
    loc: `https://digital.levtov.uk/p/${p.id}.html`
  });
});

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(sitemapPath, sitemapContent, 'utf8');
console.log(`Updated sitemap.xml with ${urls.length} URLs!`);
