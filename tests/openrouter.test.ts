import { describe, expect, it, vi } from 'vitest';
import {
  askOpenRouterCoach,
  buildCopyableSocraticPrompt,
  buildOpenRouterPayload,
  DEFAULT_FREE_ROUTER_ID,
  DEFAULT_OPENROUTER_MODELS,
  fetchLiveFreeModels,
  filterFreeModelsFromResponse,
  mapOpenRouterError
} from '../src/services/openrouter';

describe('OpenRouter BYOK Kod Koçu Yardımcıları', () => {
  it('istenen 5 varsayılan ücretsiz modeli içerir', () => {
    const ids = DEFAULT_OPENROUTER_MODELS.map((m) => m.id);
    expect(ids).toEqual([
      'openrouter/free',
      'nvidia/nemotron-3-ultra-550b-a55b:free',
      'google/gemma-4-31b-it:free',
      'google/gemma-4-26b-a4b-it:free',
      'nvidia/nemotron-3.5-lightning:free'
    ]);
  });

  it('pricing.prompt === "0" olan :free modelleri filtreler ve varsayılanları korur', () => {
    const filtered = filterFreeModelsFromResponse([
      { id: 'paid/model', name: 'Paid', pricing: { prompt: '0.001' } },
      { id: 'meta-llama/llama-4:free', name: 'Llama 4 Free', pricing: { prompt: '0' } },
      { id: 'zero/not-free-tag', name: 'No Tag', pricing: { prompt: '0' } }
    ]);
    const ids = filtered.map((m) => m.id);
    expect(ids).toContain('openrouter/free');
    expect(ids).toContain('meta-llama/llama-4:free');
    expect(ids).not.toContain('paid/model');
    expect(ids).not.toContain('zero/not-free-tag');
  });

  it('canlı model listesi ağ hatasında yerleşik listeye düşer', async () => {
    const failingFetch = vi.fn().mockRejectedValue(new Error('offline'));
    const res = await fetchLiveFreeModels(failingFetch as unknown as typeof fetch);
    expect(res.fromLive).toBe(false);
    expect(res.models).toHaveLength(DEFAULT_OPENROUTER_MODELS.length);
  });

  it('Sokratik sistem istemi ve kopyalanabilir prompt üretir', () => {
    const ctx = {
      track: 'python' as const,
      taskTitle: 'PY-01 — Dikdörtgen Alanı',
      code: 'def f(a, b): return a + b',
      errorOutput: 'Beklenen 20, gerçek 9'
    };
    const payload = buildOpenRouterPayload('', ctx);
    expect(payload.model).toBe(DEFAULT_FREE_ROUTER_ID);
    expect(payload.messages[0].content).toContain('ASLA');
    expect(payload.messages[1].content).toContain('def f(a, b)');

    const copyable = buildCopyableSocraticPrompt(ctx);
    expect(copyable).toContain('tam çözüm kodunu VERME');
    expect(copyable).toContain('Beklenen 20, gerçek 9');
  });

  it('429 rate-limit hatasında kullanıcı dostu Türkçe mesaj ve openrouter/free önerisi üretir', () => {
    const mapped = mapOpenRouterError(429, 'google/gemma-4-31b-it:free');
    expect(mapped.ok).toBe(false);
    expect(mapped.canSwitchToFreeRouter).toBe(true);
    expect(mapped.errorMessage).toContain('429');
    expect(mapped.errorMessage).toContain('openrouter/free');
  });

  it('API anahtarı olmadan çağrıldığında yönlendirici hata döndürür', async () => {
    const res = await askOpenRouterCoach('', 'openrouter/free', {
      track: 'sql',
      code: 'SELECT * FROM ogrenciler;'
    });
    expect(res.ok).toBe(false);
    expect(res.errorMessage).toContain('Kopyalanabilir Prompt');
  });
});
