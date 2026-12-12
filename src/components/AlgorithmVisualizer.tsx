import React, { useEffect, useMemo, useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconPause, IconPlay, IconReset } from './Icons';

type VizTab = 'bubble' | 'binary' | 'loop';

interface BubbleFrame {
  arr: number[];
  comparing: [number, number] | null;
  swapped: boolean;
  sortedFrom: number;
  comparisons: number;
  swaps: number;
  note: string;
}

function generateBubbleFrames(input: number[]): BubbleFrame[] {
  const arr = [...input];
  const n = arr.length;
  const frames: BubbleFrame[] = [
    {
      arr: [...arr],
      comparing: null,
      swapped: false,
      sortedFrom: n,
      comparisons: 0,
      swaps: 0,
      note: `Başlangıç dizisi: [${arr.join(', ')}]. Komşu elemanlar karşılaştırılacak.`
    }
  ];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let swappedInPass = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      frames.push({
        arr: [...arr],
        comparing: [j, j + 1],
        swapped: false,
        sortedFrom: n - i,
        comparisons,
        swaps,
        note: `Tur ${i + 1}: arr[${j}] (${arr[j]}) ile arr[${j + 1}] (${arr[j + 1]}) karşılaştırılıyor.`
      });
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swaps++;
        swappedInPass = true;
        frames.push({
          arr: [...arr],
          comparing: [j, j + 1],
          swapped: true,
          sortedFrom: n - i,
          comparisons,
          swaps,
          note: `${arr[j + 1]} > ${arr[j]} olduğu için yer değiştirildi.`
        });
      }
    }
    if (!swappedInPass) {
      frames.push({
        arr: [...arr],
        comparing: null,
        swapped: false,
        sortedFrom: 0,
        comparisons,
        swaps,
        note: `Tur ${i + 1} içinde takas olmadı; dizi erken tamamlandı.`
      });
      return frames;
    }
  }
  frames.push({
    arr: [...arr],
    comparing: null,
    swapped: false,
    sortedFrom: 0,
    comparisons,
    swaps,
    note: `Sıralama tamamlandı: [${arr.join(', ')}].`
  });
  return frames;
}

interface BinaryFrame {
  arr: number[];
  low: number;
  mid: number | null;
  high: number;
  foundIdx: number | null;
  done: boolean;
  note: string;
}

function generateBinaryFrames(sortedArr: number[], target: number): BinaryFrame[] {
  const frames: BinaryFrame[] = [
    {
      arr: sortedArr,
      low: 0,
      mid: null,
      high: sortedArr.length - 1,
      foundIdx: null,
      done: false,
      note: `Hedef değer ${target}. Arama aralığı: [0 .. ${sortedArr.length - 1}].`
    }
  ];
  let low = 0;
  let high = sortedArr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const val = sortedArr[mid];
    if (val === target) {
      frames.push({
        arr: sortedArr,
        low,
        mid,
        high,
        foundIdx: mid,
        done: true,
        note: `orta = ${mid} → dizi[${mid}] = ${val}. Hedef ${target} bulundu.`
      });
      return frames;
    }
    if (val < target) {
      frames.push({
        arr: sortedArr,
        low,
        mid,
        high,
        foundIdx: null,
        done: false,
        note: `orta = ${mid} (${val}) < ${target}. Sol yarı elendi → sol = ${mid + 1}.`
      });
      low = mid + 1;
    } else {
      frames.push({
        arr: sortedArr,
        low,
        mid,
        high,
        foundIdx: null,
        done: false,
        note: `orta = ${mid} (${val}) > ${target}. Sağ yarı elendi → sag = ${mid - 1}.`
      });
      high = mid - 1;
    }
  }
  frames.push({
    arr: sortedArr,
    low,
    mid: null,
    high,
    foundIdx: null,
    done: true,
    note: `sol (${low}) > sag (${high}) oldu. Hedef ${target} dizide bulunamadı (-1).`
  });
  return frames;
}

interface TraceFrame {
  line: number;
  vars: Record<string, string>;
  output: string[];
  note: string;
}

interface LoopPreset {
  id: string;
  title: string;
  code: string[];
  buildFrames: () => TraceFrame[];
}

const LOOP_PRESETS: LoopPreset[] = [
  {
    id: 'faktoriyel',
    title: 'Faktöriyel Döngüsü (5!)',
    code: [
      'n = 5',
      'sonuc = 1',
      'for i in range(1, n + 1):',
      '    sonuc = sonuc * i',
      'print("Sonuç:", sonuc)'
    ],
    buildFrames: () => {
      const frames: TraceFrame[] = [
        { line: 1, vars: { n: '5' }, output: [], note: 'n değişkeni 5 olarak atandı.' },
        { line: 2, vars: { n: '5', sonuc: '1' }, output: [], note: 'Çarpım akümülatörü sonuc = 1 başlatıldı.' }
      ];
      let sonuc = 1;
      for (let i = 1; i <= 5; i++) {
        frames.push({
          line: 3,
          vars: { n: '5', sonuc: String(sonuc), i: String(i) },
          output: [],
          note: `Döngü adımı i = ${i} başladı.`
        });
        sonuc *= i;
        frames.push({
          line: 4,
          vars: { n: '5', sonuc: String(sonuc), i: String(i) },
          output: [],
          note: `sonuc = ${sonuc / i} * ${i} → ${sonuc} olarak güncellendi.`
        });
      }
      frames.push({
        line: 5,
        vars: { n: '5', sonuc: '120', i: '5' },
        output: ['Sonuç: 120'],
        note: 'Döngü bitti ve sonuç ekrana yazdırıldı.'
      });
      return frames;
    }
  },
  {
    id: 'maksimum',
    title: 'Listede En Büyük Eleman',
    code: [
      'sayilar = [14, 29, 8, 41, 17]',
      'en_buyuk = sayilar[0]',
      'for s in sayilar:',
      '    if s > en_buyuk:',
      '        en_buyuk = s',
      'print("En büyük:", en_buyuk)'
    ],
    buildFrames: () => {
      const arr = [14, 29, 8, 41, 17];
      let max = arr[0];
      const frames: TraceFrame[] = [
        { line: 1, vars: { sayilar: '[14, 29, 8, 41, 17]' }, output: [], note: '5 elemanlı liste oluşturuldu.' },
        { line: 2, vars: { en_buyuk: '14' }, output: [], note: 'İlk eleman (14) başlangıç en büyük değeri seçildi.' }
      ];
      for (const s of arr) {
        frames.push({
          line: 3,
          vars: { en_buyuk: String(max), s: String(s) },
          output: [],
          note: `Sıradaki eleman s = ${s} inceleniyor.`
        });
        frames.push({
          line: 4,
          vars: { en_buyuk: String(max), s: String(s), kosul: s > max ? 'True' : 'False' },
          output: [],
          note: `${s} > ${max} karşılaştırması: ${s > max ? 'Doğru' : 'Yanlış'}.`
        });
        if (s > max) {
          max = s;
          frames.push({
            line: 5,
            vars: { en_buyuk: String(max), s: String(s) },
            output: [],
            note: `Yeni en_buyuk değeri ${max} oldu.`
          });
        }
      }
      frames.push({
        line: 6,
        vars: { en_buyuk: String(max) },
        output: [`En büyük: ${max}`],
        note: 'Tüm elemanlar tarandı ve sonuç yazdırıldı.'
      });
      return frames;
    }
  },
  {
    id: 'fibonacci',
    title: 'Fibonacci İlk 6 Terim',
    code: [
      'a, b = 0, 1',
      'for adim in range(6):',
      '    print(a)',
      '    a, b = b, a + b'
    ],
    buildFrames: () => {
      let a = 0;
      let b = 1;
      const out: string[] = [];
      const frames: TraceFrame[] = [
        { line: 1, vars: { a: '0', b: '1' }, output: [], note: 'İlk iki Fibonacci terimi a=0, b=1 atandı.' }
      ];
      for (let adim = 0; adim < 6; adim++) {
        frames.push({
          line: 2,
          vars: { adim: String(adim), a: String(a), b: String(b) },
          output: [...out],
          note: `Döngü adımı ${adim + 1} / 6.`
        });
        out.push(String(a));
        frames.push({
          line: 3,
          vars: { adim: String(adim), a: String(a), b: String(b) },
          output: [...out],
          note: `a (${a}) ekrana yazdırıldı.`
        });
        const nextA = b;
        const nextB = a + b;
        a = nextA;
        b = nextB;
        frames.push({
          line: 4,
          vars: { adim: String(adim), a: String(a), b: String(b) },
          output: [...out],
          note: `Çoklu atama ile a=${a}, b=${b} güncellendi.`
        });
      }
      return frames;
    }
  }
];

interface AlgorithmVisualizerProps {
  lowRam: boolean;
}

export const AlgorithmVisualizer: React.FC<AlgorithmVisualizerProps> = ({ lowRam }) => {
  const [tab, setTab] = useState<VizTab>('bubble');
  const [bubbleInput, setBubbleInput] = useState('34, 12, 48, 9, 27, 19');
  const [binaryInput, setBinaryInput] = useState('4, 9, 15, 22, 31, 40, 52, 68');
  const [binaryTarget, setBinaryTarget] = useState('31');
  const [loopPresetId, setLoopPresetId] = useState('faktoriyel');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);

  const bubbleFrames = useMemo(() => {
    const nums = bubbleInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 12);
    return generateBubbleFrames(nums.length >= 2 ? nums : [34, 12, 48, 9, 27, 19]);
  }, [bubbleInput]);

  const binaryFrames = useMemo(() => {
    const nums = binaryInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => a - b)
      .slice(0, 14);
    const target = Number(binaryTarget);
    return generateBinaryFrames(
      nums.length >= 2 ? nums : [4, 9, 15, 22, 31, 40, 52, 68],
      Number.isNaN(target) ? 31 : target
    );
  }, [binaryInput, binaryTarget]);

  const activeLoopPreset = useMemo(
    () => LOOP_PRESETS.find((p) => p.id === loopPresetId) ?? LOOP_PRESETS[0],
    [loopPresetId]
  );
  const loopFrames = useMemo(() => activeLoopPreset.buildFrames(), [activeLoopPreset]);

  const totalSteps =
    tab === 'bubble' ? bubbleFrames.length : tab === 'binary' ? binaryFrames.length : loopFrames.length;

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [tab, bubbleInput, binaryInput, binaryTarget, loopPresetId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= totalSteps - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, lowRam ? Math.max(speedMs, 400) : speedMs);
    return () => window.clearInterval(id);
  }, [playing, speedMs, totalSteps, lowRam]);

  const safeStep = Math.min(step, Math.max(0, totalSteps - 1));
  const bubbleFrame = bubbleFrames[safeStep] ?? bubbleFrames[0];
  const binaryFrame = binaryFrames[safeStep] ?? binaryFrames[0];
  const loopFrame = loopFrames[safeStep] ?? loopFrames[0];

  const randomizeBubble = () => {
    const next = Array.from({ length: 7 }, () => Math.floor(Math.random() * 65) + 5);
    setBubbleInput(next.join(', '));
  };

  const maxBubbleVal = Math.max(1, ...bubbleFrame.arr);

  return (
    <main id="ana-icerik" tabIndex={-1} className="viz-page" aria-label="Algoritma Görselleştirici">
      <div className="viz-card">
        <div className="viz-controls">
          <div>
            <h1 style={{ margin: 0, fontSize: 'var(--text-xl)' }}>Algoritma Görselleştirici ve Adım İzleyici</h1>
            <p style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
              Sıralama, arama ve döngü/değişken değişimlerini adım adım görsel kutular üzerinde inceleyin.
            </p>
          </div>
          <div className="seg-group" role="tablist" aria-label="Görselleştirici türleri">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'bubble'}
              className={`seg-btn ${tab === 'bubble' ? 'active' : ''}`}
              onClick={() => setTab('bubble')}
            >
              Bubble Sort
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'binary'}
              className={`seg-btn ${tab === 'binary' ? 'active' : ''}`}
              onClick={() => setTab('binary')}
            >
              Binary Search
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'loop'}
              className={`seg-btn ${tab === 'loop' ? 'active' : ''}`}
              onClick={() => setTab('loop')}
            >
              Döngü / Değişken İzleyici
            </button>
          </div>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="viz-card">
        <div className="viz-controls">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.max(0, s - 1));
              }}
              disabled={safeStep === 0}
            >
              <IconChevronLeft size={13} />
              Geri
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (safeStep >= totalSteps - 1) setStep(0);
                setPlaying((p) => !p);
              }}
            >
              {playing ? <IconPause size={13} /> : <IconPlay size={13} />}
              {playing ? 'Duraklat' : 'Oynat'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.min(totalSteps - 1, s + 1));
              }}
              disabled={safeStep >= totalSteps - 1}
            >
              İleri
              <IconChevronRight size={13} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <IconReset size={13} />
              Sıfırla
            </button>
            <span className="badge" role="status" aria-live="polite">
              Adım {safeStep + 1} / {totalSteps}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <label htmlFor="viz-speed" style={{ fontSize: 'var(--text-xs)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Oynatma Hızı
              <input
                id="viz-speed"
                type="range"
                min={180}
                max={1200}
                step={60}
                value={1380 - speedMs}
                onChange={(e) => setSpeedMs(1380 - Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      </div>

      {tab === 'bubble' && (
        <section className="viz-card" aria-label="Bubble Sort görselleştirmesi">
          <div className="viz-controls" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label htmlFor="bubble-input" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Dizi (virgülle)
              </label>
              <input
                id="bubble-input"
                name="bubble_array"
                className="input"
                style={{ width: 220 }}
                value={bubbleInput}
                onChange={(e) => setBubbleInput(e.target.value)}
                spellCheck={false}
              />
              <button type="button" className="btn btn-sm" onClick={randomizeBubble}>
                Rastgele Dizi Üret
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className="badge">Karşılaştırma: {bubbleFrame.comparisons}</span>
              <span className="badge">Takas: {bubbleFrame.swaps}</span>
            </div>
          </div>

          <div className="viz-array-stage" role="img" aria-label={`Dizi durumu: ${bubbleFrame.arr.join(', ')}`}>
            {bubbleFrame.arr.map((val, idx) => {
              const isCompared =
                bubbleFrame.comparing !== null &&
                (bubbleFrame.comparing[0] === idx || bubbleFrame.comparing[1] === idx);
              const isSorted = idx >= bubbleFrame.sortedFrom;
              const stateClass = isSorted
                ? 'sorted'
                : isCompared && bubbleFrame.swapped
                  ? 'swapped'
                  : isCompared
                    ? 'active'
                    : '';
              const heightPx = Math.max(36, Math.round((val / maxBubbleVal) * 155));
              return (
                <div key={idx} className="viz-bar-col">
                  <div className={`viz-bar ${stateClass}`} style={{ height: `${heightPx}px` }}>
                    {val}
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                    [{idx}]
                  </span>
                </div>
              );
            })}
          </div>

          <div className="ok-box" style={{ marginBottom: 0, marginTop: 8 }}>
            <strong>Adım Açıklaması:</strong> {bubbleFrame.note}
          </div>
        </section>
      )}

      {tab === 'binary' && (
        <section className="viz-card" aria-label="Binary Search görselleştirmesi">
          <div className="viz-controls" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label htmlFor="bin-arr" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Sıralı Dizi
              </label>
              <input
                id="bin-arr"
                name="binary_array"
                className="input"
                style={{ width: 220 }}
                value={binaryInput}
                onChange={(e) => setBinaryInput(e.target.value)}
                spellCheck={false}
              />
              <label htmlFor="bin-target" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Hedef
              </label>
              <input
                id="bin-target"
                name="binary_target"
                inputMode="numeric"
                className="input"
                style={{ width: 84 }}
                value={binaryTarget}
                onChange={(e) => setBinaryTarget(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className="badge">sol = {binaryFrame.low}</span>
              <span className="badge">orta = {binaryFrame.mid ?? '–'}</span>
              <span className="badge">sag = {binaryFrame.high}</span>
            </div>
          </div>

          <div className="viz-boxes-row">
            {binaryFrame.arr.map((val, idx) => {
              const eliminated = idx < binaryFrame.low || idx > binaryFrame.high;
              const isFound = binaryFrame.foundIdx === idx;
              const isMid = binaryFrame.mid === idx;
              const ptrs: string[] = [];
              if (idx === binaryFrame.low) ptrs.push('sol');
              if (idx === binaryFrame.mid) ptrs.push('orta');
              if (idx === binaryFrame.high) ptrs.push('sag');
              return (
                <div
                  key={idx}
                  className={`viz-box ${isFound ? 'found' : isMid ? 'mid' : eliminated ? 'eliminated' : ''}`}
                >
                  <span className="viz-box-idx">[{idx}]</span>
                  <div style={{ fontSize: 'var(--text-md)' }}>{val}</div>
                  <span className="viz-box-ptr">{ptrs.join('/') || '·'}</span>
                </div>
              );
            })}
          </div>

          <div className="ok-box" style={{ marginBottom: 0, marginTop: 8 }}>
            <strong>Adım Açıklaması:</strong> {binaryFrame.note}
          </div>
        </section>
      )}

      {tab === 'loop' && (
        <section className="viz-card" aria-label="Döngü ve değişken adım izleyici">
          <div className="viz-controls" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label htmlFor="loop-preset" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Örnek Algoritma
              </label>
              <select
                id="loop-preset"
                className="select"
                style={{ width: 'auto' }}
                value={loopPresetId}
                onChange={(e) => setLoopPresetId(e.target.value)}
              >
                {LOOP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <span className="badge">Aktif Satır: {loopFrame.line}</span>
          </div>

          <div className="trace-grid">
            <div>
              <h2 className="panel-title" style={{ marginBottom: 6 }}>
                Kod İzleme
              </h2>
              <div className="trace-code" translate="no">
                {activeLoopPreset.code.map((lineText, idx) => {
                  const lineNo = idx + 1;
                  return (
                    <div key={lineNo} className={`trace-line ${loopFrame.line === lineNo ? 'current' : ''}`}>
                      <span>{lineNo}</span>
                      <span>{lineText}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <h2 className="panel-title" style={{ marginBottom: 6 }}>
                  Değişken Kutuları
                </h2>
                <div className="var-grid">
                  {Object.entries(loopFrame.vars).map(([k, v]) => (
                    <div key={k} className="var-box">
                      <div className="var-box-name" translate="no">
                        {k}
                      </div>
                      <div className="var-box-val" translate="no">
                        {v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="panel-title" style={{ marginBottom: 6 }}>
                  Çıktı (stdout)
                </h2>
                <pre className="output-pre">{loopFrame.output.length ? loopFrame.output.join('\n') : '(henüz çıktı yok)'}</pre>
              </div>
            </div>
          </div>

          <div className="ok-box" style={{ marginBottom: 0, marginTop: 10 }}>
            <strong>Adım Notu:</strong> {loopFrame.note}
          </div>
        </section>
      )}
    </main>
  );
};
export default AlgorithmVisualizer;
