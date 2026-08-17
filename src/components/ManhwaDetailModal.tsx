import React, { useState } from 'react';
import { X, Play, Bookmark, Download, Star, Eye, Calendar, User, Sparkles, Search, ArrowUpDown, Check, Share2, Layers, Upload, Plus } from 'lucide-react';
import { Manhwa, Chapter, BookmarkCategory } from '../types';
import { downloadChapterAsZip, saveBlobAsFile, saveChapterToLocalStorage } from '../utils/downloadHelper';

interface ManhwaDetailModalProps {
  manhwa: Manhwa | null;
  onClose: () => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onToggleBookmark: (manhwa: Manhwa, category?: BookmarkCategory) => void;
  isBookmarked: boolean;
  currentBookmarkCategory?: BookmarkCategory;
  lastReadChapter?: number;
  onOpenAILore: (manhwa: Manhwa) => void;
  onOpenUploadChapter?: (manhwa: Manhwa) => void;
}

export const ManhwaDetailModal: React.FC<ManhwaDetailModalProps> = ({
  manhwa,
  onClose,
  onReadChapter,
  onToggleBookmark,
  isBookmarked,
  currentBookmarkCategory,
  lastReadChapter,
  onOpenAILore,
  onOpenUploadChapter
}) => {
  if (!manhwa) return null;

  const [activeTab, setActiveTab] = useState<'chapters' | 'characters' | 'details'>('chapters');
  const [chapterSearch, setChapterSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [downloadingChapterId, setDownloadingChapterId] = useState<string | null>(null);
  const [downloadProgressText, setDownloadProgressText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  const chaptersList = [...manhwa.chapters];
  if (sortOrder === 'asc') {
    chaptersList.sort((a, b) => a.chapterNumber - b.chapterNumber);
  } else {
    chaptersList.sort((a, b) => b.chapterNumber - a.chapterNumber);
  }

  const filteredChapters = chaptersList.filter(
    (c) =>
      c.chapterNumber.toString().includes(chapterSearch) ||
      c.title.toLowerCase().includes(chapterSearch.toLowerCase())
  );

  const handleDownloadSingleChapter = async (chapter: Chapter) => {
    try {
      setDownloadingChapterId(chapter.id);
      setDownloadProgressText('Preparing ZIP...');
      
      // Also cache to offline local storage
      saveChapterToLocalStorage(manhwa, chapter);

      const zipBlob = await downloadChapterAsZip(manhwa, chapter, (_pct, status) => {
        setDownloadProgressText(status);
      });
      
      const filename = `${manhwa.title.replace(/\s+/g, '_')}_Ch_${chapter.chapterNumber}.zip`;
      saveBlobAsFile(zipBlob, filename);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloadingChapterId(null);
      setDownloadProgressText('');
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      
      <div
        id="manhwa-detail-modal-container"
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl my-auto text-slate-100 flex flex-col max-h-[92vh]"
      >
        
        {/* Header Backdrop Image */}
        <div className="relative h-48 sm:h-64 w-full overflow-hidden bg-slate-950 shrink-0">
          <img
            src={manhwa.bannerUrl}
            alt={manhwa.title}
            className="h-full w-full object-cover object-center filter brightness-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />

          {/* Close & Share Buttons */}
          <div className="absolute right-4 top-4 flex items-center gap-2">
            <button
              id="detail-share-btn"
              onClick={handleShare}
              className="rounded-full bg-slate-950/80 p-2 text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-700 backdrop-blur-md transition-colors"
              title="Share Manhwa"
            >
              {copiedLink ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            </button>
            <button
              id="detail-close-btn"
              onClick={onClose}
              className="rounded-full bg-slate-950/80 p-2 text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-700 backdrop-blur-md transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 pb-8 -mt-16 sm:-mt-20 relative z-10">
          
          {/* Top Row: Poster & Core Info */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            
            {/* Poster */}
            <div className="relative aspect-[3/4] w-32 sm:w-44 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-700 shrink-0 bg-slate-950">
              <img
                src={manhwa.coverUrl}
                alt={manhwa.title}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-2 left-2 right-2">
                <span className="block text-center rounded bg-slate-950/90 py-0.5 text-[11px] font-bold text-cyan-400 border border-slate-800">
                  {manhwa.status}
                </span>
              </div>
            </div>

            {/* Core Info & Actions */}
            <div className="flex-1 space-y-3">
              
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-300 border border-indigo-500/30">
                    Rank #{manhwa.rank}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {manhwa.releaseDay} Updates • {manhwa.releaseYear}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">{manhwa.title}</h2>
                <p className="text-sm text-cyan-400 font-medium">{manhwa.altTitle}</p>
              </div>

              {/* Stats Strip */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 py-1">
                <div className="flex items-center text-amber-400 font-bold text-sm">
                  <Star className="h-4 w-4 mr-1 fill-amber-400" />
                  {manhwa.rating}
                  <span className="text-slate-500 font-normal ml-1 text-xs">({(manhwa.ratingCount / 1000).toFixed(0)}k ratings)</span>
                </div>
                <div className="flex items-center text-slate-300">
                  <Eye className="h-4 w-4 mr-1 text-slate-400" />
                  {(manhwa.views / 1000000).toFixed(1)}M Views
                </div>
                <div className="flex items-center text-slate-300">
                  <Bookmark className="h-4 w-4 mr-1 text-slate-400" />
                  {(manhwa.bookmarksCount / 1000).toFixed(0)}k Bookmarks
                </div>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-1.5">
                {manhwa.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 border border-slate-700"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Author & Artist */}
              <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                <span>Author: <strong className="text-slate-200">{manhwa.author}</strong></span>
                <span>Artist: <strong className="text-slate-200">{manhwa.artist}</strong></span>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                
                <button
                  id={`detail-read-resume-btn-${manhwa.id}`}
                  onClick={() => onReadChapter(manhwa, lastReadChapter || 1)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-slate-950 hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  {lastReadChapter ? `Resume Ep. ${lastReadChapter}` : 'Read Episode 1'}
                </button>

                {/* Bookmark Button with category dropdown */}
                <div className="relative">
                  <button
                    id={`detail-bookmark-btn-${manhwa.id}`}
                    onClick={() => setShowCategoryMenu(!showCategoryMenu)}
                    className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isBookmarked
                        ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                    <span>{isBookmarked ? (currentBookmarkCategory || 'Bookmarked') : 'Add to Library'}</span>
                  </button>

                  {showCategoryMenu && (
                    <div className="absolute left-0 mt-2 w-44 rounded-xl border border-slate-700 bg-slate-800 p-1.5 shadow-xl z-20 space-y-1">
                      {(['reading', 'plan_to_read', 'completed', 'favorites', 'on_hold'] as BookmarkCategory[]).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            onToggleBookmark(manhwa, cat);
                            setShowCategoryMenu(false);
                          }}
                          className={`w-full text-left rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                            currentBookmarkCategory === cat ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {cat.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  id={`detail-ai-lore-btn-${manhwa.id}`}
                  onClick={() => onOpenAILore(manhwa)}
                  className="flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-950/40 px-3.5 py-2.5 text-sm font-semibold text-purple-200 hover:bg-purple-900/50 transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-purple-400" />
                  <span>Ask AI Lore</span>
                </button>

              </div>

            </div>

          </div>

          {/* Synopsis */}
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Synopsis</h4>
            <p className="text-sm text-slate-300 leading-relaxed">{manhwa.synopsis}</p>
          </div>

          {/* Tab Navigation */}
          <div className="mt-6 flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              id="detail-tab-chapters"
              onClick={() => setActiveTab('chapters')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'chapters'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Episodes ({manhwa.totalChapters})
            </button>
            {manhwa.characters && (
              <button
                id="detail-tab-characters"
                onClick={() => setActiveTab('characters')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'characters'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Characters ({manhwa.characters.length})
              </button>
            )}
          </div>

          {/* Tab Content: Chapters */}
          {activeTab === 'chapters' && (
            <div className="mt-4 space-y-3">
              
              {/* Search & Sort Chapters Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="relative flex-1 min-w-[180px] max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={chapterSearch}
                    onChange={(e) => setChapterSearch(e.target.value)}
                    placeholder="Search episode # or title..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {onOpenUploadChapter && (
                    <button
                      id="detail-upload-new-chapter-btn"
                      onClick={() => onOpenUploadChapter(manhwa)}
                      className="flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 px-2.5 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors"
                      title="Upload a new chapter to this manhwa"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>+ Upload Episode</span>
                    </button>
                  )}

                  <button
                    id="detail-sort-chapters-btn"
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
                  </button>
                </div>
              </div>

              {/* Chapters List */}
              <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-slate-950/70 max-h-96 overflow-y-auto">
                {filteredChapters.map((chapter) => {
                  const isDownloading = downloadingChapterId === chapter.id;
                  const isRead = lastReadChapter !== undefined && lastReadChapter >= chapter.chapterNumber;

                  return (
                    <div
                      key={chapter.id}
                      id={`detail-chapter-row-${chapter.chapterNumber}`}
                      className="flex items-center justify-between p-3 hover:bg-slate-800/60 transition-colors group"
                    >
                      
                      <div
                        onClick={() => onReadChapter(manhwa, chapter.chapterNumber)}
                        className="flex-1 cursor-pointer min-w-0 pr-4"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
                            {chapter.title}
                          </span>
                          {isRead && (
                            <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                              Read
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                          <span>{chapter.releaseDate}</span>
                          <span>•</span>
                          <span>{(chapter.viewCount / 1000).toFixed(0)}k views</span>
                          <span>•</span>
                          <span>{chapter.panelsCount} panels</span>
                        </div>
                      </div>

                      {/* Chapter Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          id={`download-zip-btn-${chapter.chapterNumber}`}
                          onClick={() => handleDownloadSingleChapter(chapter)}
                          disabled={isDownloading}
                          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-700 hover:text-sky-200 transition-colors disabled:opacity-50"
                          title="Download this episode as ZIP (or save for offline)"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">{isDownloading ? (downloadProgressText || 'Packaging...') : 'Download ZIP'}</span>
                        </button>

                        <button
                          id={`read-chapter-btn-${chapter.chapterNumber}`}
                          onClick={() => onReadChapter(manhwa, chapter.chapterNumber)}
                          className="flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-all"
                        >
                          <Play className="h-3 w-3" />
                          <span>Read</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* Tab Content: Characters */}
          {activeTab === 'characters' && manhwa.characters && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {manhwa.characters.map((char) => (
                <div
                  key={char.name}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <img
                    src={char.avatar}
                    alt={char.name}
                    className="h-14 w-14 rounded-lg object-cover border border-slate-700 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h5 className="font-bold text-sm text-white">{char.name}</h5>
                    <span className="text-[11px] font-semibold text-cyan-400 block mb-1">{char.role}</span>
                    <p className="text-xs text-slate-400 leading-relaxed">{char.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
