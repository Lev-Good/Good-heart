/**
 * שכבת הגדרות ונתונים מאוחדת — לב טוב דיגיטל (digital.levtov.uk)
 * כולל Fallback אוטומטי ללא תלות ב-config.js או ב-esm.sh (תמיכה מלאה בנטפרי).
 */
export const SITE_CONFIG = {
  siteName: 'לב טוב דיגיטל',
  siteUrl: 'https://digital.levtov.uk',
  authorEmail: 'mytovmail@gmail.com',
  ga4Id: 'G-EPXMHXC2SW',
  gtmId: 'GTM-NCWH7BZB',
  supabaseUrl: 'https://johhtdinomsnpjolxmmw.supabase.co',
  supabaseAnonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvaGh0ZGlub21zbnBqb2x4bW13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MDA1MDcsImV4cCI6MjExMjQ3NjUwN30.BdUuewZOa16BAXTQCumgvPN-5XUeSD3b4eCmX0koKco',
  vapidPublicKey:
    'BBGlvN42eFyPLrRGzbFx1DW86OHbqplO-IyqK48BiN6T4iKu1rx3715c07y_6Nlhs4RBN82BAGC48jg6TV9oTgs',
  reactions: [
    { key: 'heart', icon: 'fa-solid fa-heart', color: '#e11d48', label: 'אהבתי' },
    { key: 'fire', icon: 'fa-solid fa-fire', color: '#ea580c', label: 'מעולה' },
    { key: 'clap', icon: 'fa-solid fa-hands-clapping', color: '#2563eb', label: 'תודה' },
    { key: 'bulb', icon: 'fa-solid fa-lightbulb', color: '#d97706', label: 'מחכים' },
    { key: 'wow', icon: 'fa-solid fa-star', color: '#7c3aed', label: 'מרשים' }
  ]
};

export const FALLBACK_POSTS = [
  {
    id: 'welcome-v3',
    slug: 'welcome-to-the-new-blog',
    title: 'ברוכים הבאים לבית החדש של "לב טוב דיגיטל" — בלוג, מחשבות וטכנולוגיה',
    excerpt:
      'אחרי עשרות תוכנות, תוספים וכלים שבניתי בשנים האחרונות, החלטתי להפוך את האתר לבית אישי שבו אשתף בתהליכי הפיתוח, תובנות, מדריכים ועדכונים שוטפים.',
    content_html: `
      <p>שלום וברוכים הבאים לגרסה החדשה לגמרי של <strong>לב טוב דיגיטל</strong>!</p>
      <p>עד היום האתר התמקד בעיקר כקטלוג של התוכנות, התוספים והאוטומציות שפיתחתי. כל 49 הפרויקטים כמובן נשארים כאן — בעמוד <a href="./software.html">התוכנות והפרויקטים</a> — אבל מהיום הלב של האתר הוא <strong>הבלוג האישי שלי</strong>.</p>
      <blockquote>"טכנולוגיה טובה היא כזו שמשרתת את האדם בשקט, בפשטות ומתוך ערכים — בלי רעש מיותר."</blockquote>
      <h2>מה תמצאו כאן?</h2>
      <ul>
        <li><strong>מאחורי הקלעים של הפיתוח:</strong> איך נולדים רעיונות לכלים חדשים, האתגרים הטכניים והפתרונות.</li>
        <li><strong>מדריכים וטיפים מעשיים:</strong> אוטומציות, AI, פרודוקטיביות וכלים חינמיים שווה להכיר.</li>
        <li><strong>קהילה קטנה ונעימה:</strong> אפשר להגיב מהר, לכתוב תגובה ציבורית לכולם, או לשלוח לי הודעה פרטית ישירות מתחת לכל פוסט.</li>
      </ul>
      <p>מוזמנים להירשם ל<strong>התראות הדפדפן</strong> (דרך כפתור הפעמון למעלה) כדי לקבל עדכון עדין ברגע שעולה פוסט חדש. שתהיה קריאה מהנה!</p>
    `,
    cover_image: './assets/blog/cover-welcome.svg',
    category: 'עדכונים',
    tags: ['בלוג', 'לב טוב דיגיטל', 'השקה'],
    reading_time: 2,
    published: true,
    featured: true,
    created_at: '2026-12-10T10:00:00Z'
  },
  {
    id: 'ai-and-torah-tools',
    slug: 'building-clean-ai-tools',
    title: 'איך בונים כלי AI מדויקים ונקיים לציבור התורני?',
    excerpt:
      'מחשבות ותובנות מהפיתוח של מגיה תורני AI והחברותא — איך משלבים בינה מלאכותית מודרנית בלי לאבד דיוק, אחריות ויראת שמיים.',
    content_html: `
      <p>בעבודה על פרויקטים כמו <strong>מגיה תורני AI</strong> וכלים נוספים, האתגר הגדול ביותר הוא לא רק לחבר מודל שפה — אלא לגרום לו להבין הקשר, לשון הקודש, ודיוקים דקים.</p>
      <h2>שלושת העקרונות שמנחים אותי</h2>
      <ol>
        <li><strong>פשטות בממשק:</strong> המשתמש לא צריך להיות מתכנת כדי לקבל תוצאה מעולה.</li>
        <li><strong>בקרה ושקיפות:</strong> תמיד להציג למשתמש את השינויים בצורה ברורה כדי שהמילה האחרונה תהיה שלו.</li>
        <li><strong>פרטיות ונקיות:</strong> ללא הסחות דעת וללא איסוף מידע מיותר.</li>
      </ol>
      <p>אשמח לשמוע בתגובות למטה אילו כלים נוספים הייתם רוצים לראות בעתיד!</p>
    `,
    cover_image: './assets/blog/cover-ai.svg',
    category: 'טכנולוגיה ו-AI',
    tags: ['AI', 'פיתוח', 'כלים תורניים'],
    reading_time: 3,
    published: true,
    featured: false,
    created_at: '2026-12-08T14:30:00Z'
  },
  {
    id: 'automation-daily-workflow',
    slug: 'smart-automations-that-save-hours',
    title: '5 אוטומציות קטנות שחוסכות לי שעות בכל שבוע',
    excerpt:
      "מסנכרון קבצים אוטומטי בג'ימייל ודרייב ועד ניטור פרויקטים בגיטהאב — כך הופכים משימות חוזרות לפעולות שקורות לבד.",
    content_html: `
      <p>אחת הסיבות שאני אוהב לבנות סקריפטים ותוספי כרום היא התחושה שמשימה מעצבנת שלקחה 10 דקות ביום — פתאום קורה לבד בשנייה אחת.</p>
      <p>את רוב הכלים האלו שיתפתי בחינם בעמוד <a href="./software.html">התוכנות והפרויקטים</a>, כולל סנכרון ג'ימייל לדרייב, מחלץ קבצים חכם, וסקריפטים לניהול יומיומי.</p>
      <p>בפוסטים הבאים אעלה מדריכים מצולמים איך להגדיר כל אחד מהם צעד אחר צעד.</p>
    `,
    cover_image: './assets/blog/cover-automation.svg',
    category: 'אוטומציה',
    tags: ['אוטומציה', 'פרודוקטיביות', 'מדריכים'],
    reading_time: 4,
    published: true,
    featured: false,
    created_at: '2026-12-05T09:15:00Z'
  }
];

let supabaseClient = null;
let esmFailed = false;

export function isSupabaseConfigured() {
  return Boolean(SITE_CONFIG.supabaseUrl && SITE_CONFIG.supabaseAnonKey);
}

/**
 * REST Helper ישיר ל-Supabase (עובד גם אם esm.sh חסום בנטפרי!)
 */
async function restFetch(path, options = {}) {
  if (!isSupabaseConfigured()) return null;
  try {
    const res = await fetch(`${SITE_CONFIG.supabaseUrl}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: SITE_CONFIG.supabaseAnonKey,
        Authorization: `Bearer ${SITE_CONFIG.supabaseAnonKey}`,
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    if (!res.ok) return null;
    if (res.status === 204) return true;
    return await res.json();
  } catch {
    return null;
  }
}

export async function getSupabase() {
  if (!isSupabaseConfigured() || esmFailed) return null;
  if (supabaseClient) return supabaseClient;
  try {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.45.0');
    supabaseClient = createClient(SITE_CONFIG.supabaseUrl, SITE_CONFIG.supabaseAnonKey);
    return supabaseClient;
  } catch {
    esmFailed = true;
    return null;
  }
}

export function getVisitorId() {
  let id = '';
  try {
    id = localStorage.getItem('lt_visitor_id') || '';
    if (!id) {
      id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('lt_visitor_id', id);
    }
  } catch {
    id = 'v_anon';
  }
  return id;
}

// ============================================================
// Posts
// ============================================================
export async function fetchPosts({ includeDrafts = false } = {}) {
  if (includeDrafts) {
    const sb = await getSupabase();
    if (!sb) return [];
    const { data, error } = await sb.from('posts').select('*').order('created_at', { ascending: false });
    return error || !data ? [] : data;
  }

  // שימוש ב-REST ישיר (מהיר יותר ולא תלוי ב-esm.sh)
  const data = await restFetch('posts?published=eq.true&order=created_at.desc&select=*');
  if (!Array.isArray(data) || data.length === 0) {
    return FALLBACK_POSTS;
  }
  return data;
}

export async function fetchPostBySlug(slug) {
  const data = await restFetch(`posts?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`);
  if (Array.isArray(data) && data.length > 0) {
    return data[0];
  }
  return FALLBACK_POSTS.find((p) => p.slug === slug) || FALLBACK_POSTS[0];
}

export async function savePost(postData) {
  const sb = await getSupabase();
  if (!sb) throw new Error('לא ניתן להתחבר ל-Supabase (בדוק חיבור/סינון).');

  const payload = {
    ...postData,
    updated_at: new Date().toISOString()
  };

  if (postData.id) {
    const { data, error } = await sb.from('posts').update(payload).eq('id', postData.id).select().single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await sb.from('posts').insert(payload).select().single();
    if (error) throw error;
    return data;
  }
}

export async function deletePost(id) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase לא מחובר');
  const { error } = await sb.from('posts').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadBlogImage(file) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase לא מחובר — לא ניתן להעלות תמונות');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const safeName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `uploads/${safeName}`;

  const { error } = await sb.storage.from('blog-images').upload(filePath, file, {
    cacheControl: '31536000',
    upsert: false
  });
  if (error) throw error;

  const { data } = sb.storage.from('blog-images').getPublicUrl(filePath);
  return data.publicUrl;
}

// ============================================================
// Reactions (REST ישיר + Fallback מקומי)
// ============================================================
export async function fetchReactions(postSlug) {
  const visitorId = getVisitorId();
  const data = await restFetch(`post_reactions?post_slug=eq.${encodeURIComponent(postSlug)}&select=emoji,visitor_id`);

  if (!Array.isArray(data)) {
    const localKey = `lt_reactions_${postSlug}`;
    const saved = JSON.parse(localStorage.getItem(localKey) || '{}');
    const counts = { heart: 18, fire: 11, clap: 9, bulb: 6, wow: 4 };
    const userReactions = [];
    for (const [k, v] of Object.entries(saved)) {
      if (v) {
        counts[k] = (counts[k] || 0) + 1;
        userReactions.push(k);
      }
    }
    return { counts, userReactions };
  }

  const counts = {};
  const userReactions = [];
  for (const row of data) {
    counts[row.emoji] = (counts[row.emoji] || 0) + 1;
    if (row.visitor_id === visitorId) userReactions.push(row.emoji);
  }
  return { counts, userReactions };
}

export async function toggleReaction(postSlug, emojiKey, currentlyActive) {
  const visitorId = getVisitorId();
  if (window.gtag) {
    window.gtag('event', 'post_reaction', {
      post_slug: postSlug,
      emoji: emojiKey,
      action: currentlyActive ? 'remove' : 'add'
    });
  }

  let ok = null;
  if (currentlyActive) {
    ok = await restFetch(
      `post_reactions?post_slug=eq.${encodeURIComponent(postSlug)}&emoji=eq.${encodeURIComponent(emojiKey)}&visitor_id=eq.${encodeURIComponent(visitorId)}`,
      { method: 'DELETE' }
    );
  } else {
    ok = await restFetch('post_reactions', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ post_slug: postSlug, emoji: emojiKey, visitor_id: visitorId })
    });
  }

  if (!ok) {
    const localKey = `lt_reactions_${postSlug}`;
    const saved = JSON.parse(localStorage.getItem(localKey) || '{}');
    saved[emojiKey] = !currentlyActive;
    localStorage.setItem(localKey, JSON.stringify(saved));
  }
}

// ============================================================
// Comments (Public Mini-Forum + Private Messages)
// ============================================================
export async function fetchComments(postSlug, { includePrivate = false } = {}) {
  if (!includePrivate) {
    const data = await restFetch(
      `comments?post_slug=eq.${encodeURIComponent(postSlug)}&is_private=eq.false&approved=eq.true&order=created_at.asc&select=*`
    );
    if (Array.isArray(data)) return data;
  } else {
    const sb = await getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('comments')
        .select('*')
        .eq('post_slug', postSlug)
        .order('created_at', { ascending: true });
      if (!error && data) return data;
    }
  }

  try {
    const localKey = `lt_comments_${postSlug}`;
    return JSON.parse(localStorage.getItem(localKey) || '[]').filter((c) => includePrivate || !c.is_private);
  } catch {
    return [];
  }
}

export async function submitComment({
  postSlug,
  parentId = null,
  authorName,
  authorEmail = '',
  content,
  isPrivate = false,
  isAuthorReply = false
}) {
  if (window.gtag) {
    window.gtag('event', 'comment_submit', { post_slug: postSlug, is_private: isPrivate });
  }

  const row = {
    post_slug: postSlug,
    parent_id: parentId,
    author_name: authorName,
    author_email: authorEmail,
    content,
    is_private: isPrivate,
    is_author_reply: isAuthorReply,
    approved: true
  };

  const res = await restFetch('comments', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(row)
  });

  if (isPrivate) {
    fetch(`${SITE_CONFIG.supabaseUrl}/functions/v1/notify-private-comment`, {
      method: 'POST',
      headers: {
        apikey: SITE_CONFIG.supabaseAnonKey,
        Authorization: `Bearer ${SITE_CONFIG.supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ postSlug, authorName, authorEmail, content })
    }).catch(() => {});
  }

  if (Array.isArray(res) && res[0]) return res[0];

  const localKey = `lt_comments_${postSlug}`;
  const list = JSON.parse(localStorage.getItem(localKey) || '[]');
  const newComment = { ...row, id: 'local_' + Date.now(), created_at: new Date().toISOString() };
  list.push(newComment);
  localStorage.setItem(localKey, JSON.stringify(list));
  return newComment;
}

// ============================================================
// Web Push Notifications
// ============================================================
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export async function subscribeToPushNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('הדפדפן שלך אינו תומך בהתראות דפדפן.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('לא אושרה הרשאה להתראות דפדפן.');
  }

  const reg = await navigator.serviceWorker.register('./sw.js');
  await navigator.serviceWorker.ready;

  if (!SITE_CONFIG.vapidPublicKey) {
    localStorage.setItem('lt_push_subscribed', '1');
    return { demo: true };
  }

  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(SITE_CONFIG.vapidPublicKey)
  });

  const json = sub.toJSON();
  await restFetch('push_subscriptions', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
      user_agent: navigator.userAgent
    })
  });

  localStorage.setItem('lt_push_subscribed', '1');
  return { demo: false };
}
