import React, { useState } from 'react';
import { X, Sparkles, Send, Bot, User, BookOpen, Flame, Star, Compass, ArrowRight, RefreshCw } from 'lucide-react';
import { Manhwa, AIRecommendation } from '../types';

interface AIAssistantModalProps {
  catalog: Manhwa[];
  onClose: () => void;
  onSelectManhwa: (manhwa: Manhwa) => void;
  initialManhwaContext?: Manhwa | null;
  initialChapterNum?: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  catalog,
  onClose,
  onSelectManhwa,
  initialManhwaContext,
  initialChapterNum
}) => {
  const [activeTab, setActiveTab] = useState<'recommender' | 'chat'>('recommender');
  
  // Recommender State
  const [prompt, setPrompt] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: initialManhwaContext
        ? `Hello! I'm your AI Manhwa Specialist. Ask me anything about **${initialManhwaContext.title}**${initialChapterNum ? ` (Chapter ${initialChapterNum})` : ''}, character power tiers, lore mechanics, or plot summaries!`
        : 'Hello! I\'m ManhwaBot, your AI Webtoon Companion. Need recommendations, power-scale rankings, or lore explanations for any manhwa? Ask away!',
      timestamp: 'Just now'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const popularGenreTags = ['Hunter/System', 'Overpowered MC', 'Murim/Martial Arts', 'Time Loop/Regression', 'Isekai/Comedy', 'Dark Fantasy', 'Romance/Royalty'];

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleGetRecommendations = async (customQuery?: string) => {
    const query = customQuery || prompt;
    if (!query && selectedGenres.length === 0) return;

    setIsLoadingRecs(true);
    try {
      const res = await fetch('/api/manhwa/ai-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          preferredGenres: selectedGenres,
          userHistory: []
        })
      });

      const data = await res.json();
      if (data.data && Array.isArray(data.data)) {
        setRecommendations(data.data);
      } else if (data.fallback) {
        setRecommendations(data.fallback);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingRecs(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isChatLoading) return;

    const userText = inputMessage.trim();
    setInputMessage('');

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/manhwa/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          manhwaTitle: initialManhwaContext?.title || '',
          chapterNumber: initialChapterNum || undefined,
          history: chatMessages.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          }))
        })
      });

      const data = await res.json();
      const aiReply: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply || 'I am having trouble connecting to the constellation network. Please ask again!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiReply]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatLoading(false);
    }
  };

  const findManhwaInCatalog = (title: string): Manhwa | undefined => {
    const norm = title.toLowerCase().replace(/[^a-z0-9]/g, '');
    return catalog.find((m) => {
      const mNorm = m.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      const altNorm = m.altTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
      return mNorm.includes(norm) || norm.includes(mNorm) || altNorm.includes(norm);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="ai-assistant-modal-container"
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-purple-500/40 bg-slate-900 shadow-2xl shadow-purple-500/10 my-auto text-slate-100 flex flex-col h-[85vh]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-md">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">AI Manhwa Advisor</h3>
                <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30">
                  Gemini Powered
                </span>
              </div>
              <p className="text-xs text-slate-400">Discover hidden gems, explore lore & character power rankings</p>
            </div>
          </div>

          <button
            id="ai-modal-close-btn"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 pt-2">
          <button
            onClick={() => setActiveTab('recommender')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'recommender'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-4 w-4" />
            Smart Recommendation Engine
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'chat'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="h-4 w-4" />
            Lore & Character Chatbot
          </button>
        </div>

        {/* Content Container */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          {/* TAB 1: Smart Recommender */}
          {activeTab === 'recommender' && (
            <div className="space-y-5">
              
              {/* Prompt Box */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Describe what kind of Manhwa you want to read:
                </label>
                <div className="relative">
                  <textarea
                    id="ai-recommendation-input"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. 'I want a smart, strategic MC who starts from the bottom and outsmarts gods and dungeons like Solo Leveling and Omniscient Reader...'"
                    rows={3}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-purple-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Genre Tags Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-400">Quick Tropes & Taste Tags:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {popularGenreTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleGenre(tag)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          selectedGenres.includes(tag)
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  id="ai-generate-recs-btn"
                  onClick={() => handleGetRecommendations()}
                  disabled={isLoadingRecs}
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-purple-600/25 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 transition-all"
                >
                  {isLoadingRecs ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Consulting Constellation Archives...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Curated Recommendations
                    </>
                  )}
                </button>
              </div>

              {/* Recommendations Results List */}
              {recommendations.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Flame className="h-4 w-4 text-rose-400" />
                    AI Recommended Webtoons For You
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.map((rec, idx) => {
                      const matchedManhwa = findManhwaInCatalog(rec.title);

                      return (
                        <div
                          key={idx}
                          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 shadow-lg hover:border-purple-500/40 transition-colors"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-300 border border-purple-500/30">
                                {rec.matchScore}
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">{rec.genres[0]}</span>
                            </div>

                            <h5 className="text-base font-bold text-white mt-1.5">{rec.title}</h5>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{rec.synopsis}</p>

                            {/* Why to read */}
                            <div className="mt-2.5 rounded-lg bg-slate-900/90 p-2 text-xs border border-slate-800">
                              <span className="font-semibold text-cyan-400 block mb-0.5">Why you'll love it:</span>
                              <span className="text-slate-300">{rec.reasonToRead}</span>
                            </div>

                            {/* Tropes */}
                            <div className="flex flex-wrap gap-1 mt-2">
                              {rec.tropeHighlights.map((t) => (
                                <span key={t} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Read / Details CTA */}
                          {matchedManhwa ? (
                            <button
                              onClick={() => {
                                onSelectManhwa(matchedManhwa);
                                onClose();
                              }}
                              className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-cyan-500/20 border border-cyan-500/40 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-all"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              Read "{matchedManhwa.title}" in Reader
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                if (catalog[0]) onSelectManhwa(catalog[0]);
                                onClose();
                              }}
                              className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-slate-800 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                            >
                              Explore in Catalog
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: Lore & Character Chat */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-full space-y-4">
              
              {/* Chat Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 min-h-[300px] max-h-[440px]">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl shrink-0 ${
                        msg.sender === 'user'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-purple-600 text-white shadow-md'
                      }`}
                    >
                      {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-cyan-600 text-white rounded-tr-none'
                          : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className="block mt-1 text-[10px] opacity-60 text-right">{msg.timestamp}</span>
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex items-center gap-2 text-xs text-purple-400 font-medium p-2">
                    <Sparkles className="h-4 w-4 animate-spin" />
                    ManhwaBot is analyzing webtoon lore...
                  </div>
                )}
              </div>

              {/* Starter Quick Questions */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {[
                  'Who is the strongest in Solo Leveling?',
                  'Explain Constellation tiers in Omniscient Reader',
                  'Why is Greatest Estate Developer so funny?',
                  'What are the best weak-to-strong manhwas?'
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setInputMessage(q);
                    }}
                    className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-[11px] text-slate-300 hover:bg-slate-700 whitespace-nowrap"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Message Input Form */}
              <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask any question about manhwa lore, plot, or power levels..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isChatLoading}
                  className="rounded-xl bg-purple-600 p-2.5 text-white hover:bg-purple-500 disabled:opacity-40 transition-colors shadow-md shadow-purple-600/20"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
