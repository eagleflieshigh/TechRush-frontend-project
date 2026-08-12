import React, { useState } from 'react';
import { VibeTheme } from '../types';
import { AMBIENT_VIDEOS } from '../data/mockData';

interface VibeBackgroundProps {
  currentVibe: VibeTheme;
  onChangeVibe: (vibe: VibeTheme) => void;
}

export const VibeBackground: React.FC<VibeBackgroundProps> = ({ currentVibe, onChangeVibe }) => {
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(true);
  const [isVideoLoaded, setIsVideoLoaded] = useState<boolean>(false);
  const [showVibeSelector, setShowVibeSelector] = useState<boolean>(false);

  const activePreset = AMBIENT_VIDEOS[currentVibe] || AMBIENT_VIDEOS.paper;

  return (
    <>
      {/* Fixed Ambient Background HTML5 Video Loop */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          key={activePreset.videoUrl}
          autoPlay
          loop
          muted={isVideoMuted}
          playsInline
          onLoadedData={() => setIsVideoLoaded(true)}
          poster={activePreset.posterUrl}
          className={`w-full h-full object-cover transition-opacity duration-1000 ${
            isVideoLoaded ? 'opacity-35 scale-105' : 'opacity-20 scale-100'
          }`}
        >
          <source src={activePreset.videoUrl} type="video/mp4" />
        </video>

        {/* Paper Grain Overlay / Warm Atmosphere Mask */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#fbf9f4]/80 via-[#fbf9f4]/60 to-[#fbf9f4]/90 backdrop-blur-[2px]" />
      </div>

      {/* Floating Atmosphere Vibe Switcher Bar (Bottom Left) */}
      <div className="fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-2">
        <button
          onClick={() => setShowVibeSelector(!showVibeSelector)}
          className="bg-[#050e1c]/90 text-white backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-full shadow-lg font-label-caps text-xs flex items-center gap-2 hover:bg-[#050e1c] transition-all cursor-pointer group"
        >
          <span
            className="material-symbols-outlined text-base text-[#fd8867] group-hover:rotate-45 transition-transform"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            tune
          </span>
          <span>Vibe: {activePreset.title}</span>
          <span className="material-symbols-outlined text-sm text-[#bdc7db]">
            {showVibeSelector ? 'expand_more' : 'expand_less'}
          </span>
        </button>


        {/* Vibe Selection Drawer */}
        {showVibeSelector && (
          <div className="absolute bottom-12 left-0 bg-[#050e1c]/95 text-white backdrop-blur-xl border border-white/20 p-2.5 rounded-2xl shadow-2xl flex flex-col gap-1.5 w-52 animate-fade-in">
            <span className="font-label-caps text-[10px] text-[#bdc7db] px-2 pt-1 tracking-widest uppercase">
              Select Ambient Canvas
            </span>
            {(Object.keys(AMBIENT_VIDEOS) as VibeTheme[]).map((vibeKey) => {
              const item = AMBIENT_VIDEOS[vibeKey];
              const isSelected = currentVibe === vibeKey;
              return (
                <button
                  key={vibeKey}
                  onClick={() => {
                    onChangeVibe(vibeKey);
                    setShowVibeSelector(false);
                  }}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-body-md transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#9f4125] text-white font-semibold shadow-xs'
                      : 'hover:bg-white/10 text-[#bdc7db] hover:text-white'
                  }`}
                >
                  <span>{item.title}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-sm">check</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};
