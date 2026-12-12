import React, { useEffect, useRef, useState } from 'react';
import {
  askOpenRouterCoach,
  buildCopyableSocraticPrompt,
  DEFAULT_FREE_ROUTER_ID,
  DEFAULT_OPENROUTER_MODELS,
  fetchLiveFreeModels,
  type CoachContext
} from '../services/openrouter';
import { IconClose, IconCopy, IconReset, IconSpark } from './Icons';
import type { CoachMessage, OpenRouterModel } from '../types';

interface AiCoachDrawerProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (nextKey: string) => void;
  selectedModel: string;
  customModel: string;
  onChangeModel: (model: string, customModel: string) => void;
  context: CoachContext;
}

export const AiCoachDrawer: React.FC<AiCoachDrawerProps> = ({
  open,
  onClose,
  apiKey,
  onSaveApiKey,
  selectedModel,
  customModel,
  onChangeModel,
  context
}) => {
  const [models, setModels] = useState<OpenRouterModel[]>(DEFAULT_OPENROUTER_MODELS);
  const [refreshStatus, setRefreshStatus] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [showKey, setShowKey] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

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

  const activeModel = customModel.trim() || selectedModel || DEFAULT_FREE_ROUTER_ID;

  const handleRefreshModels = async () => {
    setRefreshing(true);
    setRefreshStatus('Ücretsiz modeller OpenRouter üzerinden kontrol ediliyor…');
    const res = await fetchLiveFreeModels();
    setModels(res.models);
    setRefreshStatus(res.note);
    setRefreshing(false);
  };

  const handleCopyPrompt = async () => {
    const prompt = buildCopyableSocraticPrompt({ ...context, studentQuestion: question });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyFeedback('Sokratik prompt panoya kopyalandı. İstediğiniz yapay zeka aracına yapıştırabilirsiniz.');
    } catch {
      setCopyFeedback('Pano erişimi engellendi; aşağıdaki metni seçip kopyalayın.');
      setMessages((prev) => [
        ...prev,
        {
          id: `copy-${Date.now()}`,
          role: 'assistant',
          content: prompt,
          createdAt: Date.now()
        }
      ]);
    }
    window.setTimeout(() => setCopyFeedback(''), 4500);
  };

  const handleAsk = async (overrideModel?: string) => {
    const modelToUse = overrideModel ?? activeModel;
    const studentQ =
      question.trim() || 'Kodumdaki hatayı veya mantık eksikliğini tam çözümü vermeden adım adım açıklar mısın?';
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        content: studentQ,
        createdAt: Date.now()
      }
    ]);
    setQuestion('');
    setLoading(true);

    const res = await askOpenRouterCoach(apiKey, modelToUse, {
      ...context,
      studentQuestion: studentQ
    });

    if (res.ok && res.reply) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply!,
          model: res.modelUsed,
          createdAt: Date.now()
        }
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'system-error',
          content: res.errorMessage ?? 'OpenRouter isteği tamamlanamadı. Modeli değiştirip tekrar deneyin.',
          model: res.modelUsed,
          canSwitchToFreeRouter: res.canSwitchToFreeRouter,
          createdAt: Date.now()
        }
      ]);
    }
    setLoading(false);
  };

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coach-drawer-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer">
        <div className="panel-header">
          <div>
            <h2 id="coach-drawer-title" className="panel-title">
              BozkırAI Kod Koçu (OpenRouter BYOK)
            </h2>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
              Sokratik Öğretmen · Tam çözüm kodu vermez, yol gösterir
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Kod Koçu panelini kapat"
          >
            <IconClose size={13} />
            Kapat
          </button>
        </div>

        <div className="drawer-body">
          <div className="privacy-note">
            <strong>Yerel Gizlilik Notu:</strong> API anahtarınız (<code translate="no">sk-or-v1-…</code>) yalnızca
            tarayıcınızda (<code translate="no">localStorage</code>) saklanır ve hiçbir BozkırEdu sunucusuna gönderilmez.
            Ücretsiz (<code translate="no">:free</code>) modellerde OpenRouter hesap gizlilik ayarlarınızı kontrol edin ve
            kişisel veri paylaşmayın.
          </div>

          <div className="field">
            <label htmlFor="or-api-key">OpenRouter API Anahtarı (İsteğe Bağlı)</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                id="or-api-key"
                name="openrouter_api_key"
                type={showKey ? 'text' : 'password'}
                className="input"
                placeholder="sk-or-v1-…"
                value={apiKey}
                onChange={(e) => onSaveApiKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowKey((s) => !s)}
                aria-pressed={showKey}
              >
                {showKey ? 'Gizle' : 'Göster'}
              </button>
            </div>
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <label htmlFor="or-model-select">Ücretsiz Model Seçimi</label>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleRefreshModels}
                disabled={refreshing}
              >
                <IconReset size={12} />
                {refreshing ? 'Yenileniyor…' : 'Canlı Ücretsiz Modelleri Yenile'}
              </button>
            </div>
            <select
              id="or-model-select"
              name="openrouter_model"
              className="select"
              value={selectedModel}
              onChange={(e) => onChangeModel(e.target.value, '')}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.id}
                </option>
              ))}
            </select>
            <span role="status" aria-live="polite" style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', minHeight: 16 }}>
              {refreshStatus}
            </span>
          </div>

          <div className="field">
            <label htmlFor="or-custom-model">Özel Model ID (Doluysa üstteki seçimi geçersiz kılar)</label>
            <input
              id="or-custom-model"
              name="openrouter_custom_model"
              className="input"
              placeholder="Örn. openrouter/free…"
              value={customModel}
              onChange={(e) => onChangeModel(selectedModel, e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleAsk()}
              disabled={loading}
              style={{ flex: 1 }}
            >
              <IconSpark size={14} />
              {loading ? 'Koç Düşünüyor…' : 'AI Koça Sor'}
            </button>
            <button type="button" className="btn" onClick={handleCopyPrompt}>
              <IconCopy size={14} />
              Kopyalanabilir Prompt
            </button>
          </div>

          <div role="status" aria-live="polite">
            {copyFeedback && (
              <div className="ok-box" style={{ marginBottom: 0 }}>
                {copyFeedback}
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="coach-question">Koça Özel Soru (İsteğe Bağlı)</label>
            <textarea
              id="coach-question"
              name="coach_question"
              className="input"
              rows={2}
              placeholder="Örn. 4. satırdaki döngüm neden son elemanı atlıyor…"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </div>

          <div className="chat-list" aria-live="polite">
            {messages.length === 0 && (
              <div className="empty-state">
                <strong style={{ fontSize: 'var(--text-sm)' }}>Aktif kodunuz bağlama hazır</strong>
                <p>
                  Editördeki kodunuz ve son hata çıktınız otomatik eklenir. API anahtarınız yoksa bile{' '}
                  <strong>Kopyalanabilir Prompt</strong> ile tek tıkla kopyalayabilirsiniz.
                </p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.role}`}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: 4, opacity: 0.78 }}>
                  {m.role === 'user'
                    ? 'Siz'
                    : m.role === 'assistant'
                      ? `BozkırAI Koç (${m.model ?? activeModel})`
                      : 'Bağlantı / Hız Limiti Uyarısı'}
                </div>
                <div>{m.content}</div>
                {m.canSwitchToFreeRouter && (
                  <div style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        onChangeModel(DEFAULT_FREE_ROUTER_ID, '');
                        handleAsk(DEFAULT_FREE_ROUTER_ID);
                      }}
                    >
                      <span translate="no">openrouter/free</span> ile Tekrar Dene
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
export default AiCoachDrawer;
