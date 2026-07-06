import React, { useState } from 'react';
import { Plane, Mail, Lock, User as UserIcon, CheckCircle, AlertTriangle } from 'lucide-react';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
  onBackToHome: () => void;
}

export default function Register({ onRegisterSuccess, onNavigateToLogin, onBackToHome }: RegisterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please supply all registration details.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration sequence aborted.');

      setSuccess('Traveler profile registered successfully! Proceeding to gate check-in.');
      setTimeout(() => {
        onRegisterSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-950" id="register-container">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        {/* Visual Ambient */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/[0.02] rounded-full filter blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
          <div 
            onClick={onBackToHome} 
            className="inline-flex items-center gap-2 mb-4 cursor-pointer group"
          >
            <div className="p-2 bg-amber-500 text-slate-950 rounded-xl group-hover:scale-105 transition-transform">
              <Plane className="w-5 h-5 rotate-45" />
            </div>
            <span className="font-sans font-black text-xl text-white tracking-tight">SkyWings</span>
          </div>
          <h2 className="font-sans font-extrabold text-2xl text-white">Create Traveler Account</h2>
          <p className="text-slate-400 text-xs mt-1 font-medium">Join SkyWings to book seats, manage luxury itineraries, and download passes.</p>
        </div>

        {success && (
          <div className="p-3.5 bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 rounded-xl mb-6 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-red-950/40 border border-red-900/50 text-red-300 rounded-xl mb-6 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs font-medium">
          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Traveler Full Name</label>
            <div className="relative">
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. James Tiberius"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                required
              />
              <UserIcon className="w-4 h-4 text-slate-600 absolute left-4 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Traveler Email Address</label>
            <div className="relative">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="james@starfleet.com"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
                required
              />
              <Mail className="w-4 h-4 text-slate-600 absolute left-4 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Create Password</label>
            <div className="relative">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 text-white placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all"
                required
              />
              <Lock className="w-4 h-4 text-slate-600 absolute left-4 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            id="register-btn"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            Register Traveler Account
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-400">
            Already have a traveler profile?{' '}
            <button 
              onClick={onNavigateToLogin}
              className="text-amber-400 hover:text-amber-300 font-bold hover:underline transition-all cursor-pointer"
            >
              Log In Instead
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
