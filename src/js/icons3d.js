/**
 * מערכת אייקונים תלת-ממד מובנית (3D Glossy/Glass SVG) — 0ms טעינה, 100% חדות, ללא שברים
 */
export const ICONS_3D_SVG = {
  heart: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="h3d" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#FF9EBB"/>
        <stop offset="45%" stop-color="#F43F5E"/>
        <stop offset="100%" stop-color="#9F1239"/>
      </radialGradient>
      <linearGradient id="hShine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M24 42.5C24 42.5 6 31.4 6 17.8C6 11.6 10.9 7 16.6 7C20.2 7 22.8 8.9 24 11.4C25.2 8.9 27.8 7 31.4 7C37.1 7 42 11.6 42 17.8C42 31.4 24 42.5 24 42.5Z" fill="url(#h3d)"/>
    <ellipse cx="16.5" cy="14.5" rx="5" ry="3.2" transform="rotate(-28 16.5 14.5)" fill="url(#hShine)"/>
  </svg>`,

  bell: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="b3d" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stop-color="#FEF08A"/>
        <stop offset="48%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#B45309"/>
      </radialGradient>
      <radialGradient id="bClap" cx="40%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FDE68A"/>
        <stop offset="100%" stop-color="#92400E"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="39" r="5" fill="url(#bClap)"/>
    <path d="M24 7C16.2 7 11 12.6 11 20.5V27.2L7.5 32.5C6.8 33.6 7.6 35 8.9 35H39.1C40.4 35 41.2 33.6 40.5 32.5L37 27.2V20.5C37 12.6 31.8 7 24 7Z" fill="url(#b3d)"/>
    <ellipse cx="19" cy="17" rx="3.2" ry="6.5" transform="rotate(14 19 17)" fill="#FFFFFF" fill-opacity="0.45"/>
    <circle cx="35" cy="11" r="5" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>
  </svg>`,

  laptop: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="lScr" x1="8" y1="8" x2="40" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#60A5FA"/>
        <stop offset="50%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="#1D4ED8"/>
      </linearGradient>
      <linearGradient id="lBase" x1="4" y1="33" x2="44" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#E2E8F0"/>
        <stop offset="100%" stop-color="#94A3B8"/>
      </linearGradient>
    </defs>
    <rect x="8" y="9" width="32" height="23" rx="4.5" fill="#1E293B"/>
    <rect x="10.5" y="11.5" width="27" height="18" rx="2.5" fill="url(#lScr)"/>
    <path d="M13 14L26 14L19 27H13V14Z" fill="#FFFFFF" fill-opacity="0.18"/>
    <path d="M4 34.5C4 33.4 4.9 32.5 6 32.5H42C43.1 32.5 44 33.4 44 34.5V35.5C44 37.7 42.2 39.5 40 39.5H8C5.8 39.5 4 37.7 4 35.5V34.5Z" fill="url(#lBase)"/>
    <rect x="19" y="34" width="10" height="2" rx="1" fill="#64748B" fill-opacity="0.5"/>
  </svg>`,

  puzzle: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="p3d" cx="30%" cy="25%" r="75%">
        <stop offset="0%" stop-color="#C4B5FD"/>
        <stop offset="50%" stop-color="#8B5CF6"/>
        <stop offset="100%" stop-color="#5B21B6"/>
      </radialGradient>
    </defs>
    <path d="M19 9C19 6.8 20.8 5 23 5C25.2 5 27 6.8 27 9V11H35C36.7 11 38 12.3 38 14V21H40C42.2 21 44 22.8 44 25C44 27.2 42.2 29 40 29H38V37C38 38.7 36.7 40 35 40H12C10.3 40 9 38.7 9 37V14C9 12.3 10.3 11 12 11H19V9Z" fill="url(#p3d)"/>
    <ellipse cx="18" cy="18" rx="6" ry="3.5" transform="rotate(-25 18 18)" fill="#FFFFFF" fill-opacity="0.32"/>
  </svg>`,

  globe: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="g3d" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#67E8F9"/>
        <stop offset="50%" stop-color="#0EA5E9"/>
        <stop offset="100%" stop-color="#0369A1"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="18" fill="url(#g3d)"/>
    <path d="M14 17C16 14 21 13 24 15C27 17 26 21 29 22C32 23 35 20 37 22C38 25 36 31 32 34C28 36 25 33 23 30C21 27 16 28 14 24C12 20 13 18 14 17Z" fill="#34D399" fill-opacity="0.85"/>
    <ellipse cx="17" cy="15" rx="6" ry="3.5" transform="rotate(-32 17 15)" fill="#FFFFFF" fill-opacity="0.45"/>
  </svg>`,

  bolt: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="z3d" x1="14" y1="6" x2="34" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FDE047"/>
        <stop offset="50%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#EA580C"/>
      </linearGradient>
    </defs>
    <path d="M27.5 5L11 26.5H23L20.5 43L37 21.5H25L27.5 5Z" fill="url(#z3d)"/>
    <path d="M26 9L15 24.5H21.5L26 9Z" fill="#FFFFFF" fill-opacity="0.45"/>
  </svg>`,

  gem: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="d3d" x1="8" y1="8" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#A5F3FC"/>
        <stop offset="45%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#4F46E5"/>
      </linearGradient>
    </defs>
    <path d="M14 9H34L42 19L24 41L6 19L14 9Z" fill="url(#d3d)"/>
    <path d="M14 9L24 19L34 9H14Z" fill="#FFFFFF" fill-opacity="0.48"/>
    <path d="M6 19H24L24 41L6 19Z" fill="#000000" fill-opacity="0.1"/>
  </svg>`,

  antenna: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="a3d" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#6EE7B7"/>
        <stop offset="55%" stop-color="#10B981"/>
        <stop offset="100%" stop-color="#047857"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="7" fill="url(#a3d)"/>
    <path d="M15 15C10 20 10 28 15 33" stroke="#10B981" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M33 15C38 20 38 28 33 33" stroke="#10B981" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M9.5 10.5C2.5 17.5 2.5 30.5 9.5 37.5" stroke="#34D399" stroke-width="3" stroke-linecap="round" stroke-opacity="0.55"/>
    <path d="M38.5 10.5C45.5 17.5 45.5 30.5 38.5 37.5" stroke="#34D399" stroke-width="3" stroke-linecap="round" stroke-opacity="0.55"/>
  </svg>`,

  speech: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <radialGradient id="s3d" cx="30%" cy="25%" r="75%">
        <stop offset="0%" stop-color="#93C5FD"/>
        <stop offset="50%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="#1E40AF"/>
      </radialGradient>
    </defs>
    <path d="M24 8C13.5 8 6 14.7 6 23C6 27.3 8.1 31.1 11.4 33.8L8.5 41L16.8 37.5C19 38.1 21.5 38.5 24 38.5C34.5 38.5 42 31.8 42 23C42 14.7 34.5 8 24 8Z" fill="url(#s3d)"/>
    <circle cx="17" cy="23" r="2.5" fill="#FFFFFF"/>
    <circle cx="24" cy="23" r="2.5" fill="#FFFFFF"/>
    <circle cx="31" cy="23" r="2.5" fill="#FFFFFF"/>
  </svg>`,

  shopping: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="sh3d" x1="10" y1="14" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FDBA74"/>
        <stop offset="50%" stop-color="#F97316"/>
        <stop offset="100%" stop-color="#C2410C"/>
      </linearGradient>
    </defs>
    <path d="M17 16V12C17 8.7 19.7 6 23 6H25C28.3 6 31 8.7 31 12V16" stroke="#EA580C" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="9" y="15" width="30" height="27" rx="7" fill="url(#sh3d)"/>
    <ellipse cx="18" cy="22" rx="6" ry="2.5" fill="#FFFFFF" fill-opacity="0.35"/>
  </svg>`,

  pen: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="pen3d" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#818CF8"/>
        <stop offset="100%" stop-color="#4338CA"/>
      </linearGradient>
    </defs>
    <path d="M33.5 7.5L40.5 14.5L18.5 36.5L8.5 39.5L11.5 29.5L33.5 7.5Z" fill="url(#pen3d)"/>
    <path d="M29.5 11.5L36.5 18.5" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.5"/>
  </svg>`,

  sun: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d icon-3d-sm" aria-hidden="true">
    <defs>
      <radialGradient id="sun3d" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FEF08A"/>
        <stop offset="60%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#D97706"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="11" fill="url(#sun3d)"/>
    <g stroke="#F59E0B" stroke-width="3.2" stroke-linecap="round">
      <line x1="24" y1="5" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="43"/>
      <line x1="5" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="43" y2="24"/>
      <line x1="10.5" y1="10.5" x2="13.5" y2="13.5"/><line x1="34.5" y1="34.5" x2="37.5" y2="37.5"/>
      <line x1="37.5" y1="10.5" x2="34.5" y2="13.5"/><line x1="13.5" y1="34.5" x2="10.5" y2="37.5"/>
    </g>
  </svg>`,

  moon: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d icon-3d-sm" aria-hidden="true">
    <defs>
      <radialGradient id="moon3d" cx="30%" cy="25%" r="75%">
        <stop offset="0%" stop-color="#E0E7FF"/>
        <stop offset="55%" stop-color="#818CF8"/>
        <stop offset="100%" stop-color="#3730A3"/>
      </radialGradient>
    </defs>
    <path d="M34 31.5C25.2 31.5 18 24.3 18 15.5C18 12.6 18.8 9.9 20.1 7.6C13.1 9.3 8 15.6 8 23.2C8 32 15.2 39.2 24 39.2C30.8 39.2 36.6 34.9 38.9 28.9C37.4 30.5 35.8 31.5 34 31.5Z" fill="url(#moon3d)"/>
  </svg>`,

  sparkles: `<svg viewBox="0 0 48 48" fill="none" class="icon-3d" aria-hidden="true">
    <defs>
      <linearGradient id="sp3d" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FDE047"/>
        <stop offset="100%" stop-color="#F97316"/>
      </linearGradient>
    </defs>
    <path d="M24 5L28 19L42 23L28 27L24 41L20 27L6 23L20 19L24 5Z" fill="url(#sp3d)"/>
  </svg>`
};

export function icon3d(name, sizeClass = '') {
  const svg = ICONS_3D_SVG[name] || ICONS_3D_SVG.sparkles;
  if (!sizeClass) return svg;
  return svg.replace('class="icon-3d"', `class="icon-3d ${sizeClass}"`);
}
