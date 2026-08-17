import React, { useState } from 'react';
import { Calendar, Play, Clock, Star, Flame, Check } from 'lucide-react';
import { Manhwa, ReleaseDay } from '../types';

interface ScheduleViewProps {
  catalog: Manhwa[];
  onSelectManhwa: (manhwa: Manhwa) => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
}

const DAYS: ReleaseDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  catalog,
  onSelectManhwa,
  onReadChapter
}) => {
  const currentDayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon, ...
  const dayNames: ReleaseDay[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[currentDayIndex];

  const [selectedDay, setSelectedDay] = useState<ReleaseDay>(todayName);

  const dayManhwas = catalog.filter((m) => m.releaseDay === selectedDay && m.status === 'Ongoing');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Schedule Header */}
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
          <Calendar className="h-6 w-6 text-indigo-400" />
          Weekly Webtoon Release Calendar
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Stay on top of new manhwa chapters releasing every single day of the week
        </p>
      </div>

      {/* Day of Week Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {DAYS.map((day) => {
          const isToday = day === todayName;
          const isSelected = day === selectedDay;
          const count = catalog.filter((m) => m.releaseDay === day && m.status === 'Ongoing').length;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`flex flex-col items-center justify-center rounded-xl p-3 border transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-105'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-1">
                <span className="font-bold text-xs sm:text-sm">{day}</span>
                {isToday && (
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                )}
              </div>
              <span className={`text-[11px] mt-1 ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                {count} {count === 1 ? 'Title' : 'Titles'}
              </span>
              {isToday && (
                <span className={`mt-1 rounded px-1.5 py-0.2 text-[9px] font-extrabold uppercase ${
                  isSelected ? 'bg-indigo-950 text-cyan-300' : 'bg-cyan-500/20 text-cyan-400'
                }`}>
                  TODAY
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scheduled Manhwa List for Selected Day */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>Releasing on {selectedDay}</span>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-cyan-400 font-bold border border-slate-700">
              {dayManhwas.length} Webtoons
            </span>
          </h3>
        </div>

        {dayManhwas.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16 text-center">
            <Calendar className="h-10 w-10 text-slate-600 mb-2" />
            <h4 className="text-base font-bold text-white">No Releases Scheduled on {selectedDay}</h4>
            <p className="text-xs text-slate-400 mt-1">Check out other days of the week!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dayManhwas.map((manhwa) => (
              <div
                key={manhwa.id}
                className="flex gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 hover:border-slate-700 transition-all shadow-md group"
              >
                <img
                  src={manhwa.coverUrl}
                  alt={manhwa.title}
                  onClick={() => onSelectManhwa(manhwa)}
                  className="h-28 w-20 rounded-lg object-cover cursor-pointer border border-slate-700 shrink-0 group-hover:border-cyan-400"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
                        {manhwa.genres[0]}
                      </span>
                      <span className="flex items-center text-xs font-bold text-amber-400">
                        <Star className="h-3 w-3 mr-0.5 fill-amber-400" />
                        {manhwa.rating}
                      </span>
                    </div>

                    <h4
                      onClick={() => onSelectManhwa(manhwa)}
                      className="font-bold text-sm sm:text-base text-white truncate cursor-pointer hover:text-cyan-300 mt-1"
                    >
                      {manhwa.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {manhwa.synopsis}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="text-xs text-slate-400 font-medium">
                      Latest: <strong className="text-cyan-400">Ep. {manhwa.totalChapters}</strong>
                    </span>
                    <button
                      onClick={() => onReadChapter(manhwa, manhwa.totalChapters)}
                      className="flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/30 px-3 py-1 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors"
                    >
                      <Play className="h-3 w-3" />
                      Read Ep. {manhwa.totalChapters}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
