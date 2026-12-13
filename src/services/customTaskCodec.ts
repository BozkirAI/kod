import type { CurriculumTask, Difficulty, TrackId } from '../types';

export interface CustomTaskDraft {
  title: string;
  track: TrackId;
  difficulty: Difficulty;
  description: string;
  starterCode: string;
  bugHuntCode?: string;
  bugHuntPrompt?: string;
  testLabel: string;
  runnerCode: string;
  expectedOutput: string;
}

interface CompactPayload {
  v: 1;
  t: TrackId;
  d: Difficulty;
  n: string;
  q: string;
  s: string;
  b?: string;
  bp?: string;
  tl?: string;
  rc?: string;
  eo?: string;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function encodeCustomTask(draft: CustomTaskDraft): string {
  const payload: CompactPayload = {
    v: 1,
    t: draft.track,
    d: draft.difficulty,
    n: draft.title.trim(),
    q: draft.description.trim(),
    s: draft.starterCode
  };
  if (draft.bugHuntCode?.trim()) payload.b = draft.bugHuntCode;
  if (draft.bugHuntPrompt?.trim()) payload.bp = draft.bugHuntPrompt.trim();
  if (draft.testLabel.trim()) payload.tl = draft.testLabel.trim();
  if (draft.runnerCode.trim()) payload.rc = draft.runnerCode;
  if (draft.expectedOutput.trim()) payload.eo = draft.expectedOutput.trim();

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function buildCustomTaskShareUrl(draft: CustomTaskDraft, origin?: string): string {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : 'https://kod.bozkiredu.org');
  const encoded = encodeCustomTask(draft);
  return `${base}/?sayfa=atolye&ortam=${draft.track}#ozel=${encoded}`;
}

export function decodeCustomTask(encoded: string): CurriculumTask | null {
  try {
    const clean = encoded.trim().replace(/^#?ozel=/, '');
    if (!clean) return null;
    const json = new TextDecoder().decode(fromBase64Url(clean));
    const parsed = JSON.parse(json) as Partial<CompactPayload>;
    if (
      parsed.v !== 1 ||
      (parsed.t !== 'python' && parsed.t !== 'sql' && parsed.t !== 'js') ||
      typeof parsed.n !== 'string' ||
      typeof parsed.q !== 'string' ||
      typeof parsed.s !== 'string'
    ) {
      return null;
    }

    const diff: Difficulty =
      parsed.d === 'kolay' || parsed.d === 'orta' || parsed.d === 'zor' ? parsed.d : 'kolay';

    const tests: CurriculumTask['tests'] =
      parsed.t === 'sql'
        ? [
            {
              id: 'custom-t1',
              label: parsed.tl || 'Özel SQL Doğrulaması',
              expectedRows: parsed.eo
                ? parsed.eo
                    .split('\n')
                    .map((line) =>
                      line.split('|').map((cell) => {
                        const c = cell.trim();
                        if (c === 'NULL') return null;
                        const num = Number(c);
                        return c !== '' && !Number.isNaN(num) ? num : c;
                      })
                    )
                : undefined
            }
          ]
        : [
            {
              id: 'custom-t1',
              label: parsed.tl || 'Özel Birim Testi',
              runnerCode: parsed.rc || undefined,
              expectedOutput: parsed.eo || ''
            }
          ];

    return {
      id: `ozel-${parsed.t}`,
      code: 'ÖZEL',
      track: parsed.t,
      difficulty: diff,
      title: parsed.n,
      curriculum: 'Öğretmen Paylaşımı · Özel Görev',
      description: parsed.q,
      starterCode: parsed.s,
      bugHuntCode: parsed.b || parsed.s,
      bugHuntPrompt: parsed.bp || 'Öğretmen tarafından paylaşılan hatalı kodu bulup düzeltin.',
      solutionCode: parsed.s,
      hints: [
        'Problem tanımını ve beklenen çıktı biçimini dikkatle okuyun.',
        'Çalıştır butonuyla ara değerleri konsolda veya değişken tablosunda kontrol edin.',
        'Testleri Çalıştır ile beklenen ve gerçek çıktıyı karşılaştırın.'
      ],
      tests
    };
  } catch {
    return null;
  }
}
