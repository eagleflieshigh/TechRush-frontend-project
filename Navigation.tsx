import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TabType } from '../types';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  journalTitle?: string;
  activeLocation?: string;
  weatherTempC?: number;
  onTriggerTakeoff?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  activeLocation,
  weatherTempC,
  onTriggerTakeoff,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: TabType; label: string; icon: string }[] = [
    { id: 'discover', label: 'Discover', icon: 'explore' },
    { id: 'plan', label: 'Planner', icon: 'map' },
    { id: 'active', label: 'Active Trip', icon: 'auto_awesome_motion' },
    { id: 'journal', label: 'Journal', icon: 'menu_book' },
    { id: 'wanderwall', label: 'WanderWall', icon: 'grid_view' },
    { id: 'community', label: 'Community', icon: 'groups' },
  ];

  const handleTabClick = (tabId: TabType) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#e5dfd3]/95 backdrop-blur-md border-b border-[#c8c1b0]/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo & Website Title */}
        <div
          onClick={() => handleTabClick('discover')}
          className="flex items-center gap-3 cursor-pointer group shrink-0"
        >
          <motion.div
            whileHover={{ rotate: 12, scale: 1.05 }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#1d3557] text-white flex items-center justify-center shadow-md shrink-0 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[#1d4ed8] to-[#60a5fa] opacity-40 group-hover:opacity-70 transition-opacity" />
            <span className="material-symbols-outlined text-lg sm:text-xl text-[#dbeafe] z-10">
              flight_takeoff
            </span>
          </motion.div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-headline-sm text-lg sm:text-xl text-[#0f172a] font-extrabold tracking-tight block leading-none">
                TripNest
              </span>
              <span className="w-2 h-2 rounded-full bg-[#2563eb] animate-pulse" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-body-md text-[#1e40af] block mt-0.5 font-medium hidden xs:block">
              Curated Travel & Journal Website
            </span>
          </div>
        </div>

        {/* Desktop Header Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#dad3c3]/70 p-1.5 rounded-full border border-[#c8c1b0]/60 shadow-inner">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full transition-all duration-200 text-xs font-label-caps tracking-wider uppercase cursor-pointer relative ${
                  isActive
                    ? 'text-[#f4f1ea] font-bold bg-[#1d3557] shadow-sm'
                    : 'text-[#254d7e] hover:text-[#0f172a] hover:bg-[#eae4d7]/80'
                }`}
              >
                <span
                  className="material-symbols-outlined text-base"
                  style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Medium Screen Horizontal Nav Pill (Labels hidden on mid screens) */}
        <nav className="hidden md:flex lg:hidden items-center gap-1 bg-[#dad3c3]/70 p-1 rounded-full border border-[#c8c1b0]/60">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                title={item.label}
                className={`p-2 rounded-full transition-all duration-200 text-xs cursor-pointer ${
                  isActive
                    ? 'text-[#f4f1ea] bg-[#1d3557] shadow-xs'
                    : 'text-[#254d7e] hover:bg-[#eae4d7]'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{item.icon}</span>
              </button>
            );
          })}
        </nav>

        {/* Header Right Status / Location & Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {activeLocation && (
            <div className="hidden sm:flex items-center gap-2 bg-[#f8f6f0] px-3 py-1.5 rounded-full border border-[#c8c1b0]/60 shadow-2xs text-xs text-[#1d3557] font-medium">
              <span className="material-symbols-outlined text-sm text-[#2563eb]">location_on</span>
              <span className="max-w-[120px] truncate">{activeLocation}</span>
              {weatherTempC && (
                <span className="text-[#1e40af] font-semibold border-l border-[#c8c1b0] pl-2">
                  {weatherTempC}°C
                </span>
              )}
            </div>
          )}

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-2xl bg-[#dad3c3]/80 border border-[#c8c1b0] text-[#0f172a] hover:bg-[#d0c7b5] transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-xl block">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[#e5dfd3] border-t border-[#c8c1b0]/80 px-4 py-4 overflow-hidden shadow-lg"
          >
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-xs font-label-caps tracking-wider uppercase transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1d3557] text-[#f4f1ea] font-bold shadow-xs'
                        : 'bg-[#f8f6f0] text-[#254d7e] border border-[#c8c1b0]/50'
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
