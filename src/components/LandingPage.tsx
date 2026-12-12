import React, { useState } from 'react';
import { THEMES } from '../data/themes';
import { runJsCodeIsolated } from '../engines/jsRunner';
import {
  IconArrowRight,
  IconBug,
  IconCode,
  IconCpu,
  IconDatabase,
  IconDownload,
  IconGlobe,
  IconPalette,
  IconPlay,
  IconSliders,
  IconSpark
} from './Icons';
import type { ThemeId, TrackId } from '../types';

interface LandingPageProps {
  completedCount: number;
  completedBugHuntCount: number;
  activeTheme: ThemeId;
  lowRam: boolean;
  onStartAtelier: (track?: TrackId, bugHunt?: boolean) => void;
  onOpenVisualizer: () => void;
  onOpenCoach: () => void;
  onOpenSettings: () => void;
  onChangeTheme: (theme: ThemeId) => void;
  onToggleLowRam: (next: boolean) => void;
}

const DEMO_SNIPPETS: Record<TrackId, { filename: string; label: string; code: string }> = {
  python: {
    filename: 'ortalama.py',
    label: 'Python',
    code: `notlar = [88, 94, 76, 92]\nort = sum(notlar) / len(notlar)\nprint(f"Sınıf ortalaması: {ort:.1f}")\nprint("En yüksek puan:", max(notlar))`
  },
  sql: {
    filename: 'okul.sql',
    label: 'SQL',
    code: `SELECT ad, sinif, sehir\nFROM ogrenciler\nWHERE sehir = 'Ankara'\nORDER BY ad ASC;`
  },
  js: {
    filename: 'algoritma.js',
    label: 'JavaScript',
    code: `const sayilar = [12, 5, 29, 8, 19];\nconst sirali = [...sayilar].sort((a, b) => a - b);\nconsole.log("Sıralı:", JSON.stringify(sirali));\nconsole.log("En büyük:", sirali[sirali.length - 1]);`
  }
};

export const LandingPage: React.FC<LandingPageProps> = ({
  completedCount,
  completedBugHuntCount,
  activeTheme,
  lowRam,
  onStartAtelier,
  onOpenVisualizer,
  onOpenCoach,
  onOpenSettings,
  onChangeTheme,
  onToggleLowRam
}) => {
  const [demoTrack, setDemoTrack] = useState<TrackId>('python');
  const [demoOutput, setDemoOutput] = useState<string>(
    'Sınıf ortalaması: 87.5\nEn yüksek puan: 94'
  );
  const [demoMeta, setDemoMeta] = useState<string>('Canlı çalıştırarak tarayıcı içi motoru test edin');
  const [demoRunning, setDemoRunning] = useState<boolean>(false);

  const handleSelectDemo = (next: TrackId) => {
    setDemoTrack(next);
    setDemoMeta('Hazır · Tarayıcı içi yerleşik motor');
    if (next === 'python') {
      setDemoOutput('Sınıf ortalaması: 87.5\nEn yüksek puan: 94');
    } else if (next === 'sql') {
      setDemoOutput(
        'ad | sinif | sehir\nAyşe Yılmaz | 10-A | Ankara\nSelin Aydın | 11-A | Ankara\nZeynep Demir | 11-B | Ankara'
      );
    } else {
      setDemoOutput('Sıralı: [5,8,12,19,29]\nEn büyük: 29');
    }
  };

  const handleRunDemo = async () => {
    setDemoRunning(true);
    const snippet = DEMO_SNIPPETS[demoTrack].code;
    if (demoTrack === 'python') {
      const { runPythonOffline } = await import('../engines/pythonEngine');
      const res = runPythonOffline(snippet);
      setDemoOutput(res.ok ? res.stdout.trim() : res.error ?? 'Çalıştırma hatası.');
      setDemoMeta(`Çevrimdışı Python · ${res.durationMs} ms · ${res.variables.length} değişken`);
    } else if (demoTrack === 'sql') {
      const { runSqlQuery } = await import('../engines/sqlEngine');
      const res = runSqlQuery(snippet);
      if (res.ok) {
        const header = res.columns.join(' | ');
        const lines = res.rows.map((r) => res.columns.map((c) => String(r[c] ?? 'NULL')).join(' | '));
        setDemoOutput([header, ...lines].join('\n'));
        setDemoMeta(`Yerleşik SQL · ${res.rows.length} satır · ${res.durationMs} ms`);
      } else {
        setDemoOutput(res.error ?? 'SQL hatası.');
        setDemoMeta('SQL Hatası');
      }
    } else {
      const res = runJsCodeIsolated(snippet);
      setDemoOutput(res.ok ? res.logs.join('\n') : res.error ?? 'JS hatası.');
      setDemoMeta(`İzole JS · ${res.durationMs} ms`);
    }
    setDemoRunning(false);
  };

  const numFmt = new Intl.NumberFormat('tr-TR');

  return (
    <main id="ana-icerik" tabIndex={-1} className="landing">
      {/* HERO */}
      <section className="landing-section" aria-labelledby="hero-heading">
        <div className="hero-grid">
          <div className="hero-copy landing-reveal">
            <div className="hero-pills">
              <span className="badge">Açık kaynak · %100 ücretsiz · 9–12. Sınıf MTAL</span>
              <span className="badge" translate="no">
                bozkiredu.org
              </span>
            </div>

            <h1 id="hero-heading" className="hero-title">
              Tarayıcıda çalışan, <em>internetsiz kodlama atölyesi</em>
            </h1>

            <p className="hero-lead">
              Öğrenciler için, öğrenciler tarafından hazırlandı. Python, SQL ve JavaScript laboratuvarları, 36
              küratörlü görev, Hata Avı ve Algoritma Görselleştirici tek yerde; abonelik ve reklam yok. Veriniz
              cihazınızdan asla ayrılmaz.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onStartAtelier('python')}
              >
                {completedCount > 0 ? 'Atölyeye Devam Et' : 'Atölyeyi Başlat'}
                <IconArrowRight size={15} />
              </button>
              <button type="button" className="btn btn-lg" onClick={onOpenVisualizer}>
                Algoritma Görselleştirici
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-lg"
                onClick={() => onStartAtelier('python', true)}
              >
                <IconBug size={15} />
                Hata Avını Dene
              </button>
            </div>

            <div className="proof-strip" aria-label="Platform özet verileri">
              <div className="proof-cell">
                <span className="proof-value">
                  {completedCount > 0 ? `${numFmt.format(completedCount)}/36` : '36'}
                </span>
                <span className="proof-label">MTAL ve lise görevi</span>
              </div>
              <div className="proof-cell">
                <span className="proof-value">3</span>
                <span className="proof-label">Çevrimdışı çalışma motoru</span>
              </div>
              <div className="proof-cell">
                <span className="proof-value">0</span>
                <span className="proof-label">Üyelik, reklam veya takipçi</span>
              </div>
              <div className="proof-cell">
                <span className="proof-value">6</span>
                <span className="proof-label">Okuma teması + Düşük RAM</span>
              </div>
            </div>
          </div>

          {/* Interactive Live Mini-Runner */}
          <div className="demo-frame landing-reveal-2" aria-label="Canlı kod çalıştırma önizlemesi">
            <div className="demo-head">
              <div className="seg-group" role="tablist" aria-label="Önizleme dili">
                {(['python', 'sql', 'js'] as TrackId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    role="tab"
                    aria-selected={demoTrack === tid}
                    className={`seg-btn ${demoTrack === tid ? 'active' : ''}`}
                    onClick={() => handleSelectDemo(tid)}
                  >
                    {DEMO_SNIPPETS[tid].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleRunDemo}
                disabled={demoRunning}
              >
                <IconPlay size={12} />
                {demoRunning ? 'Çalışıyor…' : 'Canlı Çalıştır'}
              </button>
            </div>

            <pre className="demo-code" translate="no">
              <code>{DEMO_SNIPPETS[demoTrack].code}</code>
            </pre>

            <div className="demo-output">
              <div className="demo-output-head">
                <span translate="no">{DEMO_SNIPPETS[demoTrack].filename}</span>
                <span role="status" aria-live="polite">
                  {demoMeta}
                </span>
              </div>
              <pre className="output-pre" style={{ margin: 0 }}>
                {demoOutput}
              </pre>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onStartAtelier(demoTrack)}
                >
                  {DEMO_SNIPPETS[demoTrack].label} Ortamında Aç
                  <IconArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 SANDBOX ENVIRONMENTS */}
      <section className="landing-section" aria-labelledby="env-heading">
        <div className="section-head">
          <div>
            <h2 id="env-heading" className="section-title">
              Üç gerçek tarayıcı içi <em>çalışma ortamı</em>
            </h2>
            <p className="section-desc">
              Kurulum, derleyici veya uzak sunucu beklemeden okul bilgisayarında, tablette ya da telefonunuzda anında
              çalıştırın.
            </p>
          </div>
        </div>

        <div className="env-grid">
          <article className="env-card">
            <div className="env-card-top">
              <span className="card-icon-chip" aria-hidden="true">
                <IconCode size={18} />
              </span>
              <span className="badge">12 Görev</span>
            </div>
            <h3>Python Atölyesi</h3>
            <p>
              Çevrimdışı yerleşik Python yorumlayıcısı ile standart çıktıyı ve canlı <strong>Değişken Tablosu</strong>nu
              anında izleyin; çevrimiçiyken tek tıkla <span translate="no">Pyodide WASM</span> açın.
            </p>
            <ul className="env-list">
              <li>Değişkenler, döngüler, özyineleme, sözlük ve listeler</li>
              <li>Sonsuz döngü koruması ve satır numaralı Türkçe hatalar</li>
              <li>Serbest çalışma alanı ve otomatik birim testi</li>
            </ul>
            <button type="button" className="btn" onClick={() => onStartAtelier('python')}>
              Python Atölyesini Aç
              <IconArrowRight size={13} />
            </button>
          </article>

          <article className="env-card">
            <div className="env-card-top">
              <span className="card-icon-chip" aria-hidden="true">
                <IconDatabase size={18} />
              </span>
              <span className="badge">12 Görev</span>
            </div>
            <h3>SQL Laboratuvarı</h3>
            <p>
              Sıfır ağ bağımlılığıyla çalışan deterministik SQL motoru; <strong>Okul</strong>,{' '}
              <strong>Kütüphane</strong> ve <strong>Satış</strong> veritabanları hazır gelir.
            </p>
            <ul className="env-list">
              <li>SELECT, WHERE, LIKE, IN, BETWEEN, DISTINCT</li>
              <li>INNER/LEFT JOIN, GROUP BY, HAVING, ORDER BY, LIMIT</li>
              <li>Etkileşimli şema gezgini ve tek tıkla veritabanı sıfırlama</li>
            </ul>
            <button type="button" className="btn" onClick={() => onStartAtelier('sql')}>
              SQL Laboratuvarını Aç
              <IconArrowRight size={13} />
            </button>
          </article>

          <article className="env-card">
            <div className="env-card-top">
              <span className="card-icon-chip" aria-hidden="true">
                <IconGlobe size={18} />
              </span>
              <span className="badge">12 Görev</span>
            </div>
            <h3>Web / JS Laboratuvarı</h3>
            <p>
              İzole <code translate="no">iframe sandbox="allow-scripts"</code> içinde HTML, CSS ve JavaScript canlı
              önizlemesi ile konsol yakalama bir arada.
            </p>
            <ul className="env-list">
              <li>HTML / CSS / JS sekmeli serbest canlı önizleme</li>
              <li>Dizi, sıralama, özyineleme ve veri gruplama görevleri</li>
              <li>Çalıştırma ve konsol hatalarını anında yakalama</li>
            </ul>
            <button type="button" className="btn" onClick={() => onStartAtelier('js')}>
              Web / JS Ortamını Aç
              <IconArrowRight size={13} />
            </button>
          </article>
        </div>
      </section>

      {/* CURRICULUM, BUG HUNT & VISUALIZER */}
      <section className="landing-section" aria-labelledby="method-heading">
        <div className="section-head">
          <div>
            <h2 id="method-heading" className="section-title">
              Küratörlü müfredat, <em>Hata Avı ve adım izleme</em>
            </h2>
            <p className="section-desc">
              MTAL Bilişim Teknolojileri ve lise algoritma kazanımlarına göre düzenlenmiş görevler, ezber yerine hata
              ayıklama ve mantık kurma refleksi kazandırır.
            </p>
          </div>
        </div>

        <div className="two-col">
          <div className="editorial-panel">
            <div className="env-card-top">
              <h3>36 Görev + Hata Avı Döngüsü</h3>
              {completedBugHuntCount > 0 && (
                <span className="badge badge-ok">{completedBugHuntCount}/36 Hata Avı</span>
              )}
            </div>
            <p>
              Her görev hem sıfırdan yazma hem de bilerek bozulmuş kodu bulup onarma (<strong>Hata Avı</strong>)
              moduyla gelir.
            </p>
            <ol className="step-sequence">
              <li>
                <span className="step-num">1. Adım</span>
                Kolay, Orta veya Zor seviyeden problem tanımını oku.
              </li>
              <li>
                <span className="step-num">2. Adım</span>
                Takıldığında 3 kademeli ipucunu sırayla aç.
              </li>
              <li>
                <span className="step-num">3. Adım</span>
                Otomatik testlerle beklenen ve gerçek çıktıyı karşılaştır.
              </li>
              <li>
                <span className="step-num">4. Adım</span>
                Hata Avı moduna geçip gizli mantık hatasını yakala.
              </li>
            </ol>
            <div>
              <button
                type="button"
                className="btn"
                onClick={() => onStartAtelier('python', true)}
              >
                <IconBug size={14} />
                Hata Avı Modunu Başlat
              </button>
            </div>
          </div>

          <div className="editorial-panel">
            <h3>Algoritma Görselleştirici</h3>
            <p>
              Sıralama, ikili arama ve döngülerin bellekte nasıl işlediğini ileri/geri adımlarla ve canlı değişken
              kutularıyla görün.
            </p>
            <ul className="env-list">
              <li>
                <strong>Bubble Sort:</strong> Karşılaştırma ve takas sayaçlarıyla çubuk adımları, kendi dizinizi girme
              </li>
              <li>
                <strong>Binary Search:</strong> <code>sol</code>, <code>orta</code> ve <code>sag</code> işaretçileriyle
                elenen aralıklar
              </li>
              <li>
                <strong>Döngü / Değişken İzleyici:</strong> Faktöriyel, Maksimum Eleman ve Fibonacci için satır satır
                durum kutuları
              </li>
            </ul>
            <div>
              <button type="button" className="btn" onClick={onOpenVisualizer}>
                Algoritma Görselleştiriciyi Aç
                <IconArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* YOUR DEVICE, YOUR CONTROL (4-Card Strip mirroring mtal.bozkiredu.org) */}
      <section className="landing-section" aria-labelledby="control-heading">
        <div className="section-head">
          <div>
            <h2 id="control-heading" className="section-title">
              Senin cihazında, <em>senin kontrolünde</em>
            </h2>
            <p className="section-desc">
              Ücretsiz OpenRouter BYOK Sokratik Kod Koçunu aç, ilerlemeni tek JSON ile taşı, 6 temadan birini seç ve
              düşük RAM moduyla okul bilgisayarında bile sıfır kasma ile çalış.
            </p>
          </div>
          <label className="check-label">
            <input
              type="checkbox"
              checked={lowRam}
              onChange={(e) => onToggleLowRam(e.target.checked)}
            />
            <span>Animasyonsuz / Düşük RAM Modu</span>
          </label>
        </div>

        <div className="feature-grid-4" style={{ marginBottom: 20 }}>
          <article className="env-card">
            <span className="card-icon-chip" aria-hidden="true">
              <IconSpark size={18} />
            </span>
            <h3>BozkırAI Kod Koçu</h3>
            <p>
              Ücretsiz <code translate="no">openrouter/free</code> ve 4 modelle Sokratik rehberlik; anahtarsız bile tek
              tıkla kopyalanabilir prompt.
            </p>
            <div>
              <button type="button" className="btn btn-sm" onClick={onOpenCoach}>
                AI Koçu Aç
              </button>
            </div>
          </article>

          <article className="env-card">
            <span className="card-icon-chip" aria-hidden="true">
              <IconDownload size={18} />
            </span>
            <h3>JSON İndir / İçeri Aktar</h3>
            <p>
              Tüm görev ilerlemeni, Hata Avı kayıtlarını ve kod taslaklarını tek <code>.json</code> dosyasıyla Birleştir
              veya Üzerine Yaz.
            </p>
            <div>
              <button type="button" className="btn btn-sm" onClick={onOpenSettings}>
                <IconSliders size={13} />
                Yedekle
              </button>
            </div>
          </article>

          <article className="env-card">
            <span className="card-icon-chip" aria-hidden="true">
              <IconPalette size={18} />
            </span>
            <h3>6 Özel Okuma Teması</h3>
            <p>
              Saf Beyaz, OLED Siyah, Kâğıt &amp; Mürekkep, Gece Grafit, Terminal ve Yüksek Kontrast temalarıyla
              gözlerini yormadan kodla.
            </p>
          </article>

          <article className="env-card">
            <span className="card-icon-chip" aria-hidden="true">
              <IconCpu size={18} />
            </span>
            <h3>Düşük RAM &amp; Hız Modu</h3>
            <p>
              Animasyonları, cam efektlerini ve gölgeleri tek tıkla kapat; eski okul bilgisayarlarında sıfır takılma ile
              çalış.
            </p>
          </article>
        </div>

        <div className="theme-showcase" role="group" aria-label="Canlı tema seçici">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`theme-card ${activeTheme === t.id ? 'active' : ''}`}
              onClick={() => onChangeTheme(t.id)}
              aria-pressed={activeTheme === t.id}
            >
              <strong style={{ fontSize: 'var(--text-sm)' }}>{t.name}</strong>
              <div className="swatch-row" aria-hidden="true">
                {t.swatches.map((hex, idx) => (
                  <span key={idx} className="swatch" style={{ background: hex }} />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* INVERTED CLOSING BAND (matching mtal.bozkiredu.org) */}
      <section className="landing-section">
        <div className="closing-band">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <img
                src="/bozkiredu-wordmark.png"
                alt="BozkırEdu"
                width={118}
                height={26}
                className="brand-logo brand-logo-lg brand-logo-inv"
                loading="lazy"
              />
            </div>
            <h2 style={{ margin: 0, fontSize: 'var(--text-xl)', fontWeight: 600 }}>
              Tamamen ücretsiz ve sınırsız, hemen başla
            </h2>
            <p className="closing-band-desc">
              Hiçbir veri sunucuya gönderilmeden 36 görev, 3 çevrimdışı kodlama ortamı ve Algoritma Görselleştirici
              anında açılır.
            </p>
          </div>
          <div className="closing-band-actions">
            <button
              type="button"
              className="btn btn-inv-primary btn-lg"
              onClick={() => onStartAtelier('python')}
            >
              Atölyeyi Başlat
              <IconArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn btn-inv-outline btn-lg"
              onClick={() => onStartAtelier('python', true)}
            >
              <IconBug size={15} />
              Hata Avı ile Başla
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
