import React, { useState, useEffect } from 'react';
import { Play, Bookmark, Sparkles, Star, ChevronLeft, ChevronRight, Eye, Flame, Download } from 'lucide-react';
import { Manhwa } from '../types';

interface HeroBannerProps {
  featuredManhwas: Manhwa[];
  onSelectManhwa: (manhwa: Manhwa) => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onToggleBookmark: (manhwa: Manhwa) => void;
  isBookmarked: (manhwaId: string) => boolean;
  onOpenAILore: (manhwa: Manhwa) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  featuredManhwas,
  onSelectManhwa,
  onReadChapter,
  onToggleBookmark,
  isBookmarked,
  onOpenAILore
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (featuredManhwas.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredManhwas.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [featuredManhwas.length]);

  if (!featuredManhwas.length) return null;

  const current = featuredManhwas[currentIndex];
  const bookmarked = isBookmarked(current.id);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
      {/* Background Banner with Gradient Overlay */}
      <div className="relative h-[420px] sm:h-[460px] md:h-[500px] w-full overflow-hidden">
        <img
          src={current.bannerUrl}
          alt={current.title}
          className="h-full w-full object-cover object-center transform scale-105 transition-all duration-1000 filter brightness-40"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />

        {/* Content Container */}
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8 md:p-12">
          <div className="max-w-3xl space-y-4">
            
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-red-500/20 border border-red-500/40 px-3 py-1 text-xs font-bold text-red-400">
                <Flame className="h-3.5 w-3.5" />
                TRENDING #1
              </span>
              <span className="rounded-full bg-cyan-500/20 border border-cyan-500/30 px-3 py-1 text-xs font-semibold text-cyan-300">
                {current.status}
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {current.releaseDay} Updates
              </span>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-lg">
                {current.title}
              </h1>
              <p className="text-sm sm:text-base text-cyan-400 font-medium">{current.altTitle}</p>
            </div>

            {/* Stats bar & Genres */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300">
              <div className="flex items-center text-amber-400 font-bold">
                <Star className="h-4 w-4 mr-1 fill-amber-400" />
                {current.rating} <span className="text-slate-500 font-normal ml-1">({(current.ratingCount / 1000).toFixed(0)}k)</span>
              </div>
              <div className="flex items-center text-slate-300">
                <Eye className="h-4 w-4 mr-1 text-slate-400" />
                {(current.views / 1000000).toFixed(1)}M Views
              </div>
              <div className="hidden sm:flex items-center gap-1.5">
                {current.genres.slice(0, 4).map((g) => (
                  <span key={g} className="rounded bg-slate-800/80 px-2 py-0.5 text-xs text-slate-300 border border-slate-700">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Synopsis */}
            <p className="text-xs sm:text-sm md:text-base text-slate-300 line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-2xl">
              {current.synopsis}
            </p>

            {/* Call to Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              
              <button
                id={`hero-read-btn-${current.id}`}
                onClick={() => onReadChapter(current, 1)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm sm:text-base font-bold text-slate-950 hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                Read Episode 1
              </button>

              <button
                id={`hero-details-btn-${current.id}`}
                onClick={() => onSelectManhwa(current)}
                className="flex items-center gap-2 rounded-xl bg-slate-800/90 border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
              >
                All {current.totalChapters} Episodes
              </button>

              <button
                id={`hero-bookmark-btn-${current.id}`}
                onClick={() => onToggleBookmark(current)}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  bookmarked
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                <span className="hidden sm:inline">{bookmarked ? 'Bookmarked' : 'Add to Library'}</span>
              </button>

              <button
                id={`hero-ai-lore-btn-${current.id}`}
                onClick={() => onOpenAILore(current)}
                className="flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-950/40 px-3.5 py-2.5 text-sm font-semibold text-purple-200 hover:bg-purple-900/50 transition-colors"
              >
                <Sparkles className="h-4 w-4 text-purple-400" />
                <span className="hidden sm:inline">AI Lore</span>
              </button>

            </div>

          </div>
        </div>

        {/* Carousel Arrow Controls */}
        <button
          id="hero-prev-slide-btn"
          onClick={() => setCurrentIndex((prev) => (prev - 1 + featuredManhwas.length) % featuredManhwas.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 p-2 text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-800 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          id="hero-next-slide-btn"
          onClick={() => setCurrentIndex((prev) => (prev + 1) % featuredManhwas.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 p-2 text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-800 transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-4 right-6 flex items-center gap-1.5">
          {featuredManhwas.map((_, idx) => (
            <button
              key={idx}
              id={`hero-indicator-${idx}`}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === currentIndex ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-600 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

      </div>
    </div>
  );
};
