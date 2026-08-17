import React, { useState, useEffect, useRef } from 'react';
import { Search, BookOpen, Sparkles, Download, Calendar, Shuffle, Bookmark, X, Star, Layers, Flame, Upload, Plus } from 'lucide-react';
import { Manhwa } from '../types';

interface NavbarProps {
  catalog: Manhwa[];
  onSelectManhwa: (manhwa: Manhwa) => void;
  onOpenLibrary: () => void;
  onOpenSchedule: () => void;
  onOpenAIAssistant: () => void;
  onOpenOfflineManager: () => void;
  onOpenCreatorStudio: () => void;
  onRandomManhwa: () => void;
  activeView: 'home' | 'library' | 'schedule';
  onNavigateHome: () => void;
  offlineCount: number;
  bookmarksCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  catalog,
  onSelectManhwa,
  onOpenLibrary,
  onOpenSchedule,
  onOpenAIAssistant,
  onOpenOfflineManager,
  onOpenCreatorStudio,
  onRandomManhwa,
  activeView,
  onNavigateHome,
  offlineCount,
  bookmarksCount
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<Manhwa[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const q = searchQuery.toLowerCase();
    const results = catalog.filter(
      m =>
        m.title.toLowerCase().includes(q) ||
        m.altTitle.toLowerCase().includes(q) ||
        m.author.toLowerCase().includes(q) ||
        m.genres.some(g => g.toLowerCase().includes(q))
    ).slice(0, 6);

    setSearchResults(results);
  }, [searchQuery, catalog]);

  // Keyboard shortcut listener ('/' to search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            id="nav-brand-logo"
            onClick={onNavigateHome}
            className="group flex items-center gap-2 text-left focus:outline-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
                <Flame className="h-5 w-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-white">MANHWA<span className="text-cyan-400">VERSE</span></span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30 uppercase tracking-wide">FREE</span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block font-medium">Read & Download Online Webtoons</p>
            </div>
          </button>
        </div>

        {/* Search Bar with live autocomplete */}
        <div className="relative flex-1 max-w-xs sm:max-w-sm md:max-w-md mx-2 sm:mx-4 hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              ref={searchInputRef}
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search 1,000+ manhwa... (Press '/')"
              className="w-full rounded-full border border-slate-700/80 bg-slate-900/80 py-2 pl-10 pr-10 text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:border-cyan-400 focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                id="search-clear-btn"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchOpen && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="p-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 flex justify-between items-center">
                <span>Matching Manhwa Titles</span>
                <span className="text-slate-500 font-normal">ESC to close</span>
              </div>
              <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
                {searchResults.map((manhwa) => (
                  <button
                    key={manhwa.id}
                    id={`search-result-${manhwa.id}`}
                    onClick={() => {
                      onSelectManhwa(manhwa);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-slate-800/80 transition-colors group"
                  >
                    <img
                      src={manhwa.coverUrl}
                      alt={manhwa.title}
                      className="h-12 w-9 rounded object-cover shadow border border-slate-700 group-hover:border-cyan-400 transition-colors"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-white truncate group-hover:text-cyan-300 transition-colors">
                        {manhwa.title}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">{manhwa.altTitle}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="flex items-center text-[11px] text-amber-400 font-medium">
                          <Star className="h-3 w-3 mr-0.5 fill-amber-400" />
                          {manhwa.rating}
                        </span>
                        <span className="text-[11px] text-slate-500">•</span>
                        <span className="text-[11px] text-slate-400">{manhwa.totalChapters} Episodes</span>
                        <span className="text-[11px] text-slate-500">•</span>
                        <span className="text-[10px] rounded bg-slate-800 px-1.5 py-0.5 text-cyan-400 border border-slate-700">
                          {manhwa.genres[0]}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-2">
          
          <button
            id="nav-browse-btn"
            onClick={onNavigateHome}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
              activeView === 'home'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span className="hidden sm:inline">Browse</span>
          </button>

          <button
            id="nav-schedule-btn"
            onClick={onOpenSchedule}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
              activeView === 'schedule'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Calendar className="h-4 w-4 text-indigo-400" />
            <span className="hidden sm:inline">Schedule</span>
          </button>

          <button
            id="nav-library-btn"
            onClick={onOpenLibrary}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
              activeView === 'library'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Library</span>
          </button>

          {/* UPLOAD CHAPTER / CREATOR STUDIO BUTTON */}
          <button
            id="nav-creator-studio-btn"
            onClick={onOpenCreatorStudio}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-all shadow-sm shadow-cyan-500/20"
            title="Upload new chapters or create your own manhwa series"
          >
            <Upload className="h-4 w-4 text-cyan-400" />
            <span className="hidden lg:inline">Upload Chapter</span>
          </button>

          <button
            id="nav-ai-assistant-btn"
            onClick={onOpenAIAssistant}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600/30 to-indigo-600/30 border border-purple-500/40 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-purple-200 hover:from-purple-600/50 hover:to-indigo-600/50 transition-all shadow-sm group"
          >
            <Sparkles className="h-4 w-4 text-purple-300 group-hover:rotate-12 transition-transform" />
            <span className="hidden xl:inline">AI Advisor</span>
          </button>

          <button
            id="nav-random-btn"
            onClick={onRandomManhwa}
            title="Surprise me with a random manhwa!"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors hidden md:block"
          >
            <Shuffle className="h-4 w-4 text-emerald-400" />
          </button>

          <button
            id="nav-offline-btn"
            onClick={onOpenOfflineManager}
            title="Manage offline downloaded chapters"
            className="relative rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Download className="h-4 w-4 text-sky-400" />
            {offlineCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-slate-950">
                {offlineCount}
              </span>
            )}
          </button>

        </div>
      </div>
    </header>
  );
};
