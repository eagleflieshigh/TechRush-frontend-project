import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CuratedEscape, VibeCategory } from '../types';
import { CURATED_ESCAPES } from '../data/mockData';
import { CommunityReviewsModal } from './CommunityReviewsModal';
import { TypewriterHeading } from './TypewriterHeading';
import { AirplaneTakeoffAnimation } from './AirplaneTakeoffAnimation';

interface DiscoverViewProps {
  onSaveToPlanner: (escape: CuratedEscape, switchTab?: boolean) => void;
  onNewJournalClick: () => void;
  onSelectEscapeAsActiveJournal: (escape: CuratedEscape) => void;
  onGenerateCustomDestination?: (destinationName: string) => void;
  onTriggerTakeoff?: () => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  onSaveToPlanner,
  onNewJournalClick,
  onSelectEscapeAsActiveJournal,
  onGenerateCustomDestination,
  onTriggerTakeoff,
}) => {
  const [escapes] = useState<CuratedEscape[]>(CURATED_ESCAPES);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVibe, setSelectedVibe] = useState<VibeCategory>('All');
  const [selectedJournalStory, setSelectedJournalStory] = useState<CuratedEscape | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Community reviews modal state
  const [selectedEscapeForReviews, setSelectedEscapeForReviews] = useState<CuratedEscape | null>(null);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState<boolean>(false);

  // Ecotourism pledges state
  const [ecoPledges, setEcoPledges] = useState<Record<string, boolean>>({});

  const handleOpenReviews = (escape: CuratedEscape) => {
    setSelectedEscapeForReviews(escape);
    setIsReviewsModalOpen(true);
  };

  // Swipe animation directional state
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);

  const popularPlaceSuggestions = [
    'Kyoto, Japan',
    'Bali, Indonesia',
    'Tokyo, Japan',
    'Amalfi Coast, Italy',
    'Paris, France',
    'Iceland Wilderness',
    'Santorini, Greece',
    'New York, USA',
  ];

  const vibeCategories: VibeCategory[] = [
    'All',
    'Ecotourism',
    'Zen',
    'Cyberpunk',
    'Coastal',
    'Historic',
    'Alpine',
  ];

  // Filter escapes by search query and selected vibe
  const filteredEscapes = escapes.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesVibe =
      selectedVibe === 'All' ||
      e.vibeCategory === selectedVibe ||
      e.vibeCategory.toLowerCase().includes(selectedVibe.toLowerCase()) ||
      (selectedVibe === 'Ecotourism' && e.vibeCategory.toLowerCase().includes('eco')) ||
      (selectedVibe === 'Zen' && (e.vibeCategory.toLowerCase().includes('zen') || e.vibeCategory.toLowerCase().includes('botanical')));

    return matchesSearch && matchesVibe;
  });

  const totalFiltered = filteredEscapes.length;
  const topIndex = totalFiltered > 0 ? currentIndex % totalFiltered : 0;
  const secondIndex = totalFiltered > 0 ? (currentIndex + 1) % totalFiltered : 0;
  const thirdIndex = totalFiltered > 0 ? (currentIndex + 2) % totalFiltered : 0;

  const activeEscape = totalFiltered > 0 ? filteredEscapes[topIndex] : null;
  const secondEscape = totalFiltered > 1 ? filteredEscapes[secondIndex] : null;
  const thirdEscape = totalFiltered > 2 ? filteredEscapes[thirdIndex] : null;

  const handleNextCard = (direction: 'left' | 'right' = 'left') => {
    if (totalFiltered === 0) return;
    setExitDirection(direction);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % totalFiltered);
      setExitDirection(null);
      setDragOffset(0);
    }, 200);
  };

  const handleLikeCard = () => {
    if (!activeEscape) return;
    onSaveToPlanner(activeEscape, false); // Save without switching tab
    setToastMessage(`Saved "${activeEscape.title}" to your Trip Planner!`);
    setTimeout(() => setToastMessage(null), 3000);
    handleNextCard('right');
  };

  const handlePassCard = () => {
    handleNextCard('left');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Check if search query matches an existing curated escape title or location
    const exactMatch = escapes.find(
      (e) =>
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (exactMatch) {
      onSelectEscapeAsActiveJournal(exactMatch);
    } else {
      handleGenerateCustom(searchQuery.trim());
    }
  };

  const handleGenerateCustom = async (destName?: string) => {
    const targetDest = destName || searchQuery.trim();
    if (!targetDest || isGenerating) return;

    setIsGenerating(true);
    setToastMessage(`Generating custom AI itinerary for "${targetDest}"...`);

    if (onGenerateCustomDestination) {
      await onGenerateCustomDestination(targetDest);
    }

    setIsGenerating(false);
    setToastMessage(`Custom itinerary for "${targetDest}" created!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden text-[#1b1c19] bg-[#f2ebe1] paper-texture">
      {/* Sleek Realistic Airplane Takeoff Hero Animation */}
      <AirplaneTakeoffAnimation />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 right-6 z-50 bg-[#0f172a] text-[#f4f1ea] px-6 py-3.5 rounded-2xl shadow-2xl font-body-md text-sm flex items-center gap-3 border border-[#2563eb]/40 backdrop-blur-md"
          >
            <span
              className="material-symbols-outlined text-[#60a5fa] animate-pulse"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Top Header with Centered Header & Search Bar Below */}
      <nav className="w-full sticky top-0 z-40 bg-[#f4f1ea]/95 backdrop-blur-md border-b border-[#c8c1b0]/50 py-6 px-6 lg:px-12 shadow-xs">
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center gap-5">
          {/* Centered Brand Header with Increased Width & Size */}
          <div className="w-full flex items-center justify-center gap-3 text-center">
            <motion.span
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
              className="material-symbols-outlined text-[#2563eb] text-3xl md:text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              explore
            </motion.span>
            <TypewriterHeading
              text="Discover Escapes"
              as="h1"
              className="font-headline-md text-3xl md:text-4xl lg:text-5xl text-[#0f172a] font-bold tracking-tight"
            />
          </div>

          {/* Actual Functional Search Bar BELOW Header */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative w-full max-w-2xl mx-auto flex items-center shadow-sm"
          >
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#254d7e] text-lg">
              search
            </span>
            <input
              type="text"
              placeholder="Search any place (Paris, Tokyo, Bali, Rome...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentIndex(0);
              }}
              className="w-full bg-[#f8f6f0] border border-[#c8c1b0] rounded-full py-3 pl-12 pr-28 text-sm font-body-md focus:outline-none focus:ring-2 focus:ring-[#2563eb]/50 transition-all placeholder:text-[#254d7e]/70 text-[#0f172a]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-24 top-1/2 -translate-y-1/2 text-[#254d7e] hover:text-[#0f172a] cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#1d3557] text-white px-5 py-2 rounded-full font-label-caps text-xs hover:bg-[#2563eb] transition-colors cursor-pointer shadow-xs"
            >
              Search
            </button>
          </form>

          {/* Shortened Vibe Category Filters + Eco Quick Filter */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 pt-1">
            {vibeCategories.map((vibe) => {
              const isSelected = selectedVibe === vibe;
              return (
                <motion.button
                  key={vibe}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedVibe(vibe);
                    setCurrentIndex(0);
                  }}
                  className={`px-4 py-1.5 rounded-full font-label-caps text-xs whitespace-nowrap transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#2563eb] text-white border-[#1d3557] shadow-xs font-semibold'
                      : 'bg-[#f8f6f0] text-[#1d3557] border-[#c8c1b0] hover:border-[#2563eb]/60 font-medium'
                  }`}
                >
                  {vibe}
                </motion.button>
              );
            })}

            {/* Eco Quick Filter Button */}
            <button
              onClick={() => {
                if (selectedVibe === 'Ecotourism') {
                  setSelectedVibe('All');
                } else {
                  setSelectedVibe('Ecotourism');
                  setToastMessage('Filtered by Ecotourism Sanctuaries! 🌱');
                  setTimeout(() => setToastMessage(null), 3000);
                }
              }}
              className={`px-3.5 py-1.5 rounded-full font-label-caps text-xs transition-all cursor-pointer flex items-center gap-1.5 border shadow-xs ${
                selectedVibe === 'Ecotourism'
                  ? 'bg-[#2563eb] text-white border-[#1d3557] font-semibold'
                  : 'bg-[#e5dfd3] text-[#0f172a] border-[#c8c1b0] hover:bg-[#2563eb]/20 font-semibold'
              }`}
            >
              <span className="material-symbols-outlined text-sm text-[#2563eb]">eco</span>
              <span>Eco Mode</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 relative z-10">
        {/* If search query has no matching static escapes, show AI Generator Banner */}
        {totalFiltered === 0 && searchQuery && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-8 bg-white rounded-3xl border border-[#c5c6cc]/30 shadow-2xl text-center max-w-xl mx-auto"
          >
            <div className="w-14 h-14 rounded-full bg-[#9f4125]/10 text-[#9f4125] mx-auto mb-4 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
            </div>
            <h3 className="font-headline-md text-2xl text-[#050e1c] mb-2">
              Generate Expedition for "{searchQuery}"
            </h3>
            <p className="font-body-md text-xs text-[#44474c] mb-6 leading-relaxed">
              No pre-curated escape found for this exact term. Let TripNest AI assemble a complete
              custom 7-day editorial itinerary for "{searchQuery}"!
            </p>
            <button
              onClick={() => handleGenerateCustom(searchQuery)}
              disabled={isGenerating}
              className="bg-[#050e1c] text-white px-8 py-3.5 rounded-full font-label-caps text-xs hover:bg-[#9f4125] shadow-lg cursor-pointer disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              <span className="material-symbols-outlined text-sm">bolt</span>
              <span>{isGenerating ? 'Generating Itinerary...' : `Generate Custom Itinerary`}</span>
            </button>
          </motion.div>
        )}

        {/* SWIPER CARD DECK VIEW */}
        {totalFiltered > 0 && (
          <div className="flex flex-col lg:flex-row gap-10 items-center lg:items-start">
            {/* Left: Swiper Card Deck Stack */}
            <div className="flex-1 flex flex-col w-full max-w-lg mx-auto lg:mx-0">
              {/* Header Title & Progress Counter */}
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-display-lg text-3xl md:text-4xl text-[#3d2314] mb-1"
                  >
                    Curated Escapes
                  </motion.h1>
                  <p className="font-body-md text-xs text-[#7a6859] flex items-center gap-2">
                    <span>Swipe right or tap heart to save</span>
                    <span className="inline-block w-1 h-1 rounded-full bg-[#8c431f]" />
                    <span className="font-semibold text-[#3d2314]">
                      Curated Escapes
                    </span>
                  </p>
                </div>

                {/* Progress Indicators */}
                <div className="flex gap-1.5 items-center">
                  {filteredEscapes.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === topIndex ? 'w-7 bg-[#8c431f]' : 'w-2 bg-[#d4c3b0] hover:bg-[#8c431f]/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* 3D Stack Container */}
              <div className="relative w-full h-[540px] mb-8">
                {/* 3rd Card in Deck (deepest) */}
                {thirdEscape && (
                  <div className="absolute inset-0 w-full h-full bg-[#f0eee9] rounded-3xl border border-[#c5c6cc]/20 shadow-md transform scale-[0.90] translate-y-7 opacity-50 pointer-events-none transition-all duration-300" />
                )}

                {/* 2nd Card in Deck (middle) */}
                {secondEscape && (
                  <div className="absolute inset-0 w-full h-full bg-[#f7f5f0] rounded-3xl border border-[#c5c6cc]/30 shadow-lg transform scale-[0.95] translate-y-3.5 opacity-80 pointer-events-none transition-all duration-300 flex flex-col overflow-hidden">
                    <div className="h-2/3 w-full relative">
                      <img
                        src={secondEscape.image}
                        alt="Next preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20" />
                    </div>
                  </div>
                )}

                {/* Top Active Card */}
                <AnimatePresence mode="wait">
                  {activeEscape && (
                    <motion.div
                      key={activeEscape.id + '-' + topIndex}
                      initial={{ scale: 0.95, opacity: 0, y: 10 }}
                      animate={{
                        scale: 1,
                        opacity: 1,
                        y: 0,
                        x: exitDirection === 'right' ? 500 : exitDirection === 'left' ? -500 : 0,
                        rotate: exitDirection === 'right' ? 25 : exitDirection === 'left' ? -25 : dragOffset * 0.08,
                      }}
                      exit={{
                        x: exitDirection === 'right' ? 500 : -500,
                        opacity: 0,
                        rotate: exitDirection === 'right' ? 25 : -25,
                      }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDrag={(_, info) => setDragOffset(info.offset.x)}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 80) {
                          handleLikeCard();
                        } else if (info.offset.x < -80) {
                          handlePassCard();
                        } else {
                          setDragOffset(0);
                        }
                      }}
                      whileTap={{ cursor: 'grabbing' }}
                      className="absolute inset-0 w-full h-full bg-white rounded-3xl border border-[#c5c6cc]/30 overflow-hidden shadow-2xl flex flex-col cursor-grab select-none z-20"
                    >
                      {/* Interactive Drag Stamp Badges */}
                      {dragOffset > 30 && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute top-8 left-8 z-30 bg-[#9f4125] text-white px-5 py-2.5 rounded-2xl font-label-caps text-xs tracking-widest border-2 border-white shadow-2xl transform -rotate-12 flex items-center gap-2 pointer-events-none"
                        >
                          <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                            favorite
                          </span>
                          <span>SAVE TO PLANNER</span>
                        </motion.div>
                      )}

                      {dragOffset < -30 && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute top-8 right-8 z-30 bg-[#050e1c] text-white px-5 py-2.5 rounded-2xl font-label-caps text-xs tracking-widest border-2 border-white shadow-2xl transform rotate-12 flex items-center gap-2 pointer-events-none"
                        >
                          <span className="material-symbols-outlined text-lg">close</span>
                          <span>PASS</span>
                        </motion.div>
                      )}

                      {/* Card Image */}
                      <div className="h-2/3 w-full relative group overflow-hidden">
                        <img
                          src={activeEscape.image}
                          alt={activeEscape.title}
                          className="w-full h-full object-cover transition-transform duration-700 pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Vibe Tag Badge */}
                        <div className="absolute top-4 left-4 bg-[#050e1c]/80 backdrop-blur-md text-white text-[10px] font-label-caps px-3 py-1 rounded-full border border-white/20 shadow-md">
                          {activeEscape.vibeCategory}
                        </div>

                        {/* Read Story Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedJournalStory(activeEscape);
                          }}
                          className="absolute top-4 right-4 bg-white/90 hover:bg-white text-[#050e1c] text-[10px] font-label-caps px-3 py-1 rounded-full shadow-md flex items-center gap-1 cursor-pointer transition-transform hover:scale-105"
                        >
                          <span className="material-symbols-outlined text-xs">book</span>
                          <span>Read Story</span>
                        </button>

                        {/* Bottom Tags */}
                        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-none">
                          {activeEscape.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="bg-white/90 backdrop-blur-sm text-[#050e1c] text-[10px] font-label-caps px-2.5 py-0.5 rounded-full shadow-xs"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Card Details Footer */}
                      <div className="flex-1 bg-[#fbf9f4] p-6 flex flex-col justify-between">
                        <div>
                          <span className="font-label-caps text-[10px] text-[#9f4125] tracking-widest uppercase block mb-0.5 font-semibold">
                            {activeEscape.subtitle}
                          </span>
                          <h3 className="font-headline-md text-2xl text-[#050e1c] mb-1">
                            {activeEscape.title}
                          </h3>
                          <p className="text-xs text-[#44474c] line-clamp-2 leading-relaxed">
                            {activeEscape.description}
                          </p>
                        </div>

                        {/* Interactive Control Buttons */}
                        <div className="flex justify-between items-center pt-2">
                          {/* Pass Button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handlePassCard}
                            title="Pass"
                            className="w-12 h-12 rounded-full border border-[#c5c6cc]/50 flex items-center justify-center text-[#44474c] hover:bg-[#e4e2dd] transition-colors cursor-pointer shadow-xs"
                          >
                            <span className="material-symbols-outlined text-2xl">close</span>
                          </motion.button>

                          {/* Explore Expedition */}
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSelectEscapeAsActiveJournal(activeEscape)}
                            className="bg-[#050e1c] text-white px-5 py-2.5 rounded-full text-xs font-label-caps hover:bg-[#9f4125] transition-colors shadow-md cursor-pointer flex items-center gap-2"
                          >
                            <span>Explore Expedition</span>
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                          </motion.button>

                          {/* Like Button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleLikeCard}
                            title="Save to Planner"
                            className="w-12 h-12 rounded-full bg-[#9f4125] text-white shadow-xl flex items-center justify-center hover:bg-[#9f4125]/90 transition-all cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-2xl"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              favorite
                            </span>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Column: Side-by-Side Traveler Community Reviews & Solo/Group Travel Hub */}
            <div className="w-full lg:w-[440px] xl:w-[500px] rounded-3xl bg-[#2c1810] text-[#f5ebe0] border border-[#d4c3b0]/30 shadow-2xl flex flex-col shrink-0 overflow-hidden relative group">
              {/* Background Ambient Motion Glow */}
              <motion.div
                animate={{
                  scale: [1, 1.25, 1],
                  opacity: [0.2, 0.4, 0.2],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute -top-10 -right-10 w-48 h-48 bg-[#d98a5b]/20 rounded-full blur-3xl pointer-events-none"
              />
              <motion.div
                animate={{
                  scale: [1.2, 1, 1.2],
                  opacity: [0.15, 0.35, 0.15],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#8c431f]/30 rounded-full blur-3xl pointer-events-none"
              />

              <AnimatePresence mode="wait">
                {activeEscape && (
                  <motion.div
                    key={activeEscape.id + '-anim-preview'}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35 }}
                    className="flex flex-col p-6 lg:p-7 relative z-10 space-y-5"
                  >
                    {/* Header: Destination & Vibe Match */}
                    <div className="flex items-center justify-between pb-3 border-b border-[#d4c3b0]/20">
                      <div>
                        <span className="text-[10px] font-label-caps text-[#d98a5b] tracking-widest uppercase block font-semibold">
                          Community Insights • {activeEscape.vibeCategory}
                        </span>
                        <h3 className="font-headline-sm text-2xl text-white mt-0.5">
                          {activeEscape.title}
                        </h3>
                      </div>
                      <div className="bg-[#8c431f]/40 border border-[#d98a5b]/40 px-3 py-1.5 rounded-2xl text-right">
                        <div className="text-xs font-bold text-[#d98a5b] flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">star</span>
                          <span>4.9 / 5.0</span>
                        </div>
                        <span className="text-[9px] text-[#f5ebe0]/80 block">1,240+ Verified</span>
                      </div>
                    </div>

                    {/* ECOTOURISM & SUSTAINABILITY HUB */}
                    <div className="bg-[#1e100a] p-4 rounded-2xl border border-emerald-500/30 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-[11px] text-emerald-400 tracking-wider uppercase font-bold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-sm text-emerald-400">eco</span>
                          Ecotourism & Sustainability Hub
                        </span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">verified</span>
                          Eco Rating: 96/100
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <p className="text-xs text-[#f5ebe0]/90 leading-relaxed font-body-md">
                          Low-impact initiatives & verified eco sanctuaries in <strong className="text-white">{activeEscape.title}</strong>:
                        </p>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                            <span className="text-[10px] text-emerald-400 font-label-caps block font-bold mb-0.5 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">directions_bus</span>
                              Low-Emission Transit
                            </span>
                            <span className="text-[11px] text-white/90 font-medium">Solar Rail & Cycle Routes</span>
                          </div>

                          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                            <span className="text-[10px] text-emerald-400 font-label-caps block font-bold mb-0.5 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">restaurant</span>
                              Zero-Waste Dining
                            </span>
                            <span className="text-[11px] text-white/90 font-medium">Farm-to-Table Organic Market</span>
                          </div>
                        </div>

                        {/* Interactive Eco Pledge Button */}
                        <div className="bg-gradient-to-r from-emerald-950/70 to-[#2c1810] border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-white block">Take the Zero-Waste Eco Pledge</span>
                            <span className="text-[10px] text-emerald-300 block">
                              {ecoPledges[activeEscape.id]
                                ? '✓ Eco Pledge Active • 1 Native Tree Planted'
                                : 'Plant 1 Tree & Support Local Conservation'}
                            </span>
                          </div>

                          <button
                            onClick={() => {
                              setEcoPledges((prev) => ({ ...prev, [activeEscape.id]: true }));
                              setToastMessage(`🌱 Eco Pledge Activated! 1 Native Tree will be planted for your trip to ${activeEscape.title}!`);
                              setTimeout(() => setToastMessage(null), 3500);
                            }}
                            className={`text-[10px] font-label-caps px-3.5 py-2 rounded-full transition-all cursor-pointer font-bold flex items-center gap-1 shadow-xs ${
                              ecoPledges[activeEscape.id]
                                ? 'bg-emerald-600 text-white'
                                : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                            }`}
                          >
                            <span className="material-symbols-outlined text-xs">
                              {ecoPledges[activeEscape.id] ? 'check_circle' : 'nature'}
                            </span>
                            <span>{ecoPledges[activeEscape.id] ? 'Pledged' : 'Pledge Now'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Animated Photo Reel */}
                    <div className="relative w-full h-36 rounded-2xl overflow-hidden shadow-2xl border border-white/15">
                      <motion.img
                        src={activeEscape.image}
                        alt={activeEscape.title}
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                        className="w-full h-full object-cover filter brightness-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2c1810] via-transparent to-black/30" />

                      {/* Floating Pulse Vibe Badge */}
                      <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/20 text-[10px] font-label-caps flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-[#d98a5b] animate-ping" />
                        <span>98% ATMOSPHERIC MATCH</span>
                      </div>
                    </div>

                    {/* Action Buttons: Community Reviews & Photos Modal */}
                    <div className="pt-1 flex flex-col sm:flex-row gap-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleOpenReviews(activeEscape)}
                        className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#8c431f] to-[#d98a5b] text-white font-label-caps text-xs font-semibold flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base">forum</span>
                        <span>See All Reviews</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onSelectEscapeAsActiveJournal(activeEscape)}
                        className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label-caps text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <span>Plan Trip</span>
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* Community Reviews & Photos Modal */}
      <CommunityReviewsModal
        escape={selectedEscapeForReviews}
        isOpen={isReviewsModalOpen}
        onClose={() => setIsReviewsModalOpen(false)}
      />

      {/* Editorial Story Modal */}
      <AnimatePresence>
        {selectedJournalStory && (
          <div className="fixed inset-0 bg-[#050e1c]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#fbf9f4] rounded-3xl border border-[#c5c6cc]/30 w-full max-w-2xl max-h-[85vh] overflow-y-auto minimal-scrollbar p-8 shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedJournalStory(null)}
                className="absolute top-6 right-6 text-[#44474c] hover:text-[#050e1c] p-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>

              <span className="font-label-caps text-xs text-[#9f4125] tracking-widest block mb-1 font-semibold">
                Editorial Feature
              </span>
              <h2 className="font-headline-md text-3xl text-[#050e1c] mb-4">
                {selectedJournalStory.title}
              </h2>

              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden mb-6 shadow-md">
                <img
                  src={selectedJournalStory.image}
                  alt={selectedJournalStory.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="font-body-lg text-lg text-[#050e1c] italic mb-4">
                "{selectedJournalStory.subtitle}"
              </p>

              <p className="font-body-md text-sm text-[#44474c] leading-relaxed mb-6">
                {selectedJournalStory.journalStory || selectedJournalStory.description}
              </p>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#c5c6cc]/20">
                <button
                  onClick={() => {
                    onSelectEscapeAsActiveJournal(selectedJournalStory);
                    setSelectedJournalStory(null);
                  }}
                  className="bg-[#050e1c] text-white px-6 py-2.5 rounded-full font-label-caps text-xs hover:bg-[#9f4125] shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <span>Set as Active Expedition</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
