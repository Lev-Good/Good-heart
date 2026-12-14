import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects } from '../src/data/projects.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const sitemapPath = path.join(rootDir, 'sitemap.xml');
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: 'https://digital.levtov.uk/', changefreq: 'daily', priority: '1.0', lastmod: today },
  { loc: 'https://digital.levtov.uk/software.html', changefreq: 'weekly', priority: '0.95', lastmod: today },
  { loc: 'https://digital.levtov.uk/about.html', changefreq: 'monthly', priority: '0.85', lastmod: today },
  { loc: 'https://digital.levtov.uk/work-clock.html', changefreq: 'monthly', priority: '0.85', lastmod: today },
  { loc: 'https://digital.levtov.uk/taharah/', changefreq: 'weekly', priority: '0.85', lastmod: today },
  { loc: 'https://digital.levtov.uk/privacy.html', changefreq: 'yearly', priority: '0.4', lastmod: today },
  { loc: 'https://digital.levtov.uk/work-clock-privacy.html', changefreq: 'yearly', priority: '0.3', lastmod: today },
  { loc: 'https://digital.levtov.uk/work-clock-terms.html', changefreq: 'yearly', priority: '0.3', lastmod: today },
  { loc: 'https://digital.levtov.uk/taharah/privacy.html', changefreq: 'yearly', priority: '0.3', lastmod: today },
  { loc: 'https://digital.levtov.uk/taharah/terms.html', changefreq: 'yearly', priority: '0.3', lastmod: today }
];

// Add all static blog post pages (/blog/*.html)
const blogDir = path.join(rootDir, 'blog');
if (fs.existsSync(blogDir)) {
  fs.readdirSync(blogDir)
    .filter((f) => f.endsWith('.html'))
    .forEach((f) => {
      urls.push({
        loc: `https://digital.levtov.uk/blog/${encodeURIComponent(f)}`,
        changefreq: 'weekly',
        priority: '0.9',
        lastmod: today
      });
    });
}

// Add all individual project landing pages
projects.forEach((p) => {
  urls.push({
    loc: `https://digital.levtov.uk/p/${p.id}.html`,
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: today
  });
});

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(sitemapPath, sitemapContent, 'utf8');
console.log(`Updated sitemap.xml with ${urls.length} URLs (including software.html, blog posts, and lastmod)!`);
