import React from 'react';
import {
  Bookmark,
  Compass,
  Film,
  Home,
  LogOut,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { AppTab } from '../types/movie';

interface NavbarProps {
  activeTab: AppTab;
  isAdmin: boolean;
  onSelectTab: (tab: AppTab) => void;
  onAdminAction: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  isAdmin,
  onSelectTab,
  onAdminAction,
}) => {
  const navLinks: { id: AppTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'browse', label: 'Browse' },
    { id: 'search', label: 'Search' },
    { id: 'watchlist', label: 'Watchlist' },
    { id: 'account', label: 'Admin' },
  ];

  const mobileTabs: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
    { id: 'account', label: 'Admin', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Desktop Top Bar — strict 3-zone contract */}
      <header className="hidden md:flex sticky top-0 z-40 h-16 items-center justify-between gap-8 px-6 lg:px-10 bg-[#0B0D12]/90 backdrop-blur-md border-b border-white/8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 text-lg font-display font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Film className="w-5 h-5 text-[#F5B932]" />
          <span>New Movies</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="flex items-center gap-7 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectTab(link.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#F5B932]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#F5B932] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAdminAction}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isAdmin
                ? 'bg-[#181B24] hover:bg-[#222633] text-white border border-white/10'
                : 'bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12]'
            }`}
          >
            {isAdmin ? (
              <>
                <LogOut className="w-3.5 h-3.5 text-[#F5B932]" />
                <span>Sign Out</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Compact Top Header (< md) */}
      <header className="flex md:hidden sticky top-0 z-40 h-14 items-center justify-between px-4 bg-[#0B0D12]/92 backdrop-blur-md border-b border-white/8">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 text-base font-display font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Film className="w-4 h-4 text-[#F5B932]" />
          <span>New Movies</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('browse')}
          aria-label="Browse all movies and series"
          className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#F5B932] hover:bg-white/5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>Browse</span>
        </button>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (< md) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#101219]/95 backdrop-blur-md border-t border-white/10"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#F5B932]' : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
