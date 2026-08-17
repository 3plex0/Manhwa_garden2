import JSZip from 'jszip';
import { Chapter, Manhwa, ManhwaPanel, DownloadedChapter } from '../types';

export async function downloadChapterAsZip(
  manhwa: Manhwa,
  chapter: Chapter,
  onProgress?: (percent: number, statusText: string) => void
): Promise<Blob> {
  const zip = new JSZip();
  const folderName = `${sanitizeFilename(manhwa.title)}_Ch_${chapter.chapterNumber}`;
  const imgFolder = zip.folder(folderName);

  if (!imgFolder) {
    throw new Error('Failed to initialize zip folder.');
  }

  const panels = chapter.panels;
  const total = panels.length;

  for (let i = 0; i < total; i++) {
    const panel = panels[i];
    const padIndex = String(i + 1).padStart(3, '0');
    const fileName = `panel_${padIndex}.svg`;

    if (onProgress) {
      const p = Math.round(((i + 1) / (total + 1)) * 90);
      onProgress(p, `Packaging panel ${i + 1} of ${total}...`);
    }

    if (panel.imageUrl.startsWith('data:image/svg+xml;charset=utf-8,')) {
      const rawSvg = decodeURIComponent(
        panel.imageUrl.replace('data:image/svg+xml;charset=utf-8,', '')
      );
      imgFolder.file(fileName, rawSvg);
    } else if (panel.imageUrl.startsWith('data:image/')) {
      const base64Data = panel.imageUrl.split(',')[1];
      imgFolder.file(`panel_${padIndex}.png`, base64Data, { base64: true });
    } else {
      // Fetch or fallback
      imgFolder.file(`panel_${padIndex}.txt`, `Panel URL: ${panel.imageUrl}`);
    }
  }

  // Add chapter metadata file
  const metadata = {
    manhwaTitle: manhwa.title,
    altTitle: manhwa.altTitle,
    author: manhwa.author,
    chapterNumber: chapter.chapterNumber,
    chapterTitle: chapter.title,
    releaseDate: chapter.releaseDate,
    totalPanels: total,
    source: 'ManhwaVerse Free Online Webtoon Reader',
    downloadDate: new Date().toISOString()
  };

  imgFolder.file('chapter_info.json', JSON.stringify(metadata, null, 2));

  if (onProgress) {
    onProgress(95, 'Compressing archive...');
  }

  const content = await zip.generateAsync({ type: 'blob' }, (metadata) => {
    if (onProgress) {
      onProgress(95 + Math.round(metadata.percent * 0.05), 'Finalizing download...');
    }
  });

  return content;
}

export function saveBlobAsFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 2000);
}

function sanitizeFilename(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function saveChapterToLocalStorage(manhwa: Manhwa, chapter: Chapter): DownloadedChapter {
  const downloadItem: DownloadedChapter = {
    id: `${manhwa.id}-ch-${chapter.chapterNumber}`,
    manhwaId: manhwa.id,
    manhwaTitle: manhwa.title,
    chapterNumber: chapter.chapterNumber,
    chapterTitle: chapter.title,
    coverUrl: manhwa.coverUrl,
    downloadedAt: Date.now(),
    sizeEstimate: `${(chapter.panels.length * 0.45).toFixed(1)} MB`,
    panels: chapter.panels
  };

  try {
    const existingRaw = localStorage.getItem('manhwaverse_offline_chapters') || '[]';
    const existing: DownloadedChapter[] = JSON.parse(existingRaw);
    const filtered = existing.filter(c => c.id !== downloadItem.id);
    filtered.unshift(downloadItem);
    // Keep max 30 downloaded chapters in localStorage cache
    const capped = filtered.slice(0, 30);
    localStorage.setItem('manhwaverse_offline_chapters', JSON.stringify(capped));
  } catch (e) {
    console.warn('Storage quota exceeded or error saving offline chapter:', e);
  }

  return downloadItem;
}

export function getOfflineChapters(): DownloadedChapter[] {
  try {
    const raw = localStorage.getItem('manhwaverse_offline_chapters');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function removeOfflineChapter(id: string): void {
  try {
    const raw = localStorage.getItem('manhwaverse_offline_chapters') || '[]';
    const list: DownloadedChapter[] = JSON.parse(raw);
    const updated = list.filter(c => c.id !== id);
    localStorage.setItem('manhwaverse_offline_chapters', JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
}
