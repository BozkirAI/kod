import type { OpenRouterModel, TrackId } from '../types';

export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';
export const DEFAULT_FREE_ROUTER_ID = 'openrouter/free';

export const DEFAULT_OPENROUTER_MODELS: OpenRouterModel[] = [
  {
    id: 'openrouter/free',
    name: 'Otomatik Ücretsiz Yönlendirici (Varsayılan)',
    isDefault: true
  },
  {
    id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    name: 'NVIDIA Nemotron 3 Ultra 550B (:free)',
    isDefault: true
  },
  {
    id: 'google/gemma-4-31b-it:free',
    name: 'Google Gemma 4 31B IT (:free)',
    isDefault: true
  },
  {
    id: 'google/gemma-4-26b-a4b-it:free',
    name: 'Google Gemma 4 26B A4B IT (:free)',
    isDefault: true
  },
  {
    id: 'nvidia/nemotron-3.5-lightning:free',
    name: 'NVIDIA Nemotron 3.5 Lightning (:free)',
    isDefault: true
  }
];

export interface RawOpenRouterModelEntry {
  id?: string;
  name?: string;
  context_length?: number;
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
  };
}

export function filterFreeModelsFromResponse(
  rawData: RawOpenRouterModelEntry[]
): OpenRouterModel[] {
  const seen = new Set<string>();
  const merged: OpenRouterModel[] = [];

  // Always keep default curated models at the top
  for (const def of DEFAULT_OPENROUTER_MODELS) {
    seen.add(def.id);
    merged.push({ ...def });
  }

  for (const entry of rawData) {
    if (!entry || typeof entry.id !== 'string') continue;
    const promptPrice = entry.pricing?.prompt;
    const isZeroPrompt = promptPrice === '0' || promptPrice === 0 || promptPrice === '0.0';
    const isFreeId = entry.id.endsWith(':free') || entry.id === DEFAULT_FREE_ROUTER_ID;
    if (isZeroPrompt && isFreeId && !seen.has(entry.id)) {
      seen.add(entry.id);
      merged.push({
        id: entry.id,
        name: entry.name || entry.id,
        contextLength: entry.context_length
      });
    }
  }

  return merged;
}

export async function fetchLiveFreeModels(
  fetchImpl: typeof fetch = fetch
): Promise<{ models: OpenRouterModel[]; fromLive: boolean; note: string }> {
  try {
    const res = await fetchImpl(OPENROUTER_MODELS_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as { data?: RawOpenRouterModelEntry[] };
    const list = Array.isArray(json.data) ? filterFreeModelsFromResponse(json.data) : DEFAULT_OPENROUTER_MODELS;
    const liveExtras = Math.max(0, list.length - DEFAULT_OPENROUTER_MODELS.length);
    return {
      models: list,
      fromLive: true,
      note:
        liveExtras > 0
          ? `Canlı liste güncellendi (+${liveExtras} ek ücretsiz model bulundu).`
          : 'Canlı liste doğrulandı; yerleşik ücretsiz modeller güncel.'
    };
  } catch {
    return {
      models: [...DEFAULT_OPENROUTER_MODELS],
      fromLive: false,
      note: 'Canlı modellere ulaşılamadı (çevrimdışı veya ağ hatası). Yerleşik ücretsiz liste kullanılıyor.'
    };
  }
}

export interface CoachContext {
  track: TrackId;
  taskTitle?: string;
  taskDescription?: string;
  bugHuntMode?: boolean;
  code: string;
  errorOutput?: string;
  studentQuestion?: string;
}

export const SOCRATIC_SYSTEM_PROMPT = `Sen BozkırEdu Kod platformunun Sokratik Türkçe kodlama koçusun (BozkırAI Kod Koçu).
KESİN KURALLAR:
1. Öğrenciye ASLA doğrudan kopyalanabilecek tam çözüm kodunu verme.
2. Önce öğrencinin kodundaki hatanın HANGİ SATIRDA ve HANGİ MANTIKTA olduğunu en fazla 2-3 kısa, net Türkçe maddede açıkla.
3. Ardından öğrenciyi doğru çözüme kendi başına ulaştıracak 1 yönlendirici soru sor.
4. Gerektiğinde sadece tek bir kavramı veya tek satırlık sözdizimi örneğini gösterebilirsin; tam fonksiyon veya tam SQL sorgusu yazma.
5. Dilin sade, destekleyici, MTAL/lise bilişim öğrencisine uygun ve dikkat dağıtmayan biçimde olsun.`;

export function buildCoachUserPrompt(ctx: CoachContext): string {
  const trackLabel =
    ctx.track === 'python' ? 'Python' : ctx.track === 'sql' ? 'SQL' : 'JavaScript / Algoritma';
  const parts: string[] = [
    `Çalışma Ortamı: ${trackLabel}${ctx.bugHuntMode ? ' (Hata Avı Modu)' : ''}`
  ];
  if (ctx.taskTitle) {
    parts.push(`Görev: ${ctx.taskTitle}`);
  }
  if (ctx.taskDescription) {
    parts.push(`Problem Tanımı: ${ctx.taskDescription}`);
  }
  parts.push(`Öğrencinin Kodu:\n\`\`\`${ctx.track === 'js' ? 'javascript' : ctx.track}\n${ctx.code.trim() || '(boş)'}\n\`\`\``);
  if (ctx.errorOutput && ctx.errorOutput.trim()) {
    parts.push(`Çıktı / Hata / Test Sonucu:\n${ctx.errorOutput.trim()}`);
  }
  if (ctx.studentQuestion && ctx.studentQuestion.trim()) {
    parts.push(`Öğrencinin Sorusu: ${ctx.studentQuestion.trim()}`);
  } else {
    parts.push('Kodumdaki hatayı veya mantık eksikliğini bana tam cevabı vermeden 2-3 kısa adımda yol göstererek açıklar mısın?');
  }
  return parts.join('\n\n');
}

export function buildCopyableSocraticPrompt(ctx: CoachContext): string {
  return [
    'Lütfen bana Sokratik bir kodlama öğretmeni gibi yardımcı ol:',
    '- Doğrudan kopyalanacak tam çözüm kodunu VERME.',
    '- Hatanın hangi satırda ve hangi mantıkta olduğunu 2-3 kısa Türkçe adımda açıkla.',
    '- Sonunda beni çözüme götürecek tek bir ipucu sorusu sor.',
    '',
    '---',
    buildCoachUserPrompt(ctx)
  ].join('\n');
}

export function buildOpenRouterPayload(model: string, ctx: CoachContext) {
  return {
    model: model.trim() || DEFAULT_FREE_ROUTER_ID,
    temperature: 0.3,
    max_tokens: 450,
    messages: [
      { role: 'system', content: SOCRATIC_SYSTEM_PROMPT },
      { role: 'user', content: buildCoachUserPrompt(ctx) }
    ]
  };
}

export interface CoachApiResult {
  ok: boolean;
  reply?: string;
  modelUsed: string;
  errorMessage?: string;
  canSwitchToFreeRouter?: boolean;
}

export function mapOpenRouterError(status: number, model: string, rawBody?: string): CoachApiResult {
  if (status === 429) {
    return {
      ok: false,
      modelUsed: model,
      canSwitchToFreeRouter: model !== DEFAULT_FREE_ROUTER_ID,
      errorMessage:
        'Ücretsiz model hız sınırına (429 Rate Limit) ulaştı. Birkaç saniye bekleyip tekrar deneyebilir, `openrouter/free` otomatik yönlendiricisine geçebilir veya farklı bir `:free` model seçebilirsiniz.'
    };
  }
  if (status === 401 || status === 403) {
    return {
      ok: false,
      modelUsed: model,
      errorMessage:
        'OpenRouter API anahtarı geçersiz veya ücretsiz model gizlilik izni (OpenRouter Privacy Settings) kapalı. Anahtarınızı kontrol edin; ücretsiz modellerde OpenRouter hesap ayarlarından veri paylaşım iznini açmanız gerekebilir.'
    };
  }
  if (status === 404) {
    return {
      ok: false,
      modelUsed: model,
      canSwitchToFreeRouter: model !== DEFAULT_FREE_ROUTER_ID,
      errorMessage: `"${model}" modeli şu an kullanılamıyor (404). "Canlı Ücretsiz Modelleri Yenile" butonuna tıklayın veya \`openrouter/free\` modeline geçin.`
    };
  }
  return {
    ok: false,
    modelUsed: model,
    canSwitchToFreeRouter: model !== DEFAULT_FREE_ROUTER_ID,
    errorMessage: `OpenRouter isteği başarısız oldu (HTTP ${status}).${rawBody ? ` Detay: ${rawBody.slice(0, 120)}` : ''} Farklı bir ücretsiz model seçebilir veya "Kopyalanabilir Prompt" butonunu kullanabilirsiniz.`
  };
}

export async function askOpenRouterCoach(
  apiKey: string,
  model: string,
  ctx: CoachContext,
  fetchImpl: typeof fetch = fetch
): Promise<CoachApiResult> {
  const cleanKey = apiKey.trim();
  const chosenModel = model.trim() || DEFAULT_FREE_ROUTER_ID;
  if (!cleanKey) {
    return {
      ok: false,
      modelUsed: chosenModel,
      errorMessage:
        'OpenRouter API anahtarı girilmedi. Anahtar olmadan da "Kopyalanabilir Prompt" butonunu kullanabilirsiniz.'
    };
  }

  try {
    const payload = buildOpenRouterPayload(chosenModel, ctx);
    const res = await fetchImpl(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cleanKey}`,
        'HTTP-Referer': 'https://kod.bozkiredu.org',
        'X-Title': 'BozkirEdu Kod'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      let detail = '';
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        detail = errJson.error?.message ?? '';
      } catch {
        // ignore body parse failure
      }
      return mapOpenRouterError(res.status, chosenModel, detail);
    }

    const data = (await res.json()) as {
      model?: string;
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return {
        ok: false,
        modelUsed: data.model || chosenModel,
        canSwitchToFreeRouter: chosenModel !== DEFAULT_FREE_ROUTER_ID,
        errorMessage:
          'Model boş yanıt döndürdü. Lütfen `openrouter/free` veya farklı bir ücretsiz modelle tekrar deneyin.'
      };
    }

    return {
      ok: true,
      reply,
      modelUsed: data.model || chosenModel
    };
  } catch {
    return {
      ok: false,
      modelUsed: chosenModel,
      canSwitchToFreeRouter: chosenModel !== DEFAULT_FREE_ROUTER_ID,
      errorMessage:
        'Ağ bağlantısı kurulamadı (çevrimdışı olabilirsiniz). Kod çalıştırma ve testler internetsiz devam eder; yapay zeka için "Kopyalanabilir Prompt" butonunu kullanabilirsiniz.'
    };
  }
}
