/**
 * מחולל Pre-render לבלוג — לב טוב דיגיטל
 * 1. שולף פוסטים מפורסמים מ-Supabase (עם Fallback לפוסטים המקומיים)
 * 2. מייצר דף HTML סטטי מלא לכל פוסט ב-blog/[slug].html (SEO + נטפרי 100%)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SITE_CONFIG, FALLBACK_POSTS } from '../src/js/supabase.js';
import { tips } from '../src/data/tips.js';
import { SITE, esc, short, page } from './layout.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const blogDir = path.join(rootDir, 'blog');

if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });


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

function buildStaticPostPage(post) {
  const file = `blog/${post.slug}.html`;
  const html = (post.content_html || '').replace(/href="\.\//g, 'href="../');
  const desc = short(post.excerpt || post.title);
  return page({
    title: `${post.title} | לב טוב דיגיטל`, desc, path: file, base: '../', type: 'article',
    schema: [{ '@type': 'BlogPosting', headline: post.title, description: desc, datePublished: post.created_at, dateModified: post.updated_at || post.created_at, author: { '@type': 'Organization', name: 'לב טוב דיגיטל', url: SITE }, mainEntityOfPage: SITE + file }],
    body: `<div class="band"><div class="w"><nav class="cr" aria-label="מיקום באתר"><a href="../index.html">דף הבית</a><span>›</span><a href="../index.html#tips">מדריכים והמלצות</a></nav><div><h1>${esc(post.title)}</h1><p>${formatHebrewDate(post.created_at)}</p></div></div></div><section class="w"><article class="art">${html}</article></section>`
  });
}

async function run() {
  const posts = await loadPosts();
  for (const post of posts) {
    fs.writeFileSync(path.join(blogDir, `${post.slug}.html`), buildStaticPostPage(post), 'utf8');
    console.log(`blog/${post.slug}.html`);
  }
  // פוסטים חדשים מפאנל הניהול נכנסים לראש "מדריכים והמלצות" בדף הבית
  const fresh = posts.filter((p) => p.slug !== 'welcome-to-the-new-blog' && !tips.some((t) => t.url === `blog/${p.slug}.html`)).slice(0, 6);
  if (fresh.length) {
    const file = path.join(rootDir, 'index.html');
    const cards = fresh.map((p) => `<a href="blog/${encodeURIComponent(p.slug)}.html"><small>${esc(p.category || 'עדכון')}</small><h3>${esc(p.title)}</h3><p>${esc(short(p.excerpt, 110))}</p></a>`).join('');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('<div class="tp">', () => '<div class="tp">' + cards), 'utf8');
  }
}

run();
