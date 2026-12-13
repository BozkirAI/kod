import { describe, expect, it } from 'vitest';
import { runPythonOffline } from '../src/engines/pythonEngine';

describe('Offline Python Motoru', () => {
  it('temel değişkenler, f-string ve değişken tablosunu üretir', () => {
    const res = runPythonOffline(`
x = 12
y = 8
toplam = x + y
mesaj = f"Toplam: {toplam}"
print(mesaj)
`);
    expect(res.ok).toBe(true);
    expect(res.stdout.trim()).toBe('Toplam: 20');
    expect(res.variables.find((v) => v.name === 'toplam')).toEqual({
      name: 'toplam',
      type: 'int',
      value: '20'
    });
  });

  it('özyinelemeli fonksiyon ve list comprehension çalıştırır', () => {
    const res = runPythonOffline(`
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

kareler = [i * i for i in range(1, 5) if i % 2 == 0]
print(fib(6), kareler)
`);
    expect(res.ok).toBe(true);
    expect(res.stdout.trim()).toBe('8 [4, 16]');
  });

  it('sonsuz döngüyü yakalayıp durdurur', () => {
    const res = runPythonOffline(`
i = 0
while True:
    i += 1
`);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('sonsuz döngü');
  });

  it('satır numaralı hata mesajı döndürür', () => {
    const res = runPythonOffline(`a = 10\nb = a / 0\nprint(b)`);
    expect(res.ok).toBe(false);
    expect(res.errorLine).toBe(2);
    expect(res.error).toContain('Satır 2');
  });

  it('input() stdin satırlarını okur ve adım izleme (trace) kareleri üretir', () => {
    const res = runPythonOffline(
      `ad = input("Ad: ")\nfor i in range(2):\n    print(ad, i)`,
      ['Zeynep'],
      { trace: true }
    );
    expect(res.ok).toBe(true);
    expect(res.stdout).toBe('Ad: Zeynep 0\nZeynep 1\n');
    expect(res.trace).toBeDefined();
    expect(res.trace!.length).toBeGreaterThanOrEqual(4);
    expect(res.trace![0].line).toBe(1);
    expect(res.trace![0].variables.find((v) => v.name === 'ad')?.value).toBe("'Zeynep'");
  });
});
