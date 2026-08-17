import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  Image as ImageIcon,
  Sparkles,
  CheckCircle,
  FileText,
  BookOpen,
  Eye,
  Play,
  RotateCcw,
  Palette,
  AlertCircle,
  Lock,
  Key,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { Manhwa, Chapter, ManhwaPanel, ReleaseDay } from '../types';
import { GENRE_LIST } from '../data/manhwaCatalog';
import { addCustomChapterToManhwa, saveCustomManhwa, getCustomChaptersMap, deleteCustomChapter, getCustomManhwas, deleteCustomManhwa } from '../utils/creatorStorage';
import { generatePanelSvgDataUrl } from '../utils/panelGenerator';
import { setCustomAdminPasscode, logoutAdmin, getAdminPasscode } from '../utils/adminAuth';

interface CreatorStudioModalProps {
  catalog: Manhwa[];
  onClose: () => void;
  onCatalogUpdated: () => void;
  onReadChapter: (manhwa: Manhwa, chapterNumber: number) => void;
  onLogout?: () => void;
  initialSelectedManhwaId?: string;
}

export const CreatorStudioModal: React.FC<CreatorStudioModalProps> = ({
  catalog,
  onClose,
  onCatalogUpdated,
  onReadChapter,
  onLogout,
  initialSelectedManhwaId
}) => {
  const [activeTab, setActiveTab] = useState<'upload_chapter' | 'create_series' | 'manage' | 'security'>('upload_chapter');

  // Security State
  const [newPasscode, setNewPasscode] = useState('');
  const [passcodeSuccessMsg, setPasscodeSuccessMsg] = useState(false);

  // Chapter Upload State
  const [selectedManhwaId, setSelectedManhwaId] = useState<string>(
    initialSelectedManhwaId || (catalog[0]?.id || '')
  );
  const targetManhwa = catalog.find((m) => m.id === selectedManhwaId) || catalog[0];

  const defaultNextChapterNum = targetManhwa ? targetManhwa.totalChapters + 1 : 1;
  const [chapterNumber, setChapterNumber] = useState<number>(defaultNextChapterNum);
  const [chapterTitle, setChapterTitle] = useState<string>('');
  const [panelInputMode, setPanelInputMode] = useState<'files' | 'urls' | 'generate'>('files');
  const [panelImages, setPanelImages] = useState<{ id: string; url: string; name?: string }[]>([]);
  const [urlInputText, setUrlInputText] = useState<string>('');
  const [generatorHeadline, setGeneratorHeadline] = useState<string>('Awakening of Power');
  const [generatorTheme, setGeneratorTheme] = useState<'dark-action' | 'bright-fantasy' | 'system-blue' | 'dungeon-purple' | 'golden-awakening' | 'romantic-pastel' | 'comedy-vibrant'>('dark-action');
  const [generatorPanelsCount, setGeneratorPanelsCount] = useState<number>(4);

  // New Series State
  const [newSeriesTitle, setNewSeriesTitle] = useState('');
  const [newSeriesAltTitle, setNewSeriesAltTitle] = useState('');
  const [newSeriesAuthor, setNewSeriesAuthor] = useState('');
  const [newSeriesArtist, setNewSeriesArtist] = useState('');
  const [newSeriesCoverUrl, setNewSeriesCoverUrl] = useState('');
  const [newSeriesBannerUrl, setNewSeriesBannerUrl] = useState('');
  const [newSeriesGenres, setNewSeriesGenres] = useState<string[]>(['Action', 'Fantasy']);
  const [newSeriesReleaseDay, setNewSeriesReleaseDay] = useState<ReleaseDay>('Friday');
  const [newSeriesSynopsis, setNewSeriesSynopsis] = useState('');

  // UI status
  const [publishSuccessMsg, setPublishSuccessMsg] = useState<{ manhwa: Manhwa; chapterNum: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Update chapter number when target manhwa changes
  const handleManhwaChange = (id: string) => {
    setSelectedManhwaId(id);
    const m = catalog.find((item) => item.id === id);
    if (m) {
      setChapterNumber(m.totalChapters + 1);
      setChapterTitle(`Episode ${m.totalChapters + 1}: Continuation`);
    }
  };

  // Handle Multi-File Upload (Drag & Drop or File Select)
  const handleFilesSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);

    const fileList = Array.from(files);
    let loadedCount = 0;
    const newItems: { id: string; url: string; name: string }[] = [];

    fileList.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        newItems.push({
          id: `panel-${Date.now()}-${index}`,
          url: dataUrl,
          name: file.name
        });
        loadedCount++;
        if (loadedCount === fileList.length) {
          setPanelImages((prev) => [...prev, ...newItems]);
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle URL List Parsing
  const handleAddUrls = () => {
    if (!urlInputText.trim()) return;
    const urls = urlInputText
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.startsWith('http://') || u.startsWith('https://') || u.startsWith('data:image'));

    const newItems = urls.map((url, idx) => ({
      id: `url-panel-${Date.now()}-${idx}`,
      url,
      name: `Panel ${panelImages.length + idx + 1}`
    }));

    setPanelImages((prev) => [...prev, ...newItems]);
    setUrlInputText('');
  };

  // Generate Webtoon Panels dynamically
  const handleGenerateArtwork = () => {
    const generated: { id: string; url: string; name: string }[] = [];
    for (let i = 1; i <= generatorPanelsCount; i++) {
      const svgUrl = generatePanelSvgDataUrl(
        i,
        generatorPanelsCount,
        generatorTheme,
        targetManhwa?.title || 'Webtoon',
        generatorHeadline,
        `Episode ${chapterNumber} sequence panel ${i}`
      );
      generated.push({
        id: `gen-${Date.now()}-${i}`,
        url: svgUrl,
        name: `Generated Panel ${i}`
      });
    }
    setPanelImages((prev) => [...prev, ...generated]);
  };

  // Panel reordering and deletion
  const movePanel = (index: number, direction: 'up' | 'down') => {
    const nextList = [...panelImages];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= nextList.length) return;
    const temp = nextList[index];
    nextList[index] = nextList[targetIdx];
    nextList[targetIdx] = temp;
    setPanelImages(nextList);
  };

  const removePanel = (id: string) => {
    setPanelImages((prev) => prev.filter((p) => p.id !== id));
  };

  // Publish Chapter
  const handlePublishChapter = () => {
    if (!targetManhwa) return;
    if (panelImages.length === 0) {
      alert('Please add at least one panel image for this chapter.');
      return;
    }

    const newChapterId = `${targetManhwa.id}-custom-ch-${chapterNumber}-${Date.now()}`;
    const formattedPanels: ManhwaPanel[] = panelImages.map((p, idx) => ({
      id: `panel-${newChapterId}-${idx + 1}`,
      panelNumber: idx + 1,
      imageUrl: p.url
    }));

    const newChapter: Chapter = {
      id: newChapterId,
      manhwaId: targetManhwa.id,
      chapterNumber: Number(chapterNumber),
      title: chapterTitle.trim() || `Episode ${chapterNumber}`,
      releaseDate: new Date().toISOString().slice(0, 10),
      viewCount: 1200,
      panelsCount: formattedPanels.length,
      panels: formattedPanels
    };

    addCustomChapterToManhwa(targetManhwa.id, newChapter);
    onCatalogUpdated();

    setPublishSuccessMsg({
      manhwa: targetManhwa,
      chapterNum: Number(chapterNumber)
    });

    // Reset form
    setPanelImages([]);
    setChapterTitle('');
    setChapterNumber((prev) => Number(prev) + 1);
  };

  // Publish Brand New Series
  const handleCreateSeries = () => {
    if (!newSeriesTitle.trim()) {
      alert('Please provide a Series Title');
      return;
    }

    const newId = newSeriesTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const defaultCover =
      newSeriesCoverUrl ||
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=700&auto=format&fit=crop&q=80';
    const defaultBanner =
      newSeriesBannerUrl ||
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80';

    // Create 1 initial chapter
    const initialPanels: ManhwaPanel[] = [1, 2, 3].map((num) => ({
      id: `panel-${newId}-1-${num}`,
      panelNumber: num,
      imageUrl: generatePanelSvgDataUrl(
        num,
        3,
        'dark-action',
        newSeriesTitle,
        'Prologue & Introduction',
        `Scene ${num} of the newly awakened legend`
      )
    }));

    const initialChapter: Chapter = {
      id: `${newId}-ch-1`,
      manhwaId: newId,
      chapterNumber: 1,
      title: 'Episode 1: The Beginning',
      releaseDate: new Date().toISOString().slice(0, 10),
      viewCount: 1500,
      panelsCount: 3,
      panels: initialPanels
    };

    const newManhwa: Manhwa = {
      id: newId,
      slug: newId,
      title: newSeriesTitle.trim(),
      altTitle: newSeriesAltTitle.trim() || newSeriesTitle.trim(),
      author: newSeriesAuthor.trim() || 'Community Creator',
      artist: newSeriesArtist.trim() || 'Studio Original',
      coverUrl: defaultCover,
      bannerUrl: defaultBanner,
      rating: 9.9,
      ratingCount: 120,
      views: 8500,
      bookmarksCount: 420,
      status: 'Ongoing',
      releaseDay: newSeriesReleaseDay,
      releaseYear: new Date().getFullYear(),
      genres: newSeriesGenres.length > 0 ? newSeriesGenres : ['Action', 'Fantasy'],
      synopsis: newSeriesSynopsis.trim() || 'A thrilling new webtoon adventure created on ManhwaVerse.',
      rank: catalog.length + 1,
      isHot: true,
      totalChapters: 1,
      chapters: [initialChapter]
    };

    saveCustomManhwa(newManhwa);
    onCatalogUpdated();

    setPublishSuccessMsg({
      manhwa: newManhwa,
      chapterNum: 1
    });

    // Reset series form
    setNewSeriesTitle('');
    setNewSeriesAltTitle('');
    setNewSeriesSynopsis('');
  };

  const customChaptersMap = getCustomChaptersMap();
  const customManhwas = getCustomManhwas();
  const totalCustomChapters = Object.values(customChaptersMap).reduce((acc, arr) => acc + arr.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div
        id="creator-studio-modal-container"
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-cyan-500/40 bg-slate-900 shadow-2xl shadow-cyan-500/10 my-auto text-slate-100 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 shadow-md">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">Creator Studio & Chapter Uploader</h3>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Admin Mode Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Protected creator tools. Only users with the creator passcode can upload or manage chapters.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="creator-modal-lock-btn"
              onClick={() => {
                logoutAdmin();
                if (onLogout) onLogout();
                onClose();
              }}
              title="Lock creator access and log out"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-rose-950 hover:border-rose-600/50 hover:text-rose-200 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock & Log Out</span>
            </button>

            <button
              id="creator-modal-close-btn"
              onClick={onClose}
              className="rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-6 pt-2 overflow-x-auto">
          <button
            id="creator-tab-upload-chapter"
            onClick={() => {
              setActiveTab('upload_chapter');
              setPublishSuccessMsg(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'upload_chapter'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="h-4 w-4" />
            Upload New Chapter
          </button>

          <button
            id="creator-tab-create-series"
            onClick={() => {
              setActiveTab('create_series');
              setPublishSuccessMsg(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'create_series'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Create New Series
          </button>

          <button
            id="creator-tab-manage"
            onClick={() => {
              setActiveTab('manage');
              setPublishSuccessMsg(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'manage'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-4 w-4" />
            Manage My Uploads ({totalCustomChapters + customManhwas.length})
          </button>

          <button
            id="creator-tab-security"
            onClick={() => {
              setActiveTab('security');
              setPublishSuccessMsg(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'security'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="h-4 w-4" />
            Passcode & Security
          </button>
        </div>

        {/* Success Alert Banner */}
        {publishSuccessMsg && (
          <div className="mx-6 mt-4 rounded-xl border border-emerald-500/40 bg-emerald-950/80 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-white">
                  Successfully Published Episode {publishSuccessMsg.chapterNum}!
                </h4>
                <p className="text-xs text-emerald-200">
                  Added to <strong>{publishSuccessMsg.manhwa.title}</strong>. It is now live in the reader and offline library.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                onReadChapter(publishSuccessMsg.manhwa, publishSuccessMsg.chapterNum);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition-colors shrink-0 shadow-md"
            >
              <Play className="h-3.5 w-3.5 fill-slate-950" />
              Read Episode {publishSuccessMsg.chapterNum} Now
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB 1: Upload New Chapter */}
          {activeTab === 'upload_chapter' && (
            <div className="space-y-6">
              
              {/* Step 1: Select Manhwa Series */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Step 1: Choose Target Webtoon
                  </label>
                  <span className="text-xs text-slate-400">
                    Current: <strong className="text-cyan-400">{targetManhwa?.totalChapters || 0} episodes</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    id="creator-select-manhwa"
                    value={selectedManhwaId}
                    onChange={(e) => handleManhwaChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs sm:text-sm font-semibold text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    {catalog.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.totalChapters} Eps)
                      </option>
                    ))}
                  </select>

                  {targetManhwa && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                      <img
                        src={targetManhwa.coverUrl}
                        alt={targetManhwa.title}
                        className="h-12 w-9 rounded object-cover border border-slate-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white truncate">{targetManhwa.title}</div>
                        <div className="text-[11px] text-cyan-400">{targetManhwa.genres.slice(0, 2).join(' • ')}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2: Chapter Details */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Step 2: Episode Number & Title
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1">Episode Number:</span>
                    <input
                      id="creator-chapter-number-input"
                      type="number"
                      min="1"
                      value={chapterNumber}
                      onChange={(e) => setChapterNumber(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-sm font-bold text-cyan-300 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1">Episode Title:</span>
                    <input
                      id="creator-chapter-title-input"
                      type="text"
                      value={chapterTitle}
                      onChange={(e) => setChapterTitle(e.target.value)}
                      placeholder={`e.g. Episode ${chapterNumber}: Clash of the Monarchs`}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Add Artwork Panels */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Step 3: Add Chapter Panels ({panelImages.length} Panels)
                  </label>

                  {/* Panel Input Modes */}
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <button
                      onClick={() => setPanelInputMode('files')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        panelInputMode === 'files' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Upload Files (JPG/PNG)
                    </button>
                    <button
                      onClick={() => setPanelInputMode('urls')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        panelInputMode === 'urls' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Image URLs
                    </button>
                    <button
                      onClick={() => setPanelInputMode('generate')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        panelInputMode === 'generate' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Auto-Generator
                    </button>
                  </div>
                </div>

                {/* MODE A: Multi-File Upload Drag & Drop */}
                {panelInputMode === 'files' && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFilesSelect(e.dataTransfer.files);
                    }}
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/50 p-8 text-center cursor-pointer hover:border-cyan-400 hover:bg-slate-900 transition-all group"
                  >
                    <ImageIcon className="h-10 w-10 text-slate-500 group-hover:text-cyan-400 mb-2 transition-colors" />
                    <h4 className="text-sm font-bold text-white">Click or Drag & Drop Chapter Panel Images Here</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Select multiple images at once (PNG, JPG, WebP). They will be automatically sequenced in order!
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleFilesSelect(e.target.files)}
                      className="hidden"
                    />
                  </div>
                )}

                {/* MODE B: Image URLs */}
                {panelInputMode === 'urls' && (
                  <div className="space-y-2">
                    <textarea
                      value={urlInputText}
                      onChange={(e) => setUrlInputText(e.target.value)}
                      placeholder="Paste image URLs here (one URL per line)&#10;https://example.com/panel1.jpg&#10;https://example.com/panel2.jpg"
                      rows={4}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs font-mono text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      onClick={handleAddUrls}
                      disabled={!urlInputText.trim()}
                      className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
                    >
                      Add URLs to Panels
                    </button>
                  </div>
                )}

                {/* MODE C: Auto-Generator */}
                {panelInputMode === 'generate' && (
                  <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 block mb-1">Headline / Climax:</span>
                        <input
                          type="text"
                          value={generatorHeadline}
                          onChange={(e) => setGeneratorHeadline(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 block mb-1">Color Style:</span>
                        <select
                          value={generatorTheme}
                          onChange={(e) => setGeneratorTheme(e.target.value as any)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
                        >
                          <option value="dark-action">Dark Action / Shadows</option>
                          <option value="system-blue">System Interface Blue</option>
                          <option value="dungeon-purple">Dungeon Core Purple</option>
                          <option value="golden-awakening">Golden Aura Awakening</option>
                          <option value="bright-fantasy">Bright Fantasy Realm</option>
                          <option value="comedy-vibrant">Vibrant Comedy</option>
                        </select>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 block mb-1">Number of Panels:</span>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={generatorPanelsCount}
                          onChange={(e) => setGeneratorPanelsCount(Number(e.target.value))}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handleGenerateArtwork}
                      className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500 transition-colors"
                    >
                      <Sparkles className="h-4 w-4" />
                      Generate {generatorPanelsCount} Webtoon Panels
                    </button>
                  </div>
                )}

                {/* Panel Previews & Sequence Ordering */}
                {panelImages.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Panel Sequence ({panelImages.length} Panels):</span>
                      <button
                        onClick={() => setPanelImages([])}
                        className="text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Clear all panels
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-60 overflow-y-auto p-1">
                      {panelImages.map((panel, idx) => (
                        <div
                          key={panel.id}
                          className="relative rounded-lg border border-slate-700 bg-slate-900 overflow-hidden group flex flex-col"
                        >
                          <div className="relative aspect-[3/4] w-full bg-slate-950 overflow-hidden">
                            <img
                              src={panel.url}
                              alt={`Panel ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute top-1 left-1 rounded bg-slate-950/80 px-1.5 py-0.2 text-[10px] font-bold text-cyan-400">
                              #{idx + 1}
                            </span>
                          </div>

                          <div className="flex items-center justify-between p-1 bg-slate-950 border-t border-slate-800">
                            <div className="flex items-center gap-0.5">
                              <button
                                onClick={() => movePanel(idx, 'up')}
                                disabled={idx === 0}
                                className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                                title="Move up"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => movePanel(idx, 'down')}
                                disabled={idx === panelImages.length - 1}
                                className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                                title="Move down"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              onClick={() => removePanel(panel.id)}
                              className="p-1 text-slate-500 hover:text-rose-400"
                              title="Delete panel"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Step 4: Publish Action Button */}
              <button
                id="creator-publish-chapter-btn"
                onClick={handlePublishChapter}
                disabled={panelImages.length === 0 || isProcessing}
                className="flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold text-slate-950 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-500/20 disabled:opacity-40 transition-all active:scale-[0.99]"
              >
                <Upload className="h-4 w-4" />
                Publish Episode {chapterNumber} to {targetManhwa?.title}
              </button>
            </div>
          )}

          {/* TAB 2: Create New Series */}
          {activeTab === 'create_series' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Series Information</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Manhwa / Webtoon Title: *</span>
                    <input
                      type="text"
                      value={newSeriesTitle}
                      onChange={(e) => setNewSeriesTitle(e.target.value)}
                      placeholder="e.g. Return of the Shadow Sovereign"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Alternative Korean / English Title:</span>
                    <input
                      type="text"
                      value={newSeriesAltTitle}
                      onChange={(e) => setNewSeriesAltTitle(e.target.value)}
                      placeholder="e.g. Geurimja Gunju-ui Gwihwan"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Author Name:</span>
                    <input
                      type="text"
                      value={newSeriesAuthor}
                      onChange={(e) => setNewSeriesAuthor(e.target.value)}
                      placeholder="e.g. Chugong / Redice"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Artist / Studio:</span>
                    <input
                      type="text"
                      value={newSeriesArtist}
                      onChange={(e) => setNewSeriesArtist(e.target.value)}
                      placeholder="e.g. DUBU / Studio 3B9"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Cover Poster Image URL:</span>
                    <input
                      type="text"
                      value={newSeriesCoverUrl}
                      onChange={(e) => setNewSeriesCoverUrl(e.target.value)}
                      placeholder="https://... (or leave blank for generated art)"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Weekly Update Day:</span>
                    <select
                      value={newSeriesReleaseDay}
                      onChange={(e) => setNewSeriesReleaseDay(e.target.value as ReleaseDay)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                        <option key={d} value={d}>
                          Every {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Genre Selector */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-semibold text-slate-300 block">Genres & Categories:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRE_LIST.filter((g) => g !== 'All Genres').map((g) => {
                      const isSelected = newSeriesGenres.includes(g);
                      return (
                        <button
                          key={g}
                          onClick={() => {
                            setNewSeriesGenres((prev) =>
                              isSelected ? prev.filter((item) => item !== g) : [...prev, g]
                            );
                          }}
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Synopsis */}
                <div className="space-y-1 pt-2">
                  <span className="text-xs font-semibold text-slate-300 block">Synopsis / Story Summary:</span>
                  <textarea
                    value={newSeriesSynopsis}
                    onChange={(e) => setNewSeriesSynopsis(e.target.value)}
                    rows={3}
                    placeholder="Describe the world, characters, dungeon towers, or romance plot..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleCreateSeries}
                disabled={!newSeriesTitle.trim()}
                className="flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3.5 text-sm font-bold text-white hover:from-indigo-500 hover:to-purple-500 shadow-xl shadow-indigo-600/20 disabled:opacity-40 transition-all"
              >
                <Plus className="h-4 w-4" />
                Create Webtoon Series & Launch Episode 1
              </button>
            </div>
          )}

          {/* TAB 3: Manage My Uploads */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Custom Uploaded Content
                </h4>
              </div>

              {totalCustomChapters === 0 && customManhwas.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 py-12 text-center">
                  <Layers className="h-10 w-10 text-slate-600 mb-2" />
                  <h4 className="text-sm font-bold text-white">No Custom Uploads Yet</h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Upload your own chapter panels or create a new webtoon series to manage them here!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* Custom Series */}
                  {customManhwas.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-cyan-400">Created Webtoon Series ({customManhwas.length})</h5>
                      <div className="space-y-2">
                        {customManhwas.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3"
                          >
                            <div className="flex items-center gap-3">
                              <img src={m.coverUrl} alt={m.title} className="h-12 w-9 rounded object-cover" />
                              <div>
                                <h6 className="font-bold text-xs text-white">{m.title}</h6>
                                <p className="text-[11px] text-slate-400">{m.totalChapters} Chapters</p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                deleteCustomManhwa(m.id);
                                onCatalogUpdated();
                              }}
                              className="text-slate-500 hover:text-rose-400 p-2"
                              title="Delete series"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Custom Chapters */}
                  {totalCustomChapters > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-cyan-400">Uploaded Custom Episodes</h5>
                      <div className="space-y-2">
                        {Object.entries(customChaptersMap).map(([mId, chapters]) => {
                          const manhwa = catalog.find((c) => c.id === mId);
                          return chapters.map((ch) => (
                            <div
                              key={ch.id}
                              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3"
                            >
                              <div>
                                <h6 className="font-bold text-xs text-white">
                                  {manhwa?.title || mId} - {ch.title}
                                </h6>
                                <p className="text-[11px] text-slate-400">
                                  Episode {ch.chapterNumber} • {ch.panelsCount} panels • {ch.releaseDate}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {manhwa && (
                                  <button
                                    onClick={() => {
                                      onReadChapter(manhwa, ch.chapterNumber);
                                      onClose();
                                    }}
                                    className="flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/30 px-2.5 py-1 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950"
                                  >
                                    <Play className="h-3 w-3" />
                                    Read
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    deleteCustomChapter(mId, ch.id);
                                    onCatalogUpdated();
                                  }}
                                  className="text-slate-500 hover:text-rose-400 p-1.5"
                                  title="Delete chapter"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ));
                        })}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* TAB 4: Passcode & Security */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-xl mx-auto py-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <Key className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Change Master Creator Passcode</h4>
                    <p className="text-xs text-slate-400">
                      Prevent visitors or other viewers on GitHub / web from modifying or uploading chapters.
                    </p>
                  </div>
                </div>

                {passcodeSuccessMsg && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 p-3 text-xs text-emerald-300">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    <span>Creator Passcode successfully updated and saved!</span>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">New Secret Passcode (min 4 characters):</label>
                    <input
                      id="security-new-passcode-input"
                      type="text"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="e.g. MySecretKey2026"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <button
                    id="security-save-passcode-btn"
                    onClick={() => {
                      if (newPasscode.trim().length >= 4) {
                        setCustomAdminPasscode(newPasscode.trim());
                        setPasscodeSuccessMsg(true);
                        setNewPasscode('');
                        setTimeout(() => setPasscodeSuccessMsg(false), 4000);
                      } else {
                        alert('Passcode must be at least 4 characters long.');
                      }
                    }}
                    disabled={newPasscode.trim().length < 4}
                    className="flex items-center justify-center gap-2 w-full rounded-xl bg-cyan-500 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Update & Save Passcode
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-3 text-xs text-slate-400">
                <h5 className="font-bold text-slate-200 text-sm">How Access Control Works:</h5>
                <ul className="space-y-2 list-disc list-inside">
                  <li>When you share your website on GitHub, other visitors only see the reader and catalog.</li>
                  <li>If anyone clicks "Upload Chapter" or tries to access Creator Studio, they are asked for your secret passcode.</li>
                  <li>Only you (with the passcode) can upload new chapters or delete content.</li>
                </ul>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
