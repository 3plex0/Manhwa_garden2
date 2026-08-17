import React, { useState, useEffect, useMemo } from 'react';
import { MANHWA_CATALOG } from './data/manhwaCatalog';
import { Manhwa, Bookmark, BookmarkCategory, ReadingProgress } from './types';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { ManhwaGrid } from './components/ManhwaGrid';
import { ManhwaDetailModal } from './components/ManhwaDetailModal';
import { ReaderViewer } from './components/ReaderViewer';
import { AIAssistantModal } from './components/AIAssistantModal';
import { LibraryView } from './components/LibraryView';
import { ScheduleView } from './components/ScheduleView';
import { OfflineManagerModal } from './components/OfflineManagerModal';
import { CreatorStudioModal } from './components/CreatorStudioModal';
import { AdminPasscodeModal } from './components/AdminPasscodeModal';
import { GithubModal } from './components/GithubModal';
import {
  getStoredBookmarks,
  addBookmark,
  removeBookmark,
  getReadingHistory,
  getReaderSettings
} from './utils/storage';
import { getOfflineChapters } from './utils/downloadHelper';
import { getMergedCatalog } from './utils/creatorStorage';
import { isAdminAuthenticated, logoutAdmin } from './utils/adminAuth';
import { Sparkles, Github, Heart, BookOpen, Compass, Download, CheckCircle2, Upload, Plus, ShieldCheck } from 'lucide-react';

export default function App() {
  const [catalog, setCatalog] = useState<Manhwa[]>(() => getMergedCatalog(MANHWA_CATALOG));
  const [activeView, setActiveView] = useState<'home' | 'library' | 'schedule'>('home');
  const [selectedManhwa, setSelectedManhwa] = useState<Manhwa | null>(null);
  
  // Active Reader State
  const [readingManhwa, setReadingManhwa] = useState<Manhwa | null>(null);
  const [readingChapterNum, setReadingChapterNum] = useState<number>(1);

  // Modals
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiLoreContextManhwa, setAILoreContextManhwa] = useState<Manhwa | null>(null);
  const [aiLoreChapterNum, setAILoreChapterNum] = useState<number | undefined>(undefined);
  const [isOfflineManagerOpen, setIsOfflineManagerOpen] = useState(false);
  const [isCreatorStudioOpen, setIsCreatorStudioOpen] = useState(false);
  const [isAdminPasscodeModalOpen, setIsAdminPasscodeModalOpen] = useState(false);
  const [creatorInitialManhwaId, setCreatorInitialManhwaId] = useState<string | undefined>(undefined);
  const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);

  // User State
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<ReadingProgress[]>([]);
  const [offlineCount, setOfflineCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Reload catalog from local storage
  const handleReloadCatalog = () => {
    const updated = getMergedCatalog(MANHWA_CATALOG);
    setCatalog(updated);
    // Also update selectedManhwa if open
    if (selectedManhwa) {
      const refreshed = updated.find((m) => m.id === selectedManhwa.id);
      if (refreshed) setSelectedManhwa(refreshed);
    }
  };

  // Sync state on mount and updates
  useEffect(() => {
    setBookmarks(getStoredBookmarks());
    setHistory(getReadingHistory());
    setOfflineCount(getOfflineChapters().length);
  }, [readingManhwa, isOfflineManagerOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const isBookmarked = (manhwaId: string): boolean => {
    return bookmarks.some((b) => b.manhwaId === manhwaId);
  };

  const getBookmarkCategory = (manhwaId: string): BookmarkCategory | undefined => {
    return bookmarks.find((b) => b.manhwaId === manhwaId)?.category;
  };

  const handleToggleBookmark = (manhwa: Manhwa, category?: BookmarkCategory) => {
    if (isBookmarked(manhwa.id) && !category) {
      const updated = removeBookmark(manhwa.id);
      setBookmarks(updated);
      showToast(`Removed "${manhwa.title}" from library`);
    } else {
      const updated = addBookmark(manhwa.id, category || 'reading');
      setBookmarks(updated);
      showToast(`Saved "${manhwa.title}" to library!`);
    }
  };

  const handleReadChapter = (manhwa: Manhwa, chapterNumber: number) => {
    setReadingManhwa(manhwa);
    setReadingChapterNum(chapterNumber);
    // Close detail modal if open
    setSelectedManhwa(null);
  };

  const handleOpenAILore = (manhwa?: Manhwa, chapterNum?: number) => {
    setAILoreContextManhwa(manhwa || null);
    setAILoreChapterNum(chapterNum);
    setIsAIModalOpen(true);
  };

  // Open Creator Studio with Passcode Protection Check
  const handleOpenCreatorStudio = (targetManhwaId?: string) => {
    setCreatorInitialManhwaId(targetManhwaId);
    if (isAdminAuthenticated()) {
      setIsCreatorStudioOpen(true);
    } else {
      setIsAdminPasscodeModalOpen(true);
    }
    // Close detail modal if open
    setSelectedManhwa(null);
  };

  const featuredManhwas = useMemo(() => {
    return catalog.filter((m) => m.isTrending || m.isHot || m.rating >= 9.92).slice(0, 5);
  }, [catalog]);

  // If reading, render the full-screen reader view
  if (readingManhwa) {
    return (
      <ReaderViewer
        manhwa={readingManhwa}
        initialChapterNumber={readingChapterNum}
        onExit={() => {
          setReadingManhwa(null);
          setHistory(getReadingHistory());
        }}
        onOpenAILore={(m, ch) => handleOpenAILore(m, ch)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Top Main Navigation Bar */}
      <Navbar
        activeView={activeView}
        onNavigateHome={() => setActiveView('home')}
        onOpenLibrary={() => setActiveView('library')}
        onOpenSchedule={() => setActiveView('schedule')}
        catalog={catalog}
        onSelectManhwa={(m) => setSelectedManhwa(m)}
        onOpenAIAssistant={() => handleOpenAILore()}
        onOpenOfflineManager={() => setIsOfflineManagerOpen(true)}
        onOpenCreatorStudio={() => handleOpenCreatorStudio()}
        onRandomManhwa={() => {
          const rand = catalog[Math.floor(Math.random() * catalog.length)];
          if (rand) setSelectedManhwa(rand);
        }}
        offlineCount={offlineCount}
        bookmarksCount={bookmarks.length}
      />

      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-slate-900/95 px-4 py-3 text-xs sm:text-sm font-bold text-cyan-300 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-8">
        
        {/* VIEW: HOME */}
        {activeView === 'home' && (
          <>
            {/* Hero Blockbuster Banner Carousel */}
            <HeroBanner
              featuredManhwas={featuredManhwas}
              onSelectManhwa={(m) => setSelectedManhwa(m)}
              onReadChapter={handleReadChapter}
              onToggleBookmark={handleToggleBookmark}
              isBookmarked={isBookmarked}
              onOpenAILore={(m) => handleOpenAILore(m)}
            />

            {/* Quick Creator Banner / Action Callout */}
            <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-cyan-500/5">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 shrink-0 font-bold">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <h4 className="font-bold text-sm sm:text-base text-white">Creator Studio & Uploader</h4>
                    <span className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.2 text-[10px] font-semibold text-slate-300 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-cyan-400" /> Passcode Protected
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">Only authorized creators with the admin passcode can publish new episodes or series.</p>
                </div>
              </div>

              <button
                id="home-open-creator-btn"
                onClick={() => handleOpenCreatorStudio()}
                className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-cyan-300 transition-all shadow-md shadow-cyan-400/25 shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Upload New Chapter</span>
              </button>
            </div>

            {/* Manhwa Catalog Grid with Filters & Sort */}
            <ManhwaGrid
              catalog={catalog}
              onSelectManhwa={(m) => setSelectedManhwa(m)}
              onReadChapter={handleReadChapter}
              onToggleBookmark={handleToggleBookmark}
              isBookmarked={isBookmarked}
              readingHistory={history}
            />
          </>
        )}

        {/* VIEW: LIBRARY */}
        {activeView === 'library' && (
          <LibraryView
            catalog={catalog}
            onSelectManhwa={(m) => setSelectedManhwa(m)}
            onReadChapter={handleReadChapter}
            onClose={() => setActiveView('home')}
          />
        )}

        {/* VIEW: SCHEDULE */}
        {activeView === 'schedule' && (
          <ScheduleView
            catalog={catalog}
            onSelectManhwa={(m) => setSelectedManhwa(m)}
            onReadChapter={handleReadChapter}
          />
        )}

      </main>

      {/* Detail Sheet Modal */}
      {selectedManhwa && (
        <ManhwaDetailModal
          manhwa={selectedManhwa}
          onClose={() => setSelectedManhwa(null)}
          onReadChapter={handleReadChapter}
          onToggleBookmark={handleToggleBookmark}
          isBookmarked={isBookmarked(selectedManhwa.id)}
          currentBookmarkCategory={getBookmarkCategory(selectedManhwa.id)}
          lastReadChapter={history.find((h) => h.manhwaId === selectedManhwa.id)?.chapterNumber}
          onOpenAILore={(m) => handleOpenAILore(m)}
          onOpenUploadChapter={(m) => handleOpenCreatorStudio(m.id)}
        />
      )}

      {/* AI Assistant Modal */}
      {isAIModalOpen && (
        <AIAssistantModal
          catalog={catalog}
          onClose={() => {
            setIsAIModalOpen(false);
            setAILoreContextManhwa(null);
            setAILoreChapterNum(undefined);
          }}
          onSelectManhwa={(m) => setSelectedManhwa(m)}
          initialManhwaContext={aiLoreContextManhwa}
          initialChapterNum={aiLoreChapterNum}
        />
      )}

      {/* Offline Chapters Manager Modal */}
      {isOfflineManagerOpen && (
        <OfflineManagerModal
          catalog={catalog}
          onClose={() => setIsOfflineManagerOpen(false)}
          onReadChapter={handleReadChapter}
        />
      )}

      {/* Admin Passcode Gate Modal */}
      {isAdminPasscodeModalOpen && (
        <AdminPasscodeModal
          onSuccess={() => {
            setIsAdminPasscodeModalOpen(false);
            setIsCreatorStudioOpen(true);
            showToast('Creator Studio Unlocked');
          }}
          onClose={() => {
            setIsAdminPasscodeModalOpen(false);
            setCreatorInitialManhwaId(undefined);
          }}
        />
      )}

      {/* Creator Studio & Chapter Uploader Modal */}
      {isCreatorStudioOpen && (
        <CreatorStudioModal
          catalog={catalog}
          onClose={() => {
            setIsCreatorStudioOpen(false);
            setCreatorInitialManhwaId(undefined);
          }}
          onCatalogUpdated={handleReloadCatalog}
          onReadChapter={handleReadChapter}
          onLogout={() => {
            showToast('Creator Studio Locked');
          }}
          initialSelectedManhwaId={creatorInitialManhwaId}
        />
      )}

      {/* GitHub Guide Modal */}
      {isGithubModalOpen && (
        <GithubModal onClose={() => setIsGithubModalOpen(false)} />
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-800 bg-slate-950/80 py-10 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 font-black text-sm">
                M
              </div>
              <span className="text-base font-extrabold text-white">ManhwaVerse</span>
            </div>
            <p className="text-xs text-slate-400">
              Free online webtoon & manhwa reader. Read and download any chapter with offline support.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-300">
            <button
              onClick={() => setActiveView('home')}
              className="hover:text-cyan-400 transition-colors"
            >
              Webtoon Catalog
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveView('schedule')}
              className="hover:text-cyan-400 transition-colors"
            >
              Weekly Schedule
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveView('library')}
              className="hover:text-cyan-400 transition-colors"
            >
              My Library
            </button>
            <span>•</span>
            <button
              onClick={() => handleOpenCreatorStudio()}
              className="hover:text-cyan-400 transition-colors flex items-center gap-1 text-cyan-300"
            >
              <Upload className="h-3.5 w-3.5" />
              Creator Studio
            </button>
            <span>•</span>
            <button
              onClick={() => handleOpenAILore()}
              className="hover:text-purple-400 transition-colors flex items-center gap-1"
            >
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              AI Recommender
            </button>
            <span>•</span>
            <button
              onClick={() => setIsGithubModalOpen(true)}
              className="hover:text-white transition-colors flex items-center gap-1 text-slate-200"
            >
              <Github className="h-3.5 w-3.5" />
              Add to GitHub
            </button>
          </div>

          <div className="text-xs text-slate-400 text-center md:text-right">
            Built with modern React, Tailwind CSS & Google Gemini
          </div>

        </div>
      </footer>

    </div>
  );
}
