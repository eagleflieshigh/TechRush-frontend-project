import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TravelerReview, CuratedEscape } from '../types';

interface CommunityReviewsModalProps {
  escape: CuratedEscape | null;
  isOpen: boolean;
  onClose: () => void;
}

// Sample fallback reviews for curated escapes
const DEFAULT_COMMUNITY_REVIEWS: Record<string, TravelerReview[]> = {
  default: [
    {
      id: 'rev-1',
      userName: 'Elena Rostova',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      date: 'Visited April 2026',
      travelStyle: 'Solo Photographer',
      title: 'Unbelievable morning light and tranquil atmosphere',
      comment: 'Arrived right at dawn around 6:15 AM. The golden sunlight filtering through the bamboo grove was magical. Make sure to visit Tenryu-ji Temple nearby for the dry landscape moss garden.',
      photos: [
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      ],
      helpfulCount: 48,
    },
    {
      id: 'rev-2',
      userName: 'Marcus Sterling',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      date: 'Visited March 2026',
      travelStyle: 'Cultural Explorer',
      title: 'A serene slice of history that feels unreal',
      comment: 'The traditional tea ceremony in the courtyard was the highlight of our trip. The local artisans are incredibly welcoming and knowledgeable about ancestral craftsmanship.',
      photos: [
        'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=600&q=80',
      ],
      helpfulCount: 32,
    },
    {
      id: 'rev-3',
      userName: 'Aria Chen',
      userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      rating: 4,
      date: 'Visited February 2026',
      travelStyle: 'Foodie Traveler',
      title: 'Incredible local culinary hidden gems around every corner',
      comment: 'Do not miss the artisanal matcha ice cream shop tucked in the alleyway right behind the station! It was rich, velvety, and authentically crafted.',
      helpfulCount: 21,
    },
  ],
};

const DEFAULT_INSIDER_TIPS = [
  'Visit before 7:00 AM or after 5:00 PM to experience maximum peace and avoid tour crowds.',
  'Wear comfortable walking shoes; the cobblestone pathways and flagstone steps require sturdy footwear.',
  'Local matcha teahouses accept both contactless payments and cash.',
  'Golden hour right before sunset offers the best natural lighting for landscape photography.',
];

export const CommunityReviewsModal: React.FC<CommunityReviewsModalProps> = ({
  escape,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !escape) return null;

  const [reviewsList, setReviewsList] = useState<TravelerReview[]>(
    escape.communityData?.reviews || DEFAULT_COMMUNITY_REVIEWS.default
  );
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedPhotoLightbox, setSelectedPhotoLightbox] = useState<string | null>(null);

  // New review form state
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newStyle, setNewStyle] = useState('Solo Traveler');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  const filterOptions = ['All', 'Photographer', 'Solo', 'Cultural', 'Foodie'];

  const filteredReviews = reviewsList.filter((r) => {
    if (activeFilter === 'All') return true;
    return r.travelStyle.toLowerCase().includes(activeFilter.toLowerCase());
  });

  const handleHelpfulClick = (id: string) => {
    setReviewsList((prev) =>
      prev.map((rev) => (rev.id === id ? { ...rev, helpfulCount: rev.helpfulCount + 1 } : rev))
    );
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newComment.trim()) return;

    const created: TravelerReview = {
      id: 'rev-' + Date.now(),
      userName: 'J. Doe (You)',
      userAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA1b5k_mIiFaxWZyuM3DSghYBhPv8Sa70J2luq_SNfozsro8aRF_u6yGS0YdE_GVXjK9aLYYI9U3VtwFLTVSDericvU0bYm1dhS2IGJE0_PrAKYArgefQ1PxPnni3bOcmHKUA4u52-556XwBrk_T2P6hy6GxQuOXELE-cC-0j9q9pzraALLUyM20GZtp19y7uJeUCs4wtw9OGvqiPeRIPyyaCrvYUyl4KYbRB0ty6nNJhVt15UndNba',
      rating: newRating,
      date: 'Just now',
      travelStyle: newStyle,
      title: newTitle.trim(),
      comment: newComment.trim(),
      photos: newPhotoUrl.trim() ? [newPhotoUrl.trim()] : undefined,
      helpfulCount: 0,
    };

    setReviewsList([created, ...reviewsList]);
    setShowWriteReview(false);
    setNewTitle('');
    setNewComment('');
    setNewPhotoUrl('');
  };

  const allCommunityPhotos = Array.from(
    new Set([
      escape.image,
      ...reviewsList.flatMap((r) => r.photos || []),
      ...(escape.communityData?.communityPhotos || []),
    ])
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-[#050e1c]/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-[#f2ebe1] border border-[#d5cebf]/80 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col"
        >
          {/* Top Hero Banner Header */}
          <div className="relative h-48 md:h-56 shrink-0 bg-[#050e1c] text-white p-6 md:p-8 flex flex-col justify-end overflow-hidden">
            <img
              src={escape.image}
              alt={escape.title}
              className="absolute inset-0 w-full h-full object-cover opacity-40 filter brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050e1c] via-[#050e1c]/40 to-transparent" />

            <button
              onClick={onClose}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer border border-white/20"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-label-caps text-[10px] text-[#fd8867] bg-[#fd8867]/20 border border-[#fd8867]/30 px-2.5 py-0.5 rounded-full font-semibold">
                    TRAVELER REVIEWS & MOMENTS
                  </span>
                  <span className="text-xs text-white/80 font-medium">
                    {escape.location}
                  </span>
                </div>
                <h2 className="font-display-lg text-2xl md:text-3xl text-white font-bold">
                  {escape.title}
                </h2>
              </div>

              {/* Rating Summary */}
              <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 flex items-center gap-3 shrink-0">
                <div className="text-center">
                  <div className="font-display-lg text-2xl text-[#fd8867] font-bold leading-none">
                    4.9
                  </div>
                  <div className="text-[10px] text-white/80 font-label-caps mt-1">out of 5</div>
                </div>
                <div className="h-8 w-px bg-white/20" />
                <div>
                  <div className="flex text-[#fd8867] text-sm">
                    {'★'.repeat(5)}
                  </div>
                  <div className="text-[11px] text-white/90 font-body-md mt-0.5">
                    {reviewsList.length + 120} Verified Traveler Reviews
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Body Scroll Container */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
            {/* Community Photo Stream */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-headline-sm text-lg text-[#050e1c] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#9f4125]">photo_library</span>
                  Traveler Photo Gallery ({allCommunityPhotos.length})
                </h3>
                <span className="text-xs text-[#787065] font-body-md">Real traveler captures</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {allCommunityPhotos.slice(0, 6).map((imgUrl, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.04 }}
                    onClick={() => setSelectedPhotoLightbox(imgUrl)}
                    className="aspect-square rounded-2xl overflow-hidden bg-[#e8e1d4] border border-[#d5cebf]/60 shadow-xs cursor-pointer relative group"
                  >
                    <img
                      src={imgUrl}
                      alt={`Community capture ${i}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-lg">zoom_in</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Local Insider Tips */}
            <div className="bg-[#e8e1d4]/70 border border-[#d5cebf]/80 p-5 rounded-2xl">
              <h4 className="font-headline-sm text-sm text-[#050e1c] mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#9f4125]">lightbulb</span>
                Pro Traveler Insider Tips
              </h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(escape.communityData?.insiderTips || DEFAULT_INSIDER_TIPS).map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-[#44474c] font-body-md">
                    <span className="material-symbols-outlined text-[#9f4125] text-sm shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Filter Tabs & Write Review Button Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 border-t border-[#d5cebf]/60">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto">
                <span className="text-xs text-[#787065] font-label-caps mr-2 shrink-0">Filter:</span>
                {filterOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setActiveFilter(opt)}
                    className={`px-3 py-1.5 rounded-full text-xs font-label-caps cursor-pointer transition-colors whitespace-nowrap ${
                      activeFilter === opt
                        ? 'bg-[#050e1c] text-white font-semibold shadow-xs'
                        : 'bg-white text-[#44474c] border border-[#d5cebf]/60 hover:bg-[#e8e1d4]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowWriteReview(!showWriteReview)}
                className="bg-[#9f4125] text-white px-4 py-2 rounded-full font-label-caps text-xs flex items-center gap-2 hover:bg-[#9f4125]/90 transition-all cursor-pointer shadow-xs shrink-0"
              >
                <span className="material-symbols-outlined text-sm">rate_review</span>
                <span>{showWriteReview ? 'Cancel Review' : 'Write a Review'}</span>
              </button>
            </div>

            {/* Form: Write a Review */}
            {showWriteReview && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddReview}
                className="bg-white border border-[#d5cebf]/80 p-6 rounded-2xl shadow-sm space-y-4"
              >
                <h4 className="font-headline-sm text-base text-[#050e1c]">
                  Share Your Experience & Review
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-label-caps text-[#44474c] mb-1">
                      Your Rating
                    </label>
                    <div className="flex gap-1 text-2xl text-[#fd8867] cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="hover:scale-125 transition-transform"
                        >
                          {star <= newRating ? '★' : '☆'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-label-caps text-[#44474c] mb-1">
                      Travel Style
                    </label>
                    <select
                      value={newStyle}
                      onChange={(e) => setNewStyle(e.target.value)}
                      className="w-full bg-[#f2ebe1] border border-[#d5cebf]/60 rounded-xl p-2.5 text-xs font-body-md focus:outline-none"
                    >
                      <option value="Solo Traveler">Solo Traveler</option>
                      <option value="Photographer">Photographer</option>
                      <option value="Cultural Explorer">Cultural Explorer</option>
                      <option value="Foodie">Foodie</option>
                      <option value="Couples Trip">Couples Trip</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-label-caps text-[#44474c] mb-1">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Unforgettable sunrise views!"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#f2ebe1] border border-[#d5cebf]/60 rounded-xl p-2.5 text-xs font-body-md focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps text-[#44474c] mb-1">
                    Your Detailed Review & Tips
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell future travelers what you loved, best times to visit, or helpful recommendations..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-[#f2ebe1] border border-[#d5cebf]/60 rounded-xl p-2.5 text-xs font-body-md focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-caps text-[#44474c] mb-1">
                    Photo URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    className="w-full bg-[#f2ebe1] border border-[#d5cebf]/60 rounded-xl p-2.5 text-xs font-body-md focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowWriteReview(false)}
                    className="px-4 py-2 border border-[#d5cebf]/80 rounded-full font-label-caps text-xs text-[#44474c] hover:bg-[#e8e1d4] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#050e1c] text-white rounded-full font-label-caps text-xs hover:bg-[#9f4125] cursor-pointer shadow-xs"
                  >
                    Post Review
                  </button>
                </div>
              </motion.form>
            )}

            {/* Traveler Reviews List */}
            <div className="space-y-4">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-[#d5cebf]/70 p-5 rounded-2xl shadow-xs space-y-3"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.userAvatar}
                        alt={rev.userName}
                        className="w-10 h-10 rounded-full object-cover border border-[#d5cebf]/60 shadow-xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-headline-sm text-sm text-[#050e1c]">
                            {rev.userName}
                          </h5>
                          <span className="bg-[#9f4125]/10 text-[#9f4125] text-[10px] font-label-caps px-2 py-0.5 rounded-full font-semibold">
                            Verified Traveler
                          </span>
                        </div>
                        <div className="text-[11px] text-[#787065] flex items-center gap-2 mt-0.5">
                          <span>{rev.date}</span>
                          <span>•</span>
                          <span>{rev.travelStyle}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex text-[#fd8867] text-sm shrink-0">
                      {'★'.repeat(rev.rating)}
                      <span className="text-[#d5cebf]">
                        {'★'.repeat(5 - rev.rating)}
                      </span>
                    </div>
                  </div>

                  <h6 className="font-headline-sm text-sm text-[#050e1c]">
                    "{rev.title}"
                  </h6>
                  <p className="font-body-md text-xs text-[#44474c] leading-relaxed">
                    {rev.comment}
                  </p>

                  {/* Review photos */}
                  {rev.photos && rev.photos.length > 0 && (
                    <div className="flex gap-2.5 pt-1 overflow-x-auto">
                      {rev.photos.map((p, idx) => (
                        <img
                          key={idx}
                          src={p}
                          alt="Review attachment"
                          onClick={() => setSelectedPhotoLightbox(p)}
                          className="w-20 h-20 rounded-xl object-cover cursor-pointer border border-[#d5cebf]/60 hover:opacity-90 transition-opacity"
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-[#f2ebe1] text-xs text-[#787065]">
                    <span className="font-label-caps text-[10px]">Was this review helpful?</span>
                    <button
                      onClick={() => handleHelpfulClick(rev.id)}
                      className="flex items-center gap-1 hover:text-[#9f4125] transition-colors cursor-pointer bg-[#f2ebe1] px-3 py-1 rounded-full text-[11px] font-label-caps"
                    >
                      <span className="material-symbols-outlined text-sm">thumb_up</span>
                      <span>Helpful ({rev.helpfulCount})</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Lightbox Modal */}
        {selectedPhotoLightbox && (
          <div
            onClick={() => setSelectedPhotoLightbox(null)}
            className="fixed inset-0 bg-black/90 z-60 flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="relative max-w-4xl max-h-[85vh]">
              <img
                src={selectedPhotoLightbox}
                alt="Enlarged community photo"
                className="max-w-full max-h-[85vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
              />
              <button
                onClick={() => setSelectedPhotoLightbox(null)}
                className="absolute top-4 right-4 text-white bg-black/60 p-2 rounded-full hover:bg-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
};
