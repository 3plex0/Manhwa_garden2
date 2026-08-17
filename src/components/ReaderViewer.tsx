import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  MessageSquare,
  Moon,
  Sun,
  Sliders,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  Bookmark,
  Check,
  Share2,
  Sparkles,
  Heart,
  Send,
  Eye,
  Settings,
  Layers,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Manhwa, Chapter, ReaderSettings, ReaderFilter, ReaderLayoutMode, ChapterComment } from '../types';
import { downloadChapterAsZip, saveBlobAsFile, saveChapterToLocalStorage } from '../utils/downloadHelper';
import {
  getReaderSettings,
  saveReaderSettings,
  saveReadingProgress,
  getChapterComments,
  addChapterComment,
  toggleLikeComment
} from '../utils/storage';

interface ReaderViewerProps {
  manhwa: Manhwa;
  initialChapterNumber: number;
  onExit: () => void;
  onOpenAILore: (manhwa: Manhwa, chapterNum?: number) => void;
}

export const ReaderViewer: React.FC<ReaderViewerProps> = ({
  manhwa,
  initialChapterNumber,
  onExit,
  onOpenAILore
}) => {
  const [currentChapterNum, setCurrentChapterNum] = useState(initialChapterNumber);
  const [settings, setSettings] = useState<ReaderSettings>(getReaderSettings());
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<ChapterComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState(3);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isBookmarkedState, setIsBookmarkedState] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const autoScrollIntervalRef = useRef<number | null>(null);

  // Find active chapter
  const currentChapter =
    manhwa.chapters.find((c) => c.chapterNumber === currentChapterNum) || manhwa.chapters[0];

  const totalChapters = manhwa.totalChapters;
  const panels = currentChapter.panels;

  // Load comments for current chapter
  useEffect(() => {
    if (currentChapter) {
      setComments(getChapterComments(currentChapter.id));
    }
  }, [currentChapter]);

  // Update Reading Progress in LocalStorage
  useEffect(() => {
    if (currentChapter) {
      saveReadingProgress({
        manhwaId: manhwa.id,
        chapterId: currentChapter.id,
        chapterNumber: currentChapter.chapterNumber,
        scrollPercentage: scrollProgress,
        lastReadTimestamp: Date.now(),
        currentPanelIndex: currentPageIndex,
        totalPanels: panels.length
      });
    }
  }, [currentChapter, scrollProgress, currentPageIndex, panels.length, manhwa.id]);

  // Auto-scroll loop
  useEffect(() => {
    if (isAutoScrolling && settings.layoutMode === 'webtoon-vertical') {
      autoScrollIntervalRef.current = window.setInterval(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop += autoScrollSpeed * 1.5;
        }
      }, 30);
    } else {
      if (autoScrollIntervalRef.current) {
        clearInterval(autoScrollIntervalRef.current);
      }
    }
    return () => {
      if (autoScrollIntervalRef.current) {
        clearInterval(autoScrollIntervalRef.current);
      }
    };
  }, [isAutoScrolling, autoScrollSpeed, settings.layoutMode]);

  // Scroll listener for webtoon continuous mode
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const totalScroll = scrollHeight - clientHeight;
    if (totalScroll <= 0) {
      setScrollProgress(100);
      return;
    }
    const pct = Math.round((scrollTop / totalScroll) * 100);
    setScrollProgress(pct);

    // Trigger celebration when reaching 98%
    if (pct >= 98 && scrollProgress < 98) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.85 }
      });
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (settings.layoutMode !== 'webtoon-vertical') {
          setCurrentPageIndex((prev) => Math.min(panels.length - 1, prev + 1));
        } else if (containerRef.current) {
          containerRef.current.scrollTop += 400;
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (settings.layoutMode !== 'webtoon-vertical') {
          setCurrentPageIndex((prev) => Math.max(0, prev - 1));
        } else if (containerRef.current) {
          containerRef.current.scrollTop -= 400;
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsAutoScrolling((prev) => !prev);
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panels.length, settings.layoutMode, onExit]);

  const handleNextChapter = () => {
    if (currentChapterNum < totalChapters) {
      setCurrentChapterNum((prev) => prev + 1);
      setCurrentPageIndex(0);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }
  };

  const handlePrevChapter = () => {
    if (currentChapterNum > 1) {
      setCurrentChapterNum((prev) => prev - 1);
      setCurrentPageIndex(0);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }
  };

  const handleDownloadThisChapter = async () => {
    try {
      setIsDownloading(true);
      saveChapterToLocalStorage(manhwa, currentChapter);
      const zipBlob = await downloadChapterAsZip(manhwa, currentChapter);
      const filename = `${manhwa.title.replace(/\s+/g, '_')}_Ep_${currentChapter.chapterNumber}.zip`;
      saveBlobAsFile(zipBlob, filename);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const updated = addChapterComment(
      currentChapter.id,
      commentAuthor || 'Webtoon Fan',
      newCommentText.trim()
    );
    setComments(updated);
    setNewCommentText('');
  };

  const handleLike = (commentId: string) => {
    const updated = toggleLikeComment(currentChapter.id, commentId);
    setComments(updated);
  };

  // Filter Styles
  const getFilterStyle = (filter: ReaderFilter): string => {
    switch (filter) {
      case 'dark-boost':
        return 'brightness-85 contrast-105';
      case 'sepia':
        return 'sepia brightness-90 contrast-95';
      case 'inverted':
        return 'invert hue-rotate-180';
      case 'high-contrast':
        return 'contrast-125 saturate-110';
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100 select-none overflow-hidden">
      
      {/* Top Floating Control Bar */}
      <header
        className={`z-40 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-3 sm:px-6 backdrop-blur-md transition-all duration-200 ${
          showToolbar ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        
        {/* Left: Exit & Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            id="reader-exit-btn"
            onClick={onExit}
            className="flex items-center gap-1 rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title="Exit Reader"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-white truncate max-w-[140px] sm:max-w-xs md:max-w-md">
              {manhwa.title}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-cyan-400">
              <span>Episode {currentChapter.chapterNumber}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400 hidden sm:inline">{currentChapter.title}</span>
            </div>
          </div>
        </div>

        {/* Center: Chapter Quick Selector */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            id="reader-prev-ch-btn"
            onClick={handlePrevChapter}
            disabled={currentChapterNum <= 1}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <select
            id="reader-chapter-picker"
            value={currentChapterNum}
            onChange={(e) => {
              setCurrentChapterNum(Number(e.target.value));
              setCurrentPageIndex(0);
              if (containerRef.current) containerRef.current.scrollTop = 0;
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-bold text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            {manhwa.chapters.map((ch) => (
              <option key={ch.id} value={ch.chapterNumber}>
                Ep. {ch.chapterNumber} - {ch.title.slice(0, 24)}...
              </option>
            ))}
          </select>

          <button
            id="reader-next-ch-btn"
            onClick={handleNextChapter}
            disabled={currentChapterNum >= totalChapters}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2">
          
          {/* Auto-Scroll Play/Pause */}
          {settings.layoutMode === 'webtoon-vertical' && (
            <button
              id="reader-autoscroll-toggle"
              onClick={() => setIsAutoScrolling(!isAutoScrolling)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                isAutoScrolling
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title="Toggle Auto-Scroll (Spacebar)"
            >
              {isAutoScrolling ? <Pause className="h-3.5 w-3.5 fill-slate-950" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Auto-Scroll</span>
            </button>
          )}

          {/* AI Lore Assistant Button */}
          <button
            id="reader-ai-lore-btn"
            onClick={() => onOpenAILore(manhwa, currentChapter.chapterNumber)}
            className="flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-950/40 px-2.5 py-1 text-xs font-bold text-purple-200 hover:bg-purple-900/50 transition-colors"
            title="Ask AI about this chapter lore"
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span className="hidden md:inline">AI Lore</span>
          </button>

          {/* Download Chapter ZIP */}
          <button
            id="reader-download-zip-btn"
            onClick={handleDownloadThisChapter}
            disabled={isDownloading}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title="Download Episode as ZIP"
          >
            <Download className={`h-4 w-4 text-sky-400 ${isDownloading ? 'animate-bounce' : ''}`} />
          </button>

          {/* Comments Toggle */}
          <button
            id="reader-comments-toggle"
            onClick={() => setShowComments(!showComments)}
            className={`relative rounded-lg p-2 transition-colors ${
              showComments ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Comments & Discussion"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[9px] font-bold text-slate-950">
              {comments.length}
            </span>
          </button>

          {/* Settings Modal Toggle */}
          <button
            id="reader-settings-toggle"
            onClick={() => setShowSettingsModal(!showSettingsModal)}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            title="Reader Display Settings"
          >
            <Settings className="h-4 w-4" />
          </button>

        </div>

      </header>

      {/* Main Reader Stage */}
      <div className="relative flex-1 flex overflow-hidden">
        
        {/* The Panel Canvas Scroll Container */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          onClick={() => setShowToolbar((prev) => !prev)}
          className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-950 flex flex-col items-center cursor-default"
          style={{
            filter: getFilterStyle(settings.readingFilter)
          }}
        >
          
          {/* Webtoon Continuous Vertical Mode */}
          {settings.layoutMode === 'webtoon-vertical' && (
            <div
              className="flex flex-col items-center w-full transition-all duration-300 py-2 sm:py-6"
              style={{
                maxWidth: `${settings.zoomWidth}px`
              }}
            >
              {panels.map((panel, idx) => (
                <div
                  key={panel.id}
                  id={`panel-card-${panel.panelNumber}`}
                  className={`w-full relative overflow-hidden transition-all ${
                    settings.showPageGaps ? 'mb-2 sm:mb-4 rounded-lg border border-slate-800/80 shadow-2xl' : 'mb-0'
                  }`}
                >
                  <img
                    src={panel.imageUrl}
                    alt={`Panel ${panel.panelNumber}`}
                    className="w-full h-auto block select-none"
                    loading={idx < 3 ? 'eager' : 'lazy'}
                  />
                  
                  {/* Subtle panel watermark */}
                  <span className="absolute bottom-2 right-3 text-[10px] font-mono text-slate-400/40">
                    {idx + 1}/{panels.length}
                  </span>
                </div>
              ))}

              {/* End of Chapter Card & Next Chapter Jump */}
              <div className="w-full mt-8 mb-16 p-6 sm:p-8 rounded-2xl border border-slate-800 bg-slate-900/90 text-center space-y-4 shadow-2xl">
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Episode {currentChapter.chapterNumber} Complete! 🎉
                </h3>
                <p className="text-sm text-slate-300 max-w-md mx-auto">
                  You just finished reading {currentChapter.title}. Ready for the next adventure?
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {currentChapterNum < totalChapters ? (
                    <button
                      id="reader-end-next-btn"
                      onClick={handleNextChapter}
                      className="flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 shadow-lg shadow-cyan-400/25 transition-all"
                    >
                      Read Episode {currentChapterNum + 1}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <span className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-emerald-400 border border-emerald-500/30">
                      You are all caught up to the latest chapter!
                    </span>
                  )}

                  <button
                    onClick={() => setShowComments(true)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    <MessageSquare className="h-4 w-4 text-cyan-400" />
                    Discuss in Comments ({comments.length})
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Single Page Mode */}
          {settings.layoutMode === 'single-page' && (
            <div
              className="flex flex-col items-center justify-center min-h-full w-full py-4 relative"
              style={{ maxWidth: `${settings.zoomWidth}px` }}
            >
              {panels[currentPageIndex] && (
                <div className="relative overflow-hidden rounded-xl border border-slate-800 shadow-2xl">
                  <img
                    src={panels[currentPageIndex].imageUrl}
                    alt={`Page ${currentPageIndex + 1}`}
                    className="max-h-[85vh] w-auto object-contain"
                  />
                </div>
              )}

              {/* Tap Left / Right Overlay Controls */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPageIndex((prev) => Math.max(0, prev - 1));
                }}
                className="absolute left-0 top-0 bottom-0 w-1/3 cursor-w-resize"
                title="Previous Page"
              />
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPageIndex((prev) => Math.min(panels.length - 1, prev + 1));
                }}
                className="absolute right-0 top-0 bottom-0 w-1/3 cursor-e-resize"
                title="Next Page"
              />

              {/* Page Indicator Footer */}
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={() => setCurrentPageIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentPageIndex === 0}
                  className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200 disabled:opacity-30"
                >
                  Prev
                </button>
                <span className="text-xs font-mono text-cyan-400">
                  Page {currentPageIndex + 1} of {panels.length}
                </span>
                <button
                  onClick={() => setCurrentPageIndex((prev) => Math.min(panels.length - 1, prev + 1))}
                  disabled={currentPageIndex === panels.length - 1}
                  className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Side Drawer: Comments Section */}
        {showComments && (
          <aside className="w-80 sm:w-96 border-l border-slate-800 bg-slate-900 flex flex-col z-30 shadow-2xl animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">Chapter Discussion</h3>
              </div>
              <button
                onClick={() => setShowComments(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>

            {/* Comments Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={comment.avatar}
                        alt={comment.author}
                        className="h-6 w-6 rounded-full object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <span className="font-bold text-xs text-slate-200">{comment.author}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{comment.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{comment.content}</p>
                  <div className="flex items-center justify-end">
                    <button
                      onClick={() => handleLike(comment.id)}
                      className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                        comment.userLiked ? 'text-rose-400' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Heart className={`h-3 w-3 ${comment.userLiked ? 'fill-rose-400' : ''}`} />
                      <span>{comment.likes}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment Input */}
            <form onSubmit={handleAddComment} className="border-t border-slate-800 p-3 space-y-2 bg-slate-950">
              <input
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Your reader nickname..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Drop a thought or reaction..."
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newCommentText.trim()}
                  className="rounded-lg bg-cyan-500 p-2 text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </aside>
        )}

      </div>

      {/* Bottom Floating Progress & Navigation Bar */}
      <footer
        className={`z-40 flex h-12 items-center justify-between border-t border-slate-800 bg-slate-950/95 px-4 backdrop-blur-md transition-all duration-200 ${
          showToolbar ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button
          onClick={handlePrevChapter}
          disabled={currentChapterNum <= 1}
          className="flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-cyan-400 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev Ep</span>
        </button>

        {/* Progress Bar / Scrubber */}
        <div className="flex items-center gap-3 flex-1 max-w-xs sm:max-w-md mx-4">
          <div className="relative w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-slate-400 min-w-[32px] text-right">
            {scrollProgress}%
          </span>
        </div>

        <button
          onClick={handleNextChapter}
          disabled={currentChapterNum >= totalChapters}
          className="flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 disabled:opacity-30"
        >
          <span>Next Ep</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </footer>

      {/* Reader Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl space-y-4 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <Settings className="h-4 w-4 text-cyan-400" />
                Reader Preferences
              </h4>
              <button onClick={() => setShowSettingsModal(false)} className="text-slate-400 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>

            {/* Layout Mode */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Layout Style</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const upd = { ...settings, layoutMode: 'webtoon-vertical' as ReaderLayoutMode };
                    setSettings(upd);
                    saveReaderSettings(upd);
                  }}
                  className={`rounded-lg p-2 text-xs font-bold border transition-colors ${
                    settings.layoutMode === 'webtoon-vertical'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                      : 'border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  Vertical Webtoon
                </button>
                <button
                  onClick={() => {
                    const upd = { ...settings, layoutMode: 'single-page' as ReaderLayoutMode };
                    setSettings(upd);
                    saveReaderSettings(upd);
                  }}
                  className={`rounded-lg p-2 text-xs font-bold border transition-colors ${
                    settings.layoutMode === 'single-page'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                      : 'border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  Single Page
                </button>
              </div>
            </div>

            {/* Color Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reading Filter</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['normal', 'dark-boost', 'sepia', 'high-contrast'] as ReaderFilter[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => {
                      const upd = { ...settings, readingFilter: f };
                      setSettings(upd);
                      saveReaderSettings(upd);
                    }}
                    className={`rounded-lg py-1.5 px-2 text-[11px] font-semibold capitalize border transition-colors ${
                      settings.readingFilter === f
                        ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300'
                        : 'border-slate-700 bg-slate-800 text-slate-400'
                    }`}
                  >
                    {f.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Reader Width */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Max Reader Width</span>
                <span className="text-cyan-400 font-mono">{settings.zoomWidth}px</span>
              </div>
              <input
                type="range"
                min="500"
                max="1100"
                step="50"
                value={settings.zoomWidth}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const upd = { ...settings, zoomWidth: val };
                  setSettings(upd);
                  saveReaderSettings(upd);
                }}
                className="w-full accent-cyan-400"
              />
            </div>

            {/* Auto Scroll Speed */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Auto-Scroll Speed</span>
                <span className="text-cyan-400 font-mono">{autoScrollSpeed}x</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={autoScrollSpeed}
                onChange={(e) => setAutoScrollSpeed(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            {/* Gapless toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-300">Show Panel Border Gaps</span>
              <input
                type="checkbox"
                checked={settings.showPageGaps}
                onChange={(e) => {
                  const upd = { ...settings, showPageGaps: e.target.checked };
                  setSettings(upd);
                  saveReaderSettings(upd);
                }}
                className="h-4 w-4 accent-cyan-400"
              />
            </div>

            <button
              onClick={() => setShowSettingsModal(false)}
              className="w-full rounded-xl bg-cyan-500 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
