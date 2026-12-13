import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../src/App';
import { applyThemeToDocument, THEMES } from '../src/data/themes';
import {
  createDefaultProgress,
  exportProgressJson,
  mergeOrOverwriteProgress
} from '../src/services/storage';

describe('Tema, Depolama ve Arayüz Testleri', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('en az 6 tema tanımlar ve documentElement öznitelikleri ile colorScheme değerini günceller', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(6);
    applyThemeToDocument('oled-siyah', true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('oled-siyah');
    expect(document.documentElement.getAttribute('data-low-ram')).toBe('true');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('JSON dışa/içe aktarmada Birleştir ve Üzerine Yaz modlarını doğru uygular', () => {
    const current = createDefaultProgress();
    current.completedTaskIds = ['py-01'];
    current.profile.name = 'Ayşe';

    const incoming = createDefaultProgress();
    incoming.completedTaskIds = ['py-02', 'sql-01'];
    incoming.completedBugHuntIds = ['py-01'];
    incoming.profile.name = 'Mehmet';
    const json = exportProgressJson(incoming);

    const merged = mergeOrOverwriteProgress(current, json, 'merge');
    expect(merged.ok).toBe(true);
    if (merged.ok) {
      expect(merged.progress.completedTaskIds.sort()).toEqual(['py-01', 'py-02', 'sql-01']);
      expect(merged.progress.completedBugHuntIds).toEqual(['py-01']);
      expect(merged.progress.profile.name).toBe('Ayşe');
    }

    const overwritten = mergeOrOverwriteProgress(current, json, 'overwrite');
    expect(overwritten.ok).toBe(true);
    if (overwritten.ok) {
      expect(overwritten.progress.completedTaskIds).toEqual(['py-02', 'sql-01']);
      expect(overwritten.progress.profile.name).toBe('Mehmet');
    }
  });

  it('Tanıtım sayfası render olur, Atölyeye geçer, Düşük RAM, SQL ve AI Koç Escape kapanışını çalıştırır', async () => {
    render(<App />);
    expect(screen.getAllByText('BozkırEdu Kod').length).toBeGreaterThanOrEqual(1);

    // Landing hero loads
    expect(
      await screen.findByRole('heading', { name: /Tarayıcıda çalışan, internetsiz kodlama atölyesi/i })
    ).toBeInTheDocument();

    // Toggle Low RAM
    const lowRamBtn = screen.getByRole('button', { name: /Düşük RAM/i });
    fireEvent.click(lowRamBtn);
    expect(document.documentElement.getAttribute('data-low-ram')).toBe('true');

    // Enter Atelier from top nav
    fireEvent.click(screen.getByRole('button', { name: 'Atölye' }));
    const sqlTab = await screen.findByRole('tab', { name: 'SQL' });
    fireEvent.click(sqlTab);
    expect(
      await screen.findByRole('heading', { name: 'Ankaralı Öğrencileri Listele' }, { timeout: 4000 })
    ).toBeInTheDocument();

    // Open AI Coach drawer, verify İstemi Kopyala button and Escape closing
    fireEvent.click(screen.getByRole('button', { name: /AI Koç/i }));
    expect(
      await screen.findByText(/BozkırAI Kod Koçu \(OpenRouter BYOK\)/i, {}, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /İstemi Kopyala/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/BozkırAI Kod Koçu \(OpenRouter BYOK\)/i)).not.toBeInTheDocument();

    // Collapse & re-expand left sidebar
    const collapseBtn = screen.getByRole('button', { name: 'Yan paneli daralt' });
    fireEvent.click(collapseBtn);
    expect(screen.queryByRole('complementary', { name: 'Görevler ve Tablo Şeması' })).not.toBeInTheDocument();
    const expandBtn = screen.getByRole('button', { name: 'Görev Paneli' });
    fireEvent.click(expandBtn);
    expect(screen.getByRole('complementary', { name: 'Görevler ve Tablo Şeması' })).toBeInTheDocument();
  });

  it('deep-link parametreleriyle (?ortam=sql&gorev=sql-05&hataAvi=1) doğrudan ilgili görevi açar', async () => {
    window.history.replaceState(null, '', '/?ortam=sql&gorev=sql-05&hataAvi=1');
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: 'Sınıflara Göre Öğrenci Sayısı' }, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/Hata Avı Görevi:/i)).toBeInTheDocument();
  });
});
