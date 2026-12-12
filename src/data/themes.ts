import type { ThemeId, ThemeMeta } from '../types';

export const DEFAULT_THEME: ThemeId = 'saf-beyaz';

export const THEMES: ThemeMeta[] = [
  {
    id: 'saf-beyaz',
    name: 'Saf Beyaz',
    description: 'BozkırEdu monokrom editöryal açık tema (#FFFFFF)',
    swatches: ['#FFFFFF', '#F5F5F5', '#000000'],
    isDark: false
  },
  {
    id: 'oled-siyah',
    name: 'OLED Siyah',
    description: 'Saf siyah (#000000) yüksek netlikte karanlık tema',
    swatches: ['#000000', '#111111', '#FFFFFF'],
    isDark: true
  },
  {
    id: 'kagit-murekkep',
    name: 'Kâğıt & Mürekkep',
    description: 'Uzun okuma seansları için sıcak kâğıt tonları',
    swatches: ['#F6F4EE', '#EAE6DC', '#171717'],
    isDark: false
  },
  {
    id: 'gece-grafit',
    name: 'Gece Grafit',
    description: 'Göz yormayan mat kömür ve gri kontrast',
    swatches: ['#131417', '#1C1E23', '#EDEDEF'],
    isDark: true
  },
  {
    id: 'terminal-yesil',
    name: 'Terminal',
    description: 'Klasik monokrom fosfor kodlama görünümü',
    swatches: ['#080D0A', '#101A14', '#C8F7D6'],
    isDark: true
  },
  {
    id: 'yuksek-kontrast',
    name: 'Yüksek Kontrast',
    description: 'WCAG AAA kalın çerçeveli erişilebilir görünüm',
    swatches: ['#FFFFFF', '#EFEFEF', '#000000'],
    isDark: false
  }
];

export function isValidTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some((t) => t.id === value);
}

export function applyThemeToDocument(theme: ThemeId, lowRam: boolean): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prevTheme = root.getAttribute('data-theme');
  const isSwap = prevTheme !== null && prevTheme !== theme;

  // Suppress transitions during theme swap so colors snap cleanly without smearing
  if (isSwap) {
    root.classList.add('theme-switching');
  }

  root.setAttribute('data-theme', theme);
  root.setAttribute('data-low-ram', lowRam ? 'true' : 'false');
  const metaTheme = THEMES.find((t) => t.id === theme);
  if (metaTheme) {
    root.style.colorScheme = metaTheme.isDark ? 'dark' : 'light';
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute('content', metaTheme.swatches[0]);
    }
  }

  if (isSwap) {
    void root.offsetHeight;
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  }
}
