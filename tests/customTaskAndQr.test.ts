import { describe, expect, it } from 'vitest';
import { buildCustomTaskShareUrl, decodeCustomTask, encodeCustomTask } from '../src/services/customTaskCodec';
import { generateQrMatrix } from '../src/utils/qrCode';

describe('Özel Görev Kodlayıcı & QR Üretici', () => {
  it('özel görev taslağını URL hash ile gidiş-dönüş (round-trip) kodlar ve çözer', () => {
    const draft = {
      title: 'Küp Hesapla',
      track: 'python' as const,
      difficulty: 'kolay' as const,
      description: 'Verilen sayının küpünü döndüren kup(n) fonksiyonunu yazın.',
      starterCode: 'def kup(n):\n    return 0\n',
      bugHuntCode: 'def kup(n):\n    return n * 3\n',
      testLabel: '3 ün küpü',
      runnerCode: 'print(kup(3))',
      expectedOutput: '27'
    };

    const encoded = encodeCustomTask(draft);
    const decoded = decodeCustomTask(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.title).toBe('Küp Hesapla');
    expect(decoded?.track).toBe('python');
    expect(decoded?.tests[0].expectedOutput).toBe('27');
    expect(decoded?.bugHuntCode).toContain('n * 3');

    const fullUrl = buildCustomTaskShareUrl(draft, 'https://kod.bozkiredu.org');
    expect(fullUrl).toContain('https://kod.bozkiredu.org/?sayfa=atolye&ortam=python#ozel=');
  });

  it('geçersiz payload için null döndürür', () => {
    expect(decodeCustomTask('bozuk-veri-!!!')).toBeNull();
  });

  it('paylaşım URLsi için geçerli bir QR matrisi ve bulucu (finder) desenleri üretir', () => {
    const qr = generateQrMatrix('https://kod.bozkiredu.org/?sayfa=atolye&ortam=python#ozel=test123');
    expect(qr.version).toBeGreaterThanOrEqual(3);
    expect(qr.size).toBe(qr.version * 4 + 17);
    expect(qr.modules).toHaveLength(qr.size);
    // Top-left 7x7 finder outer ring must be dark at (0,0) and (6,6), light at (1,1)
    expect(qr.modules[0][0]).toBe(true);
    expect(qr.modules[6][6]).toBe(true);
    expect(qr.modules[1][1]).toBe(false);
    // Bottom-left finder top-left corner
    expect(qr.modules[qr.size - 7][0]).toBe(true);
  });
});
