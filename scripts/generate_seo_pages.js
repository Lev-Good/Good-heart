/** דף נפרד לכל כלי בתיקייה p/, מתוך src/data/projects.js */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects, topics } from '../src/data/projects.js';
import { installs } from '../src/data/installs.js';
import { SITE, typeOf, esc, mail, priceOf, short, page, item, crumbs, ad } from './layout.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'p');
fs.mkdirSync(out, { recursive: true });
let dl = { projects: {}, latestReleases: {} };
try { dl = { ...dl, ...JSON.parse(fs.readFileSync(path.join(root, 'src/data/github_downloads.json'), 'utf8')) }; } catch (e) { console.warn('אין נתוני הורדות:', e.message); }

/** כלים שיש להם דף מלא יותר באתר: גוגל יופנה אליו */
export const FULL_PAGE = { 'work-clock': SITE + 'work-clock.html' };
const PLATFORM = { desktop: 'Windows', ext: 'דפדפן', channels: 'דפדפן', web: 'אתר, בלי התקנה', auto: 'חשבון גוגל' };
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function links(p) {
  const rel = dl.latestReleases?.[p.id];
  return (p.links || []).map((l) => {
    let { url } = l, text = plain(l.text);
    const zip = url.endsWith('.zip');
    const exe = !zip && (url.endsWith('.exe') || url.includes('/releases/latest') || url.includes('/releases/download/'));
    if (rel?.version && ((exe && rel.exeUrl) || (zip && rel.zipUrl))) {
      url = exe ? rel.exeUrl : rel.zipUrl;
      text = text.replace(/v\d[\w.\-]*/, `v${rel.version}`);
    }
    if (!/^(https?:|mailto:|tel:|\/|\.\.\/)/.test(url)) url = '../' + url;
    return `<a class="btn${l.className === 'btn-primary' ? '' : ' gh'}" href="${esc(url)}"${url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;
  }).join('');
}

for (const p of projects) {
  const kind = typeOf(p), price = priceOf(p), n = dl.projects?.[p.id], ver = dl.latestReleases?.[p.id]?.version;
  const url = `${SITE}p/${p.id}.html`, topic = topics.find((t) => t.id === p.topic);
  const shot = p.image ? SITE + p.image : undefined;
  // בגוגל: התיאור, ואחריו סוג הכלי והמחיר, שאנשים מחפשים
  const tail = [typeOf(p), price === 'חינם' ? 'בחינם' : ''].filter(Boolean).join(', ');
  const desc = short(p.description, 155 - tail.length - 2) + (tail ? ' ' + tail + '.' : '');
  const amount = price === 'חינם' ? '0' : (price.match(/\d+/) || [])[0];
  const same = projects.filter((o) => o.id !== p.id && o.topic === p.topic), at = projects.filter((o) => o.topic === p.topic).indexOf(p);
  const related = [...same.slice(at), ...same.slice(0, at), ...projects.filter((o) => o.topic !== p.topic)].slice(0, 3);
  const facts = [['מחיר', price], ['קטגוריה', topics.find((t) => t.id === p.topic)?.label], kind && ['סוג', kind], (p.platform || PLATFORM[p.category]) && ['עובד על', p.platform || PLATFORM[p.category]], ver && ['גרסה', ver], installs[p.id] && ['התקנות בכרום', installs[p.id].toLocaleString('he-IL')], n > 0 && ['הורדות', Number(n).toLocaleString('he-IL')]].filter(Boolean);
  const body = `<div class="band cat" style="--b:${topic.color[0]}"><div class="w"><nav class="cr" aria-label="מיקום באתר"><a href="../index.html">דף הבית</a><span>›</span><a href="../software.html">קטלוג</a><span>›</span><a href="../software.html#${topic.id}">${esc(topic.label)}</a><span>›</span><span aria-current="page">${esc(p.title)}</span></nav>
<div><h1>${esc(p.title)}</h1><p>${esc(p.subtitle)}</p><div class="cta">${links(p)}</div></div><div class="ic" aria-hidden="true"><i class="${esc(p.icon)}"></i></div></div></div>
<div class="w two pj" style="--c:light-dark(${topic.color[0]},${topic.color[1]})"><div>${p.alert?.text ? `<div class="nt">${p.alert.text}</div>` : ''}${p.video ? `<video class="shot" controls muted loop playsinline preload="none" width="1280" height="720" poster="../${p.videoPoster}" aria-label="סרטון הדגמה קצר, בלי קול, של ${esc(p.title)}"><source src="../${p.video}" type="video/mp4"></video>` : ''}${p.image ? `<img class="shot" src="../${p.image}" alt="צילום מסך של ${esc(p.title)}" width="${p.imageSize?.[0] || 1600}" height="${p.imageSize?.[1] || 1040}">` : ''}<section class="box"><h2>מה זה עושה</h2><p>${esc(p.description)}</p>${p.enName ? `<p>במחשב ובאתרי ההורדה הכלי מופיע בשם <bdi>${esc(p.enName)}</bdi>.</p>` : ''}</section>${p.guide ? `<section class="box"><h2>איך משתמשים</h2><div class="gd">${p.guide}</div></section>` : ''}${p.extra ? `<section class="box">${p.extra}</section>` : ''}<section class="box"><h2>יש שאלה או תקלה?</h2><p>אפשר לכתוב לי ואעזור: <a style="color:var(--link)" href="${mail('שאלה על ' + p.title)}">mytovmail@gmail.com</a></p></section></div>
<dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd><bdi>${esc(b)}</bdi></dd></div>`).join('')}</dl></div>
${ad('header')}
<div class="rel"><section class="w"><h2>עוד כלים</h2><div class="ct">${related.map((r) => item(r, '')).join('')}</div></section></div>`;
  fs.writeFileSync(path.join(out, p.id + '.html'), page({
    title: `${p.title}: ${p.subtitle} | לב טוב דיגיטל`, desc, image: shot, path: `p/${p.id}.html`, base: '../', canonical: FULL_PAGE[p.id], icons: true, body,
    schema: [{
      '@type': p.category === 'web' ? 'WebApplication' : 'SoftwareApplication', name: p.title, description: p.description, url, ...(shot ? { screenshot: shot, image: shot } : {}), ...(p.enName ? { alternateName: p.enName } : {}),
      applicationCategory: p.category === 'ext' || p.category === 'channels' ? 'BrowserApplication' : 'UtilitiesApplication',
      operatingSystem: p.category === 'desktop' ? 'Windows' : 'Any', inLanguage: 'he',
      ...(amount ? { offers: { '@type': 'Offer', price: amount, priceCurrency: 'ILS' } } : {}),
      author: { '@type': 'Organization', name: 'לב טוב דיגיטל', url: SITE }
    }, crumbs([['דף הבית', SITE], ['קטלוג', SITE + 'software.html'], [topic.label, SITE + 'software.html#' + topic.id], [p.title, url]])]
  }), 'utf8');
}
console.log(`נוצרו ${projects.length} דפי כלים`);
