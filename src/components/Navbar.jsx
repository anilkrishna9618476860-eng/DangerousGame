import React, { useState } from 'react';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';

export default function Navbar({
  activePage,
  onNavigate,
  isMuted,
  onToggleMute,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'how-to-play', label: 'HOW TO PLAY' },
    { id: 'about', label: 'ABOUT' },
  ];

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-4">
      <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-5 sm:px-7 py-3.5 flex items-center justify-between">
        {/* Top-left: ACM PRESENTS */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 group cursor-pointer text-left"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/15 border border-pink-500/40 group-hover:border-pink-400 transition-colors">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-pink-400 inline-block" />
            <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[9px] border-b-pink-400 inline-block" />
            <span className="w-2.5 h-2.5 border-2 border-pink-400 inline-block" />
          </div>
          <span className="font-display font-bold tracking-[0.2em] text-sm sm:text-base text-white group-hover:text-pink-300 transition-colors neon-text-pink">
            ACM - W PRESENTS
          </span>
        </button>

        {/* Top-right: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`px-4 py-2 rounded-xl font-tech font-bold tracking-[0.18em] text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-pink-500/25 text-pink-300 border border-pink-400/60 shadow-[0_0_18px_rgba(255,42,133,0.4)]'
                    : 'text-white/75 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="w-px h-6 bg-pink-500/30 mx-2" />

          <button
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="p-2.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/25 border border-pink-500/35 text-pink-300 transition-all cursor-pointer"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </nav>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/35 text-pink-300 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/35 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden mt-2 max-w-7xl mx-auto glass-panel-strong rounded-2xl p-4 flex flex-col gap-2 animate-page-in">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl font-tech font-bold tracking-[0.18em] text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-pink-500/25 text-pink-300 border border-pink-400/60'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
