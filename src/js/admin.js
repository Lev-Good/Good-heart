import {
  getSupabase,
  fetchPosts,
  savePost,
  deletePost,
  uploadBlogImage
} from './supabase.js?v=3.5.0';
import { hydrate3dIcons, initThemeToggle, showToast, formatHebrewDate } from './ui.js?v=3.5.0';

let supabase = null;

function initToolbar() {
  document.querySelectorAll('.editor-toolbar button[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
      document.getElementById('rich-editor').focus();
    });
  });

  document.getElementById('btn-insert-link')?.addEventListener('click', () => {
    const url = prompt('הכנס כתובת URL:');
    if (url) document.execCommand('createLink', false, url);
  });

  document.getElementById('cover-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('מעלה תמונת שער...');
      const url = await uploadBlogImage(file);
      document.getElementById('post-cover').value = url;
      showToast('תמונת השער הועלתה בהצלחה ✓');
    } catch (err) {
      showToast('שגיאה בהעלאה: ' + err.message);
    }
  });

  document.getElementById('inline-img-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('מעלה תמונה...');
      const url = await uploadBlogImage(file);
      const editor = document.getElementById('rich-editor');
      editor.focus();
      document.execCommand('insertHTML', false, `<img src="${url}" alt="" />`);
      showToast('התמונה נוספה לפוסט ✓');
    } catch (err) {
      showToast('שגיאה בהעלאה: ' + err.message);
    }
  });
}

function initTabs() {
  document.querySelectorAll('.admin-tabs .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tabs .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      ['editor', 'posts', 'inbox'].forEach((t) => {
        document.getElementById(`tab-${t}`).style.display = t === target ? 'block' : 'none';
      });
      if (target === 'posts') loadAdminPosts();
      if (target === 'inbox') loadInbox();
    });
  });
}

async function loadAdminPosts() {
  const wrap = document.getElementById('admin-posts-list');
  const posts = await fetchPosts({ includeDrafts: true });
  if (!posts.length) {
    wrap.innerHTML = '<p>עדיין אין פוסטים שמורים ב-Supabase.</p>';
    return;
  }
  wrap.innerHTML = posts
    .map(
      (p) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:0.85rem 0; border-bottom:1px solid var(--border); flex-wrap:wrap;">
      <div>
        <strong>${p.title}</strong>
        <div style="font-size:0.82rem; color:var(--text-muted);">
          ${p.published ? '🟢 מפורסם' : '⚪ טיוטה'} • ${formatHebrewDate(p.created_at)} • /post.html?slug=${p.slug}
        </div>
      </div>
      <div style="display:flex; gap:0.5rem;">
        <button class="btn-secondary" data-edit="${p.id}">עריכה</button>
        <button class="btn-secondary" style="color:#ef4444;" data-del="${p.id}">מחיקה</button>
      </div>
    </div>
  `
    )
    .join('');

  wrap.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const post = posts.find((x) => x.id === btn.dataset.edit);
      if (!post) return;
      document.getElementById('post-id').value = post.id;
      document.getElementById('post-title').value = post.title;
      document.getElementById('post-slug').value = post.slug;
      document.getElementById('post-category').value = post.category || 'כללי';
      document.getElementById('post-tags').value = (post.tags || []).join(', ');
      document.getElementById('post-excerpt').value = post.excerpt || '';
      document.getElementById('post-cover').value = post.cover_image || '';
      document.getElementById('rich-editor').innerHTML = post.content_html || '';
      document.getElementById('post-published').checked = Boolean(post.published);
      document.getElementById('post-featured').checked = Boolean(post.featured);
      document.querySelector('.admin-tabs .pill[data-tab="editor"]').click();
    });
  });

  wrap.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('למחוק את הפוסט לצמיתות?')) return;
      await deletePost(btn.dataset.del);
      showToast('הפוסט נמחק');
      loadAdminPosts();
    });
  });
}

async function loadInbox() {
  const wrap = document.getElementById('admin-inbox-list');
  if (!supabase) {
    wrap.innerHTML = '<p>יש להגדיר Supabase כדי לראות הודעות ותגובות.</p>';
    return;
  }
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data?.length) {
    wrap.innerHTML = '<p>אין עדיין תגובות או הודעות פרטיות.</p>';
    return;
  }

  wrap.innerHTML = data
    .map(
      (c) => `
    <div class="comment-card" style="${c.is_private ? 'border-right:4px solid #8b5cf6;' : ''}">
      <div class="comment-head">
        <div>
          <strong>${c.author_name}</strong>
          ${c.author_email ? `<span style="font-size:0.8rem; color:var(--text-muted);">(${c.author_email})</span>` : ''}
          <span class="author-badge" style="background:${c.is_private ? '#8b5cf6' : '#10b981'};">
            ${c.is_private ? '🔒 הודעה פרטית' : '💬 ציבורי'}
          </span>
        </div>
        <button class="btn-secondary" style="padding:0.25rem 0.6rem; font-size:0.8rem; color:#ef4444;" data-del-comment="${c.id}">מחק</button>
      </div>
      <div style="font-size:0.8rem; color:var(--text-subtle); margin-bottom:0.4rem;">
        פוסט: ${c.post_slug} • ${formatHebrewDate(c.created_at)}
      </div>
      <p class="comment-body">${c.content}</p>
    </div>
  `
    )
    .join('');

  wrap.querySelectorAll('[data-del-comment]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await supabase.from('comments').delete().eq('id', btn.dataset.delComment);
      showToast('התגובה נמחקה');
      loadInbox();
    });
  });
}

async function init() {
  hydrate3dIcons();
  initThemeToggle();
  initToolbar();
  initTabs();

  supabase = await getSupabase();
  if (!supabase) {
    showToast('יש להזין את פרטי Supabase ב-src/js/config.js כדי להפעיל את פאנל הניהול');
    return;
  }

  const showDashboard = () => {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('dashboard-section').style.display = 'block';
    document.getElementById('logout-btn').style.display = 'inline-flex';
  };

  const { data: { session } } = await supabase.auth.getSession();
  if (session) showDashboard();

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast('שגיאת התחברות: ' + error.message);
    } else {
      showToast('התחברת בהצלחה!');
      showDashboard();
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.reload();
  });

  document.getElementById('reset-post-btn').addEventListener('click', () => {
    document.getElementById('post-form').reset();
    document.getElementById('post-id').value = '';
    document.getElementById('rich-editor').innerHTML = '';
  });

  document.getElementById('post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const contentHtml = document.getElementById('rich-editor').innerHTML.trim();
    const wordCount = contentHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    const readingTime = Math.max(1, Math.round(wordCount / 180));

    const postData = {
      id: document.getElementById('post-id').value || undefined,
      title: document.getElementById('post-title').value.trim(),
      slug: document.getElementById('post-slug').value.trim().toLowerCase().replace(/\s+/g, '-'),
      category: document.getElementById('post-category').value.trim() || 'כללי',
      tags: document.getElementById('post-tags').value.split(',').map((t) => t.trim()).filter(Boolean),
      excerpt: document.getElementById('post-excerpt').value.trim(),
      cover_image: document.getElementById('post-cover').value.trim(),
      content_html: contentHtml,
      reading_time: readingTime,
      published: document.getElementById('post-published').checked,
      featured: document.getElementById('post-featured').checked
    };

    try {
      const saved = await savePost(postData);
      showToast('הפוסט נשמר בהצלחה! 🎉');

      if (document.getElementById('post-send-push').checked && saved.published) {
        const { error } = await supabase.functions.invoke('send-push', {
          body: {
            title: saved.title,
            body: saved.excerpt || 'פוסט חדש עלה בבלוג של לב טוב דיגיטל!',
            url: `https://digital.levtov.uk/post.html?slug=${encodeURIComponent(saved.slug)}`
          }
        });
        if (!error) showToast('התראת הדפדפן נשלחה לכל המנויים 🔔');
      }
    } catch (err) {
      showToast('שגיאה בשמירה: ' + err.message);
    }
  });
}

init();
