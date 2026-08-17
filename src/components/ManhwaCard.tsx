import React from 'react';
import { Star, Eye, Bookmark, Play, Sparkles, BookOpen } from 'lucide-react';
import { Manhwa } from '../types';

interface ManhwaCardProps {
  manhwa: Manhwa;
  onSelectManhwa: (manhwa: Manhwa) => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onToggleBookmark: (manhwa: Manhwa) => void;
  isBookmarked: boolean;
  lastReadChapter?: number;
}

export const ManhwaCard: React.FC<ManhwaCardProps> = ({
  manhwa,
  onSelectManhwa,
  onReadChapter,
  onToggleBookmark,
  isBookmarked,
  lastReadChapter
}) => {
  return (
    <div
      id={`manhwa-card-${manhwa.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/90 shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:border-slate-700 hover:shadow-xl hover:shadow-cyan-500/10"
    >
      {/* Poster Image Container */}
      <div
        onClick={() => onSelectManhwa(manhwa)}
        className="relative aspect-[3/4] w-full overflow-hidden bg-slate-950 cursor-pointer"
      >
        <img
          src={manhwa.coverUrl}
          alt={manhwa.title}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          {manhwa.rank && (
            <span className="flex items-center justify-center rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-extrabold text-cyan-400 border border-cyan-500/30 backdrop-blur-sm">
              #{manhwa.rank}
            </span>
          )}
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold backdrop-blur-sm border ${
              manhwa.status === 'Completed'
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                : 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40'
            }`}
          >
            {manhwa.status}
          </span>
        </div>

        {/* Bookmark Quick Action Button */}
        <button
          id={`card-bookmark-btn-${manhwa.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(manhwa);
          }}
          className={`absolute right-2.5 top-2.5 rounded-full p-2 backdrop-blur-md transition-all ${
            isBookmarked
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
              : 'bg-slate-950/70 text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-700'
          }`}
          title={isBookmarked ? 'Remove from library' : 'Save to library'}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-slate-950' : ''}`} />
        </button>

        {/* Bottom Poster Overlay with Episode Count */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <span className="rounded bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold text-slate-200 backdrop-blur-sm border border-slate-800">
            {manhwa.totalChapters} Episodes
          </span>
          <span className="flex items-center gap-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-sm border border-slate-800">
            <Star className="h-3 w-3 fill-amber-400" />
            {manhwa.rating}
          </span>
        </div>

        {/* Hover Quick Read Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/40 backdrop-blur-[2px]">
          <button
            id={`card-quick-read-${manhwa.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onReadChapter(manhwa, lastReadChapter || 1);
            }}
            className="flex items-center gap-1.5 rounded-full bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-xl shadow-cyan-400/30 hover:bg-cyan-300 transition-transform active:scale-95"
          >
            <Play className="h-3.5 w-3.5 fill-slate-950" />
            {lastReadChapter ? `Resume Ep. ${lastReadChapter}` : 'Read Ep. 1'}
          </button>
        </div>
      </div>

      {/* Info Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div className="space-y-1">
          <h3
            onClick={() => onSelectManhwa(manhwa)}
            className="font-bold text-sm text-white line-clamp-1 hover:text-cyan-300 cursor-pointer transition-colors"
          >
            {manhwa.title}
          </h3>
          <p className="text-[11px] text-slate-400 line-clamp-1">{manhwa.altTitle}</p>
        </div>

        {/* Genre Tags & Updates */}
        <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800/80">
          <span className="text-[11px] font-medium text-cyan-400 truncate max-w-[120px]">
            {manhwa.genres[0]} • {manhwa.genres[1] || manhwa.releaseDay}
          </span>
          <button
            id={`card-read-latest-${manhwa.id}`}
            onClick={() => onReadChapter(manhwa, manhwa.totalChapters)}
            className="text-[11px] font-semibold text-slate-300 hover:text-cyan-300 transition-colors"
          >
            Ep. {manhwa.totalChapters} →
          </button>
        </div>
      </div>
    </div>
  );
};
