/** מעטפת אחת לכל דפי האתר: ראש הדף, תפריט ותחתית. */
import { SITE_CONFIG } from '../src/js/supabase.js';
import { topics } from '../src/data/projects.js';
import { installs } from '../src/data/installs.js';
export const SITE = 'https://digital.levtov.uk/';
export const EMAIL = 'mytovmail@gmail.com';
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
export const KIND = { desktop: 'תוכנות למחשב', ext: 'תוספים', web: 'אתרים וכלים', auto: 'אוטומציות', channels: 'ערוצים', paid: 'בתשלום' };
export const priceOf = (p) => p.price || (p.category === 'paid' ? 'בתשלום' : 'חינם');
/** פרסומת EasyClick. slot: header / sidebar / story */
export const ad = (slot) => `<div class="ad" aria-label="פרסומת"><span>פרסום</span><script defer src="https://easy-click.online/wp-content/plugins/easy-click/ads.js?ref=153&slot=${slot}"></script></div>`;
/** תיאור קצר לגוגל, נחתך בסוף מילה */
export const short = (s, n = 155) => { s = String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

export function page({ title, desc, path, base = '', canonical, schema = [], icons = false, type = 'website', image, body }) {
  const url = canonical || SITE + path;
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="${base}favicon.png">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="he_IL">
<meta property="og:site_name" content="לב טוב דיגיטל">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${image || SITE + 'assets/og.png'}">
<meta name="twitter:card" content="summary_large_image">
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...s }).replace(/</g, '\\u003c')}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Assistant:wght@400;600;700&display=swap" rel="stylesheet">
${icons ? '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer">\n' : ''}<link rel="stylesheet" href="${base}src/styles/site.css?v=10">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EPXMHXC2SW"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-EPXMHXC2SW');</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NCWH7BZB"></script>
</head>
<body>
<header class="top"><div class="w"><a class="br" href="${base}index.html"><img alt="" width="58" height="46" src="${base}assets/logo.png">לב טוב דיגיטל</a><nav aria-label="ניווט ראשי"><a href="${base}index.html#services">שירותים</a><a href="${base}software.html">קטלוג</a><a href="${base}index.html#tips">מדריכים והמלצות</a><a href="#contact">יצירת קשר</a></nav></div></header>
<main>
${body}
</main>
<footer id="contact"><div class="w"><h2>ספר לי מה אתה צריך</h2><p>מספיקות שתי שורות. אחזור אליך עם הצעת מחיר.</p><div class="ctc"><form id="cf"><label for="cn">השם שלך</label><input id="cn" autocomplete="name" required><label for="ce">מייל לתשובה</label><input id="ce" type="email" dir="ltr" autocomplete="email" required><label for="cm">מה אתה צריך?</label><textarea id="cm" rows="4" required></textarea><button class="btn" type="submit">שליחת ההודעה</button><p id="cs" role="status"></p></form>
<div><p>מעדיף מייל רגיל?</p><a class="ml" href="${mail('פנייה מהאתר')}">${EMAIL}</a><button class="btn gh" id="cp" type="button">העתקת הכתובת</button></div></div>
<div class="end"><span>לב טוב דיגיטל, 2026</span><a href="${base}about.html">אודות</a><a href="${base}privacy.html">מדיניות פרטיות</a><a href="https://mitmachim.top/user/%D7%9C%D7%91-%D7%98%D7%95%D7%91" rel="noopener">מתמחים טופ</a><a href="https://www.prog.co.il/members/%D7%9C%D7%91-%D7%98%D7%95%D7%91-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C.163749/" rel="noopener">פרוג</a><a href="https://tora-forum.co.il/members/%D7%9C%D7%91-%D7%98%D7%95%D7%91-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C.22183/" rel="noopener">פורום לתורה</a></div></div></footer>
<script>addEventListener('load',()=>setTimeout(()=>document.querySelectorAll('.ad').forEach(a=>{if(!a.querySelector('img,iframe,video'))a.hidden=true}),6000))</script>
<script>{const $=i=>document.getElementById(i),cp=$('cp'),cs=$('cs'),cf=$('cf');cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('${EMAIL}');cp.textContent='הכתובת הועתקה'}catch{cp.textContent='לא הועתק, אפשר לסמן ידנית'}});
const key='${SITE_CONFIG.supabaseAnonKey}',send=(p,b,h)=>fetch('${SITE_CONFIG.supabaseUrl}/'+p,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',...h},body:JSON.stringify(b)});
cf.addEventListener('submit',async e=>{e.preventDefault();const b=cf.querySelector('button'),n=$('cn').value.trim(),m=$('ce').value.trim(),c=$('cm').value.trim();b.disabled=true;cs.textContent='שולח...';
const r=await Promise.allSettled([send('rest/v1/comments',{post_slug:'__contact__',author_name:n,author_email:m,content:c,is_private:true,is_author_reply:false,approved:true},{Prefer:'return=minimal'}).then(x=>x.ok),send('functions/v1/notify-private-comment',{postSlug:'__contact__',authorName:n,authorEmail:m,content:c}).then(async x=>x.ok&&(await x.json()).sent===true)]);
b.disabled=false;if(r.some(x=>x.value===true)){gtag('event','contact_form');cf.reset();cs.textContent='ההודעה נשלחה. אחזור אליך במייל.'}else cs.textContent='ההודעה לא נשלחה. אפשר לשלוח אותה במייל ל־${EMAIL}'})}</script>
<script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.href,id=(location.pathname.match(/\\/p\\/([\\w-]+)/)||[])[1]||'site';if(/\\/releases\\/|\\.(exe|msi|zip|apk)($|\\?)|chromewebstore\\.google/.test(h))gtag('event','software_download',{project_id:id,link_url:h});else if(h.startsWith('mailto:'))gtag('event','contact_mail',{project_id:id})})</script>
</body>
</html>
`;
}

/** סדר ההצגה בתוך כל קטגוריה: מי שמופיע כאן עולה ראשון */
const TOP = ['roshem', 'work-clock', 'koltype', 'masach-ivri', 'mishnat-yosef', 'email-designer', 'shomer', 'between-times', 'torah-ai', 'daily-tasks', 'channel-center', 'channel-center-desktop', 'drive'];
const rank = (p) => (TOP.indexOf(p.id) + 1 || (p.id === 'working-time' ? 100 : 99));
export const TYPE = { desktop: 'תוכנה למחשב', ext: 'תוסף', web: 'אתר', auto: 'אוטומציה', channels: 'תוסף', paid: '' };
export const typeOf = (p) => p.type || TYPE[p.category];
/** הקטלוג לפי קטגוריות, עם חיפוש וסינון. limit = להציג בהתחלה רק כמה כלים בכל קטגוריה */
export function catalog(projects, limit, downloads) {
  const groups = topics.map((t) => [t, projects.filter((p) => p.topic === t.id).sort((a, b) => rank(a) - rank(b))]);
  return `<div class="fl"><input id="q" type="search" placeholder="חיפוש בקטלוג" aria-label="חיפוש בקטלוג"><button type="button" aria-pressed="true" data-f="all">הכול</button>${topics.map((t) => `<button type="button" aria-pressed="false" data-f="${t.id}" style="--c:light-dark(${t.color[0]},${t.color[1]})"><i class="${t.icon}" aria-hidden="true"></i>${t.label}</button>`).join('')}${downloads ? '<select id="so" aria-label="מיון"><option value="">מיון: לפי קטגוריות</option><option value="d">הכי פופולריים</option><option value="a">לפי א־ב</option></select>' : ''}</div>
${groups.map(([t, list]) => `<div class="gr" data-t="${t.id}" style="--c:light-dark(${t.color[0]},${t.color[1]})"><h3><i class="${t.icon}" aria-hidden="true"></i>${t.label}</h3><p>${t.intro}</p><div class="ct">${list.map((p) => item(p, 'p/', downloads?.[p.id])).join('\n')}</div></div>`).join('\n')}
<div class="ct" id="flat" hidden></div>
<p id="none" hidden>לא נמצא כלי כזה. אפשר לנסות מילה אחרת, או לבקש ממני לבנות אותו.</p>
<button class="btn" id="more" type="button" hidden></button>
<script>{const $=i=>document.getElementById(i),q=$('q'),more=$('more'),none=$('none'),flat=$('flat'),so=$('so'),grs=[...document.querySelectorAll('.gr')],its=[...document.querySelectorAll('.gr .it')],home=new Map(its.map(a=>[a,a.parentNode])),bs=[...document.querySelectorAll('[data-f]')];let f='all',lim=${limit || 999};
const draw=()=>{const s=q.value.trim().toLowerCase(),v=so?so.value:'',n=s||f!=='all'||v?999:lim,hit=a=>(f==='all'||a.dataset.t===f)&&(a.textContent+' '+(a.dataset.q||'')).toLowerCase().includes(s);
const list=[...its];if(v==='d')list.sort((a,b)=>(b.dataset.d||0)-(a.dataset.d||0));if(v==='a')list.sort((a,b)=>a.firstChild.textContent.localeCompare(b.firstChild.textContent,'he'));list.forEach(a=>(v?flat:home.get(a)).append(a));
let total=0,cut=false;const seen={};its.forEach(a=>{const ok=hit(a);if(ok)total++;const k=a.dataset.t;seen[k]=(seen[k]||0)+(ok?1:0);a.hidden=!ok||seen[k]>n;if(ok&&a.hidden)cut=true});
flat.hidden=!v;grs.forEach(g=>g.hidden=!!v||!seen[g.dataset.t]);more.hidden=!cut;more.textContent='להצגת כל '+total+' הכלים';none.hidden=total>0};
bs.forEach(b=>b.addEventListener('click',()=>{f=b.dataset.f;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));draw()}));q.addEventListener('input',draw);const byHash=()=>{const b=bs.find(x=>x.dataset.f===location.hash.slice(1));if(b){b.click();b.scrollIntoView({block:'start'})}};addEventListener('hashchange',byHash);setTimeout(byHash);more.addEventListener('click',()=>{lim=999;draw()});so?.addEventListener('change',draw);draw()}</script>`;
}
export const item = (p, dir = 'p/', n = 0) => {
  const t = topics.find((x) => x.id === p.topic), main = p.id === 'roshem' && dir === 'p/';
  const count = installs[p.id] ? `, ${installs[p.id].toLocaleString('he-IL')} התקנות` : n ? `, ${Number(n).toLocaleString('he-IL')} הורדות` : '';
  return `<a class="it${main ? ' main' : ''}"${installs[p.id] || n ? ` data-d="${installs[p.id] || n}"` : ''} data-t="${p.topic}"${p.enName ? ` data-q="${esc(p.enName)}"` : ''} style="--c:light-dark(${t.color[0]},${t.color[1]})" href="${dir}${p.id}.html"><b>${esc(p.title)}</b><i class="${esc(p.icon)}" aria-hidden="true"></i><span>${main ? '<strong>התוכנה המרכזית שלי</strong>' : ''}${esc(p.subtitle)}${count}</span><small>${typeOf(p)}</small><em${priceOf(p) === 'חינם' ? '' : ' class="pay"'}>${esc(priceOf(p))}</em>${main ? '<img src="assets/roshem.webp" width="1600" height="1040" loading="lazy" alt="מסך העבודה של רושם">' : ''}</a>`;
};
export const crumbs = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });
