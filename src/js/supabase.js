import { SITE_CONFIG, FALLBACK_POSTS } from './config.js?v=4.0.0';

let supabaseClient = null;

export function isSupabaseConfigured() {
  return Boolean(SITE_CONFIG.supabaseUrl && SITE_CONFIG.supabaseAnonKey);
}

export async function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (supabaseClient) return supabaseClient;
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.45.0');
  supabaseClient = createClient(SITE_CONFIG.supabaseUrl, SITE_CONFIG.supabaseAnonKey);
  return supabaseClient;
}

export function getVisitorId() {
  let id = localStorage.getItem('lt_visitor_id');
  if (!id) {
    id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('lt_visitor_id', id);
  }
  return id;
}

// ============================================================
// Posts
// ============================================================
export async function fetchPosts({ includeDrafts = false } = {}) {
  const sb = await getSupabase();
  if (!sb) return FALLBACK_POSTS;

  let query = sb
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (!includeDrafts) {
    query = query.eq('published', true);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return includeDrafts ? [] : FALLBACK_POSTS;
  }
  return data;
}

export async function fetchPostBySlug(slug) {
  const sb = await getSupabase();
  if (!sb) {
    return FALLBACK_POSTS.find((p) => p.slug === slug) || FALLBACK_POSTS[0];
  }

  const { data, error } = await sb
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return FALLBACK_POSTS.find((p) => p.slug === slug) || null;
  }
  return data;
}

export async function savePost(postData) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase לא מוגדר עדיין ב-src/js/config.js');

  const payload = {
    ...postData,
    updated_at: new Date().toISOString()
  };

  if (postData.id) {
    const { data, error } = await sb
      .from('posts')
      .update(payload)
      .eq('id', postData.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await sb
      .from('posts')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function deletePost(id) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase לא מוגדר');
  const { error } = await sb.from('posts').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================
// Image Upload (Supabase Storage)
// ============================================================
export async function uploadBlogImage(file) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase לא מוגדר — לא ניתן להעלות תמונות');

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
// Reactions (Emojis & Likes)
// ============================================================
export async function fetchReactions(postSlug) {
  const visitorId = getVisitorId();
  const sb = await getSupabase();

  if (!sb) {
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

  const { data, error } = await sb
    .from('post_reactions')
    .select('emoji, visitor_id')
    .eq('post_slug', postSlug);

  if (error) return { counts: {}, userReactions: [] };

  const counts = {};
  const userReactions = [];
  for (const row of data) {
    counts[row.emoji] = (counts[row.emoji] || 0) + 1;
    if (row.visitor_id === visitorId) {
      userReactions.push(row.emoji);
    }
  }
  return { counts, userReactions };
}

export async function toggleReaction(postSlug, emojiKey, currentlyActive) {
  const visitorId = getVisitorId();
  const sb = await getSupabase();

  if (window.gtag) {
    window.gtag('event', 'post_reaction', {
      post_slug: postSlug,
      emoji: emojiKey,
      action: currentlyActive ? 'remove' : 'add'
    });
  }

  if (!sb) {
    const localKey = `lt_reactions_${postSlug}`;
    const saved = JSON.parse(localStorage.getItem(localKey) || '{}');
    saved[emojiKey] = !currentlyActive;
    localStorage.setItem(localKey, JSON.stringify(saved));
    return;
  }

  if (currentlyActive) {
    await sb
      .from('post_reactions')
      .delete()
      .match({ post_slug: postSlug, emoji: emojiKey, visitor_id: visitorId });
  } else {
    await sb
      .from('post_reactions')
      .insert({ post_slug: postSlug, emoji: emojiKey, visitor_id: visitorId });
  }
}

// ============================================================
// Comments (Public Mini-Forum + Private Messages)
// ============================================================
export async function fetchComments(postSlug, { includePrivate = false } = {}) {
  const sb = await getSupabase();
  if (!sb) {
    const localKey = `lt_comments_${postSlug}`;
    return JSON.parse(localStorage.getItem(localKey) || '[]').filter(
      (c) => includePrivate || !c.is_private
    );
  }

  let query = sb
    .from('comments')
    .select('*')
    .eq('post_slug', postSlug)
    .order('created_at', { ascending: true });

  if (!includePrivate) {
    query = query.eq('is_private', false).eq('approved', true);
  }

  const { data, error } = await query;
  return error ? [] : data;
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
  const sb = await getSupabase();

  if (window.gtag) {
    window.gtag('event', 'comment_submit', {
      post_slug: postSlug,
      is_private: isPrivate
    });
  }

  if (!sb) {
    const localKey = `lt_comments_${postSlug}`;
    const list = JSON.parse(localStorage.getItem(localKey) || '[]');
    const newComment = {
      id: 'local_' + Date.now(),
      post_slug: postSlug,
      parent_id: parentId,
      author_name: authorName,
      author_email: authorEmail,
      content,
      is_private: isPrivate,
      is_author_reply: isAuthorReply,
      approved: true,
      created_at: new Date().toISOString()
    };
    list.push(newComment);
    localStorage.setItem(localKey, JSON.stringify(list));
    return newComment;
  }

  const { data, error } = await sb
    .from('comments')
    .insert({
      post_slug: postSlug,
      parent_id: parentId,
      author_name: authorName,
      author_email: authorEmail,
      content,
      is_private: isPrivate,
      is_author_reply: isAuthorReply,
      approved: true
    })
    .select()
    .single();

  if (error) throw error;

  // שליחת התראת מייל מיידית לבעל האתר על הודעה פרטית
  if (isPrivate) {
    sb.functions
      .invoke('notify-private-comment', {
        body: { postSlug, authorName, authorEmail, content }
      })
      .catch(() => {});
  }

  return data;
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
  const sb = await getSupabase();
  if (sb) {
    await sb.from('push_subscriptions').upsert(
      {
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        user_agent: navigator.userAgent
      },
      { onConflict: 'endpoint' }
    );
  }

  localStorage.setItem('lt_push_subscribed', '1');
  return { demo: false };
}
