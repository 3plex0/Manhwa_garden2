import React, { useState, useMemo } from 'react';
import { Filter, SlidersHorizontal, Flame, Sparkles, Trophy, CheckCircle2, ChevronDown, RotateCcw } from 'lucide-react';
import { Manhwa, FilterOptions } from '../types';
import { ManhwaCard } from './ManhwaCard';
import { GENRE_LIST } from '../data/manhwaCatalog';

interface ManhwaGridProps {
  catalog: Manhwa[];
  onSelectManhwa: (manhwa: Manhwa) => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onToggleBookmark: (manhwa: Manhwa) => void;
  isBookmarked: (manhwaId: string) => boolean;
  readingHistory: { manhwaId: string; chapterNumber: number }[];
}

export const ManhwaGrid: React.FC<ManhwaGridProps> = ({
  catalog,
  onSelectManhwa,
  onReadChapter,
  onToggleBookmark,
  isBookmarked,
  readingHistory
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'trending' | 'top_rated' | 'completed'>('all');
  const [selectedGenre, setSelectedGenre] = useState('All Genres');
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'chapters' | 'title'>('popularity');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Ongoing' | 'Completed'>('all');

  const historyMap = useMemo(() => {
    const map = new Map<string, number>();
    readingHistory.forEach(h => {
      if (!map.has(h.manhwaId)) {
        map.set(h.manhwaId, h.chapterNumber);
      }
    });
    return map;
  }, [readingHistory]);

  const filteredCatalog = useMemo(() => {
    let list = [...catalog];

    // Filter by Tab
    if (activeTab === 'trending') {
      list = list.filter(m => m.isTrending || m.isHot);
    } else if (activeTab === 'top_rated') {
      list = list.filter(m => m.rating >= 9.88);
    } else if (activeTab === 'completed') {
      list = list.filter(m => m.status === 'Completed');
    }

    // Filter by Genre
    if (selectedGenre !== 'All Genres') {
      list = list.filter(m => m.genres.includes(selectedGenre));
    }

    // Filter by Status
    if (statusFilter !== 'all') {
      list = list.filter(m => m.status === statusFilter);
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'popularity') return b.views - a.views;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'chapters') return b.totalChapters - a.totalChapters;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

    return list;
  }, [catalog, activeTab, selectedGenre, statusFilter, sortBy]);

  const hasActiveFilters = selectedGenre !== 'All Genres' || statusFilter !== 'all' || sortBy !== 'popularity' || activeTab !== 'all';

  const resetFilters = () => {
    setActiveTab('all');
    setSelectedGenre('All Genres');
    setStatusFilter('all');
    setSortBy('popularity');
  };

  return (
    <div className="space-y-6">
      
      {/* Category Tabs & Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
        
        {/* Main Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <button
            id="tab-all-manhwa"
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
            }`}
          >
            All Webtoons ({catalog.length})
          </button>

          <button
            id="tab-trending-manhwa"
            onClick={() => setActiveTab('trending')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'trending'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
            }`}
          >
            <Flame className="h-4 w-4" />
            Trending Now
          </button>

          <button
            id="tab-top-rated-manhwa"
            onClick={() => setActiveTab('top_rated')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'top_rated'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
            }`}
          >
            <Trophy className="h-4 w-4" />
            Top Rated
          </button>

          <button
            id="tab-completed-manhwa"
            onClick={() => setActiveTab('completed')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'completed'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Completed
          </button>
        </div>

        {/* Sort selector dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">Sort:</span>
          <select
            id="sort-select-dropdown"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="popularity">Most Popular (Views)</option>
            <option value="rating">Highest Rating</option>
            <option value="chapters">Most Chapters</option>
            <option value="title">Alphabetical (A-Z)</option>
          </select>

          {hasActiveFilters && (
            <button
              id="reset-filters-btn"
              onClick={resetFilters}
              title="Reset all filters"
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

      </div>

      {/* Genre Pills Slider */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
        {GENRE_LIST.map((genre) => (
          <button
            key={genre}
            id={`genre-pill-${genre.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => setSelectedGenre(genre)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
              selectedGenre === genre
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Results Count & Grid */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-400">
            Showing <span className="font-bold text-white">{filteredCatalog.length}</span> titles
            {selectedGenre !== 'All Genres' && <span> in <strong className="text-cyan-400">{selectedGenre}</strong></span>}
          </p>
        </div>

        {filteredCatalog.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-16 text-center">
            <Filter className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-white">No Manhwa Found</h3>
            <p className="text-sm text-slate-400 max-w-sm mt-1">
              Try adjusting your genres or filters to explore other incredible webtoons.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 sm:gap-4 lg:gap-5">
            {filteredCatalog.map((manhwa) => (
              <ManhwaCard
                key={manhwa.id}
                manhwa={manhwa}
                onSelectManhwa={onSelectManhwa}
                onReadChapter={onReadChapter}
                onToggleBookmark={onToggleBookmark}
                isBookmarked={isBookmarked(manhwa.id)}
                lastReadChapter={historyMap.get(manhwa.id)}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
