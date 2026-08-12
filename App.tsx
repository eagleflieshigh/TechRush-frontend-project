import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TabType, CurrencyType, TripJournal, CuratedEscape, VibeTheme } from './types';
import { INITIAL_JOURNAL, CURATED_ESCAPES } from './data/mockData';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { PlanView } from './components/PlanView';
import { ActiveTripView } from './components/ActiveTripView';
import { DiscoverView } from './components/DiscoverView';
import { JournalView } from './components/JournalView';
import { WanderWallView } from './components/WanderWallView';
import { CommunityView } from './components/CommunityView';
import { AiChatbot } from './components/AiChatbot';
import { VibeBackground } from './components/VibeBackground';
import { TakeoffIntro } from './components/TakeoffIntro';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('discover');
  const [isTakeoffIntroOpen, setIsTakeoffIntroOpen] = useState<boolean>(true);
  const [currency, setCurrency] = useState<CurrencyType>('USD');
  const [journal, setJournal] = useState<TripJournal>(INITIAL_JOURNAL);
  const [currentVibe, setCurrentVibe] = useState<VibeTheme>('zen');
  const [isNewJournalOpen, setIsNewJournalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Switch active expedition to any curated escape
  const handleSelectEscapeAsActiveJournal = (escape: CuratedEscape) => {
    if (escape.fullJournalData) {
      setJournal({
        ...INITIAL_JOURNAL,
        ...escape.fullJournalData,
        id: escape.id + '-journal',
        title: escape.title + ' Expedition',
      } as TripJournal);
    } else {
      handleSaveEscapeToPlanner(escape, true);
    }
    setActiveTab('plan');
    setToastMessage(`Loaded "${escape.title}" as active expedition!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Search destination and either load matching escape or generate new AI itinerary
  const handleSearchDestination = async (destinationName: string) => {
    const q = destinationName.trim().toLowerCase();
    if (!q) return;

    // Check if query matches any existing curated escapes
    const matchedEscape = CURATED_ESCAPES.find(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
    );

    if (matchedEscape) {
      handleSelectEscapeAsActiveJournal(matchedEscape);
      return;
    }

    // Otherwise generate custom itinerary via backend AI API
    setToastMessage(`Generating custom expedition for "${destinationName}"...`);
    try {
      const res = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination: destinationName }),
      });
      const data = await res.json();
      if (data.itinerary) {
        setJournal({
          ...INITIAL_JOURNAL,
          ...data.itinerary,
          id: 'custom-' + Date.now(),
        });
        setActiveTab('plan');
        setToastMessage(`Generated expedition for "${destinationName}"!`);
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch (err) {
      console.error('Failed to generate custom destination:', err);
      // Fallback
      setJournal({
        ...INITIAL_JOURNAL,
        id: 'fallback-' + Date.now(),
        title: `${destinationName} Expedition`,
        activeLocation: destinationName,
      });
      setActiveTab('plan');
    }
  };

  // Save curated escape to Planner items
  const handleSaveEscapeToPlanner = (escape: CuratedEscape, switchTab: boolean = true) => {
    if (escape.fullJournalData) {
      setJournal({
        ...INITIAL_JOURNAL,
        ...escape.fullJournalData,
        id: escape.id + '-journal',
      } as TripJournal);
    } else {
      const newJournal: TripJournal = {
        id: escape.id + '-journal',
        title: `${escape.title} Expedition`,
        dates: '7 Days Curated Escape',
        currentDay: 1,
        activeLocation: escape.location,
        mapImage: escape.image,
        routeMapImage: escape.mapThumb,
        weather: {
          tempC: 25,
          condition: 'Sunny & Coastal Breeze',
        },
        timeZoneOffsetHours: 8,
        timeZoneLabel: `${escape.title} Local Time`,
        days: [
          { dayNumber: 1, title: 'Arrival & Sanctuary Check-In' },
          { dayNumber: 2, title: 'Cultural Heritage & Exploration' },
          { dayNumber: 3, title: 'Scenic Panoramas & Sunset Walk' },
        ],
        items: [
          {
            id: 'esc-1',
            dayNumber: 1,
            time: '14:00',
            title: `${escape.title} Villa Check-in`,
            category: 'Stay',
            description: escape.description,
            location: escape.location,
            costUSD: 1100,
            image: escape.image,
          },
          {
            id: 'esc-2',
            dayNumber: 1,
            time: '18:00',
            title: 'Sunset Dining & Local Cocktails',
            category: 'Dining',
            description: 'Curated regional tasting menu.',
            location: escape.location,
            costUSD: 350,
          },
          {
            id: 'esc-3',
            dayNumber: 2,
            time: '09:00',
            title: `${escape.title} Heritage & Landmarks Tour`,
            category: 'Sights',
            description: 'Guided morning exploration of preserved architectural monuments.',
            location: escape.location,
            costUSD: 180,
            image: escape.mapThumb,
          },
          {
            id: 'esc-4',
            dayNumber: 2,
            time: '13:00',
            title: 'Artisan Market & Local Cuisine Tasting',
            category: 'Dining',
            description: 'Sample organic regional specialties and meet master craftsmen.',
            location: escape.location,
            costUSD: 120,
          },
          {
            id: 'esc-5',
            dayNumber: 2,
            time: '17:30',
            title: 'Scenic Panorama Sunset Viewpoint',
            category: 'Sights',
            description: 'Golden hour photography and tea tasting.',
            location: escape.location,
            costUSD: 80,
          },
          {
            id: 'esc-6',
            dayNumber: 3,
            time: '09:30',
            title: 'Nature Trail & Coastal Excursion',
            category: 'Travel',
            description: 'Morning trail hike along scenic natural reserves.',
            location: escape.location,
            costUSD: 90,
          },
          {
            id: 'esc-7',
            dayNumber: 3,
            time: '14:00',
            title: 'Local Culture & Museum Immersion',
            category: 'Sights',
            description: 'Interactive gallery visit and historical workshop.',
            location: escape.location,
            costUSD: 110,
          },
          {
            id: 'esc-8',
            dayNumber: 3,
            time: '19:00',
            title: 'Farewell Gala Dinner',
            category: 'Dining',
            description: 'Multi-course chef celebration dinner.',
            location: escape.location,
            costUSD: 280,
          },
        ],
        objectives: [
          {
            id: 'esc-obj-1',
            title: 'Explore Old Quarter Markets',
            description: 'Document artisan crafts and local spices.',
            tag: 'Cultural',
            xp: 75,
            completed: false,
          },
        ],
      };
      setJournal(newJournal);
    }
    if (switchTab) {
      setActiveTab('plan');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f1ea] text-[#1a2638] paper-texture selection:bg-[#2563eb]/20 relative w-full max-w-full overflow-x-hidden">
      {/* Ambient Video Background */}
      <VibeBackground currentVibe={currentVibe} onChangeVibe={setCurrentVibe} />

      {/* Global Toast Notification */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          className="fixed top-6 right-6 z-50 bg-[#0f172a] text-[#f4f1ea] px-6 py-3.5 rounded-2xl shadow-2xl font-body-md text-sm flex items-center gap-3 border border-[#2563eb]/40"
        >
          <span className="material-symbols-outlined text-[#60a5fa]">auto_awesome</span>
          <span>{toastMessage}</span>
        </motion.div>
      )}

      {/* Fullscreen Airplane Takeoff Opening Intro */}
      <TakeoffIntro
        isOpen={isTakeoffIntroOpen}
        onClose={() => setIsTakeoffIntroOpen(false)}
        onComplete={() => {
          setActiveTab('discover');
        }}
      />

      {/* Website Top Header Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        journalTitle={journal.title}
        activeLocation={journal.activeLocation || 'Goa, India'}
        weatherTempC={journal.weather?.tempC || 25}
        onTriggerTakeoff={() => setIsTakeoffIntroOpen(true)}
      />

      {/* Main View Full-Width Display */}
      <main className="flex-1 relative z-10 w-full max-w-full min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {activeTab === 'plan' && (
              <PlanView
                journal={journal}
                currency={currency}
                setCurrency={setCurrency}
                onUpdateJournal={setJournal}
                onSearchDestination={handleSearchDestination}
              />
            )}

            {activeTab === 'active' && (
              <ActiveTripView journal={journal} onUpdateJournal={setJournal} />
            )}

            {activeTab === 'discover' && (
              <DiscoverView
                onSaveToPlanner={handleSaveEscapeToPlanner}
                onNewJournalClick={() => {}}
                onSelectEscapeAsActiveJournal={handleSelectEscapeAsActiveJournal}
                onGenerateCustomDestination={handleSearchDestination}
                onTriggerTakeoff={() => setIsTakeoffIntroOpen(true)}
              />
            )}

            {activeTab === 'journal' && (
              <JournalView
                journal={journal}
                onUpdateJournal={setJournal}
              />
            )}

            {activeTab === 'wanderwall' && (
              <WanderWallView
                journal={journal}
                onUpdateJournal={setJournal}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'community' && (
              <CommunityView
                journal={journal}
                onNavigateTab={setActiveTab}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Website Footer */}
      <Footer
        setActiveTab={setActiveTab}
        journalTitle={journal.title}
        activeLocation={journal.activeLocation || 'Goa, India'}
      />

      {/* Always Accessible AI Chatbot Concierge */}
      <AiChatbot
        journal={journal}
        onUpdateJournal={setJournal}
        currency={currency}
        setCurrency={setCurrency}
      />
    </div>
  );
}
