import React, { useState } from 'react';
import {
  X,
  Github,
  Copy,
  Check,
  Terminal,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Globe,
  CheckCircle2,
  Download,
  Share2,
  FolderArchive
} from 'lucide-react';

interface GithubModalProps {
  onClose: () => void;
}

export const GithubModal: React.FC<GithubModalProps> = ({ onClose }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'easy' | 'terminal' | 'vercel'>('easy');

  const gitSteps = [
    {
      title: 'Step 1: Initialize Git and stage files',
      command: 'git init\ngit add .\ngit commit -m "feat: complete manhwaverse reader"'
    },
    {
      title: 'Step 2: Connect your GitHub Repo',
      command: 'git branch -M main\ngit remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git'
    },
    {
      title: 'Step 3: Push to GitHub',
      command: 'git push -u origin main'
    }
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div
        id="github-export-modal"
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-900 shadow-2xl my-auto text-slate-100 p-5 sm:p-6 space-y-4 max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-cyan-400 border border-slate-700">
              <Github className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Publish Website (No Mistakes Guide)</h3>
              <p className="text-xs text-slate-400">All fixes pre-applied • Zero blank page guarantee</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full bg-slate-800 p-1.5 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Method Picker */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setSelectedMethod('easy')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
              selectedMethod === 'easy'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Easy ZIP Export
          </button>
          <button
            onClick={() => setSelectedMethod('terminal')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
              selectedMethod === 'terminal'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Git Push Method
          </button>
          <button
            onClick={() => setSelectedMethod('vercel')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
              selectedMethod === 'vercel'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Free 1-Click Host
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-300 overflow-y-auto pr-1">
          
          {/* METHOD 1: EASY ZIP EXPORT */}
          {selectedMethod === 'easy' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/40 p-4 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-cyan-300">
                  <FolderArchive className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span>The Easiest Way: Export ZIP from AI Studio</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You don't even need terminal commands! AI Studio allows 1-click download of the complete codebase:
                </p>
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5 pt-1 pl-1">
                  <li>Click on the <strong>Settings menu (Gear icon)</strong> in the top-right of AI Studio.</li>
                  <li>Click <strong>"Export to ZIP"</strong> or <strong>"Export to GitHub"</strong>.</li>
                  <li>You get the complete, tested codebase with all assets, chapters, and the automatic GitHub Pages configuration.</li>
                </ol>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <h5 className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  Uploading ZIP directly to GitHub Web:
                </h5>
                <ol className="list-decimal list-inside text-xs text-slate-400 space-y-1 pl-1">
                  <li>Create a new repository on <a href="https://github.com/new" target="_blank" rel="noreferrer" className="text-cyan-400 underline">github.com/new</a>.</li>
                  <li>Unzip your downloaded folder and click <strong>"uploading an existing file"</strong>.</li>
                  <li>Drag all files into GitHub and click <strong>Commit changes</strong>.</li>
                  <li>Go to <strong>Settings &gt; Pages &gt; Source: GitHub Actions</strong> to make it live!</li>
                </ol>
              </div>
            </div>
          )}

          {/* METHOD 2: TERMINAL */}
          {selectedMethod === 'terminal' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 space-y-1 text-emerald-200 text-xs">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Fixed GitHub Pages Relative Asset Paths (base: './')
                </div>
                <p className="text-[11px] text-emerald-300/90">
                  We pre-configured <code>vite.config.ts</code> and created <code>.github/workflows/deploy.yml</code> so your GitHub Pages build will never show a blank screen.
                </p>
              </div>

              <p className="text-xs text-slate-300">
                Run these commands in your project folder:
              </p>

              <div className="space-y-2.5">
                {gitSteps.map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-cyan-400">{step.title}</span>
                      <button
                        onClick={() => handleCopy(step.command, idx)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="rounded-lg bg-slate-900 p-2 font-mono text-[11px] text-slate-200 overflow-x-auto border border-slate-800">
                      {step.command}
                    </pre>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-cyan-500/40 bg-slate-950 p-3.5 space-y-2">
                <span className="font-bold text-xs text-cyan-300 block">⚡ Guaranteed 1-Command Deploy with gh-pages:</span>
                <p className="text-xs text-slate-300">
                  After linking your repo, just run:
                </p>
                <div className="flex items-center justify-between rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] text-cyan-300 border border-slate-800">
                  <span>npm run deploy</span>
                  <button
                    onClick={() => handleCopy('npm run deploy', 99)}
                    className="text-[11px] text-slate-400 hover:text-white"
                  >
                    {copiedIndex === 99 ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  This automatically builds the app and publishes it directly to the <code>gh-pages</code> branch.
                </p>
              </div>

              {/* GitHub Pages 1-Click Activation */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5 text-xs text-slate-400">
                <span className="font-bold text-slate-200 block">Final Step on GitHub:</span>
                <p>Go to your GitHub repo &gt; <strong>Settings</strong> &gt; <strong>Pages</strong> &gt; Set <strong>Branch</strong> to <strong>"gh-pages"</strong> (or <strong>Source</strong> to <strong>"GitHub Actions"</strong>).</p>
              </div>
            </div>
          )}

          {/* METHOD 3: 1-CLICK FREE HOSTS (VERCEL / NETLIFY) */}
          {selectedMethod === 'vercel' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/40 p-4 space-y-2 text-xs text-indigo-200">
                <div className="font-bold text-sm text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Deploy to Vercel or Netlify (100% Free, Zero Config)
                </div>
                <p className="leading-relaxed">
                  If you want instant 1-click hosting without setting up GitHub Pages workflows:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 pt-1 pl-1 text-slate-300">
                  <li>Push to GitHub or export ZIP.</li>
                  <li>Go to <a href="https://vercel.com" target="_blank" rel="noreferrer" className="text-cyan-400 underline">vercel.com</a> or <a href="https://netlify.com" target="_blank" rel="noreferrer" className="text-cyan-400 underline">netlify.com</a>.</li>
                  <li>Click <strong>"Import Git Repository"</strong> or <strong>"Drag and drop folder"</strong>.</li>
                  <li>Click <strong>Deploy</strong>. It works immediately on your own custom domain or <code>.vercel.app</code> address!</li>
                </ol>
              </div>
            </div>
          )}

        </div>

        <button
          onClick={onClose}
          className="w-full rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 transition-colors shrink-0"
        >
          Close
        </button>
      </div>
    </div>
  );
};
