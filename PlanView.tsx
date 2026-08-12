import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TripJournal, CurrencyType, CategoryType, ItineraryItem, TripMemoryPhoto } from '../types';
import { CURRENCIES, USER_PROFILE, INITIAL_JOURNAL } from '../data/mockData';
import { InteractiveMap } from './InteractiveMap';
import { PhotoMemoryGallery } from './PhotoMemoryGallery';
import { TypewriterHeading } from './TypewriterHeading';

interface PlanViewProps {
  journal: TripJournal;
  currency: CurrencyType;
  setCurrency: (c: CurrencyType) => void;
  onUpdateJournal: (updated: TripJournal) => void;
  onSearchDestination?: (query: string) => void;
}

export const PlanView: React.FC<PlanViewProps> = ({
  journal = INITIAL_JOURNAL,
  currency,
  setCurrency,
  onUpdateJournal,
  onSearchDestination,
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showAddActivityModal, setShowAddActivityModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [planSearchQuery, setPlanSearchQuery] = useState<string>('');

  // Fallback safely to prevent any blank renders
  const safeJournal = journal || INITIAL_JOURNAL;
  const safeDays =
    safeJournal.days && safeJournal.days.length > 0
      ? safeJournal.days
      : [
          { dayNumber: 1, title: 'Arrival & Neighborhood Walk' },
          { dayNumber: 2, title: 'Cultural Landmarks & Local Cuisine' },
        ];
  const safeItems = safeJournal.items || [];

  // Reset selectedDay when journal changes
  useEffect(() => {
    setSelectedDay(1);
  }, [safeJournal.id, safeJournal.title]);

  // Form state for new activity
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('Stay');
  const [newTime, setNewTime] = useState('14:00');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCostUSD, setNewCostUSD] = useState<number>(200);
  const [newImageUrl, setNewImageUrl] = useState('');

  const currConfig = CURRENCIES[currency] || CURRENCIES.USD;

  // Format currency value based on current selection safely
  const formatCost = (usdVal?: number) => {
    const val = usdVal || 0;
    const converted = val * (currConfig.rateToUSD || 1);
    return `${currConfig.symbol || '$'}${Math.round(converted).toLocaleString()}`;
  };

  // Calculate breakdown by category safely
  const categoryTotalsUSD = safeItems.reduce(
    (acc, item) => {
      const cat = item?.category || 'Stay';
      acc[cat] = (acc[cat] || 0) + (item?.costUSD || 0);
      return acc;
    },
    { Stay: 0, Dining: 0, Travel: 0, Sights: 0 } as Record<CategoryType, number>
  );

  const totalCostUSD = (Object.values(categoryTotalsUSD) as number[]).reduce((a, b) => a + b, 0);

  // Filter items for selected day
  const currentDayItems = safeItems.filter((item) => (item?.dayNumber || 1) === selectedDay);

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: ItineraryItem = {
      id: 'act-' + Date.now(),
      dayNumber: selectedDay,
      time: newTime || '12:00',
      title: newTitle.trim(),
      category: newCategory,
      description: newDescription.trim() || 'Custom itinerary event',
      location: newLocation.trim() || safeJournal.title,
      costUSD: Number(newCostUSD) || 0,
      image: newImageUrl.trim() || undefined,
    };

    const updatedJournal: TripJournal = {
      ...safeJournal,
      items: [...safeItems, newItem],
    };

    onUpdateJournal(updatedJournal);
    setShowAddActivityModal(false);

    // Reset form
    setNewTitle('');
    setNewLocation('');
    setNewDescription('');
    setNewImageUrl('');
    setNewCostUSD(200);
  };

  const handleDeleteItem = (itemId: string) => {
    const updatedItems = safeItems.filter((i) => i.id !== itemId);
    onUpdateJournal({ ...safeJournal, items: updatedItems });
  };

  const handleSavePlan = () => {
    setSaveToast(`Expedition "${safeJournal.title}" saved to your TripNest account!`);
    setTimeout(() => setSaveToast(null), 3500);
  };

  const handlePlanSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (planSearchQuery.trim() && onSearchDestination) {
      onSearchDestination(planSearchQuery.trim());
      setPlanSearchQuery('');
    }
  };

  const currentDayInfo = safeDays.find((d) => d.dayNumber === selectedDay) || safeDays[0] || {
    dayNumber: selectedDay,
    title: 'Exploration Day',
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f4f1ea] text-[#242e1d] paper-texture relative overflow-x-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {saveToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-[#232e1a] text-[#f4f1ea] px-6 py-3.5 rounded-2xl shadow-2xl font-body-md text-sm flex items-center gap-3 border border-[#5c6f44]/40 backdrop-blur-md"
          >
            <span className="material-symbols-outlined text-[#a3b18a]">check_circle</span>
            <span>{saveToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner & Search Header */}
      <header className="sticky top-0 z-40 bg-[#f4f1ea]/95 backdrop-blur-md border-b border-[#c8c1b0]/50 px-6 lg:px-12 py-3.5">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-3 max-w-7xl mx-auto w-full">
          {/* Title & Location */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <TypewriterHeading
              text={safeJournal.title}
              className="font-headline-md text-2xl text-[#242e1d] leading-none"
            />
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#5a6b47] font-medium flex items-center gap-1 bg-[#eae5d9]/60 px-2.5 py-1 rounded-full border border-[#c8c1b0]/40">
                <span className="material-symbols-outlined text-sm text-[#4a5d36]">location_on</span>
                {safeJournal.activeLocation || safeJournal.title}
              </span>
              <span className="text-xs text-[#75777d] hidden sm:inline">• {safeJournal.dates}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            {/* Quick Search Places Bar */}
            <form
              onSubmit={handlePlanSearchSubmit}
              className="relative w-full sm:w-72 lg:w-80 flex items-center"
            >
              <span className="material-symbols-outlined absolute left-3.5 text-[#5a6b47] text-base">
                search
              </span>
              <input
                type="text"
                placeholder="Search destination (Paris, Tokyo)..."
                value={planSearchQuery}
                onChange={(e) => setPlanSearchQuery(e.target.value)}
                className="w-full bg-[#f8f6f0] border border-[#c8c1b0] rounded-full py-2 pl-9 pr-20 text-xs font-body-md focus:outline-none focus:ring-1 focus:ring-[#4a5d36] transition-all text-[#242e1d]"
              />
              <button
                type="submit"
                className="absolute right-1 bg-[#2e3b22] text-white px-3 py-1 rounded-full font-label-caps text-[10px] hover:bg-[#3b482b] transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Action Buttons */}
            <div className="flex gap-2 items-center shrink-0">
              <button
                onClick={() => setShowShareModal(true)}
                className="border border-[#c8c1b0] text-[#242e1d] px-3.5 py-1.5 font-label-caps text-xs hover:bg-[#eae5d9] transition-colors rounded-full cursor-pointer flex items-center gap-1.5 bg-[#f8f6f0] shadow-xs"
              >
                <span className="material-symbols-outlined text-sm">share</span>
                <span className="hidden sm:inline">Share</span>
              </button>
              <button
                onClick={handleSavePlan}
                className="bg-[#2e3b22] text-white px-4 py-1.5 font-label-caps text-xs hover:bg-[#3b482b] transition-colors rounded-full flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span className="material-symbols-outlined text-sm">bookmark</span>
                <span>Save</span>
              </button>
              <div className="h-8 w-8 rounded-full bg-[#f0eee9] overflow-hidden ml-0.5 border border-[#c8c1b0]">
                <img
                  src={USER_PROFILE.avatar}
                  alt={USER_PROFILE.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dual-Panel Editorial Content */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full">
        {/* Left Panel: Itinerary Timeline */}
        <div className="flex-1 px-6 lg:px-12 py-8 border-r border-[#c5c6cc]/20">
          {/* Hero Image Header Bar */}
          <div className="relative h-48 md:h-56 rounded-3xl overflow-hidden mb-8 border border-[#c5c6cc]/30 shadow-lg group">
            <img
              src={safeJournal.mapImage || 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80'}
              alt={safeJournal.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row justify-between sm:items-end gap-3 text-white">
              <div>
                <span className="font-label-caps text-[10px] text-[#fd8867] uppercase tracking-widest font-semibold block mb-1">
                  Curated Itinerary Overview
                </span>
                <h2 className="font-headline-md text-2xl sm:text-3xl text-white">
                  {safeJournal.title}
                </h2>
              </div>

              {/* Weather & Timezone Chips */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-label-caps border border-white/20 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#fd8867]">wb_sunny</span>
                  <span>{safeJournal.weather?.tempC || 22}°C {safeJournal.weather?.condition || 'Sunny'}</span>
                </div>
                <div className="bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-label-caps border border-white/20 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-white">schedule</span>
                  <span>{safeJournal.timeZoneLabel || 'Local Time'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Day Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#c5c6cc]/20 minimal-scrollbar">
            {safeDays.map((day) => {
              const isSelected = selectedDay === day.dayNumber;
              return (
                <button
                  key={day.dayNumber}
                  onClick={() => setSelectedDay(day.dayNumber)}
                  className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs whitespace-nowrap transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-md font-semibold'
                      : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:border-[#050e1c]/40 hover:bg-[#f0eee9]'
                  }`}
                >
                  Day {day.dayNumber}
                </button>
              );
            })}
            <button
              onClick={() => {
                const newDayNum = safeDays.length + 1;
                const newDays = [
                  ...safeDays,
                  { dayNumber: newDayNum, title: `Day ${newDayNum} Exploration` },
                ];
                onUpdateJournal({ ...safeJournal, days: newDays });
                setSelectedDay(newDayNum);
              }}
              className="px-4 py-2.5 rounded-2xl font-label-caps text-xs bg-[#9f4125]/10 text-[#9f4125] border border-[#9f4125]/30 hover:bg-[#9f4125]/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Add Day</span>
            </button>
          </div>

          {/* Current Day Title */}
          <div className="mb-8 flex justify-between items-baseline flex-wrap gap-2">
            <div>
              <span className="font-label-caps text-xs text-[#9f4125] font-semibold tracking-wider block mb-0.5">
                DAY {currentDayInfo.dayNumber} SCHEDULE
              </span>
              <h3 className="font-display-lg text-3xl sm:text-4xl text-[#050e1c]">
                {currentDayInfo.title}
              </h3>
            </div>

            <button
              onClick={() => setShowAddActivityModal(true)}
              className="bg-[#9f4125] text-white px-4 py-2 rounded-full font-label-caps text-xs hover:bg-[#9f4125]/90 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Add Activity</span>
            </button>
          </div>

          {/* Timeline List */}
          <div className="relative pl-2 space-y-8">
            {currentDayItems.length === 0 ? (
              <div className="py-12 px-6 bg-white rounded-3xl border border-dashed border-[#c5c6cc]/50 text-center text-[#44474c]">
                <span className="material-symbols-outlined text-4xl text-[#9f4125] mb-2">event_note</span>
                <p className="font-headline-sm text-lg text-[#050e1c] mb-1">
                  No activities added for Day {selectedDay}
                </p>
                <p className="font-body-md text-xs text-[#75777d] mb-4">
                  Start building your itinerary for this day by adding custom venues, dining, or landmarks.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => {
                      const autoItems: ItineraryItem[] = [
                        {
                          id: `auto-${selectedDay}-1-${Date.now()}`,
                          dayNumber: selectedDay,
                          time: '09:30',
                          title: `${safeJournal.title} Morning Landmark Exploration`,
                          category: 'Sights',
                          description: `Visit iconic historic sites and scenic viewpoints in ${safeJournal.activeLocation || safeJournal.title}.`,
                          location: safeJournal.activeLocation || safeJournal.title,
                          costUSD: 80,
                        },
                        {
                          id: `auto-${selectedDay}-2-${Date.now()}`,
                          dayNumber: selectedDay,
                          time: '13:00',
                          title: 'Artisanal Cafe & Regional Culinary Lunch',
                          category: 'Dining',
                          description: 'Sample local gourmet dishes and traditional tea in a relaxed setting.',
                          location: safeJournal.activeLocation || safeJournal.title,
                          costUSD: 110,
                        },
                        {
                          id: `auto-${selectedDay}-3-${Date.now()}`,
                          dayNumber: selectedDay,
                          time: '18:30',
                          title: 'Sunset Viewpoint & Evening Walk',
                          category: 'Travel',
                          description: 'Stroll illuminated old town corridors during golden hour.',
                          location: safeJournal.activeLocation || safeJournal.title,
                          costUSD: 60,
                        },
                      ];
                      onUpdateJournal({
                        ...safeJournal,
                        items: [...safeItems, ...autoItems],
                      });
                      setSaveToast(`Auto-generated 3 curated activities for Day ${selectedDay}!`);
                      setTimeout(() => setSaveToast(null), 3000);
                    }}
                    className="bg-[#8c431f] text-white px-4 py-2.5 rounded-full font-label-caps text-xs hover:bg-[#3d2314] cursor-pointer shadow-sm flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                    <span>Auto-Suggest Day {selectedDay} Activities</span>
                  </button>
                  <button
                    onClick={() => setShowAddActivityModal(true)}
                    className="bg-[#3d2314] text-white px-5 py-2.5 rounded-full font-label-caps text-xs hover:bg-[#8c431f] cursor-pointer shadow-sm"
                  >
                    + Add Custom Activity
                  </button>
                </div>
              </div>
            ) : (
              currentDayItems.map((item, idx) => {
                const isLast = idx === currentDayItems.length - 1;

                // Category badge styling
                let badgeBg = 'bg-[#d3e9c7] text-[#0f1f0a]'; // Stay
                if (item.category === 'Sights') badgeBg = 'bg-[#ffdbd1] text-[#3b0900]';
                if (item.category === 'Dining') badgeBg = 'bg-[#ffb5a0] text-[#3b0900]';
                if (item.category === 'Travel') badgeBg = 'bg-[#d9e3f7] text-[#121c2b]';

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                    className="flex gap-4 sm:gap-6 relative group"
                  >
                    {/* Vertical Connecting Line */}
                    {!isLast && (
                      <div className="absolute left-[27px] top-10 bottom-[-32px] w-0.5 bg-[#c5c6cc]/30" />
                    )}

                    {/* Time Marker Circle */}
                    <div className="flex flex-col items-center shrink-0 w-14">
                      <span className="font-label-caps text-[11px] text-[#44474c] mb-1.5 font-semibold">
                        {item.time}
                      </span>
                      <div className="w-3.5 h-3.5 rounded-full bg-[#9f4125] z-10 ring-4 ring-[#fbf9f4] shadow-xs" />
                    </div>

                    {/* Activity Item Card */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white border border-[#c5c6cc]/25 p-5 rounded-2xl shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2.5">
                            <span className={`${badgeBg} px-3 py-1 font-label-caps text-[10px] rounded-full font-semibold`}>
                              {item.category}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[#050e1c] bg-[#f5f3ee] px-2.5 py-0.5 rounded-full">
                                {formatCost(item.costUSD)}
                              </span>
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                title="Remove activity"
                                className="text-[#75777d] hover:text-[#9f4125] p-1 rounded transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-lg">delete</span>
                              </button>
                            </div>
                          </div>

                          <h4 className="font-headline-sm text-lg text-[#050e1c] mb-1.5">
                            {item.title}
                          </h4>
                          <p className="font-body-md text-xs text-[#44474c] mb-4 line-clamp-3 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 text-[#44474c] text-xs pt-2 border-t border-[#f0eee9]">
                          <span className="material-symbols-outlined text-sm text-[#9f4125]">location_on</span>
                          <span className="truncate text-[11px]">{item.location}</span>
                        </div>
                      </div>

                      {/* Photo or Editorial Placeholder */}
                      {item.image ? (
                        <div className="aspect-[4/3] md:aspect-auto h-full min-h-[140px] bg-[#f0eee9] rounded-2xl overflow-hidden border border-[#c5c6cc]/20 shadow-xs">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                      ) : (
                        <div className="hidden md:flex aspect-auto h-full min-h-[140px] bg-[#f5f3ee] rounded-2xl border border-dashed border-[#c5c6cc]/40 items-center justify-center text-center p-4 text-[#75777d]">
                          <div>
                            <span className="material-symbols-outlined text-2xl mb-1 text-[#c5c6cc]">
                              camera_alt
                            </span>
                            <p className="text-[10px] font-label-caps uppercase text-[#9f4125]">
                              Editorial Spot
                            </p>
                            <p className="text-[11px] text-[#44474c] mt-0.5">Custom activity event</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Budget Ledger & Route Map */}
        <div className="w-full lg:w-80 bg-[#f5f3ee] p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-[#c5c6cc]/20 shrink-0">
          <div className="sticky top-24 space-y-8">
            <h3 className="font-headline-md text-2xl text-[#050e1c]">Trip Ledger</h3>

            {/* Currency Selector */}
            <div className="bg-white border border-[#c5c6cc]/30 p-4 rounded-2xl shadow-xs flex justify-between items-center">
              <span className="font-label-caps text-xs text-[#44474c] font-semibold">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                className="bg-[#f5f3ee] border border-[#c5c6cc]/30 rounded-lg px-3 py-1 font-body-md text-[#050e1c] font-semibold focus:outline-none focus:ring-1 focus:ring-[#9f4125] cursor-pointer text-xs"
              >
                <option value="USD">USD ($)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>

            {/* Total Budget Card */}
            <div className="bg-white p-6 rounded-3xl border border-[#c5c6cc]/30 shadow-sm">
              <span className="font-label-caps text-[10px] text-[#9f4125] uppercase tracking-widest block mb-1 font-semibold">
                ESTIMATED EXPEDITION TOTAL
              </span>
              <p className="font-display-lg text-4xl text-[#050e1c] mb-6">
                {formatCost(totalCostUSD)}
              </p>

              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-body-md text-[#44474c] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d3e9c7]" /> Stay
                  </span>
                  <span className="font-body-md text-[#050e1c] font-semibold">
                    {formatCost(categoryTotalsUSD.Stay)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="font-body-md text-[#44474c] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffb5a0]" /> Dining
                  </span>
                  <span className="font-body-md text-[#050e1c] font-semibold">
                    {formatCost(categoryTotalsUSD.Dining)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="font-body-md text-[#44474c] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d9e3f7]" /> Travel
                  </span>
                  <span className="font-body-md text-[#050e1c] font-semibold">
                    {formatCost(categoryTotalsUSD.Travel)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="font-body-md text-[#44474c] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffdbd1]" /> Sights
                  </span>
                  <span className="font-body-md text-[#050e1c] font-semibold">
                    {formatCost(categoryTotalsUSD.Sights)}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Functional Map */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="font-label-caps text-xs text-[#9f4125] font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">map</span> Interactive Route Map
                </span>
                <span className="text-[10px] text-[#75777d]">Live Pins & Geocoding</span>
              </div>
              <InteractiveMap
                items={safeJournal.items}
                activeLocation={safeJournal.activeLocation}
                selectedDay={selectedDay}
                className="h-80 rounded-2xl shadow-md border border-[#c5c6cc]/30"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Trip Photo Memory Vault Section */}
      <div className="max-w-7xl mx-auto w-full px-6 lg:px-12 py-8">
        <PhotoMemoryGallery journal={safeJournal} onUpdateJournal={onUpdateJournal} />
      </div>

      {/* Add Activity Modal */}
      {showAddActivityModal && (
        <div className="fixed inset-0 bg-[#050e1c]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#fbf9f4] rounded-3xl border border-[#c5c6cc]/30 w-full max-w-lg p-6 lg:p-8 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="font-label-caps text-xs text-[#9f4125] font-semibold tracking-wider">
                  DAY {selectedDay} ITINERARY
                </span>
                <h3 className="font-headline-sm text-2xl text-[#050e1c]">Add New Activity</h3>
              </div>
              <button
                onClick={() => setShowAddActivityModal(false)}
                className="text-[#44474c] hover:text-[#050e1c] p-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddActivity} className="space-y-4">
              <div>
                <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fushimi Inari Sunset Walk"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CategoryType)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50 cursor-pointer"
                  >
                    <option value="Stay">Stay</option>
                    <option value="Dining">Dining</option>
                    <option value="Travel">Travel</option>
                    <option value="Sights">Sights</option>
                  </select>
                </div>

                <div>
                  <label className="block font-label-caps text-xs text-[#44474c] mb-1">Time</label>
                  <input
                    type="text"
                    placeholder="16:30"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fushimi, Kyoto"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                  />
                </div>

                <div>
                  <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                    Cost (USD $)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="200"
                    value={newCostUSD}
                    onChange={(e) => setNewCostUSD(Number(e.target.value))}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                  Image URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                />
              </div>

              <div>
                <label className="block font-label-caps text-xs text-[#44474c] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Details about this activity..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(false)}
                  className="px-5 py-2.5 border border-[#c5c6cc]/60 rounded-full font-label-caps text-xs text-[#44474c] hover:bg-[#f0eee9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#050e1c] text-white rounded-full font-label-caps text-xs hover:bg-[#9f4125] cursor-pointer shadow-md"
                >
                  Save Activity
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-[#050e1c]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#fbf9f4] rounded-3xl border border-[#c5c6cc]/30 w-full max-w-md p-6 lg:p-8 shadow-2xl text-center"
          >
            <div className="w-12 h-12 rounded-full bg-[#9f4125]/10 text-[#9f4125] mx-auto mb-3 flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">share</span>
            </div>
            <h3 className="font-headline-sm text-2xl text-[#050e1c] mb-2">Share Travel Journal</h3>
            <p className="font-body-md text-xs text-[#44474c] mb-6 leading-relaxed">
              Anyone with this editorial link can view and download your curated trip itinerary for "{safeJournal.title}".
            </p>

            <div className="bg-white border border-[#c5c6cc]/40 rounded-xl p-3 flex items-center justify-between mb-6 text-left shadow-xs">
              <span className="text-xs font-mono text-[#050e1c] truncate mr-2">
                https://tripnest.app/journal/{safeJournal.id}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(`https://tripnest.app/journal/${safeJournal.id}`);
                  setSaveToast('Share link copied to clipboard!');
                  setShowShareModal(false);
                  setTimeout(() => setSaveToast(null), 3000);
                }}
                className="bg-[#050e1c] text-white px-3.5 py-1.5 rounded-full font-label-caps text-[11px] hover:bg-[#9f4125] cursor-pointer shadow-xs whitespace-nowrap"
              >
                Copy
              </button>
            </div>

            <button
              onClick={() => setShowShareModal(false)}
              className="w-full py-2.5 border border-[#c5c6cc]/60 rounded-full font-label-caps text-xs text-[#44474c] hover:bg-[#f0eee9] cursor-pointer"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};
