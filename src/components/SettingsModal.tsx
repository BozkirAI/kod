import React, { useEffect, useRef, useState } from 'react';
import { THEMES } from '../data/themes';
import { exportProgressJson } from '../services/storage';
import { IconClose } from './Icons';
import type { ImportMode, StoredProgress, ThemeId } from '../types';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  progress: StoredProgress;
  onUpdateProfile: (name: string, school: string) => void;
  onChangeTheme: (theme: ThemeId) => void;
  onToggleLowRam: (next: boolean) => void;
  onImportJson: (jsonText: string, mode: ImportMode) => { ok: boolean; message: string };
  onResetAll: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  progress,
  onUpdateProfile,
  onChangeTheme,
  onToggleLowRam,
  onImportJson,
  onResetAll
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>('merge');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bozkiredu-kod-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({
      ok: true,
      text: 'İlerleme yedeği .json olarak indirildi (API anahtarınız güvenliğiniz için dışa aktarılmaz).'
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportJson(text, importMode);
    setStatus({ ok: res.ok, text: res.message });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div
      className="overlay overlay-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="panel-header">
          <h2 id="settings-modal-title" className="panel-title">
            Ayarlar, Tema ve Yerel Yedekleme
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Ayarlar penceresini kapat"
          >
            <IconClose size={13} />
            Kapat
          </button>
        </div>

        <div className="modal-body">
          {/* Guest profile */}
          <section>
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Konuk Profili (Sıfır Üyelik · Tamamen Yerel)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
              <div className="field">
                <label htmlFor="guest-name">Ad Soyad (İsteğe Bağlı)</label>
                <input
                  id="guest-name"
                  name="guest_name"
                  autoComplete="name"
                  className="input"
                  placeholder="Örn. Zeynep Demir…"
                  value={progress.profile.name}
                  onChange={(e) => onUpdateProfile(e.target.value, progress.profile.school)}
                />
              </div>
              <div className="field">
                <label htmlFor="guest-school">Okul / Sınıf (İsteğe Bağlı)</label>
                <input
                  id="guest-school"
                  name="guest_school"
                  autoComplete="organization"
                  className="input"
                  placeholder="Örn. Anadolu MTAL · 10-B…"
                  value={progress.profile.school}
                  onChange={(e) => onUpdateProfile(progress.profile.name, e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Themes */}
          <section>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                flexWrap: 'wrap'
              }}
            >
              <h3 className="panel-title">Tema Seçimi ({THEMES.length} Hazır Tema)</h3>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={progress.lowRam}
                  onChange={(e) => onToggleLowRam(e.target.checked)}
                />
                <span>Animasyonsuz / Düşük RAM Modu</span>
              </label>
            </div>
            <div className="theme-grid">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-card ${progress.theme === t.id ? 'active' : ''}`}
                  onClick={() => onChangeTheme(t.id)}
                  aria-pressed={progress.theme === t.id}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <strong style={{ fontSize: 'var(--text-sm)' }}>{t.name}</strong>
                    <div className="swatch-row" aria-hidden="true">
                      {t.swatches.map((hex, i) => (
                        <span key={i} className="swatch" style={{ background: hex }} />
                      ))}
                    </div>
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{t.description}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Export / Import */}
          <section>
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              İlerleme Yedekleme (.json Dışa / İçe Aktar)
            </h3>
            <p style={{ margin: '0 0 10px', fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
              Çözülen görevler, hata avı kayıtları ve kod taslakları cihazınızda (<code translate="no">localStorage</code> +{' '}
              <code translate="no">IndexedDB</code>) saklanır.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleExport}>
                JSON Yedeği İndir
              </button>

              <div className="seg-group" role="group" aria-label="İçe aktarma modu">
                <button
                  type="button"
                  aria-pressed={importMode === 'merge'}
                  className={`seg-btn ${importMode === 'merge' ? 'active' : ''}`}
                  onClick={() => setImportMode('merge')}
                >
                  Birleştir
                </button>
                <button
                  type="button"
                  aria-pressed={importMode === 'overwrite'}
                  className={`seg-btn ${importMode === 'overwrite' ? 'active' : ''}`}
                  onClick={() => setImportMode('overwrite')}
                >
                  Üzerine Yaz
                </button>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
                id="json-import-file"
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => fileRef.current?.click()}
              >
                JSON Yedek Yükle
              </button>
            </div>

            <div role="status" aria-live="polite">
              {status && (
                <div className={status.ok ? 'ok-box' : 'error-box'} style={{ marginTop: 10, marginBottom: 0 }}>
                  {status.text}
                </div>
              )}
            </div>
          </section>

          {/* Reset & Credits */}
          <section style={{ borderTop: 'var(--border-w) solid var(--border)', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <img
                    src="/bozkiredu-wordmark.png"
                    alt="BozkırEdu"
                    width={97}
                    height={22}
                    className="brand-logo brand-logo-sm"
                    loading="lazy"
                  />
                  <strong translate="no" style={{ color: 'var(--ink)' }}>
                    Kod
                  </strong>
                  <span>(<span translate="no">kod.bozkiredu.org</span>)</span>
                </div>
                <span>
                  Geliştirici: Deniz Çınar Güven (<span translate="no">BozkırAI / BozkırEdu</span>) · Lisans: MIT (kod) + CC BY-SA 4.0 (görev içerikleri)
                </span>
              </div>
              {!confirmReset ? (
                <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(true)}>
                  Yerel Veriyi Sıfırla
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ borderColor: 'var(--err-border)', color: 'var(--err-ink)' }}
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                      setStatus({
                        ok: true,
                        text: `Yerel ilerleme (${progress.completedTaskIds.length} görev ve taslaklar) sıfırlandı.`
                      });
                    }}
                  >
                    Veriyi Sil
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setConfirmReset(false)}>
                    Vazgeç
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
export default SettingsModal;
