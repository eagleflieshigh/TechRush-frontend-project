import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TripMemoryPhoto, TripJournal } from '../types';

interface PhotoMemoryGalleryProps {
  journal: TripJournal;
  onUpdateJournal: (updated: TripJournal) => void;
}

export const PhotoMemoryGallery: React.FC<PhotoMemoryGalleryProps> = ({
  journal,
  onUpdateJournal,
}) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<TripMemoryPhoto | null>(null);
  const [filterTag, setFilterTag] = useState<'all' | 'favorites'>('all');

  // Form state
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadLocation, setUploadLocation] = useState(journal.activeLocation || '');
  const [uploadDay, setUploadDay] = useState<number>(journal.currentDay || 1);

  const memories = journal.memories || [];

  const filteredMemories = memories.filter((m) => {
    if (filterTag === 'favorites') return m.isFavorite;
    return true;
  });

  // Handle local image file upload (FileReader converting to base64)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      setUploadUrl(base64Url);
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadUrl) return;

    const newMemory: TripMemoryPhoto = {
      id: 'mem-' + Date.now(),
      url: uploadUrl,
      caption: uploadCaption.trim() || 'Trip Photo Memory',
      dateAdded: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      location: uploadLocation.trim() || journal.activeLocation,
      dayNumber: uploadDay,
      isFavorite: false,
    };

    const updatedJournal: TripJournal = {
      ...journal,
      memories: [newMemory, ...memories],
    };

    onUpdateJournal(updatedJournal);
    setShowUploadModal(false);

    // Reset
    setUploadUrl('');
    setUploadCaption('');
  };

  const toggleFavorite = (photoId: string) => {
    const updatedMemories = memories.map((m) =>
      m.id === photoId ? { ...m, isFavorite: !m.isFavorite } : m
    );
    onUpdateJournal({ ...journal, memories: updatedMemories });
  };

  const handleDeletePhoto = (photoId: string) => {
    const updatedMemories = memories.filter((m) => m.id !== photoId);
    onUpdateJournal({ ...journal, memories: updatedMemories });
    setSelectedPhoto(null);
  };

  return (
    <div className="bg-white rounded-3xl p-6 lg:p-8 border border-[#c5c6cc]/30 shadow-md mb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-caps text-[11px] text-[#9f4125] bg-[#9f4125]/10 px-2.5 py-0.5 rounded-full font-semibold">
              TRIP JOURNAL MEMORIES
            </span>
            <span className="text-xs text-[#75777d]">
              {memories.length} {memories.length === 1 ? 'Photo' : 'Photos'} Captured
            </span>
          </div>
          <h3 className="font-headline-md text-2xl text-[#050e1c]">Memory Vault & Photos</h3>
        </div>

        <div className="flex items-center gap-3">
          {/* Favorite Filter Toggle */}
          <div className="bg-[#f5f3ee] p-1 rounded-full flex items-center border border-[#c5c6cc]/30">
            <button
              onClick={() => setFilterTag('all')}
              className={`px-3 py-1 rounded-full font-label-caps text-[11px] cursor-pointer transition-colors ${
                filterTag === 'all' ? 'bg-[#050e1c] text-white' : 'text-[#44474c]'
              }`}
            >
              All Photos
            </button>
            <button
              onClick={() => setFilterTag('favorites')}
              className={`px-3 py-1 rounded-full font-label-caps text-[11px] cursor-pointer transition-colors flex items-center gap-1 ${
                filterTag === 'favorites' ? 'bg-[#9f4125] text-white' : 'text-[#44474c]'
              }`}
            >
              <span className="material-symbols-outlined text-xs">favorite</span>
              <span>Favorites</span>
            </button>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-[#050e1c] text-white px-4 py-2 rounded-full font-label-caps text-xs hover:bg-[#9f4125] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">add_a_photo</span>
            <span>Upload Photo</span>
          </button>
        </div>
      </div>

      {/* Grid of Memory Photos */}
      {filteredMemories.length === 0 ? (
        <div className="py-12 border-2 border-dashed border-[#c5c6cc]/40 rounded-2xl text-center bg-[#fbf9f4]">
          <span className="material-symbols-outlined text-4xl text-[#c5c6cc] mb-2">
            photo_library
          </span>
          <p className="font-headline-sm text-base text-[#050e1c] mb-1">
            No trip photos recorded yet
          </p>
          <p className="font-body-md text-xs text-[#75777d] mb-4 max-w-sm mx-auto">
            Upload your personal trip memories, candid photos, and journal snapshots to build a true lifetime expedition journal.
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-[#050e1c] text-white px-5 py-2 rounded-full font-label-caps text-xs hover:bg-[#9f4125] cursor-pointer shadow-xs"
          >
            + Upload First Memory Photo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMemories.map((photo) => (
            <motion.div
              key={photo.id}
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => setSelectedPhoto(photo)}
              className="relative aspect-square rounded-2xl overflow-hidden border border-[#c5c6cc]/25 shadow-xs cursor-pointer group bg-[#f5f3ee]"
            >
              <img
                src={photo.url}
                alt={photo.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between" />

              {/* Heart Badge */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(photo.id);
                }}
                className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-colors shadow-sm ${
                  photo.isFavorite
                    ? 'bg-[#9f4125] text-white'
                    : 'bg-white/80 text-[#050e1c] hover:bg-white'
                }`}
              >
                <span
                  className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: photo.isFavorite ? "'FILL' 1" : "'FILL' 0" }}
                >
                  favorite
                </span>
              </button>

              {/* Bottom Caption Overlay */}
              <div className="absolute bottom-2 left-2 right-2 text-white">
                <p className="text-[11px] font-semibold truncate leading-tight">{photo.caption}</p>
                <p className="text-[9px] text-white/80 truncate font-label-caps">
                  Day {photo.dayNumber} • {photo.location}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Upload Photo Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-[#050e1c]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#fbf9f4] rounded-3xl border border-[#c5c6cc]/30 w-full max-w-md p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-headline-sm text-xl text-[#050e1c]">Upload Trip Memory</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-[#75777d] hover:text-[#050e1c] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSavePhoto} className="space-y-4">
              {/* File Upload Drop Zone */}
              <div className="border-2 border-dashed border-[#c5c6cc]/60 rounded-2xl p-6 text-center bg-white hover:border-[#9f4125] transition-colors relative cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                {uploadUrl ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden shadow-xs">
                    <img src={uploadUrl} alt="Preview" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 bg-[#050e1c] text-white text-[10px] font-label-caps px-2 py-0.5 rounded-full">
                      Image Loaded ✓
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="material-symbols-outlined text-3xl text-[#9f4125] mb-1">
                      cloud_upload
                    </span>
                    <p className="font-label-caps text-xs text-[#050e1c]">
                      Click to choose image file
                    </p>
                    <p className="text-[10px] text-[#75777d] mt-1">PNG, JPG, WEBP from your device</p>
                  </div>
                )}
              </div>

              {/* Or Paste Image URL */}
              <div>
                <label className="block font-label-caps text-[11px] text-[#44474c] mb-1">
                  Or Paste Photo URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={uploadUrl}
                  onChange={(e) => setUploadUrl(e.target.value)}
                  className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-2.5 text-xs font-body-md focus:outline-none focus:ring-1 focus:ring-[#9f4125]"
                />
              </div>

              <div>
                <label className="block font-label-caps text-[11px] text-[#44474c] mb-1">
                  Caption / Memory Note
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunset over Fushimi Torii Gates"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-2.5 text-xs font-body-md focus:outline-none focus:ring-1 focus:ring-[#9f4125]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-caps text-[11px] text-[#44474c] mb-1">
                    Day Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={uploadDay}
                    onChange={(e) => setUploadDay(Number(e.target.value))}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-2.5 text-xs font-body-md"
                  />
                </div>

                <div>
                  <label className="block font-label-caps text-[11px] text-[#44474c] mb-1">
                    Location Tag
                  </label>
                  <input
                    type="text"
                    value={uploadLocation}
                    onChange={(e) => setUploadLocation(e.target.value)}
                    className="w-full bg-white border border-[#c5c6cc]/40 rounded-xl p-2.5 text-xs font-body-md"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-[#c5c6cc]/60 rounded-full font-label-caps text-xs text-[#44474c]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!uploadUrl}
                  className="px-5 py-2 bg-[#050e1c] text-white rounded-full font-label-caps text-xs hover:bg-[#9f4125] disabled:opacity-50 cursor-pointer shadow-md"
                >
                  Save Photo Memory
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Lightbox Photo Preview Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-[#050e1c]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#fbf9f4] rounded-3xl border border-[#c5c6cc]/30 max-w-2xl w-full overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 bg-black/50 text-white w-9 h-9 rounded-full flex items-center justify-center z-10 cursor-pointer hover:bg-black"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>

            <div className="aspect-[4/3] w-full bg-black">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.caption}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-6 flex justify-between items-center bg-[#fbf9f4]">
              <div>
                <span className="font-label-caps text-[10px] text-[#9f4125] font-semibold">
                  DAY {selectedPhoto.dayNumber} • {selectedPhoto.location} • {selectedPhoto.dateAdded}
                </span>
                <h4 className="font-headline-sm text-lg text-[#050e1c]">{selectedPhoto.caption}</h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFavorite(selectedPhoto.id)}
                  className={`p-2.5 rounded-full border border-[#c5c6cc]/40 cursor-pointer ${
                    selectedPhoto.isFavorite ? 'bg-[#9f4125] text-white' : 'bg-white text-[#050e1c]'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-lg"
                    style={{ fontVariationSettings: selectedPhoto.isFavorite ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    favorite
                  </span>
                </button>
                <button
                  onClick={() => handleDeletePhoto(selectedPhoto.id)}
                  className="p-2.5 rounded-full border border-[#c5c6cc]/40 bg-white text-[#75777d] hover:text-[#9f4125] cursor-pointer"
                  title="Delete photo"
                >
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
