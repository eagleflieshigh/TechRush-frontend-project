import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ActivityCategory,
  ActivityDifficulty,
  CommunityActivity,
} from '../types';
import { USER_PROFILE } from '../data/mockData';

interface ActivityDiscoverySectionProps {
  activities: CommunityActivity[];
  onJoinToggle: (activityId: string) => void;
  onCreateActivity: (
    newActivity: Omit<CommunityActivity, 'id' | 'joinedCount' | 'isJoined' | 'participants'>
  ) => void;
  selectedDestinationName?: string;
  onClearDestinationFilter?: () => void;
}

const CATEGORIES: { label: ActivityCategory; icon: string; color: string }[] = [
  { label: 'Trekking', icon: 'hiking', color: 'bg-emerald-800 text-emerald-100 border-emerald-600' },
  { label: 'Cycling', icon: 'directions_bike', color: 'bg-teal-800 text-teal-100 border-teal-600' },
  { label: 'Sports', icon: 'sports_volleyball', color: 'bg-amber-800 text-amber-100 border-amber-600' },
  { label: 'Volunteering', icon: 'volunteer_activism', color: 'bg-green-800 text-green-100 border-green-600' },
  { label: 'Photography walks', icon: 'photo_camera', color: 'bg-purple-800 text-purple-100 border-purple-600' },
  { label: 'Outdoor activities', icon: 'camping', color: 'bg-stone-800 text-stone-100 border-stone-600' },
];

const DIFFICULTY_COLORS: Record<ActivityDifficulty, string> = {
  Easy: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Moderate: 'bg-amber-100 text-amber-800 border-amber-300',
  Challenging: 'bg-orange-100 text-orange-800 border-orange-300',
  Hard: 'bg-rose-100 text-rose-800 border-rose-300',
  'All Levels': 'bg-sky-100 text-sky-800 border-sky-300',
};

export const ActivityDiscoverySection: React.FC<ActivityDiscoverySectionProps> = ({
  activities,
  onJoinToggle,
  onCreateActivity,
  selectedDestinationName,
  onClearDestinationFilter,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  // Form State for New Activity
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<ActivityCategory>('Trekking');
  const [newLocation, setNewLocation] = useState<string>(selectedDestinationName || 'Goa, India');
  const [newDate, setNewDate] = useState<string>('Aug 20, 2026');
  const [newTime, setNewTime] = useState<string>('08:00 AM');
  const [newMaxParticipants, setNewMaxParticipants] = useState<number>(10);
  const [newDifficulty, setNewDifficulty] = useState<ActivityDifficulty>('Moderate');
  const [newDescription, setNewDescription] = useState<string>('');
  const [newMeetingPoint, setNewMeetingPoint] = useState<string>('');

  const joinedActivitiesCount = activities.filter((a) => a.isJoined).length;

  // Filter activities logic
  const filteredActivities = activities.filter((act) => {
    // Destination filter if passed
    if (selectedDestinationName) {
      const matchDest = act.location.toLowerCase().includes(selectedDestinationName.toLowerCase()) ||
                        act.title.toLowerCase().includes(selectedDestinationName.toLowerCase());
      if (!matchDest) return false;
    }

    // Category filter
    if (selectedCategory === 'My Activities') {
      if (!act.isJoined) return false;
    } else if (selectedCategory !== 'All') {
      if (act.category !== selectedCategory) return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchQuery =
        act.title.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q) ||
        act.organizerName.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q);
      if (!matchQuery) return false;
    }

    return true;
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) return;

    onCreateActivity({
      title: newTitle.trim(),
      category: newCategory,
      location: newLocation.trim(),
      date: newDate,
      time: newTime,
      maxParticipants: Math.max(2, Number(newMaxParticipants) || 10),
      difficulty: newDifficulty,
      description: newDescription.trim() || 'Join fellow travelers for a guided outdoor activity.',
      organizerName: USER_PROFILE.name,
      organizerAvatar: USER_PROFILE.avatar,
      organizerRole: 'Activity Host',
      meetingPoint: newMeetingPoint.trim() || newLocation.trim(),
    });

    // Reset Form
    setNewTitle('');
    setNewDescription('');
    setNewMeetingPoint('');
    setIsCreateModalOpen(false);
    setSelectedCategory('My Activities');
  };

  return (
    <div className="space-y-6">
      {/* Create Activity Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#f8f6f0] rounded-3xl p-6 md:p-8 max-w-xl w-full border border-[#c8c1b0] shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto minimal-scrollbar"
            >
              <div className="flex items-center justify-between border-b border-[#c8c1b0]/50 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-2xl bg-[#2e3b22] text-white flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined text-lg">event_available</span>
                  </span>
                  <div>
                    <h3 className="font-headline-sm text-xl text-[#242e1d] font-bold">
                      Host a Community Activity
                    </h3>
                    <p className="text-[11px] font-body-md text-[#5c6f44]">
                      Gather locals and travelers for a trek, photo walk, cycle ride or meetup
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#eae5d9] hover:bg-[#d8d2c3] flex items-center justify-center font-bold text-xs text-[#242e1d] cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-body-md">
                <div>
                  <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                    Activity Title / Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sunrise Ridge Trek & Coffee, Fontainhas Photo Walk..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                      Activity Category *
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as ActivityCategory)}
                      className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.label} value={cat.label}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                      Difficulty Level
                    </label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value as ActivityDifficulty)}
                      className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                    >
                      <option value="Easy">Easy (Relaxed pace)</option>
                      <option value="Moderate">Moderate (Mild fitness)</option>
                      <option value="Challenging">Challenging (Active outdoor)</option>
                      <option value="Hard">Hard (Experienced)</option>
                      <option value="All Levels">All Levels (Everyone welcome)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                    Location / Region *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., South Goa, Arashiyama Kyoto, Shinjuku Tokyo..."
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                      Date
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Aug 20, 2026"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                    />
                  </div>

                  <div>
                    <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                      Time
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 08:00 AM"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                    />
                  </div>

                  <div>
                    <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                      Max Participants
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={50}
                      value={newMaxParticipants}
                      onChange={(e) => setNewMaxParticipants(Number(e.target.value))}
                      className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                    Exact Meeting Point / Landmark
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Near Main Gate Fountain, Lifeguard Tower 2, Coffee shop..."
                    value={newMeetingPoint}
                    onChange={(e) => setNewMeetingPoint(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                  />
                </div>

                <div>
                  <label className="font-label-caps text-[11px] font-bold text-[#242e1d] block mb-1">
                    Activity Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe what participants will do, what gear/shoes to bring, and what makes this activity special..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#c8c1b0]/40">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#c8c1b0] font-label-caps text-xs text-[#242e1d] hover:bg-[#eae5d9] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#2e3b22] hover:bg-[#3d4d2f] text-white font-label-caps text-xs font-bold transition-colors cursor-pointer shadow-md flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">add_circle</span>
                    <span>Publish Activity</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Banner & Main Action Row */}
      <div className="bg-gradient-to-r from-[#24301a] via-[#354625] to-[#24301a] text-[#f4f1ea] rounded-3xl p-6 md:p-8 border border-[#5c6f44]/40 shadow-xl space-y-4 relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-[#5c6f44] text-white text-[10px] font-label-caps px-3 py-1 rounded-full uppercase tracking-wider font-bold shadow-xs">
                🤝 Community Meetups & Experiences
              </span>
              {selectedDestinationName && (
                <span className="bg-white/15 text-white border border-white/20 text-[10px] font-label-caps px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span>Filtered for {selectedDestinationName}</span>
                  {onClearDestinationFilter && (
                    <button
                      onClick={onClearDestinationFilter}
                      className="hover:text-[#fd8867] ml-1 font-bold"
                    >
                      ✕
                    </button>
                  )}
                </span>
              )}
            </div>

            <h2 className="font-headline-md text-2xl md:text-3xl text-white font-extrabold">
              Join an Activity with Locals & Travelers
            </h2>

            <p className="font-body-md text-xs sm:text-sm text-white/85 leading-relaxed">
              Find upcoming outdoor treks, photo walks, cycling groups, beach sports, and volunteering projects. Meet fellow explorers in real life and share authentic journeys.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCreateModalOpen(true)}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#a3b18a] to-[#889c6d] text-[#1b2513] font-label-caps text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg hover:brightness-110 transition-all flex items-center gap-2 shrink-0 self-stretch md:self-auto justify-center"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            <span>Create an Activity</span>
          </motion.button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-[#c8c1b0]/60 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-[#5c6f44] text-lg">
              search
            </span>
            <input
              type="text"
              placeholder="Search activities by title, location, or host..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f8f6f0] border border-[#c8c1b0]/60 rounded-2xl pl-10 pr-4 py-2 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50 text-[#242e1d]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-2.5 text-xs text-[#5c6f44] hover:text-[#242e1d]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-2 text-xs font-label-caps text-[#5c6f44] shrink-0">
            <span className="bg-[#f8f6f0] border border-[#c8c1b0]/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#4a5d36] animate-pulse" />
              <span>{filteredActivities.length} Activities Found</span>
            </span>
            {joinedActivitiesCount > 0 && (
              <span className="bg-[#4a5d36] text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1">
                <span>✓ {joinedActivitiesCount} Joined</span>
              </span>
            )}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto minimal-scrollbar pb-1 pt-1">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl text-xs font-label-caps transition-all cursor-pointer border shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'All'
                ? 'bg-[#2e3b22] text-white border-[#2e3b22] font-bold shadow-xs'
                : 'bg-[#f8f6f0] text-[#242e1d] border-[#c8c1b0]/60 hover:bg-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">explore</span>
            <span>All Activities ({activities.length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('My Activities')}
            className={`px-4 py-2 rounded-xl text-xs font-label-caps transition-all cursor-pointer border shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'My Activities'
                ? 'bg-[#2e3b22] text-white border-[#2e3b22] font-bold shadow-xs'
                : 'bg-[#f8f6f0] text-[#242e1d] border-[#c8c1b0]/60 hover:bg-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">verified</span>
            <span>My Activities</span>
            {joinedActivitiesCount > 0 && (
              <span className="bg-[#a3b18a] text-[#1b2513] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                {joinedActivitiesCount}
              </span>
            )}
          </button>

          <div className="h-5 w-px bg-[#c8c1b0]/60 shrink-0 mx-1" />

          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => setSelectedCategory(cat.label)}
                className={`px-3.5 py-2 rounded-xl text-xs font-label-caps transition-all cursor-pointer border shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#2e3b22] text-white border-[#2e3b22] font-bold shadow-xs'
                    : 'bg-[#f8f6f0] text-[#242e1d] border-[#c8c1b0]/60 hover:bg-white'
                }`}
              >
                <span className="material-symbols-outlined text-base">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Activities Grid */}
      {filteredActivities.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-dashed border-[#c8c1b0] text-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-[#5c6f44]">event_busy</span>
          <h3 className="font-headline-sm text-xl text-[#242e1d]">
            {selectedCategory === 'My Activities'
              ? "You haven't joined any activities yet"
              : `No activities found in ${selectedCategory}`}
          </h3>
          <p className="font-body-md text-xs text-[#5c6f44] max-w-md mx-auto">
            {selectedCategory === 'My Activities'
              ? 'Browse the categories above to find outdoor treks, cycling tours, or photography walks and click "Join Activity"!'
              : 'Be the first to host an activity in this category! Click below to schedule a meetup.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            {selectedCategory === 'My Activities' ? (
              <button
                onClick={() => setSelectedCategory('All')}
                className="px-5 py-2.5 rounded-xl bg-[#2e3b22] text-white font-label-caps text-xs font-bold hover:bg-[#3d4d2f] cursor-pointer"
              >
                Browse All Activities
              </button>
            ) : (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#2e3b22] text-white font-label-caps text-xs font-bold hover:bg-[#3d4d2f] cursor-pointer"
              >
                Create an Activity
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.map((act) => {
            const categoryMeta = CATEGORIES.find((c) => c.label === act.category) || CATEGORIES[0];
            const isFull = act.joinedCount >= act.maxParticipants && !act.isJoined;
            const spotsRemaining = Math.max(0, act.maxParticipants - act.joinedCount);

            return (
              <motion.div
                key={act.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`bg-white rounded-3xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative ${
                  act.isJoined
                    ? 'border-[#4a5d36] ring-2 ring-[#4a5d36]/20 bg-[#fbf9f4]'
                    : 'border-[#c8c1b0]/60 hover:border-[#4a5d36]'
                }`}
              >
                <div className="space-y-3">
                  {/* Category & Difficulty Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-label-caps font-bold px-2.5 py-1 rounded-full border flex items-center gap-1 ${categoryMeta.color}`}
                    >
                      <span className="material-symbols-outlined text-xs">
                        {categoryMeta.icon}
                      </span>
                      <span>{act.category}</span>
                    </span>

                    {act.difficulty && (
                      <span
                        className={`text-[10px] font-label-caps font-semibold px-2.5 py-0.5 rounded-full border ${
                          DIFFICULTY_COLORS[act.difficulty] || DIFFICULTY_COLORS['All Levels']
                        }`}
                      >
                        {act.difficulty}
                      </span>
                    )}
                  </div>

                  {/* Activity Title */}
                  <h3 className="font-headline-sm text-lg text-[#242e1d] font-bold leading-tight">
                    {act.title}
                  </h3>

                  {/* Host Info */}
                  <div className="flex items-center gap-2.5 bg-[#f8f6f0] p-2.5 rounded-2xl border border-[#c8c1b0]/40">
                    <img
                      src={act.organizerAvatar}
                      alt={act.organizerName}
                      className="w-8 h-8 rounded-full object-cover border border-[#c8c1b0]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-headline-sm text-xs font-bold text-[#242e1d] truncate">
                          {act.organizerName}
                        </span>
                        {act.organizerRole && (
                          <span className="bg-[#2e3b22]/10 text-[#2e3b22] text-[9px] font-label-caps font-bold px-1.5 py-0.2 rounded-full shrink-0">
                            {act.organizerRole}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#5c6f44] block">Activity Host</span>
                    </div>
                  </div>

                  {/* Location & Schedule Info */}
                  <div className="space-y-1.5 text-xs text-[#334226]">
                    <div className="flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-base text-[#4a5d36] shrink-0 mt-0.5">
                        location_on
                      </span>
                      <span className="font-medium text-[11px] leading-snug">{act.location}</span>
                    </div>

                    <div className="flex items-center gap-4 text-[11px]">
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-[#4a5d36]">
                          calendar_today
                        </span>
                        <span>{act.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-[#4a5d36]">
                          schedule
                        </span>
                        <span>{act.time}</span>
                      </div>
                    </div>

                    {act.meetingPoint && (
                      <div className="flex items-start gap-1.5 text-[10px] text-[#5c6f44] bg-[#f8f6f0] p-2 rounded-xl border border-[#c8c1b0]/30 mt-1">
                        <span className="material-symbols-outlined text-xs text-[#4a5d36] shrink-0">
                          pin_drop
                        </span>
                        <span>Meeting Point: {act.meetingPoint}</span>
                      </div>
                    )}
                  </div>

                  {/* Short Description */}
                  <p className="font-body-md text-xs text-[#3d4d2f] leading-relaxed line-clamp-3">
                    {act.description}
                  </p>
                </div>

                {/* Participants Progress & Join Action */}
                <div className="pt-3 border-t border-[#c8c1b0]/40 space-y-3">
                  {/* Spots & Avatars Row */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-label-caps">
                      <span className="text-[#334226] font-bold">
                        {act.joinedCount} / {act.maxParticipants} Joined
                      </span>
                      <span
                        className={`font-semibold ${
                          spotsRemaining === 0
                            ? 'text-rose-700 font-bold'
                            : spotsRemaining <= 2
                            ? 'text-amber-800 font-bold'
                            : 'text-[#4a5d36]'
                        }`}
                      >
                        {spotsRemaining === 0 ? 'Full' : `${spotsRemaining} spots left`}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-[#eae5d9] h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          act.isJoined ? 'bg-[#4a5d36]' : 'bg-[#2e3b22]'
                        }`}
                        style={{
                          width: `${Math.min(100, (act.joinedCount / act.maxParticipants) * 100)}%`,
                        }}
                      />
                    </div>

                    {/* Avatar bubbles */}
                    {act.participants && act.participants.length > 0 && (
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center -space-x-2">
                          {act.participants.slice(0, 5).map((p, idx) => (
                            <img
                              key={idx}
                              src={p.avatar}
                              alt={p.name}
                              title={p.name}
                              className="w-6 h-6 rounded-full border-2 border-white object-cover"
                            />
                          ))}
                          {act.participants.length > 5 && (
                            <div className="w-6 h-6 rounded-full border-2 border-white bg-[#2e3b22] text-white text-[9px] font-bold flex items-center justify-center">
                              +{act.participants.length - 5}
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] text-[#5c6f44] font-label-caps">
                          {act.participants.length} Explorer{act.participants.length > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Join / Joined Button */}
                  <button
                    onClick={() => onJoinToggle(act.id)}
                    disabled={isFull}
                    className={`w-full py-3 rounded-2xl font-label-caps text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5 ${
                      act.isJoined
                        ? 'bg-[#4a5d36] hover:bg-rose-800 text-white group'
                        : isFull
                        ? 'bg-[#eae5d9] text-[#75777d] cursor-not-allowed'
                        : 'bg-[#2e3b22] hover:bg-[#3d4d2f] text-white'
                    }`}
                  >
                    {act.isJoined ? (
                      <>
                        <span className="material-symbols-outlined text-base">check_circle</span>
                        <span className="group-hover:hidden">Joined</span>
                        <span className="hidden group-hover:inline">Leave Activity</span>
                      </>
                    ) : isFull ? (
                      <>
                        <span className="material-symbols-outlined text-base">block</span>
                        <span>Activity Full</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-base">group_add</span>
                        <span>Join Activity</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
