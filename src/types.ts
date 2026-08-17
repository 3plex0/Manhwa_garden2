export type ManhwaStatus = 'Ongoing' | 'Completed' | 'Hiatus';
export type ReleaseDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday' | 'Daily';

export interface DialogBubble {
  speaker?: string;
  text: string;
  side: 'left' | 'right' | 'center';
  type: 'speech' | 'shout' | 'thought' | 'system' | 'narrator';
}

export interface ManhwaPanel {
  id: string;
  panelNumber: number;
  imageUrl: string;
  aspectRatio?: string;
  caption?: string;
  dialogs?: DialogBubble[];
  sfx?: string;
  theme?: 'dark-action' | 'bright-fantasy' | 'system-blue' | 'dungeon-purple' | 'golden-awakening' | 'romantic-pastel' | 'comedy-vibrant';
  artStyle?: {
    gradient: string;
    actionLines?: boolean;
    particles?: 'sparks' | 'magic' | 'aura' | 'petals' | 'speed';
    headline?: string;
    subText?: string;
  };
}

export interface Chapter {
  id: string;
  manhwaId: string;
  chapterNumber: number;
  title: string;
  releaseDate: string;
  viewCount: number;
  panelsCount: number;
  panels: ManhwaPanel[];
  synopsis?: string;
}

export interface Manhwa {
  id: string;
  slug: string;
  title: string;
  altTitle: string;
  author: string;
  artist: string;
  coverUrl: string;
  bannerUrl: string;
  rating: number;
  ratingCount: number;
  views: number;
  bookmarksCount: number;
  status: ManhwaStatus;
  releaseDay: ReleaseDay;
  releaseYear: number;
  genres: string[];
  synopsis: string;
  rank: number;
  isTrending?: boolean;
  isHot?: boolean;
  isStaffPick?: boolean;
  isCompleted?: boolean;
  totalChapters: number;
  chapters: Chapter[];
  characters?: { name: string; role: string; description: string; avatar: string }[];
}

export interface ReadingProgress {
  manhwaId: string;
  chapterId: string;
  chapterNumber: number;
  scrollPercentage: number;
  lastReadTimestamp: number;
  currentPanelIndex: number;
  totalPanels: number;
}

export type BookmarkCategory = 'reading' | 'completed' | 'plan_to_read' | 'on_hold' | 'favorites';

export interface Bookmark {
  manhwaId: string;
  category: BookmarkCategory;
  addedAt: number;
  lastReadChapter?: number;
  notes?: string;
}

export interface DownloadedChapter {
  id: string;
  manhwaId: string;
  manhwaTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  coverUrl: string;
  downloadedAt: number;
  sizeEstimate: string;
  panels: ManhwaPanel[];
}

export interface ChapterComment {
  id: string;
  chapterId: string;
  manhwaId: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  userLiked?: boolean;
  repliesCount?: number;
}

export type ReaderLayoutMode = 'webtoon-vertical' | 'single-page' | 'double-page';
export type ReaderFilter = 'normal' | 'dark-boost' | 'sepia' | 'inverted' | 'high-contrast';

export interface ReaderSettings {
  layoutMode: ReaderLayoutMode;
  readingFilter: ReaderFilter;
  brightness: number; // 50 to 120
  zoomWidth: number; // 400 to 1200 px or 'fit'
  autoScrollSpeed: number; // 0 = off, 1-10
  showPageGaps: boolean;
  pageNavigationTap: boolean;
  invertTapSides: boolean;
}

export interface AIRecommendation {
  title: string;
  altTitle: string;
  genres: string[];
  matchScore: string;
  synopsis: string;
  reasonToRead: string;
  tropeHighlights: string[];
  hypeQuote: string;
}

export interface FilterOptions {
  search: string;
  selectedGenre: string;
  status: 'all' | 'Ongoing' | 'Completed';
  sortBy: 'popularity' | 'rating' | 'latest' | 'title' | 'chapters';
  releaseDay: 'all' | ReleaseDay;
}
