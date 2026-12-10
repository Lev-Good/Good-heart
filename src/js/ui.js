import { subscribeToPushNotifications } from './supabase.js?v=3.5.0';
import { icon3d } from './icons3d.js?v=3.5.0';

export { icon3d };

export function hydrate3dIcons() {
  document.querySelectorAll('[data-icon3d]').forEach((el) => {
    const name = el.getAttribute('data-icon3d');
    const size = el.getAttribute('data-icon3d-size') || '';
    el.innerHTML = icon3d(name, size);
  });
}

export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const updateIcon = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = icon3d(isDark ? 'sun' : 'moon', 'icon-3d-sm');
    btn.setAttribute('aria-label', isDark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה');
  };

  updateIcon();

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateIcon();
  });
}

export function initSpotlightCards() {
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    if (card.dataset.spotlightBound) return;
    card.dataset.spotlightBound = '1';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

export function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = `${pct}%`;
    },
    { passive: true }
  );
}

export function showToast(message) {
  let el = document.getElementById('lt-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'lt-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 3200);
}

export function initPushButtons() {
  const buttons = document.querySelectorAll('[data-push-subscribe]');
  const isSubscribed = localStorage.getItem('lt_push_subscribed') === '1';

  const markSubscribed = () => {
    buttons.forEach((btn) => {
      btn.classList.add('subscribed');
      const label = btn.querySelector('.btn-label');
      if (label) label.textContent = 'רשום להתראות ✓';
    });
  };

  if (isSubscribed) markSubscribed();

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await subscribeToPushNotifications();
        markSubscribed();
        showToast('נרשמת בהצלחה! תקבל התראה בדפדפן כשיעלה פוסט חדש 🔔');
      } catch (err) {
        showToast(err.message || 'לא ניתן להפעיל התראות בדפדפן זה');
      }
    });
  });
}

export function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06 }
  );
  els.forEach((el) => obs.observe(el));
}

export async function renderAliExpressWidget(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  try {
    const res = await fetch('./src/data/aliexpress_deals.json');
    if (!res.ok) return;
    const data = await res.json();
    const deals = (Array.isArray(data) ? data : data.deals || []).slice(0, 3);
    if (!deals.length) return;

    container.innerHTML = deals
      .map(
        (d) => `
      <a class="ali-deal-item" href="${d.url || d.link || '#'}" target="_blank" rel="noopener sponsored">
        ${d.image ? `<img class="ali-deal-thumb" src="${d.image}" alt="" loading="lazy" />` : ''}
        <div>
          <div class="ali-deal-title">${d.title || 'דיל מומלץ'}</div>
          ${d.price ? `<div class="ali-deal-price">${d.price}</div>` : ''}
        </div>
      </a>
    `
      )
      .join('');
  } catch {
    // ignore
  }
}

export function formatHebrewDate(isoString) {
  try {
    return new Intl.DateTimeFormat('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}
