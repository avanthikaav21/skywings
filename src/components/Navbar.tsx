import React from 'react';
import { Plane, LogOut, ShieldAlert, User as UserIcon, BookOpen, MessageSquare, Home, HeartHandshake } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  onNavigate: (view: string) => void;
  activeView: string;
  onLogout: () => void;
}

export default function Navbar({ currentUser, onNavigate, activeView, onLogout }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white py-4 px-6 shadow-xl" id="skywings-navbar">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('home')} 
          className="flex items-center gap-2 cursor-pointer group"
          id="brand-logo-container"
        >
          <div className="p-2 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg text-slate-950 group-hover:scale-105 transition-transform duration-300">
            <Plane className="w-6 h-6 rotate-45" />
          </div>
          <div>
            <span className="font-sans font-extrabold text-2xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-amber-400 bg-clip-text text-transparent">
              SkyWings
            </span>
            <span className="block text-[9px] text-amber-500 font-mono tracking-widest uppercase">Premium Airways</span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-1" id="desktop-nav-links">
          <button 
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeView === 'home' 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Home className="w-4 h-4" />
            Home
          </button>

          <button 
            onClick={() => onNavigate('search-flights')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeView === 'search-flights' || activeView === 'booking'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Plane className="w-4 h-4" />
            Search Flights
          </button>

          {currentUser && (
            <button 
              onClick={() => onNavigate('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeView === 'dashboard' 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              My Bookings
            </button>
          )}

          <button 
            onClick={() => onNavigate('contact')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              activeView === 'contact' 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Support
          </button>

          {currentUser?.role === 'admin' && (
            <button 
              onClick={() => onNavigate('admin')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm bg-rose-950/40 text-rose-400 border border-rose-900/40 hover:bg-rose-900/30 transition-all duration-200`}
            >
              <ShieldAlert className="w-4 h-4" />
              Admin Portal
            </button>
          )}
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-3" id="nav-actions">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-100">{currentUser.name}</span>
                <span className="text-[10px] text-amber-400/90 font-mono uppercase tracking-wider">{currentUser.role} Account</span>
              </div>
              <button 
                onClick={() => onNavigate('dashboard')}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-amber-400 hover:text-amber-300 transition-colors duration-200 border border-slate-700/50"
                title="Go to Dashboard"
              >
                <UserIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg text-sm font-semibold shadow-lg hover:shadow-red-900/20 transition-all duration-200 border border-red-500/20"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => onNavigate('login')}
                className="px-4 py-2 text-slate-300 hover:text-white font-medium text-sm transition-colors duration-200"
              >
                Sign In
              </button>
              <button 
                onClick={() => onNavigate('register')}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-lg text-sm font-bold shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-200"
              >
                Create Account
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
