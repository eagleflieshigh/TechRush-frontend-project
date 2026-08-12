import React from 'react';
import { TabType } from '../types';

interface FooterProps {
  setActiveTab: (tab: TabType) => void;
  journalTitle?: string;
  activeLocation?: string;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab, journalTitle, activeLocation }) => {
  return (
    <footer className="w-full bg-[#0b1329] text-[#e5dfd3] border-t border-[#1e3a8a]/50 pt-12 pb-8 px-6 lg:px-12 relative z-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-xl bg-[#2563eb] text-[#f4f1ea] flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-base">flight_takeoff</span>
              </div>
              <span className="font-headline-sm text-xl text-[#f4f1ea] font-extrabold tracking-tight">
                TripNest
              </span>
            </div>
            <p className="text-xs text-[#93c5fd] leading-relaxed mb-4">
              Your editorial travel journal & destination companion. Plan, document, and explore curated escapes with local insights.
            </p>
            {activeLocation && (
              <div className="inline-flex items-center gap-1.5 text-[11px] bg-[#1e293b] text-[#bfdbfe] px-3 py-1 rounded-full border border-[#2563eb]/40">
                <span className="material-symbols-outlined text-xs">location_on</span>
                <span>Active: {activeLocation}</span>
              </div>
            )}
          </div>

          {/* Quick Navigation Links */}
          <div>
            <h4 className="font-label-caps text-xs text-[#bfdbfe] tracking-widest uppercase mb-4 font-bold">
              Explore Website
            </h4>
            <ul className="space-y-2 text-xs text-[#93c5fd]">
              <li>
                <button
                  onClick={() => setActiveTab('discover')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  Discover Escapes
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('plan')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  Itinerary Planner
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('active')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  Active Companion Mode
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('journal')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  Trip Journal & Memories
                </button>
              </li>
            </ul>
          </div>

          {/* Community & Social */}
          <div>
            <h4 className="font-label-caps text-xs text-[#bfdbfe] tracking-widest uppercase mb-4 font-bold">
              Community Hub
            </h4>
            <ul className="space-y-2 text-xs text-[#93c5fd]">
              <li>
                <button
                  onClick={() => setActiveTab('wanderwall')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  WanderWall Scrapbook
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('community')}
                  className="hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  Travel Communities & Forums
                </button>
              </li>
              <li className="text-[#60a5fa] pt-1">
                <span>Verified Local Guides</span>
              </li>
            </ul>
          </div>

          {/* Journal Snapshot */}
          <div>
            <h4 className="font-label-caps text-xs text-[#bfdbfe] tracking-widest uppercase mb-4 font-bold">
              Current Expedition
            </h4>
            <div className="bg-[#1e293b]/70 p-4 rounded-2xl border border-[#2563eb]/40">
              <div className="text-xs font-bold text-[#f4f1ea] truncate mb-1">
                {journalTitle || 'Kyoto Cultural Expedition'}
              </div>
              <p className="text-[11px] text-[#93c5fd]">
                AI-powered itinerary customization and community verified places.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#1e3a8a]/50 pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-[#93c5fd] gap-3">
          <div>
            © {new Date().getFullYear()} TripNest Travel Journal. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#f4f1ea] transition-colors cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-[#f4f1ea] transition-colors cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-[#f4f1ea] transition-colors cursor-pointer">Help Center</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
