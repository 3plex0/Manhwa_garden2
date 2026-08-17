import React, { useState, useEffect } from 'react';
import { X, Download, Trash2, Play, HardDrive, CheckCircle2 } from 'lucide-react';
import { DownloadedChapter, Manhwa } from '../types';
import { getOfflineChapters, removeOfflineChapter } from '../utils/downloadHelper';

interface OfflineManagerModalProps {
  catalog: Manhwa[];
  onClose: () => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
}

export const OfflineManagerModal: React.FC<OfflineManagerModalProps> = ({
  catalog,
  onClose,
  onReadChapter
}) => {
  const [downloads, setDownloads] = useState<DownloadedChapter[]>([]);

  useEffect(() => {
    setDownloads(getOfflineChapters());
  }, []);

  const handleRemove = (id: string) => {
    removeOfflineChapter(id);
    setDownloads(getOfflineChapters());
  };

  const handleClearAll = () => {
    localStorage.removeItem('manhwaverse_offline_chapters');
    setDownloads([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="offline-manager-modal-container"
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl my-auto text-slate-100 flex flex-col max-h-[85vh]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Offline Chapter Manager</h3>
              <p className="text-xs text-slate-400">Chapters cached for instant reading without internet</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* Storage Info Banner */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-3">
              <HardDrive className="h-5 w-5 text-sky-400" />
              <div>
                <span className="text-xs font-bold text-white block">Offline Local Storage</span>
                <span className="text-xs text-slate-400">
                  {downloads.length} {downloads.length === 1 ? 'Chapter' : 'Chapters'} Cached (~{(downloads.length * 0.45).toFixed(1)} MB)
                </span>
              </div>
            </div>

            {downloads.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </button>
            )}
          </div>

          {/* List of Offline Chapters */}
          {downloads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 py-12 text-center">
              <Download className="h-10 w-10 text-slate-600 mb-2" />
              <h4 className="text-sm font-bold text-white">No Offline Chapters Found</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Open any chapter and click "Download ZIP" to package and cache it here for offline viewing!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {downloads.map((item) => {
                const manhwa = catalog.find((m) => m.id === item.manhwaId);

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-3">
                      <img
                        src={item.coverUrl}
                        alt={item.manhwaTitle}
                        className="h-12 w-9 rounded object-cover border border-slate-700 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-white truncate">{item.manhwaTitle}</h4>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span className="text-cyan-400 font-semibold">Ep. {item.chapterNumber}</span>
                          <span>•</span>
                          <span>{item.sizeEstimate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {manhwa && (
                        <button
                          onClick={() => {
                            onReadChapter(manhwa, item.chapterNumber);
                            onClose();
                          }}
                          className="flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors"
                        >
                          <Play className="h-3 w-3 fill-slate-950" />
                          <span>Read</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleRemove(item.id)}
                        className="rounded-lg p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete from offline cache"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
