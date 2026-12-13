import { DEFAULT_THEME, isValidTheme } from '../data/themes';
import { DEFAULT_FREE_ROUTER_ID } from './openrouter';
import type { ImportMode, StoredProgress, ThemeId } from '../types';

export const STORAGE_KEY = 'bozkiredu_kod_progress_v1';
export const THEME_BOOT_KEY = 'bozkiredu_kod_theme';
export const LOW_RAM_BOOT_KEY = 'bozkiredu_kod_low_ram';
export const OPENROUTER_KEY_STORAGE = 'bozkiredu_kod_openrouter_key';

const IDB_NAME = 'bozkiredu-kod-db';
const IDB_STORE = 'state';
const IDB_RECORD_KEY = 'progress';

export function createDefaultProgress(): StoredProgress {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    profile: {
      name: '',
      school: ''
    },
    theme: DEFAULT_THEME,
    lowRam: false,
    sidebarCollapsed: false,
    completedTaskIds: [],
    completedBugHuntIds: [],
    drafts: {},
    sandboxDrafts: {
      python: `# BozkırEdu Python Atölyesi (Çevrimdışı Hazır)\nad = "BozkırEdu"\nnotlar = [85, 92, 78, 96]\nortalama = sum(notlar) / len(notlar)\n\nprint(f"{ad} sınıf ortalaması: {ortalama:.1f}")\nfor i, puan in enumerate(notlar, 1):\n    durum = "Başarılı" if puan >= 80 else "Geliştirilmeli"\n    print(f"Öğrenci {i}: {puan} -> {durum}")\n`,
      sql: `-- BozkırEdu SQL Laboratuvarı (Okul / Kütüphane / Satış)\nSELECT o.ad, o.sinif, d.ad AS ders, n.puan\nFROM notlar n\nINNER JOIN ogrenciler o ON n.ogrenci_id = o.id\nINNER JOIN dersler d ON n.ders_id = d.id\nWHERE n.puan >= 85\nORDER BY n.puan DESC;`,
      html: `<main class="kart">\n  <h1>BozkırEdu Web Atölyesi</h1>\n  <p id="mesaj">Butona tıklayarak etkileşimi test edin.</p>\n  <button id="sayacBtn">Tıkla: 0</button>\n</main>`,
      css: `.kart {\n  border: 2px solid #000;\n  padding: 20px;\n  max-width: 360px;\n}\nbutton {\n  background: #000;\n  color: #fff;\n  border: 0;\n  padding: 8px 14px;\n  font: inherit;\n  cursor: pointer;\n}`,
      js: `let sayac = 0;\nconst btn = document.getElementById('sayacBtn');\nconst msg = document.getElementById('mesaj');\n\nconsole.log('Web/JS sandbox hazır!');\nif (btn) {\n  btn.addEventListener('click', () => {\n    sayac += 1;\n    btn.textContent = 'Tıkla: ' + sayac;\n    msg.textContent = sayac + ' kez tıklandı.';\n    console.log('Sayaç güncellendi:', sayac);\n  });\n}`
    },
    aiModel: DEFAULT_FREE_ROUTER_ID,
    customAiModel: ''
  };
}

function sanitizeStringArray(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  return Array.from(new Set(arr.filter((x): x is string => typeof x === 'string')));
}

function sanitizeDrafts(obj: unknown): Record<string, string> {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string') out[k] = v;
  }
  return out;
}

export function normalizeProgress(raw: unknown): StoredProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const profileObj = (obj.profile && typeof obj.profile === 'object' ? obj.profile : {}) as Record<
    string,
    unknown
  >;
  const sandboxObj = (
    obj.sandboxDrafts && typeof obj.sandboxDrafts === 'object' ? obj.sandboxDrafts : {}
  ) as Record<string, unknown>;

  return {
    version: 1,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    profile: {
      name: typeof profileObj.name === 'string' ? profileObj.name.slice(0, 80) : '',
      school: typeof profileObj.school === 'string' ? profileObj.school.slice(0, 120) : ''
    },
    theme: isValidTheme(obj.theme) ? obj.theme : base.theme,
    lowRam: Boolean(obj.lowRam),
    sidebarCollapsed: Boolean(obj.sidebarCollapsed),
    completedTaskIds: sanitizeStringArray(obj.completedTaskIds),
    completedBugHuntIds: sanitizeStringArray(obj.completedBugHuntIds),
    drafts: sanitizeDrafts(obj.drafts),
    sandboxDrafts: {
      python: typeof sandboxObj.python === 'string' ? sandboxObj.python : base.sandboxDrafts.python,
      sql: typeof sandboxObj.sql === 'string' ? sandboxObj.sql : base.sandboxDrafts.sql,
      html: typeof sandboxObj.html === 'string' ? sandboxObj.html : base.sandboxDrafts.html,
      css: typeof sandboxObj.css === 'string' ? sandboxObj.css : base.sandboxDrafts.css,
      js: typeof sandboxObj.js === 'string' ? sandboxObj.js : base.sandboxDrafts.js
    },
    aiModel: typeof obj.aiModel === 'string' && obj.aiModel ? obj.aiModel : DEFAULT_FREE_ROUTER_ID,
    customAiModel: typeof obj.customAiModel === 'string' ? obj.customAiModel : ''
  };
}

export function loadProgressSync(): StoredProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = createDefaultProgress();
      const bootTheme = localStorage.getItem(THEME_BOOT_KEY);
      if (isValidTheme(bootTheme)) defaults.theme = bootTheme;
      const bootLowRam = localStorage.getItem(LOW_RAM_BOOT_KEY);
      if (bootLowRam === 'true') defaults.lowRam = true;
      return defaults;
    }
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveProgress(progress: StoredProgress): Promise<void> {
  const stamped: StoredProgress = {
    ...progress,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    localStorage.setItem(THEME_BOOT_KEY, stamped.theme);
    localStorage.setItem(LOW_RAM_BOOT_KEY, stamped.lowRam ? 'true' : 'false');
  } catch {
    // quota or private mode fallback
  }

  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(stamped, IDB_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function hydrateProgressFromIndexedDb(): Promise<StoredProgress | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result ? normalizeProgress(req.result) : null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export function loadOpenRouterKey(): string {
  try {
    return localStorage.getItem(OPENROUTER_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveOpenRouterKey(key: string): void {
  try {
    const clean = key.trim();
    if (!clean) {
      localStorage.removeItem(OPENROUTER_KEY_STORAGE);
    } else {
      localStorage.setItem(OPENROUTER_KEY_STORAGE, clean);
    }
  } catch {
    // ignore storage errors
  }
}

export function exportProgressJson(progress: StoredProgress): string {
  const safeExport: StoredProgress = {
    ...progress,
    version: 1,
    updatedAt: new Date().toISOString()
  };
  return JSON.stringify(safeExport, null, 2);
}

export function mergeOrOverwriteProgress(
  current: StoredProgress,
  incomingJson: string,
  mode: ImportMode
): { ok: true; progress: StoredProgress; summary: string } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(incomingJson);
  } catch {
    return { ok: false, error: 'Geçersiz JSON dosyası. Dosya biçimini kontrol edin.' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'JSON içeriği geçerli bir BozkırEdu Kod yedeği değil.' };
  }
  const incoming = normalizeProgress(parsed);

  if (mode === 'overwrite') {
    return {
      ok: true,
      progress: incoming,
      summary: `Yedek üzerine yazıldı (${incoming.completedTaskIds.length} görev, ${incoming.completedBugHuntIds.length} hata avı).`
    };
  }

  const mergedTasks = Array.from(
    new Set([...current.completedTaskIds, ...incoming.completedTaskIds])
  );
  const mergedBugs = Array.from(
    new Set([...current.completedBugHuntIds, ...incoming.completedBugHuntIds])
  );
  const mergedDrafts: Record<string, string> = {
    ...current.drafts,
    ...incoming.drafts
  };

  const merged: StoredProgress = {
    ...current,
    updatedAt: new Date().toISOString(),
    profile: {
      name: current.profile.name || incoming.profile.name,
      school: current.profile.school || incoming.profile.school
    },
    theme: (current.theme || incoming.theme) as ThemeId,
    lowRam: current.lowRam || incoming.lowRam,
    completedTaskIds: mergedTasks,
    completedBugHuntIds: mergedBugs,
    drafts: mergedDrafts,
    sandboxDrafts: {
      python: current.sandboxDrafts.python || incoming.sandboxDrafts.python,
      sql: current.sandboxDrafts.sql || incoming.sandboxDrafts.sql,
      html: current.sandboxDrafts.html || incoming.sandboxDrafts.html,
      css: current.sandboxDrafts.css || incoming.sandboxDrafts.css,
      js: current.sandboxDrafts.js || incoming.sandboxDrafts.js
    }
  };

  return {
    ok: true,
    progress: merged,
    summary: `İlerleme birleştirildi (Toplam ${mergedTasks.length} görev, ${mergedBugs.length} hata avı).`
  };
}
