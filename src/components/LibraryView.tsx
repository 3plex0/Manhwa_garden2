import React, { useState, useEffect } from 'react';
import { Bookmark as BookmarkIcon, History, Download, Trash2, Play, BookOpen, Upload, FileDown, CheckCircle, Star } from 'lucide-react';
import { Manhwa, Bookmark, ReadingProgress, DownloadedChapter, BookmarkCategory } from '../types';
import { getStoredBookmarks, removeBookmark, getReadingHistory, exportUserData, importUserData } from '../utils/storage';
import { getOfflineChapters, removeOfflineChapter } from '../utils/downloadHelper';

interface LibraryViewProps {
  catalog: Manhwa[];
  onSelectManhwa: (manhwa: Manhwa) => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onClose: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  catalog,
  onSelectManhwa,
  onReadChapter,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'history' | 'downloads'>('bookmarks');
  const [bookmarkCategory, setBookmarkCategory] = useState<BookmarkCategory | 'all'>('all');
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<ReadingProgress[]>([]);
  const [downloads, setDownloads] = useState<DownloadedChapter[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    setBookmarks(getStoredBookmarks());
    setHistory(getReadingHistory());
    setDownloads(getOfflineChapters());
  }, []);

  const handleRemoveBookmark = (manhwaId: string) => {
    const updated = removeBookmark(manhwaId);
    setBookmarks(updated);
  };

  const handleRemoveDownload = (downloadId: string) => {
    removeOfflineChapter(downloadId);
    setDownloads(getOfflineChapters());
  };

  const handleExport = () => {
    const jsonStr = exportUserData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manhwaverse_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showFeedback('Library data exported successfully!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && importUserData(content)) {
        setBookmarks(getStoredBookmarks());
        setHistory(getReadingHistory());
        showFeedback('Library data restored successfully!');
      } else {
        showFeedback('Failed to import backup file.');
      }
    };
    reader.readAsText(file);
  };

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const filteredBookmarks = bookmarks.filter((b) =>
    bookmarkCategory === 'all' ? true : b.category === bookmarkCategory
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header & Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <BookmarkIcon className="h-6 w-6 text-amber-400" />
            My Reading Library
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track reading progress, bookmarked manhwas, and offline downloaded chapters
          </p>
        </div>

        {/* Export / Backup Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <FileDown className="h-3.5 w-3.5 text-cyan-400" />
            <span>Export Backup</span>
          </button>

          <label className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer transition-colors">
            <Upload className="h-3.5 w-3.5 text-indigo-400" />
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl bg-cyan-950/80 border border-cyan-500/40 p-3 text-xs font-bold text-cyan-300 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-cyan-400" />
          {feedbackMsg}
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'bookmarks'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookmarkIcon className="h-4 w-4" />
          Bookmarks ({bookmarks.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="h-4 w-4" />
          Reading History ({history.length})
        </button>

        <button
          onClick={() => setActiveTab('downloads')}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'downloads'
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Download className="h-4 w-4" />
          Downloaded Offline ({downloads.length})
        </button>
      </div>

      {/* TAB 1: Bookmarks */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['all', 'reading', 'favorites', 'plan_to_read', 'completed', 'on_hold'] as (BookmarkCategory | 'all')[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setBookmarkCategory(cat)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  bookmarkCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          {filteredBookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16 text-center">
              <BookmarkIcon className="h-10 w-10 text-slate-600 mb-2" />
              <h4 className="text-base font-bold text-white">No Bookmarks in this Category</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Browse our catalog of popular manhwas and click the bookmark button to save them here!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBookmarks.map((b) => {
                const manhwa = catalog.find((m) => m.id === b.manhwaId);
                if (!manhwa) return null;

                return (
                  <div
                    key={b.manhwaId}
                    className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3 hover:border-slate-700 transition-colors group"
                  >
                    <img
                      src={manhwa.coverUrl}
                      alt={manhwa.title}
                      onClick={() => onSelectManhwa(manhwa)}
                      className="h-24 w-18 rounded-lg object-cover cursor-pointer border border-slate-700 shrink-0 group-hover:border-cyan-400"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300 capitalize border border-indigo-500/30">
                            {b.category.replace(/_/g, ' ')}
                          </span>
                          <button
                            onClick={() => handleRemoveBookmark(b.manhwaId)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                            title="Remove bookmark"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <h4
                          onClick={() => onSelectManhwa(manhwa)}
                          className="font-bold text-sm text-white truncate cursor-pointer hover:text-cyan-300 mt-1"
                        >
                          {manhwa.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span className="flex items-center text-amber-400 font-medium">
                            <Star className="h-3 w-3 mr-0.5 fill-amber-400" />
                            {manhwa.rating}
                          </span>
                          <span>•</span>
                          <span>{manhwa.totalChapters} Eps</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <button
                          onClick={() => onReadChapter(manhwa, b.lastReadChapter || 1)}
                          className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/30 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors"
                        >
                          <Play className="h-3 w-3" />
                          <span>{b.lastReadChapter ? `Resume Ep. ${b.lastReadChapter}` : 'Read Ep. 1'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Reading History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16 text-center">
              <History className="h-10 w-10 text-slate-600 mb-2" />
              <h4 className="text-base font-bold text-white">No Reading History Yet</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Open any chapter and start scrolling—your progress and scroll position will automatically save here!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
              {history.map((h) => {
                const manhwa = catalog.find((m) => m.id === h.manhwaId);
                if (!manhwa) return null;

                const timeAgo = new Date(h.lastReadTimestamp).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric'
                });

                return (
                  <div
                    key={`${h.manhwaId}-${h.chapterNumber}`}
                    className="flex items-center justify-between p-3.5 hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-4">
                      <img
                        src={manhwa.coverUrl}
                        alt={manhwa.title}
                        className="h-14 w-11 rounded-lg object-cover border border-slate-700 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-white truncate">{manhwa.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-cyan-400 mt-0.5">
                          <span>Episode {h.chapterNumber}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">{h.scrollPercentage}% Scrolled</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-500">{timeAgo}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onReadChapter(manhwa, h.chapterNumber)}
                      className="flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 shrink-0 transition-colors"
                    >
                      <Play className="h-3.5 w-3.5 fill-slate-950" />
                      <span>Continue</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Downloaded Chapters */}
      {activeTab === 'downloads' && (
        <div className="space-y-4">
          {downloads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16 text-center">
              <Download className="h-10 w-10 text-slate-600 mb-2" />
              <h4 className="text-base font-bold text-white">No Downloaded Chapters Cached</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Click "Download ZIP" on any chapter to download it locally to your computer and cache it for instant offline reading!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {downloads.map((d) => {
                const manhwa = catalog.find((m) => m.id === d.manhwaId);

                return (
                  <div
                    key={d.id}
                    className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3 hover:border-slate-700 transition-colors"
                  >
                    <img
                      src={d.coverUrl}
                      alt={d.manhwaTitle}
                      className="h-20 w-16 rounded-lg object-cover border border-slate-700 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300 border border-sky-500/30">
                            Offline Ready ({d.sizeEstimate})
                          </span>
                          <button
                            onClick={() => handleRemoveDownload(d.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                            title="Delete downloaded cache"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <h4 className="font-bold text-sm text-white truncate mt-1">{d.manhwaTitle}</h4>
                        <p className="text-xs text-slate-400">Episode {d.chapterNumber}: {d.chapterTitle}</p>
                      </div>

                      {manhwa && (
                        <button
                          onClick={() => onReadChapter(manhwa, d.chapterNumber)}
                          className="flex items-center justify-center gap-1 rounded-lg bg-sky-500 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors"
                        >
                          <Play className="h-3 w-3 fill-slate-950" />
                          <span>Read Offline</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
