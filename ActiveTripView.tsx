import React, { useState, useEffect } from 'react';
import { TripJournal, FieldObjective } from '../types';
import { USER_PROFILE } from '../data/mockData';
import { InteractiveMap } from './InteractiveMap';
import { XpRedemptionModal } from './XpRedemptionModal';
import { TypewriterHeading } from './TypewriterHeading';

interface ActiveTripViewProps {
  journal: TripJournal;
  onUpdateJournal: (updated: TripJournal) => void;
}

export const ActiveTripView: React.FC<ActiveTripViewProps> = ({ journal, onUpdateJournal }) => {
  const [localTimeStr, setLocalTimeStr] = useState<string>('14:23');
  const [showAddObjModal, setShowAddObjModal] = useState<boolean>(false);
  const [showXpModal, setShowXpModal] = useState<boolean>(false);
  const [deductedXP, setDeductedXP] = useState<number>(0);

  // Form for new objective
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTag, setNewTag] = useState<'Discovery' | 'Cultural' | 'Photography' | 'Culinary' | 'Adventure'>('Discovery');
  const [newXP, setNewXP] = useState<number>(50);

  // Active location selection
  const [activePin, setActivePin] = useState<string>(journal.activeLocation || 'Active Waypoint');

  // Weather state
  const [weatherCondition, setWeatherCondition] = useState(journal.weather?.condition || 'Partly Cloudy');
  const [weatherTemp, setWeatherTemp] = useState(journal.weather?.tempC ?? 22);

  // Collapsible side panel state
  const [isObjectivesCollapsed, setIsObjectivesCollapsed] = useState<boolean>(false);

  // Dynamic waypoints calculated from current journal
  const waypoints = Array.from(
    new Set(
      [
        journal.activeLocation,
        ...journal.items.map((item) => item.location || item.title),
      ].filter((loc): loc is string => Boolean(loc && loc.trim()))
    )
  );

  // Sync state whenever selected journal changes
  useEffect(() => {
    setActivePin(journal.activeLocation || waypoints[0] || journal.title);
    setWeatherCondition(journal.weather?.condition || 'Partly Cloudy');
    setWeatherTemp(journal.weather?.tempC ?? 22);
  }, [journal.id, journal.title, journal.activeLocation, journal.weather?.condition, journal.weather?.tempC]);

  // Calculate local time based on timeZoneOffsetHours
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // UTC time
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      // Target time in milliseconds
      const targetTime = new Date(utc + 3600000 * journal.timeZoneOffsetHours);
      const hours = String(targetTime.getHours()).padStart(2, '0');
      const mins = String(targetTime.getMinutes()).padStart(2, '0');
      setLocalTimeStr(`${hours}:${mins}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [journal.timeZoneOffsetHours]);

  // Particle burst function for checkbox interaction
  const triggerParticles = (targetEl: HTMLElement) => {
    const rect = targetEl.getBoundingClientRect();
    const colors = ['#fd8867', '#9f4125', '#d3e9c7', '#1a2433', '#bdc7db'];

    for (let i = 0; i < 18; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');

      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;

      const angle = Math.random() * Math.PI * 2;
      const velocity = 35 + Math.random() * 55;
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      const size = 4 + Math.random() * 6;
      const color = colors[Math.floor(Math.random() * colors.length)];

      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.backgroundColor = color;
      particle.style.borderRadius = '50%';
      particle.style.left = `${startX}px`;
      particle.style.top = `${startY + window.scrollY}px`;

      particle.style.setProperty('--tx', `${tx}px`);
      particle.style.setProperty('--ty', `${ty}px`);

      document.body.appendChild(particle);

      setTimeout(() => {
        particle.remove();
      }, 600);
    }
  };

  const handleToggleObjective = (objId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    if (checked) {
      triggerParticles(event.target);
    }

    const updatedObjectives = journal.objectives.map((obj) =>
      obj.id === objId ? { ...obj, completed: checked } : obj
    );

    onUpdateJournal({
      ...journal,
      objectives: updatedObjectives,
    });
  };

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newObj: FieldObjective = {
      id: 'obj-' + Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim() || 'Field objective quest',
      tag: newTag,
      xp: Number(newXP) || 50,
      completed: false,
    };

    onUpdateJournal({
      ...journal,
      objectives: [...journal.objectives, newObj],
    });

    setShowAddObjModal(false);
    setNewTitle('');
    setNewDesc('');
    setNewXP(50);
  };

  // Calculate accumulated XP
  const grossXP = journal.objectives.reduce(
    (sum, obj) => (obj.completed ? sum + obj.xp : sum),
    115 // Base starting XP
  );
  const totalXP = Math.max(0, grossXP - deductedXP);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f4f1ea] text-[#242e1d] paper-texture pb-20 md:pb-12">
      {/* Top Bar Header */}
      <header className="flex justify-between items-center px-6 lg:px-12 h-20 w-full bg-[#f4f1ea]/90 border-b border-[#c8c1b0]/50 sticky top-0 z-40 backdrop-blur-sm">
        <div className="hidden md:flex items-center gap-4">
          <TypewriterHeading
            text={journal.title}
            as="h2"
            className="font-headline-sm text-2xl text-[#242e1d]"
          />
          <span className="bg-[#4a5d36]/15 text-[#2e3b22] border border-[#4a5d36]/30 font-label-caps text-[10px] px-2.5 py-1 rounded-full font-semibold">
            Companion Mode
          </span>
        </div>

        <div className="md:hidden">
          <TypewriterHeading
            text="TripNest"
            className="font-headline-md text-xl text-[#242e1d]"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Notes & XP Redemption Button near profile */}
          <button
            onClick={() => setShowXpModal(true)}
            title="Field Notes & Redeem XP Points for Discounts"
            className="bg-[#2e3b22] text-[#f4f1ea] hover:bg-[#3b482b] transition-all px-3.5 py-1.5 rounded-2xl flex items-center gap-2 cursor-pointer shadow-xs border border-[#5c6f44]/40 group"
          >
            <span className="material-symbols-outlined text-[20px] text-[#a3b18a] group-hover:rotate-12 transition-transform">
              sticky_note_2
            </span>
            <span className="font-label-caps text-xs font-bold hidden sm:inline">
              Redeem XP
            </span>
            <span className="bg-[#4a5d36] text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#a3b18a]/30">
              {totalXP} XP
            </span>
          </button>

          <div className="flex items-center gap-3 ml-1">
            <div className="text-right hidden sm:block">
              <div className="font-label-caps text-xs text-[#242e1d]">{USER_PROFILE.name}</div>
              <div className="text-[10px] uppercase font-bold text-[#4a5d36] tracking-widest">
                {USER_PROFILE.title}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#c8c1b0]">
              <img
                src={USER_PROFILE.avatar}
                alt="User Profile"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="px-6 lg:px-12 pt-8 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto w-full">
        {/* Left Column: Map & Weather */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Functional Interactive Map Widget */}
          <div className="relative w-full shadow-md rounded-2xl overflow-hidden border border-[#c5c6cc]/30">
            <InteractiveMap
              items={journal.items}
              activeLocation={journal.activeLocation}
              centerLat={journal.centerLat}
              centerLng={journal.centerLng}
              className="h-80"
            />
          </div>

          {/* Weather & Time Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Local Time Widget */}
            <div className="bg-white p-6 rounded-2xl border border-[#c5c6cc]/25 flex items-center justify-between shadow-xs">
              <div>
                <div className="font-label-caps text-xs text-[#44474c] mb-1">Local Time</div>
                <div className="font-headline-md text-3xl lg:text-4xl text-[#050e1c] font-semibold">
                  {localTimeStr}
                </div>
                <div className="text-xs text-[#44474c] mt-1">{journal.timeZoneLabel}</div>
              </div>
              <span className="material-symbols-outlined text-4xl text-[#75777d]">schedule</span>
            </div>

            {/* Weather Widget */}
            <div className="bg-white p-6 rounded-2xl border border-[#c5c6cc]/25 flex items-center justify-between shadow-xs">
              <div>
                <div className="font-label-caps text-xs text-[#44474c] mb-1">Weather</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline-md text-3xl lg:text-4xl text-[#050e1c] font-semibold">
                    {weatherTemp}°C
                  </span>
                  <button
                    onClick={() => {
                      if (weatherCondition === 'Partly Cloudy') {
                        setWeatherCondition('Sunny');
                        setWeatherTemp(25);
                      } else if (weatherCondition === 'Sunny') {
                        setWeatherCondition('Gentle Rain');
                        setWeatherTemp(19);
                      } else {
                        setWeatherCondition('Partly Cloudy');
                        setWeatherTemp(22);
                      }
                    }}
                    title="Click to toggle weather forecast"
                    className="text-[10px] font-label-caps text-[#9f4125] hover:underline cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>
                <div className="text-xs text-[#44474c] mt-1">{weatherCondition}</div>
              </div>
              <span
                className="material-symbols-outlined text-4xl text-[#9f4125]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {weatherCondition === 'Sunny' ? 'wb_sunny' : weatherCondition === 'Gentle Rain' ? 'rainy' : 'partly_cloudy_day'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Field Objectives */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#e3dec3]/50 pb-3">
            <button
              onClick={() => setIsObjectivesCollapsed(!isObjectivesCollapsed)}
              className="flex items-center gap-2 font-headline-sm text-2xl text-[#1c1917] hover:text-[#4a5d36] transition-colors cursor-pointer group"
              title={isObjectivesCollapsed ? 'Expand Field Objectives' : 'Collapse Field Objectives'}
            >
              <span>Field Objectives</span>
              <span className="material-symbols-outlined text-lg text-[#5a6b47] group-hover:translate-y-0.5 transition-transform">
                {isObjectivesCollapsed ? 'expand_more' : 'expand_less'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <div className="bg-[#d3e9c7] text-[#0f1f0a] px-3 py-1 rounded-full font-label-caps text-xs flex items-center gap-1 font-semibold">
                <span className="material-symbols-outlined text-[14px]">star</span>
                <span>{totalXP} XP</span>
              </div>
            </div>
          </div>

          {!isObjectivesCollapsed && (
            <>
              <div className="flex flex-col gap-4">
                {journal.objectives.map((obj) => (
                  <label
                    key={obj.id}
                    className={`objective-card flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                      obj.completed
                        ? 'bg-white/60 border-[#e3dec3]/40 opacity-70'
                        : 'bg-white border-[#e3dec3]/60 hover:border-[#1c1917]/30 shadow-xs'
                    }`}
                  >
                    <div className="pt-1">
                      <input
                        type="checkbox"
                        checked={obj.completed}
                        onChange={(e) => handleToggleObjective(obj.id, e)}
                        className="objective-checkbox w-5 h-5 rounded border-[#e3dec3] text-[#c85a38] focus:ring-[#c85a38]/40 cursor-pointer"
                      />
                    </div>

                    <div className="flex-1 transition-all duration-300">
                      <div
                        className={`font-body-lg text-base text-[#1c1917] group-hover:text-[#c85a38] transition-colors ${
                          obj.completed ? 'line-through text-[#a8a29e]' : ''
                        }`}
                      >
                        {obj.title}
                      </div>
                      <div className="text-xs text-[#78716c] mt-1">{obj.description}</div>

                      <div className="flex gap-2 mt-3">
                        <span className="text-[10px] uppercase font-bold text-[#172812] bg-[#b7cdac]/30 px-2 py-0.5 rounded-full">
                          {obj.tag}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-[#c85a38] bg-[#ffdbd1]/50 px-2 py-0.5 rounded-full">
                          +{obj.xp} XP
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              {/* Add Objective Button */}
              <button
                onClick={() => setShowAddObjModal(true)}
                className="w-full py-3 border border-dashed border-[#e3dec3] bg-white/60 rounded-2xl text-[#c85a38] font-label-caps text-xs hover:bg-white transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1 shadow-xs"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                <span>Add Custom Field Quest</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add Objective Modal */}
      {showAddObjModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[2000] flex items-center justify-center p-4">
          <div className="bg-[#f7f4ef] rounded-3xl border border-[#e3dec3] w-full max-w-md p-6 lg:p-8 shadow-2xl animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="font-label-caps text-xs text-[#c85a38] tracking-widest font-semibold">Gamified Exploration</span>
                <h3 className="font-headline-sm text-2xl text-[#1c1917]">Add Field Objective</h3>
              </div>
              <button
                onClick={() => setShowAddObjModal(false)}
                className="text-[#78716c] hover:text-[#1c1917] p-2 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddObjective} className="space-y-4">
              <div>
                <label className="block font-label-caps text-xs text-[#78716c] mb-1">Quest Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Taste Authentic Gion Matcha Parfait"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-white border border-[#e3dec3] rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#c85a38]/40"
                />
              </div>

              <div>
                <label className="block font-label-caps text-xs text-[#78716c] mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="What needs to be discovered or documented?"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-white border border-[#e3dec3] rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#c85a38]/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-caps text-xs text-[#78716c] mb-1">Tag</label>
                  <select
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value as any)}
                    className="w-full bg-white border border-[#e3dec3] rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#c85a38]/40 cursor-pointer"
                  >
                    <option value="Discovery">Discovery</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Photography">Photography</option>
                    <option value="Culinary">Culinary</option>
                    <option value="Adventure">Adventure</option>
                  </select>
                </div>

                <div>
                  <label className="block font-label-caps text-xs text-[#78716c] mb-1">XP Reward</label>
                  <input
                    type="number"
                    min="10"
                    max="500"
                    value={newXP}
                    onChange={(e) => setNewXP(Number(e.target.value))}
                    className="w-full bg-white border border-[#e3dec3] rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#c85a38]/40"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddObjModal(false)}
                  className="px-5 py-2.5 border border-[#e3dec3] rounded-full font-label-caps text-xs text-[#78716c] hover:bg-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1c1917] text-white rounded-full font-label-caps text-xs hover:bg-[#c85a38] transition-colors cursor-pointer"
                >
                  Create Quest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* XP Redemption & Trip Field Notes Modal */}
      <XpRedemptionModal
        isOpen={showXpModal}
        onClose={() => setShowXpModal(false)}
        currentXP={totalXP}
        locationName={journal.activeLocation || journal.title}
        onDeductXP={(amount) => setDeductedXP((prev) => prev + amount)}
      />
    </div>
  );
};
