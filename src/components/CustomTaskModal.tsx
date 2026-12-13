import React, { useMemo, useRef, useState } from 'react';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { buildCustomTaskShareUrl, decodeCustomTask, type CustomTaskDraft } from '../services/customTaskCodec';
import { generateQrMatrix } from '../utils/qrCode';
import { IconClose, IconCopy, IconPlay } from './Icons';
import type { CurriculumTask, Difficulty, TrackId } from '../types';

interface CustomTaskModalProps {
  open: boolean;
  initialTrack: TrackId;
  onClose: () => void;
  onLoadCustomTask: (task: CurriculumTask) => void;
}

const TRACK_DEFAULTS: Record<TrackId, Pick<CustomTaskDraft, 'starterCode' | 'runnerCode' | 'expectedOutput'>> = {
  python: {
    starterCode: `def kare(n):\n    # n sayisinin karesini dondurun\n    return 0\n`,
    runnerCode: `print(kare(5))`,
    expectedOutput: `25`
  },
  sql: {
    starterCode: `-- Ankara sehrindeki ogrencilerin adlarini listeleyin\nSELECT ad\nFROM ogrenciler\nWHERE sehir = 'Ankara'\nORDER BY ad ASC;`,
    runnerCode: '',
    expectedOutput: `Ayşe Yılmaz\nSelin Aydın\nZeynep Demir`
  },
  js: {
    starterCode: `function topla(a, b) {\n  return 0;\n}\n`,
    runnerCode: `console.log(topla(7, 8));`,
    expectedOutput: `15`
  }
};

export const CustomTaskModal: React.FC<CustomTaskModalProps> = ({
  open,
  initialTrack,
  onClose,
  onLoadCustomTask
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [track, setTrack] = useState<TrackId>(initialTrack);
  const [difficulty, setDifficulty] = useState<Difficulty>('kolay');
  const [title, setTitle] = useState('Sınıf İçi Alıştırma');
  const [description, setDescription] = useState('Verilen fonksiyonu veya sorguyu tamamlayıp testlerden geçirin.');
  const [starterCode, setStarterCode] = useState(TRACK_DEFAULTS[initialTrack].starterCode);
  const [bugHuntCode, setBugHuntCode] = useState('');
  const [runnerCode, setRunnerCode] = useState(TRACK_DEFAULTS[initialTrack].runnerCode);
  const [expectedOutput, setExpectedOutput] = useState(TRACK_DEFAULTS[initialTrack].expectedOutput);
  const [copyStatus, setCopyStatus] = useState('');

  useDialogA11y(open, dialogRef, closeBtnRef, onClose);

  const shareResult = useMemo(() => {
    const draft: CustomTaskDraft = {
      title: title || 'Özel Görev',
      track,
      difficulty,
      description: description || 'Özel görev açıklaması.',
      starterCode,
      bugHuntCode,
      testLabel: 'Öğretmen Doğrulaması',
      runnerCode,
      expectedOutput
    };
    const url = buildCustomTaskShareUrl(draft);
    try {
      const qr = generateQrMatrix(url);
      return { url, qr, error: '' };
    } catch (err) {
      return {
        url,
        qr: null,
        error: err instanceof Error ? err.message : 'QR oluşturulamadı.'
      };
    }
  }, [title, track, difficulty, description, starterCode, bugHuntCode, runnerCode, expectedOutput]);

  if (!open) return null;

  const handleTrackSwitch = (nextTrack: TrackId) => {
    setTrack(nextTrack);
    setStarterCode(TRACK_DEFAULTS[nextTrack].starterCode);
    setRunnerCode(TRACK_DEFAULTS[nextTrack].runnerCode);
    setExpectedOutput(TRACK_DEFAULTS[nextTrack].expectedOutput);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareResult.url);
      setCopyStatus('Görev bağlantısı panoya kopyalandı.');
    } catch {
      setCopyStatus('Pano erişimi engellendi; aşağıdaki bağlantıyı seçip kopyalayın.');
    }
    window.setTimeout(() => setCopyStatus(''), 4000);
  };

  const handleLaunch = () => {
    const hashPart = shareResult.url.split('#')[1] ?? '';
    const task = decodeCustomTask(hashPart);
    if (task) {
      window.location.hash = hashPart;
      onLoadCustomTask(task);
      onClose();
    }
  };

  return (
    <div
      className="overlay overlay-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-task-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="modal">
        <div className="panel-header">
          <h2 id="custom-task-title" className="panel-title">
            Öğretmen Özel Görev Paylaşımı (URL &amp; QR Kod)
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Özel görev penceresini kapat"
          >
            <IconClose size={13} />
            Kapat
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
            Sunucu veya üyelik gerektirmeden kendi sorunuzu oluşturun. Tüm görev ve test verisi üretilen bağlantının{' '}
            <code translate="no">#ozel=…</code> bölümünde taşınır.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <div className="field">
              <label htmlFor="ct-track">Ortam</label>
              <select
                id="ct-track"
                className="select"
                value={track}
                onChange={(e) => handleTrackSwitch(e.target.value as TrackId)}
              >
                <option value="python">Python</option>
                <option value="sql">SQL</option>
                <option value="js">JavaScript / Algoritma</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ct-diff">Seviye</label>
              <select
                id="ct-diff"
                className="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="kolay">Kolay</option>
                <option value="orta">Orta</option>
                <option value="zor">Zor</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="ct-title">Görev Başlığı</label>
            <input
              id="ct-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ct-desc">Problem Açıklaması</label>
            <textarea
              id="ct-desc"
              className="input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ct-starter">Başlangıç Kodu</label>
            <textarea
              id="ct-starter"
              className="input"
              style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
              rows={3}
              value={starterCode}
              onChange={(e) => setStarterCode(e.target.value)}
              spellCheck={false}
            />
          </div>

          <div className="field">
            <label htmlFor="ct-bughunt">Bozuk Hata Avı Kodu (İsteğe Bağlı)</label>
            <textarea
              id="ct-bughunt"
              className="input"
              style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
              rows={2}
              placeholder="Boş bırakırsanız başlangıç kodu kullanılır…"
              value={bugHuntCode}
              onChange={(e) => setBugHuntCode(e.target.value)}
              spellCheck={false}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {track !== 'sql' && (
              <div className="field">
                <label htmlFor="ct-runner">Test Çağrısı ({track === 'python' ? 'print(…)' : 'console.log(…)'})</label>
                <textarea
                  id="ct-runner"
                  className="input"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
                  rows={2}
                  value={runnerCode}
                  onChange={(e) => setRunnerCode(e.target.value)}
                  spellCheck={false}
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="ct-expected">
                {track === 'sql' ? 'Beklenen Satırlar (Sütunları | ile ayırın)' : 'Beklenen Çıktı (stdout)'}
              </label>
              <textarea
                id="ct-expected"
                className="input"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
                rows={2}
                value={expectedOutput}
                onChange={(e) => setExpectedOutput(e.target.value)}
                spellCheck={false}
              />
            </div>
          </div>

          <div className="qr-share-box">
            <div className="qr-preview" aria-label="Özel görev QR kodu">
              {shareResult.qr ? (
                <svg
                  viewBox={`0 0 ${shareResult.qr.size + 4} ${shareResult.qr.size + 4}`}
                  width={136}
                  height={136}
                  role="img"
                  aria-label="Paylaşım bağlantısı QR kodu"
                >
                  <rect width={shareResult.qr.size + 4} height={shareResult.qr.size + 4} fill="#ffffff" />
                  {shareResult.qr.modules.map((row, r) =>
                    row.map((dark, c) =>
                      dark ? <rect key={`${r}-${c}`} x={c + 2} y={r + 2} width={1} height={1} fill="#000000" /> : null
                    )
                  )}
                </svg>
              ) : (
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--err-ink)', padding: 8 }}>
                  {shareResult.error}
                </span>
              )}
            </div>

            <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label htmlFor="ct-url" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Paylaşılabilir Bağlantı
              </label>
              <input
                id="ct-url"
                className="input"
                readOnly
                value={shareResult.url}
                onFocus={(e) => e.currentTarget.select()}
                style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={handleCopyUrl}>
                  <IconCopy size={12} />
                  Bağlantıyı Kopyala
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleLaunch}>
                  <IconPlay size={12} />
                  Atölyede Önizle
                </button>
              </div>
              <div role="status" aria-live="polite" style={{ fontSize: 'var(--text-xs)', color: 'var(--ok-ink)' }}>
                {copyStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CustomTaskModal;
