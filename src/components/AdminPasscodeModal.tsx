import React, { useState } from 'react';
import { Lock, Key, ShieldCheck, X, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { authenticateAdmin, getAdminPasscode } from '../utils/adminAuth';

interface AdminPasscodeModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminPasscodeModal: React.FC<AdminPasscodeModalProps> = ({
  onSuccess,
  onClose
}) => {
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authenticateAdmin(passcode)) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div
        id="admin-passcode-modal"
        className={`relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-500/40 bg-slate-900 shadow-2xl shadow-cyan-500/10 text-slate-100 p-6 ${
          shake ? 'animate-bounce' : 'animate-in zoom-in-95'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full bg-slate-800 p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-950">
              <Lock className="h-6 w-6 text-cyan-400" />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-white">Creator & Admin Access</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              This panel is protected. Enter your creator passcode to upload or manage chapters.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4 pt-2">
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="admin-passcode-input"
                type={showPassword ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setError(false);
                }}
                placeholder="Enter Creator Passcode"
                autoFocus
                className={`w-full rounded-xl border bg-slate-950 py-3 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors ${
                  error
                    ? 'border-rose-500 focus:border-rose-500 text-rose-300'
                    : 'border-slate-700 focus:border-cyan-400'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 justify-center animate-in fade-in">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Incorrect passcode. Please try again.</span>
              </div>
            )}

            <button
              id="admin-unlock-btn"
              type="submit"
              disabled={!passcode.trim()}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs sm:text-sm font-bold text-slate-950 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 disabled:opacity-40 transition-all active:scale-[0.99]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Unlock Creator Studio</span>
            </button>
          </form>

          {/* Hint / Setup Information for Owner */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-left w-full space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400">
              <span>Owner Default Passcode:</span>
              <code className="bg-slate-900 px-1.5 py-0.5 rounded text-white border border-slate-700 font-mono">
                admin1234
              </code>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              You can change this passcode to anything you want anytime from inside the Creator Studio settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
