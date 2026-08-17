import { Bookmark, BookmarkCategory, ReadingProgress, ReaderSettings, ChapterComment } from '../types';

const STORAGE_KEYS = {
  BOOKMARKS: 'manhwaverse_bookmarks',
  HISTORY: 'manhwaverse_history',
  SETTINGS: 'manhwaverse_reader_settings',
  COMMENTS: 'manhwaverse_comments',
  LIKES: 'manhwaverse_likes'
};

export const defaultReaderSettings: ReaderSettings = {
  layoutMode: 'webtoon-vertical',
  readingFilter: 'normal',
  brightness: 100,
  zoomWidth: 780,
  autoScrollSpeed: 0,
  showPageGaps: true,
  pageNavigationTap: true,
  invertTapSides: false
};

export function getStoredBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addBookmark(manhwaId: string, category: BookmarkCategory = 'reading', lastReadChapter?: number): Bookmark[] {
  const bookmark: Bookmark = {
    manhwaId,
    category,
    addedAt: Date.now(),
    lastReadChapter
  };
  return saveBookmark(bookmark);
}

export function saveBookmark(bookmark: Bookmark): Bookmark[] {
  const current = getStoredBookmarks();
  const filtered = current.filter(b => b.manhwaId !== bookmark.manhwaId);
  filtered.unshift(bookmark);
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(filtered));
  return filtered;
}

export function removeBookmark(manhwaId: string): Bookmark[] {
  const current = getStoredBookmarks();
  const filtered = current.filter(b => b.manhwaId !== manhwaId);
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(filtered));
  return filtered;
}

export function getReadingHistory(): ReadingProgress[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveReadingProgress(progress: ReadingProgress): ReadingProgress[] {
  const current = getReadingHistory();
  const filtered = current.filter(h => h.manhwaId !== progress.manhwaId);
  filtered.unshift(progress);
  // keep up to 100 history items
  const trimmed = filtered.slice(0, 100);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
  return trimmed;
}

export function getReaderSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...defaultReaderSettings, ...JSON.parse(raw) } : defaultReaderSettings;
  } catch {
    return defaultReaderSettings;
  }
}

export function saveReaderSettings(settings: Partial<ReaderSettings>): ReaderSettings {
  const current = getReaderSettings();
  const updated = { ...current, ...settings };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  return updated;
}

export function getChapterComments(chapterId: string): ChapterComment[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.COMMENTS}_${chapterId}`);
    if (raw) return JSON.parse(raw);
  } catch {}

  // Return realistic initial comments
  return [
    {
      id: `c1-${chapterId}`,
      chapterId,
      manhwaId: '',
      author: 'ShadowMonarch_99',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      content: 'The art quality in this chapter is out of this world! That double spread panel gave me absolute chills.',
      timestamp: '2 hours ago',
      likes: 142
    },
    {
      id: `c2-${chapterId}`,
      chapterId,
      manhwaId: '',
      author: 'DokjaReader',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80',
      content: 'I did not expect the constellation to make a move this early! Can next chapter come out already?!',
      timestamp: '5 hours ago',
      likes: 89
    },
    {
      id: `c3-${chapterId}`,
      chapterId,
      manhwaId: '',
      author: 'WebtoonFanatic',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80',
      content: 'The translation & panel flow on this reader is so smooth! Love the dark mode filter for night reading too.',
      timestamp: '1 day ago',
      likes: 45
    }
  ];
}

export function addChapterComment(chapterId: string, author: string, content: string): ChapterComment[] {
  const current = getChapterComments(chapterId);
  const newComment: ChapterComment = {
    id: `c-${Date.now()}`,
    chapterId,
    manhwaId: '',
    author: author.trim() || 'Anonymous Reader',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80',
    content,
    timestamp: 'Just now',
    likes: 1,
    userLiked: true
  };
  const updated = [newComment, ...current];
  try {
    localStorage.setItem(`${STORAGE_KEYS.COMMENTS}_${chapterId}`, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return updated;
}

export function toggleLikeComment(chapterId: string, commentId: string): ChapterComment[] {
  const current = getChapterComments(chapterId);
  const updated = current.map(c => {
    if (c.id === commentId) {
      const userLiked = !c.userLiked;
      return {
        ...c,
        userLiked,
        likes: userLiked ? c.likes + 1 : Math.max(0, c.likes - 1)
      };
    }
    return c;
  });
  try {
    localStorage.setItem(`${STORAGE_KEYS.COMMENTS}_${chapterId}`, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return updated;
}

export function exportUserData(): string {
  const data = {
    bookmarks: getStoredBookmarks(),
    history: getReadingHistory(),
    settings: getReaderSettings(),
    exportedAt: new Date().toISOString()
  };
  return JSON.stringify(data, null, 2);
}

export function importUserData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.bookmarks) localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(data.bookmarks));
    if (data.history) localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(data.history));
    if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    return true;
  } catch {
    return false;
  }
}
