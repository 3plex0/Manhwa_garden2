import { Manhwa, Chapter, ManhwaPanel } from '../types';

const STORAGE_KEY_CUSTOM_MANHWAS = 'manhwaverse_custom_manhwas';
const STORAGE_KEY_CUSTOM_CHAPTERS = 'manhwaverse_custom_chapters'; // map of manhwaId -> Chapter[]

export function getCustomManhwas(): Manhwa[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_MANHWAS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomManhwa(newManhwa: Manhwa): Manhwa[] {
  const current = getCustomManhwas();
  const filtered = current.filter(m => m.id !== newManhwa.id);
  filtered.unshift(newManhwa);
  localStorage.setItem(STORAGE_KEY_CUSTOM_MANHWAS, JSON.stringify(filtered));
  return filtered;
}

export function deleteCustomManhwa(manhwaId: string): Manhwa[] {
  const current = getCustomManhwas();
  const filtered = current.filter(m => m.id !== manhwaId);
  localStorage.setItem(STORAGE_KEY_CUSTOM_MANHWAS, JSON.stringify(filtered));
  return filtered;
}

export function getCustomChaptersMap(): Record<string, Chapter[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_CHAPTERS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function addCustomChapterToManhwa(manhwaId: string, chapter: Chapter): Record<string, Chapter[]> {
  const map = getCustomChaptersMap();
  const existingChapters = map[manhwaId] || [];
  const filtered = existingChapters.filter(c => c.id !== chapter.id && c.chapterNumber !== chapter.chapterNumber);
  filtered.push(chapter);
  // Sort chapters
  filtered.sort((a, b) => a.chapterNumber - b.chapterNumber);
  map[manhwaId] = filtered;
  localStorage.setItem(STORAGE_KEY_CUSTOM_CHAPTERS, JSON.stringify(map));
  return map;
}

export function deleteCustomChapter(manhwaId: string, chapterId: string): Record<string, Chapter[]> {
  const map = getCustomChaptersMap();
  if (map[manhwaId]) {
    map[manhwaId] = map[manhwaId].filter(c => c.id !== chapterId);
    localStorage.setItem(STORAGE_KEY_CUSTOM_CHAPTERS, JSON.stringify(map));
  }
  return map;
}

/**
 * Merges the static MANHWA_CATALOG with custom uploaded manhwas and custom added chapters
 */
export function getMergedCatalog(baseCatalog: Manhwa[]): Manhwa[] {
  const customManhwas = getCustomManhwas();
  const customChaptersMap = getCustomChaptersMap();

  // Combine custom manhwas with base catalog
  const combined = [...customManhwas, ...baseCatalog];

  // Deep merge custom chapters into each manhwa
  return combined.map(m => {
    const extraChapters = customChaptersMap[m.id];
    if (!extraChapters || extraChapters.length === 0) {
      return m;
    }

    // Merge existing chapters and new custom chapters
    const chaptersMap = new Map<number, Chapter>();
    m.chapters.forEach(c => chaptersMap.set(c.chapterNumber, c));
    extraChapters.forEach(c => chaptersMap.set(c.chapterNumber, c));

    const mergedChapters = Array.from(chaptersMap.values()).sort((a, b) => a.chapterNumber - b.chapterNumber);

    return {
      ...m,
      totalChapters: Math.max(m.totalChapters, mergedChapters.length),
      chapters: mergedChapters
    };
  });
}
