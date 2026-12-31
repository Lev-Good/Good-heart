/** בונה את דף הבית (index.html) ואת דף הקטלוג המלא (software.html) */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { projects } from '../src/data/projects.js';
import { installs, totalInstalls } from '../src/data/installs.js';
import { tips } from '../src/data/tips.js';
import { heroSvg } from './hero.mjs';
import { SITE, EMAIL, esc, mail, page, catalog, crumbs, ad } from './layout.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dl = JSON.parse(fs.readFileSync(path.join(root, 'src/data/github_downloads.json'), 'utf8'));
const num = (n) => Number(n).toLocaleString('he-IL');

const services = [
  ['אתר לעסק', 'אתר תדמית מעוצב שעובד טוב גם בנייד. משלמים רק כשהאתר מוכן.', '300 ₪', 'בניית אתר'],
  ['תוכנה למחשב', 'תוכנה לווינדוס שנבנית בדיוק לצורך שלך, עם ממשק בעברית.', 'לפי הפרויקט', 'בניית תוכנה'],
  ['אוטומציה', 'מיילים, גיליונות וקבצים שמסתדרים לבד, בלי עבודה ידנית.', 'מ־150 ₪', 'אוטומציה'],
  ['תוסף לכרום', 'תוסף שמוסיף לדפדפן או לאתר קיים את מה שחסר לך.', 'מ־250 ₪', 'תוסף כרום']
];
const best = projects.filter((p) => installs[p.id]).sort((a, b) => installs[b.id] - installs[a.id]).slice(0, 5);
const max = installs[best[0].id];
/** מעגל למטה למאה הקרובה, כדי שהכותרת תמיד תהיה נכונה */
const floor100 = (n) => Math.floor(n / 100) * 100;

const home = `<div class="hero"><div class="w"><div class="tx"><h1>צריך אתר, תוכנה או אוטומציה? אני בונה לך.</h1><p>אני אברך שמפתח כלים לציבור שלנו: פשוטים, נקיים, מתאימים לסינון ובמחיר נוח.</p><div class="cta"><a class="btn" href="#contact">ספר לי מה אתה צריך</a><a class="btn gh" href="#catalog">לקטלוג הכלים</a></div></div>
${heroSvg}</div></div>
<section class="w" id="services"><h2>מה אני בונה</h2><div class="sv">${services.map(([t, d, pr, m]) => `<a href="${mail(m)}"><h3>${t}</h3><p>${d}</p><strong>${pr}</strong><u>לבקשת הצעה</u></a>`).join('')}</div></section>
<section class="mi kt" id="koltype"><div class="w"><div><h2>הקלדה קולית: מדברים, והמחשב כותב</h2><p>תוכנה חדשה לווינדוס. לוחצים על המיקרופון שליד השעון, והמילים נכתבות תוך כדי הדיבור.</p><ul><li>במסמכים, במיילים, בדפדפן ובתיבות חיפוש</li><li>עובדת בלי אינטרנט, והקול לא יוצא מהמחשב</li><li>מתמללת גם הקלטות וסרטונים, עם הפרדת דוברים וכתוביות</li><li>מילון תורני, שמכיר גם הגייה ישיבתית</li><li>מקליטה פגישות ושיעורים מקוונים, שומרת ל־Word, ומחפשת בכל התמלולים</li><li>חינם, ובלי מנוי</li></ul><div class="cta"><a class="btn" href="${esc(projects.find((p) => p.id === 'koltype').links[0].url)}">הורדה חינם לווינדוס</a><a class="btn gh" href="p/koltype.html">לכל הפרטים</a></div></div>
<a href="p/koltype.html"><img src="assets/koltype-1.9.webp" width="1080" height="771" loading="lazy" alt="החלון הראשי של הקלדה קולית: כפתור מיקרופון, תיבת ניסיון והגדרות"></a></div></section>
<section class="mi" id="masach-ivri"><div class="w"><div><h2>מסך עברי: האנגלית שעל המסך, בעברית</h2><p>תוכנה חדשה לווינדוס. היא מתרגמת כל טקסט באנגלית בזמן אמת, ומציגה את העברית באותו מקום.</p><ul><li>באתרים, בתוכנות, בתפריטים ובכתוביות</li><li>עובדת גם בלי אינטרנט</li><li>במצב הרגיל שום טקסט לא יוצא מהמחשב</li><li>גם קבצים שלמים: PDF, Word, מצגות וספרים</li><li>כתוביות לסרטונים, כתיבה באנגלית ועוד 5 שפות</li><li>חינם, ובלי מנוי</li></ul><div class="cta"><a class="btn" href="${esc(dl.latestReleases['masach-ivri']?.exeUrl || projects.find((p) => p.id === 'masach-ivri').links[0].url)}">הורדה חינם לווינדוס</a><a class="btn gh" href="p/masach-ivri.html">לכל הפרטים</a></div></div>
<div><div class="cmpr" id="mc" dir="ltr"><img src="assets/masach-he.webp" width="1400" height="731" loading="lazy" alt="עמוד באינטרנט אחרי התרגום: כל הטקסטים בעברית, באותם מקומות"><img class="en" src="assets/masach-en.webp" width="1400" height="731" loading="lazy" alt="אותו עמוד לפני התרגום, באנגלית"><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="גרירה בין המקור באנגלית לתרגום לעברית" oninput="document.getElementById('mc').style.setProperty('--x',this.value+'%')"></div><p class="cap">גוררים את הקו כדי לראות לפני ואחרי. התרגום בתמונה נעשה בתוכנה עצמה.</p></div></div></section>
<div class="ft"><div class="w"><div><h2>הכירו את רושם</h2><p>התוכנה החדשה לניהול זמן עבודה. מפעילים שעון, והיא מחשבת כמה מגיע לך.</p><ul><li>שעות, לקוחות, תשלומים, הוצאות ורווח</li><li>שעון צף בארבעה סגנונות, גם כמה במקביל</li><li>צ'אט AI בעברית, ודוחות ל-PDF ולאקסל</li><li>חינם, ובלי מנוי</li></ul><div class="cta"><a class="btn" href="${esc(dl.latestReleases.roshem?.exeUrl || 'https://github.com/Lev-Good/roshem-releases/releases/latest')}">הורדה חינם לווינדוס</a><a class="btn gh" href="p/roshem.html">לכל הפרטים</a></div></div><a href="p/roshem.html"><img src="assets/roshem.webp" width="1600" height="1040" loading="lazy" alt="מסך העבודה של רושם, עם שעון רץ והתקדמות מול היעדים"></a></div></div>
<section class="w two2"><a href="p/mishnat-yosef.html"><h3>מוסיף למשנת</h3><p>קונים ב"משנת יוסף"? התוסף מוסיף את המוצרים הקבועים בלחיצה, משווה מחירים לרשתות ושומר על התקציב.</p><b>${num(installs['mishnat-yosef'])} התקנות, דירוג 5.0 בחנות כרום</b><u>להתקנה ולמדריך</u></a><a href="p/email-designer.html"><h3>עיצובימייל</h3><p>מעצבים מיילים ישר בתוך ג'ימייל: תבניות מוכנות, מקטעים וכפתורים צבעוניים בלחיצה.</p><b>${num(installs['email-designer'])} התקנות, דירוג 5.0 בחנות כרום</b><u>להתקנה ולמדריך</u></a></section>
<div class="pr"><div class="w"><div><h2>יותר מ־${num(floor100(totalInstalls))} התקנות של התוספים שלי</h2><p>ועוד ${num(floor100(dl.totalDownloads))}+ הורדות של התוכנות למחשב. המספרים מצטברים, מאז שכל תוסף יצא.</p></div><div class="bars">${best.map((p) => `<a href="p/${p.id}.html"><span>${esc(p.title.split(/ [-—(]/)[0])}</span><em style="--w:${(installs[p.id] / max * 100).toFixed(1)}%"></em><b>${num(installs[p.id])}</b></a>`).join('')}</div></div></div>
${ad('header')}
<section class="w" id="catalog"><h2>קטלוג הכלים</h2><p class="sub">${projects.length} תוכנות, תוספים וכלים. רובם בחינם.</p>${catalog(projects, 3)}</section>
<div class="tips"><section class="w" id="tips"><h2>מדריכים והמלצות</h2><p class="sub">דברים קצרים ששווה להכיר.</p><div class="tp">${tips.map((t) => `<a href="${esc(t.url)}"><small>${esc(t.kind)}</small><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></a>`).join('')}</div></section></div>
<div class="ads">${ad('sidebar')}${ad('story')}</div>`;
fs.writeFileSync(path.join(root, 'index.html'), page({
  title: 'בניית אתרים, תוכנות ואוטומציות | לב טוב דיגיטל',
  desc: `בניית אתרים, תוכנות למחשב, אוטומציות ותוספי כרום לציבור החרדי, במחיר נוח ובהתאמה לסינון. בנוסף, קטלוג של ${projects.length} כלים, רובם בחינם.`,
  path: '', icons: true, body: home,
  schema: [{ '@type': 'WebSite', name: 'לב טוב דיגיטל', url: SITE, inLanguage: 'he' }, { '@type': 'ProfessionalService', name: 'לב טוב דיגיטל', url: SITE, email: EMAIL, logo: SITE + 'favicon.png', image: SITE + 'assets/og.png', description: 'בניית אתרים, תוכנות, אוטומציות ותוספי כרום' }]
}), 'utf8');

fs.writeFileSync(path.join(root, 'software.html'), page({
  title: 'קטלוג תוכנות, תוספים וכלים | לב טוב דיגיטל',
  desc: `${projects.length} תוכנות למחשב, תוספים לדפדפן, אתרים ואוטומציות שפיתח לב טוב דיגיטל. רובם בחינם, עם הסבר והורדה לכל כלי.`,
  path: 'software.html', icons: true, schema: [crumbs([['דף הבית', SITE], ['קטלוג', SITE + 'software.html']]), { '@type': 'ItemList', numberOfItems: projects.length, itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${SITE}p/${p.id}.html` })) }],
  body: `<div class="band"><div class="w"><nav class="cr" aria-label="מיקום באתר"><a href="index.html">דף הבית</a><span>›</span><span aria-current="page">קטלוג</span></nav><div><h1>קטלוג הכלים</h1><p>${projects.length} תוכנות, תוספים וכלים שבניתי. רובם בחינם.</p></div></div></div><section class="w" style="padding-top:28px">${ad('header')}${catalog(projects, 0, dl.projects)}</section><div class="ads">${ad('sidebar')}${ad('story')}</div>`
}), 'utf8');
console.log('נבנו index.html ו-software.html');
