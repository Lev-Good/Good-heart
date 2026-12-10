import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEALS_FILE = path.join(__dirname, '..', 'src', 'data', 'aliexpress_deals.json');

const ALIEXPRESS_APP_KEY = (process.env.ALIEXPRESS_APP_KEY || '').trim();
const ALIEXPRESS_APP_SECRET = (process.env.ALIEXPRESS_APP_SECRET || '').trim();
const ALIEXPRESS_TRACKING_ID = (process.env.ALIEXPRESS_TRACKING_ID || 'levtov').trim();

const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
// gemini-flash-lite-latest מצביע תמיד למודל ה-Flash-Lite העדכני ביותר (מהיר עם מכסה נדיבה)
const GEMINI_MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];

const POSTS_PER_RUN = Number(process.env.ALIEXPRESS_POSTS_PER_RUN || 3);
const MIN_SALES = Number(process.env.ALIEXPRESS_MIN_SALES || 40);
const MIN_RATING_PCT = Number(process.env.ALIEXPRESS_MIN_RATING_PCT || 90);
const MIN_COMMISSION_PCT = Number(process.env.ALIEXPRESS_MIN_COMMISSION_PCT || 5);
const PURIM_MIN_SALES = Number(process.env.ALIEXPRESS_PURIM_MIN_SALES || 100);
const PURIM_MIN_RATING_PCT = Number(process.env.ALIEXPRESS_PURIM_MIN_RATING_PCT || 90);
const PURIM_MIN_COMMISSION_PCT = Number(process.env.ALIEXPRESS_PURIM_MIN_COMMISSION_PCT || 3);
const MIN_PRICE_ILS = Number(process.env.ALIEXPRESS_MIN_PRICE_ILS || 0);
const MAX_PRICE_ILS = Number(process.env.ALIEXPRESS_MAX_PRICE_ILS || 450);
const DRY_RUN = String(process.env.DRY_RUN || '0') === '1';

// קטגוריות-על רחבות ונקיות באליאקספרס (מיליוני מוצרים, ללא חזרה על אותם פריטים)
const BROAD_CATEGORIES = [
  { id: '44', label: 'Consumer Electronics' },
  { id: '15', label: 'Home & Garden' },
  { id: '7', label: 'Computer & Office' },
  { id: '1420', label: 'Tools' },
  { id: '13', label: 'Home Improvement' },
  { id: '34', label: 'Automobiles & Accessories' }
];

// שאילתות תחפושות לפורים (50% מהמוצרים בכל ריצה)
const PURIM_QUERIES = [
  'kids costume cosplay',
  'inflatable dinosaur costume',
  'inflatable costume',
  'kids animal onesie costume',
  'baby animal costume',
  'kids police costume',
  'kids firefighter costume',
  'kids astronaut costume',
  'kids doctor costume',
  'kids chef costume',
  'kids knight costume',
  'kids king costume'
];

// מילות חסימה מחמירות (תואם נטפרי וקדושת המחנה)
const BLOCK_PRODUCT_WORDS = [
  'sexy', 'lingerie', 'bikini', 'bra', 'underwear', 'swimsuit', 'dress',
  'women fashion', 'woman', 'girl', 'adult', 'erotic', 'vape', 'cigarette',
  'knife', 'weapon', 'gun', 'tattoo', 'wine', 'alcohol', 'beer', 'necklace', 'jewelry'
];

const TRANSLATIONS = [
  {
    match: /cabinet|wardrobe|closet|sensor led lamp|motion sensor/i,
    title: '💡 תאורת לד נטענת עם חיישן תנועה חכם',
    desc: 'פס תאורה איכותי נטען ב-USB בחיבור מגנטי נוח, נדלק אוטומטית בחושך. מושלם לארונות בגדים, מסדרונות, מדרגות ומטבחים.'
  },
  {
    match: /measuring cup|spoon|scale|kitchen scale/i,
    title: '⚖️ סט כפות ומדדים מדויק למטבח ולבישול',
    desc: 'סט מדידה אלגנטי ומדויק מנירוסטה איכותית. מתאים למדידת תבלינים, קפה, אפייה ובישול בדיוק מרבי.'
  },
  {
    match: /cable clip|cord holder|cable management|organizer holder/i,
    title: '🧲 מארגן כבלים מגנטי שולחני רב-תכליתי',
    desc: 'סוף לבלגן בחוטים: תופסני כבלים מגנטיים חזקים לשולחן העבודה, מונעים מכבלי טעינה ליפול או להסתבך.'
  },
  {
    match: /vacuum|cleaner|wireless car vacuum/i,
    title: '🧹 שואב אבק אלחוטי נייד ועוצמתי לרכב ולשולחן',
    desc: 'שואב קומפקטי נטען ב-USB בעל עוצמת שאיבה גבוהה. מנקה ברגע פירורים ממקלדות, פינות ומקומות צרים ברכב.'
  },
  {
    match: /tape|waterproof|sealing|silicone/i,
    title: '🔧 סרט איטום והדבקה חזק ועמיד במים',
    desc: 'סרט איטום סיליקוני גמיש וחזק במיוחד למטבח, חדר רחצה, כיורים ופינות רטובות לשמירה על ניקיון ואיטום מושלם.'
  },
  {
    match: /screwdriver|drill|precision|tool/i,
    title: '🛠️ סט מברגי דיוק מגנטיים למכשירי חשמל וסלולר',
    desc: 'ערכת כלי עבודה קומפקטית הכוללת ראשי הברגה מגוונים מפלדת כרום. מתאימה לתיקון משקפיים, שעונים, מחשבים וטלפונים.'
  },
  {
    match: /usb hub|adapter|splitter|charger/i,
    title: '🔌 מפצל USB רב-ערוצי מהיר למחשב ולשולחן',
    desc: 'מרחיב חיבורי USB במהירות גבוהה לחיבור עכבר, מקלדת, דיסק-און-קי והתקנים שונים בו-זמנית ללא עיכובים.'
  },
  {
    match: /tire pump|inflator|air compressor/i,
    title: '🔋 משאבה חשמלית ניידת וקומפקטית לצמיגים',
    desc: 'משאבה נטענת חכמה עם תצוגה דיגיטלית ועצירה אוטומטית. מתאימה לאופניים, עגלות, כדורים ורכבים.'
  }
];

function getHebrewCopyFallback(product) {
  const t = (product.product_title || '').toLowerCase();
  for (const item of TRANSLATIONS) {
    if (item.match.test(t)) {
      return { title: item.title, description: item.desc };
    }
  }
  return {
    title: `🔥 מציאה מומלצת מאליאקספרס: ${product.product_title.slice(0, 45)}`,
    description: 'מוצר מעולה ופופולרי באליאקספרס עם דירוג גבוה והמלצות רבות של קונים.'
  };
}

function pickRandomItems(list, count) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function signAliExpressParams(params) {
  const sortedStr = Object.keys(params)
    .sort()
    .map((k) => `${k}${params[k]}`)
    .join('');
  return crypto
    .createHmac('sha256', ALIEXPRESS_APP_SECRET)
    .update(sortedStr, 'utf8')
    .digest('hex')
    .toUpperCase();
}

async function queryAliExpressProducts(extraParams, pageNo = 1) {
  const params = {
    app_key: ALIEXPRESS_APP_KEY,
    method: 'aliexpress.affiliate.product.query',
    sign_method: 'sha256',
    timestamp: String(Date.now()),
    tracking_id: ALIEXPRESS_TRACKING_ID,
    ...extraParams,
    page_no: String(pageNo),
    page_size: '20',
    sort: 'LAST_VOLUME_DESC',
    ship_to_country: 'IL',
    target_currency: 'ILS',
    target_language: 'EN'
  };
  params.sign = signAliExpressParams(params);

  const body = new URLSearchParams(params);
  const res = await fetch('https://api-sg.aliexpress.com/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
    body,
    signal: AbortSignal.timeout(15000)
  });

  if (!res.ok) {
    throw new Error(`AliExpress API HTTP ${res.status}`);
  }

  const data = await res.json();
  const result = data?.aliexpress_affiliate_product_query_response?.resp_result?.result;
  const products = result?.products?.product;
  return Array.isArray(products) ? products : [];
}

function parseRatingPercent(raw) {
  if (!raw) return 0;
  const num = Number.parseFloat(String(raw).replace('%', '').trim());
  if (!Number.isFinite(num)) return 0;
  return num <= 5 ? num * 20 : num;
}

function parsePrice(raw) {
  const num = Number.parseFloat(String(raw || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

function parseDiscount(raw) {
  const num = Number.parseInt(String(raw || '').replace(/[^\d]/g, ''), 10);
  return Number.isFinite(num) ? num : 0;
}

function parseCommissionPercent(p) {
  const base = Number.parseFloat(String(p?.commission_rate || '0').replace('%', '').trim()) || 0;
  const hot = Number.parseFloat(String(p?.hot_product_commission_rate || '0').replace('%', '').trim()) || 0;
  return Math.max(base, hot);
}

function isGoodProduct(p, limits = { minSales: MIN_SALES, minRatingPct: MIN_RATING_PCT, minCommissionPct: MIN_COMMISSION_PCT }) {
  if (!p?.product_id || !p?.product_title || !p?.promotion_link || !p?.product_main_image_url) {
    return false;
  }

  // סינון מחמיר גם לפי קטגוריות
  const fullText = `${p.product_title} ${p.first_level_category_name || ''} ${p.second_level_category_name || ''}`.toLowerCase();
  if (BLOCK_PRODUCT_WORDS.some((w) => fullText.includes(w))) {
    return false;
  }

  const price = parsePrice(p.target_sale_price);
  if (price < MIN_PRICE_ILS || price > MAX_PRICE_ILS) {
    return false;
  }

  const sales = Number(p.lastest_volume || 0);
  if (sales < limits.minSales) {
    return false;
  }

  const ratingPct = parseRatingPercent(p.evaluate_rate);
  if (ratingPct > 0 && ratingPct < limits.minRatingPct) {
    return false;
  }

  const commissionPct = parseCommissionPercent(p);
  if (commissionPct < limits.minCommissionPct) {
    return false;
  }

  return true;
}

// נוסחת דירוג חכמה: מאזנת מכירות, דירוג, גובה הנחה ואחוז עמלת שותף
function scoreProduct(p) {
  const sales = Number(p.lastest_volume || 0);
  const ratingPct = parseRatingPercent(p.evaluate_rate) || 92;
  const discount = parseDiscount(p.discount);
  const commissionPct = parseCommissionPercent(p);
  return Math.log10(Math.max(10, sales)) * 30 + (ratingPct - 85) * 3 + discount * 0.5 + commissionPct * 8;
}

async function generateHebrewCopyWithGemini(product) {
  if (!GEMINI_API_KEY) return null;

  const prompt = `אתה קופירייטר ישראלי שכותב פוסטים קצרים ומושכים לערוץ דילים נקי (מותאם לציבור דתי/חרדי, ללא שפה בוטה).
כתוב כותרת ותיאור קצר בעברית עבור המוצר הבא מאליאקספרס:
- שם מוצר באנגלית: ${product.product_title}
- קטגוריה: ${product.second_level_category_name || product.first_level_category_name || 'גאדג׳טים ובית'}
- מחיר: ₪${product.target_sale_price} (הנחה: ${product.discount || 'מבצע'})
- מכירות אחרונות: ${product.lastest_volume || 0}

החזר JSON בלבד בפורמט הזה (בלי טקסט נוסף ובלי markdown):
{"title": "כותרת קצרה ומושכת בעברית עם אימוג'י אחד בהתחלה (עד 8 מילים)", "description": "2-3 משפטים קצרים בעברית שמסבירים מה המוצר עושה ולמה הוא שימושי ומגניב לבית"}`;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json'
            }
          }),
          signal: AbortSignal.timeout(15000)
        });

        if (res.status === 503 || res.status === 429) {
          console.warn(`[Gemini] ${model} HTTP ${res.status} (retrying...)`);
          await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
          continue;
        }
        if (!res.ok) {
          console.warn(`[Gemini] ${model} HTTP ${res.status}`);
          break;
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed?.title && parsed?.description) {
          return {
            title: String(parsed.title).trim(),
            description: String(parsed.description).trim()
          };
        }
      } catch (err) {
        console.warn(`[Gemini] ${model} error:`, err.message);
      }
    }
  }
  return null;
}

function loadExistingDeals() {
  if (fs.existsSync(DEALS_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DEALS_FILE, 'utf8'));
      if (Array.isArray(data)) return data;
    } catch (e) {
      console.warn('Could not parse existing deals file:', e.message);
    }
  }
  return [];
}

async function main() {
  console.log('[AliExpress Deals Automation]');

  if (!ALIEXPRESS_APP_KEY || !ALIEXPRESS_APP_SECRET) {
    console.log('Notice: ALIEXPRESS_APP_KEY or ALIEXPRESS_APP_SECRET not set.');
    console.log('Skipping API fetch; existing deals will remain intact.');
    return;
  }

  const existingDeals = loadExistingDeals();
  const existingIds = new Set(existingDeals.map((d) => d.external_id || `aliexpress:${d.id}`).filter(Boolean));

  const wantedPurim = Math.round(POSTS_PER_RUN / 2);
  const wantedRegular = POSTS_PER_RUN - wantedPurim;

  const selectDiverse = (list, count) => {
    const out = [];
    const used = new Set();
    for (const p of list) {
      if (out.length >= count) break;
      if (used.has(p._query)) continue;
      used.add(p._query);
      out.push(p);
    }
    for (const p of list) {
      if (out.length >= count) break;
      if (!out.includes(p)) out.push(p);
    }
    return out;
  };

  const regularById = new Map();
  for (const cat of pickRandomItems(BROAD_CATEGORIES, 3)) {
    try {
      const pageNo = Math.floor(Math.random() * 15) + 1;
      const items = await queryAliExpressProducts({ category_ids: String(cat.id) }, pageNo);
      console.log(`[AliExpress] category ${cat.id} (${cat.label}, page ${pageNo}): fetched ${items.length} items`);
      for (const p of items) {
        if (isGoodProduct(p) && !regularById.has(String(p.product_id))) {
          regularById.set(String(p.product_id), { ...p, _query: `cat:${cat.id}:${cat.label}` });
        }
      }
    } catch (err) {
      console.warn(`[AliExpress] category ${cat.id} (${cat.label}) failed: ${err.message}`);
    }
  }

  const purimById = new Map();
  const purimLimits = { minSales: PURIM_MIN_SALES, minRatingPct: PURIM_MIN_RATING_PCT, minCommissionPct: PURIM_MIN_COMMISSION_PCT };
  for (const q of pickRandomItems(PURIM_QUERIES, 3)) {
    try {
      const pageNo = Math.floor(Math.random() * 5) + 1;
      const items = await queryAliExpressProducts({ keywords: q }, pageNo);
      console.log(`[AliExpress Purim] "${q}" (page ${pageNo}): fetched ${items.length} items`);
      for (const p of items) {
        if (isGoodProduct(p, purimLimits) && !purimById.has(String(p.product_id)) && !regularById.has(String(p.product_id))) {
          purimById.set(String(p.product_id), { ...p, _query: `purim:${q}` });
        }
      }
    } catch (err) {
      console.warn(`[AliExpress Purim] "${q}" failed: ${err.message}`);
    }
  }

  const regularCandidates = Array.from(regularById.values())
    .filter((p) => !existingIds.has(`aliexpress:${p.product_id}`))
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));
  const purimCandidates = Array.from(purimById.values())
    .filter((p) => !existingIds.has(`aliexpress:${p.product_id}`))
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));

  const selectedRegular = selectDiverse(regularCandidates, wantedRegular);
  const selectedPurim = selectDiverse(purimCandidates, wantedPurim);
  const selected = [...selectedPurim, ...selectedRegular];

  console.log(`Selected ${selected.length} products (${selectedPurim.length} Purim, ${selectedRegular.length} regular)`);

  if (!selected.length) {
    console.log('No new qualifying products in this run.');
    return;
  }

  const newRecords = [];
  for (const product of selected) {
    const aiCopy = (await generateHebrewCopyWithGemini(product)) || getHebrewCopyFallback(product);
    const salePrice = parsePrice(product.target_sale_price).toFixed(0);
    const origPrice = parsePrice(product.target_original_price).toFixed(0);
    const discount = product.discount || (Number(origPrice) > Number(salePrice) ? `${Math.round(((origPrice - salePrice) / origPrice) * 100)}%` : '50%');
    const ratingPct = Number.parseFloat(String(product.evaluate_rate || '95').replace('%', ''));
    const rating = (ratingPct > 10 ? (ratingPct / 20) : ratingPct).toFixed(1);
    const sales = Number(product.lastest_volume || 0);

    const images = [];
    const addImage = (u) => {
      if (!u || typeof u !== 'string') return;
      const cleanUrl = u.trim().startsWith('//') ? 'https:' + u.trim() : u.trim();
      if (cleanUrl.startsWith('http') && !images.includes(cleanUrl)) {
        images.push(cleanUrl);
      }
    };
    addImage(product.product_main_image_url);
    const smallImgs = product.product_small_image_urls?.string || product.product_small_image_urls;
    if (Array.isArray(smallImgs)) {
      smallImgs.forEach(addImage);
    }
    const imageUrl = images[0] || '';

    newRecords.push({
      id: String(product.product_id),
      external_id: `aliexpress:${product.product_id}`,
      title: aiCopy.title,
      description: aiCopy.description,
      media_url: imageUrl,
      images: images.slice(0, 6),
      target_sale_price: salePrice,
      target_original_price: origPrice,
      discount: discount.includes('%') ? discount : `${discount}%`,
      evaluate_rate: rating,
      lastest_volume: sales,
      promotion_link: product.promotion_link,
      created_at: new Date().toISOString()
    });
  }

  if (DRY_RUN) {
    console.log('--- DRY RUN ---');
    console.log(JSON.stringify(newRecords, null, 2));
    return;
  }

  const combined = [...newRecords, ...existingDeals].slice(0, 20);
  fs.writeFileSync(DEALS_FILE, JSON.stringify(combined, null, 2), 'utf8');
  console.log(`Successfully updated deals file with ${newRecords.length} new deal(s). Total: ${combined.length}`);
}

main().catch((err) => {
  console.error('[Error]:', err);
  process.exit(1);
});
