import { subscribeToPushNotifications } from './supabase.js';

// אייקונים תלת-ממד מודרניים (Microsoft Fluent 3D Emoji CDN)
const FLUENT_3D_BASE = 'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis';

export const ICONS_3D = {
  heart: `${FLUENT_3D_BASE}/Smilies/Sparkling%20Heart.png`,
  bell: `${FLUENT_3D_BASE}/Objects/Bell.png`,
  pen: `${FLUENT_3D_BASE}/Objects/Fountain%20Pen.png`,
  laptop: `${FLUENT_3D_BASE}/Objects/Laptop.png`,
  puzzle: `${FLUENT_3D_BASE}/Activities/Puzzle%20Piece.png`,
  globe: `${FLUENT_3D_BASE}/Travel%20and%20places/Globe%20Showing%20Europe-Africa.png`,
  bolt: `${FLUENT_3D_BASE}/Travel%20and%20places/High%20Voltage.png`,
  gem: `${FLUENT_3D_BASE}/Objects/Gem%20Stone.png`,
  antenna: `${FLUENT_3D_BASE}/Objects/Satellite%20Antenna.png`,
  sparkles: `${FLUENT_3D_BASE}/Activities/Sparkles.png`,
  lock: `${FLUENT_3D_BASE}/Objects/Locked.png`,
  speech: `${FLUENT_3D_BASE}/Smilies/Speech%20Balloon.png`,
  shopping: `${FLUENT_3D_BASE}/Objects/Shopping%20Bags.png`,
  sun: `${FLUENT_3D_BASE}/Travel%20and%20places/Sun.png`,
  moon: `${FLUENT_3D_BASE}/Travel%20and%20places/Crescent%20Moon.png`
};

export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const updateIcon = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = `<img src="${isDark ? ICONS_3D.sun : ICONS_3D.moon}" alt="" class="icon-3d icon-3d-sm" />`;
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
    { threshold: 0.08 }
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
    // שקט אם אין קובץ דילים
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
