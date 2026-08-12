import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TripJournal, TripMemoryPhoto } from '../types';
import { USER_PROFILE } from '../data/mockData';
import { TypewriterHeading } from './TypewriterHeading';

interface JournalViewProps {
  journal: TripJournal;
  onUpdateJournal: (updated: TripJournal) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({ journal, onUpdateJournal }) => {
  const [selectedDayFilter, setSelectedDayFilter] = useState<number | 'all'>('all');
  const [showAddEntryModal, setShowAddEntryModal] = useState<boolean>(false);

  // New Entry Form State
  const [newCaption, setNewCaption] = useState<string>('');
  const [newLocation, setNewLocation] = useState<string>(journal.activeLocation || '');
  const [newDayNum, setNewDayNum] = useState<number>(journal.currentDay || 1);
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('');
  const [selectedMood, setSelectedMood] = useState<string>('✨ Wonder');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const memories = journal.memories || [];

  const filteredMemories = memories.filter((m) =>
    selectedDayFilter === 'all' ? true : m.dayNumber === selectedDayFilter
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setNewPhotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaption.trim()) return;

    const newMemory: TripMemoryPhoto = {
      id: `mem-${Date.now()}`,
      url: newPhotoUrl || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
      caption: `${selectedMood} • ${newCaption}`,
      dateAdded: new Date().toISOString().split('T')[0],
      location: newLocation || journal.activeLocation || 'Expedition Waypoint',
      dayNumber: Number(newDayNum),
      isFavorite: false,
    };

    const updatedMemories = [newMemory, ...memories];
    onUpdateJournal({
      ...journal,
      memories: updatedMemories,
    });

    // Reset Form
    setNewCaption('');
    setNewPhotoUrl('');
    setShowAddEntryModal(false);
  };

  const toggleFavorite = (id: string) => {
    const updated = memories.map((m) =>
      m.id === id ? { ...m, isFavorite: !m.isFavorite } : m
    );
    onUpdateJournal({ ...journal, memories: updated });
  };

  const deleteEntry = (id: string) => {
    const updated = memories.filter((m) => m.id !== id);
    onUpdateJournal({ ...journal, memories: updated });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f4f1ea] text-[#242e1d] paper-texture pb-24 md:pb-12">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-[#f4f1ea]/95 backdrop-blur-md border-b border-[#c8c1b0]/50 px-6 lg:px-12 py-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-10 h-10 rounded-2xl bg-[#2e3b22] text-white flex items-center justify-center shadow-md shrink-0"
            >
              <span className="material-symbols-outlined text-xl text-[#a3b18a]">
                menu_book
              </span>
            </motion.div>
            <div>
              <TypewriterHeading text="Trip Journal" className="font-headline-sm text-2xl text-[#242e1d]" />
              <p className="font-label-caps text-[10px] text-[#4a5d36] font-semibold tracking-widest uppercase">
                {journal.title} • Personal Travel Logs
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddEntryModal(true)}
            className="bg-[#2e3b22] hover:bg-[#3b482b] text-white px-4 py-2.5 rounded-2xl font-label-caps text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">edit_note</span>
            <span>New Journal Entry</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-6 lg:px-12 py-8 space-y-8">
        {/* Banner */}
        <div className="bg-[#f8f6f0] rounded-3xl p-6 md:p-8 border border-[#c8c1b0] shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1 max-w-2xl">
            <span className="bg-[#4a5d36]/15 text-[#3b482b] text-[10px] font-label-caps px-3 py-1 rounded-full uppercase tracking-widest font-bold inline-block border border-[#4a5d36]/30">
              📖 Personal Travel Diary
            </span>
            <h2 className="font-headline-md text-2xl text-[#242e1d]">
              {journal.title}
            </h2>
            <p className="font-body-md text-xs text-[#5a6b47]">
              Record your daily thoughts, capture field reflections, and preserve unforgettable moments from your journey.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-[#eae5d9] px-4 py-3 rounded-2xl border border-[#c8c1b0] text-center">
              <span className="text-[10px] font-label-caps text-[#5a6b47] block uppercase font-bold">
                Total Entries
              </span>
              <span className="font-headline-sm text-xl text-[#242e1d]">
                {memories.length}
              </span>
            </div>
            <div className="bg-[#eae5d9] px-4 py-3 rounded-2xl border border-[#c8c1b0] text-center">
              <span className="text-[10px] font-label-caps text-[#5a6b47] block uppercase font-bold">
                Starred
              </span>
              <span className="font-headline-sm text-xl text-[#4a5d36]">
                {memories.filter((m) => m.isFavorite).length}
              </span>
            </div>
          </div>
        </div>

        {/* Day Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 minimal-scrollbar">
          <button
            onClick={() => setSelectedDayFilter('all')}
            className={`px-4 py-2 rounded-xl font-label-caps text-xs transition-all cursor-pointer border ${
              selectedDayFilter === 'all'
                ? 'bg-[#2e3b22] text-white border-[#2e3b22] shadow-sm'
                : 'bg-[#f8f6f0] text-[#3b482b] border-[#c8c1b0] hover:bg-[#eae5d9]'
            }`}
          >
            All Days ({memories.length})
          </button>

          {journal.days.map((day) => {
            const count = memories.filter((m) => m.dayNumber === day.dayNumber).length;
            return (
              <button
                key={day.dayNumber}
                onClick={() => setSelectedDayFilter(day.dayNumber)}
                className={`px-4 py-2 rounded-xl font-label-caps text-xs transition-all cursor-pointer whitespace-nowrap border ${
                  selectedDayFilter === day.dayNumber
                    ? 'bg-[#2e3b22] text-white border-[#2e3b22] shadow-sm'
                    : 'bg-[#f8f6f0] text-[#3b482b] border-[#c8c1b0] hover:bg-[#eae5d9]'
                }`}
              >
                Day {day.dayNumber} ({count})
              </button>
            );
          })}
        </div>

        {/* Entries Grid / Feed */}
        {filteredMemories.length === 0 ? (
          <div className="bg-[#f8f6f0] rounded-3xl p-12 text-center border border-[#c8c1b0] space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#eae5d9] text-[#4a5d36] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">edit_note</span>
            </div>
            <h3 className="font-headline-sm text-xl text-[#242e1d]">
              No Journal Entries Yet
            </h3>
            <p className="font-body-md text-xs text-[#5a6b47] max-w-md mx-auto">
              Click "New Journal Entry" above to record your first reflection, photo memory, or field note for this trip.
            </p>
            <button
              onClick={() => setShowAddEntryModal(true)}
              className="bg-[#2e3b22] text-white px-5 py-2.5 rounded-2xl font-label-caps text-xs font-bold hover:bg-[#3b482b] transition-all cursor-pointer shadow-md inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Write First Entry</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMemories.map((m, idx) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-5 border border-[#c5c6cc]/30 shadow-lg hover:shadow-2xl transition-all space-y-3 relative group flex flex-col justify-between"
              >
                <div>
                  {/* Image Header */}
                  {m.url && (
                    <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-black/5 mb-3 border border-black/5">
                      <img
                        src={m.url}
                        alt="Journal photo"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        onClick={() => toggleFavorite(m.id)}
                        className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-md transition-transform active:scale-90 cursor-pointer ${
                          m.isFavorite
                            ? 'bg-[#9f4125] text-white'
                            : 'bg-white/80 text-[#75777d] hover:text-[#9f4125]'
                        }`}
                      >
                        ♥
                      </button>
                      <span className="absolute bottom-2 left-2 bg-[#050e1c]/80 text-white font-label-caps text-[9px] px-2.5 py-0.5 rounded-full backdrop-blur-md">
                        Day {m.dayNumber}
                      </span>
                    </div>
                  )}

                  {/* Body Text */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-label-caps text-[#75777d]">
                      <span className="font-bold text-[#9f4125]">{m.location}</span>
                      <span>{m.dateAdded}</span>
                    </div>
                    <p className="font-body-md text-sm text-[#050e1c] leading-relaxed pt-1">
                      {m.caption}
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-[#c5c6cc]/20 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-label-caps text-[#75777d]">
                    By {USER_PROFILE.name}
                  </span>
                  <button
                    onClick={() => deleteEntry(m.id)}
                    className="text-[10px] font-label-caps text-[#9f4125] hover:underline cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Delete Entry
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Write Entry Modal */}
      <AnimatePresence>
        {showAddEntryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#f2ebe1] border border-[#c5c6cc]/40 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 relative"
            >
              <div className="flex items-center justify-between border-b border-[#c5c6cc]/30 pb-3">
                <div className="flex items-center gap-2 text-[#050e1c]">
                  <span className="material-symbols-outlined text-xl text-[#9f4125]">edit_note</span>
                  <h3 className="font-headline-sm text-xl">New Journal Entry</h3>
                </div>
                <button
                  onClick={() => setShowAddEntryModal(false)}
                  className="w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateEntry} className="space-y-4">
                {/* Day Selection */}
                <div>
                  <label className="text-[10px] font-label-caps text-[#050e1c] font-bold uppercase block mb-1">
                    Select Expedition Day
                  </label>
                  <select
                    value={newDayNum}
                    onChange={(e) => setNewDayNum(Number(e.target.value))}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl px-3 py-2 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]"
                  >
                    {journal.days.map((d) => (
                      <option key={d.dayNumber} value={d.dayNumber}>
                        Day {d.dayNumber}: {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mood Tag */}
                <div>
                  <label className="text-[10px] font-label-caps text-[#050e1c] font-bold uppercase block mb-1">
                    Vibe / Mood Tag
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['✨ Wonder', '🌸 Peaceful', '⛰️ Adventurous', '🍜 Culinary Bliss', '📸 Serendipity'].map((mood) => (
                      <button
                        type="button"
                        key={mood}
                        onClick={() => setSelectedMood(mood)}
                        className={`px-3 py-1 rounded-full text-xs font-label-caps cursor-pointer transition-all border ${
                          selectedMood === mood
                            ? 'bg-[#050e1c] text-white border-[#050e1c]'
                            : 'bg-white text-[#44474c] border-[#c5c6cc]/30'
                        }`}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Caption / Note */}
                <div>
                  <label className="text-[10px] font-label-caps text-[#050e1c] font-bold uppercase block mb-1">
                    Reflection Note
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="What did you feel, see, or discover at this waypoint?"
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="text-[10px] font-label-caps text-[#050e1c] font-bold uppercase block mb-1">
                    Waypoint Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Arashiyama Bamboo Grove"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl px-3 py-2 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]"
                  />
                </div>

                {/* Optional Photo Attachment */}
                <div>
                  <label className="text-[10px] font-label-caps text-[#050e1c] font-bold uppercase block mb-1">
                    Photo Attachment (Optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-white border border-[#c5c6cc]/40 font-label-caps text-xs text-[#050e1c] hover:bg-[#fbf9f4] cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-base">add_a_photo</span>
                      <span>{newPhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {newPhotoUrl && (
                      <span className="text-[10px] font-label-caps text-[#1f6f63] font-bold">
                        ✓ Photo attached
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddEntryModal(false)}
                    className="px-4 py-2 rounded-xl font-label-caps text-xs text-[#75777d] hover:text-[#050e1c] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#050e1c] text-white rounded-xl font-label-caps text-xs hover:bg-[#9f4125] transition-colors cursor-pointer shadow-md"
                  >
                    Save Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
