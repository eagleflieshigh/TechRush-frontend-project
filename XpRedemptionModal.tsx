import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface DiscountOffer {
  id: string;
  title: string;
  category: 'Hotels' | 'Restaurants' | 'Sightseeing';
  provider: string;
  location: string;
  discountText: string;
  xpCost: number;
  originalPriceText?: string;
  discountedPriceText?: string;
  rating: number;
  image: string;
  description: string;
  terms: string;
}

interface RedeemedVoucher extends DiscountOffer {
  code: string;
  redeemedAt: string;
}

interface XpRedemptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentXP: number;
  locationName: string;
  onDeductXP?: (amount: number) => void;
}

const MOCK_DISCOUNTS: DiscountOffer[] = [
  {
    id: 'disc-1',
    title: 'Palolem Eco-Beach Resort & Spa',
    category: 'Hotels',
    provider: 'Palolem Sanctuary Stays',
    location: 'Palolem Beach, South Goa',
    discountText: '25% OFF 2-Night Stay + Free Breakfast',
    xpCost: 150,
    originalPriceText: '$120/night',
    discountedPriceText: '$90/night',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    description: 'Enjoy a serene sustainable bungalow stay surrounded by coconut groves with private beach access.',
    terms: 'Valid for stays booked within 30 days. Show QR code at check-in.',
  },
  {
    id: 'disc-2',
    title: "Fisherman's Wharf Seafood & Grill",
    category: 'Restaurants',
    provider: 'Fisherman Wharf Group',
    location: 'Riverside, South Goa',
    discountText: '20% OFF Total Food Bill & Free Sunset Cocktail',
    xpCost: 60,
    originalPriceText: '$45 Avg',
    discountedPriceText: '$36 Avg',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    description: 'Authentic Goan seafood dining on the river deck with live acoustic music every evening.',
    terms: 'Valid on food and beverages. Maximum discount $30 per table.',
  },
  {
    id: 'disc-3',
    title: 'Dudhsagar Waterfalls & Spice Plantation Tour',
    category: 'Sightseeing',
    provider: 'Goa Eco Trekking Co.',
    location: 'Mollem National Park',
    discountText: '30% Discount on Full-Day Guided Trek',
    xpCost: 100,
    originalPriceText: '$65 / person',
    discountedPriceText: '$45.50 / person',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80',
    description: 'Jeep safari through dense jungle, swimming at Dudhsagar falls, followed by an organic spice farm buffet.',
    terms: 'Includes hotel pick-up & entrance fees. Advance reservation required.',
  },
  {
    id: 'disc-4',
    title: 'Artisan Beachside Organic Cafe',
    category: 'Restaurants',
    provider: 'Artisan Cafe Collective',
    location: 'Agonda Beach, South Goa',
    discountText: 'Buy 1 Get 1 FREE Craft Coffee & Smoothie Bowls',
    xpCost: 40,
    originalPriceText: '$14',
    discountedPriceText: '$7',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    description: 'Fresh organic açai bowls, cold-pressed juices, and specialty sourdough toasts by the ocean waves.',
    terms: 'Applicable once per customer per day.',
  },
  {
    id: 'disc-5',
    title: 'Catamaran Sunset River Cruise & Drinks',
    category: 'Sightseeing',
    provider: 'Mondovi Marine Adventures',
    location: 'Panaji Riverfront',
    discountText: 'BOGO Ticket (Buy 1 Get 1 Free Ticket)',
    xpCost: 110,
    originalPriceText: '$50 for Two',
    discountedPriceText: '$25 for Two',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80',
    description: 'Cruise along the scenic rivers with complimentary welcome drinks, traditional folk dancers, and DJ.',
    terms: 'Departs daily at 5:30 PM. Book 3 hours in advance.',
  },
  {
    id: 'disc-6',
    title: 'Heritage Boutique Villa & Pool',
    category: 'Hotels',
    provider: 'Portuguese Heritage Collection',
    location: 'Fontainhas Heritage Quarter',
    discountText: '$40 Direct Booking Voucher & Room Upgrade',
    xpCost: 180,
    originalPriceText: '$160/night',
    discountedPriceText: '$120/night',
    rating: 4.95,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    description: 'Restored 19th-century Portuguese manor house featuring courtyards, plunge pool, and gourmet dining.',
    terms: 'Subject to room availability at check-in.',
  },
];

export const XpRedemptionModal: React.FC<XpRedemptionModalProps> = ({
  isOpen,
  onClose,
  currentXP,
  locationName,
  onDeductXP,
}) => {
  const [activeTab, setActiveTab] = useState<'rewards' | 'vouchers' | 'notes'>('rewards');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Hotels' | 'Restaurants' | 'Sightseeing'>('All');
  const [userXP, setUserXP] = useState<number>(currentXP);
  const [redeemedVouchers, setRedeemedVouchers] = useState<RedeemedVoucher[]>([]);
  const [activeVoucherModal, setActiveVoucherModal] = useState<RedeemedVoucher | null>(null);

  // Quick notes state
  const [fieldNotes, setFieldNotes] = useState<string[]>([]);
  const [newNoteInput, setNewNoteInput] = useState<string>('');

  if (!isOpen) return null;

  const filteredDiscounts = MOCK_DISCOUNTS.filter(
    (d) => selectedCategory === 'All' || d.category === selectedCategory
  );

  const handleRedeem = (offer: DiscountOffer) => {
    if (userXP < offer.xpCost) {
      alert(`You need ${offer.xpCost - userXP} more XP points to redeem this voucher! Complete quests on your active trip page to earn more XP.`);
      return;
    }

    const code = `TRIP-XP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newVoucher: RedeemedVoucher = {
      ...offer,
      code,
      redeemedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    const updatedXP = userXP - offer.xpCost;
    setUserXP(updatedXP);
    if (onDeductXP) {
      onDeductXP(offer.xpCost);
    }

    setRedeemedVouchers([newVoucher, ...redeemedVouchers]);
    setActiveVoucherModal(newVoucher);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteInput.trim()) return;
    setFieldNotes([newNoteInput.trim(), ...fieldNotes]);
    setNewNoteInput('');
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-[#1e2617]/70 backdrop-blur-md flex justify-end p-2 sm:p-4 md:p-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 80 }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="bg-[#f4f1ea] rounded-2xl sm:rounded-3xl max-w-2xl lg:max-w-3xl w-full border border-[#c8c1b0] shadow-2xl overflow-hidden flex flex-col h-full max-h-[96vh] my-auto"
      >
        {/* Top Modal Header */}
        <div className="bg-[#2e3b22] text-[#f4f1ea] p-6 md:p-8 relative border-b border-[#4a5d36]/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-xl text-[#a3b18a]">
                card_membership
              </span>
              <span className="font-label-caps text-xs text-[#a3b18a] tracking-widest uppercase font-bold">
                Redeem XP Points • Local Discounts
              </span>
            </div>
            <h2 className="font-headline-md text-2xl md:text-3xl text-white">
              Rewards Marketplace for {locationName || 'Your Trip'}
            </h2>
            <p className="font-body-md text-xs text-[#f4f1ea]/80 max-w-xl">
              Exchange your quest XP for real discounts on hotels, restaurants, and top sightseeings nearby.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* XP Balance Badge */}
            <div className="bg-[#3b482b] border border-[#5c6f44] px-4 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-md">
              <span className="material-symbols-outlined text-amber-400 text-xl">
                stars
              </span>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#a3b18a] block leading-none">
                  Available XP
                </span>
                <span className="font-headline-sm text-lg font-bold text-white">
                  {userXP} XP
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#eae5d9] border-b border-[#c8c1b0] px-6 py-3 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('rewards')}
              className={`px-4 py-2 rounded-xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rewards'
                  ? 'bg-[#2e3b22] text-white shadow-xs'
                  : 'text-[#475438] hover:bg-[#dcd6c8]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">local_offer</span>
              <span>Nearby Discounts</span>
            </button>

            <button
              onClick={() => setActiveTab('vouchers')}
              className={`px-4 py-2 rounded-xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'vouchers'
                  ? 'bg-[#2e3b22] text-white shadow-xs'
                  : 'text-[#475438] hover:bg-[#dcd6c8]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">confirmation_number</span>
              <span>My Vouchers ({redeemedVouchers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2 rounded-xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'notes'
                  ? 'bg-[#2e3b22] text-white shadow-xs'
                  : 'text-[#475438] hover:bg-[#dcd6c8]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">sticky_note_2</span>
              <span>Trip Field Notes</span>
            </button>
          </div>

          {activeTab === 'rewards' && (
            <div className="flex items-center gap-1 bg-[#f4f1ea] p-1 rounded-xl border border-[#c8c1b0]">
              {(['All', 'Hotels', 'Restaurants', 'Sightseeing'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-label-caps transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#4a5d36] text-white font-bold'
                      : 'text-[#5a6b47] hover:text-[#242e1d]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: REWARDS MARKETPLACE */}
          {activeTab === 'rewards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDiscounts.map((offer) => {
                const canAfford = userXP >= offer.xpCost;
                return (
                  <motion.div
                    key={offer.id}
                    whileHover={{ y: -2 }}
                    className="bg-[#f8f6f0] border border-[#c8c1b0] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Header */}
                      <div className="relative h-40 w-full overflow-hidden">
                        <img
                          src={offer.image}
                          alt={offer.title}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 bg-[#2e3b22]/90 backdrop-blur-xs text-[#f4f1ea] text-[10px] font-label-caps font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {offer.category}
                        </div>
                        <div className="absolute top-3 right-3 bg-amber-400 text-[#1e2617] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-xs">star</span>
                          <span>{offer.rating}</span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 space-y-2">
                        <div className="text-[11px] font-label-caps text-[#5a6b47] flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-xs text-[#4a5d36]">
                            location_on
                          </span>
                          <span>{offer.location}</span>
                        </div>
                        <h3 className="font-headline-sm text-lg text-[#242e1d] leading-snug">
                          {offer.title}
                        </h3>
                        <div className="bg-[#eae5d9] text-[#2e3b22] p-2.5 rounded-xl border border-[#c8c1b0] font-bold text-xs flex items-center gap-2">
                          <span className="material-symbols-outlined text-base text-[#4a5d36]">
                            verified
                          </span>
                          <span>{offer.discountText}</span>
                        </div>
                        <p className="font-body-md text-xs text-[#5a6b47] leading-relaxed pt-1">
                          {offer.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer / Redeem CTA */}
                    <div className="p-5 pt-0 border-t border-[#c8c1b0]/40 flex items-center justify-between gap-3 mt-2">
                      <div>
                        <span className="text-[10px] font-label-caps text-[#5a6b47] block font-bold">
                          Cost
                        </span>
                        <div className="font-headline-sm text-base text-[#2e3b22] font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-amber-500 text-sm">
                            stars
                          </span>
                          <span>{offer.xpCost} XP</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRedeem(offer)}
                        className={`px-5 py-2.5 rounded-xl font-label-caps text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5 ${
                          canAfford
                            ? 'bg-[#2e3b22] hover:bg-[#3b482b] text-white'
                            : 'bg-[#d0c9b8] text-[#6b6659] cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">redeem</span>
                        <span>{canAfford ? 'Redeem Discount' : 'Need More XP'}</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* TAB 2: MY REDEEMED VOUCHERS */}
          {activeTab === 'vouchers' && (
            <div className="space-y-4">
              {redeemedVouchers.length === 0 ? (
                <div className="bg-[#f8f6f0] border border-[#c8c1b0] rounded-3xl p-12 text-center space-y-3">
                  <span className="material-symbols-outlined text-4xl text-[#5a6b47]">
                    confirmation_number
                  </span>
                  <h3 className="font-headline-sm text-xl text-[#242e1d]">
                    No Vouchers Redeemed Yet
                  </h3>
                  <p className="font-body-md text-xs text-[#5a6b47] max-w-md mx-auto">
                    You have {userXP} XP available. Choose any discount from the Nearby Discounts tab to claim your instant savings voucher!
                  </p>
                  <button
                    onClick={() => setActiveTab('rewards')}
                    className="bg-[#2e3b22] text-white px-5 py-2.5 rounded-xl font-label-caps text-xs font-bold hover:bg-[#3b482b] transition-colors cursor-pointer inline-flex items-center gap-1.5 mt-2"
                  >
                    <span>Browse Discounts</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {redeemedVouchers.map((voucher) => (
                    <div
                      key={voucher.code}
                      className="bg-[#f8f6f0] border-2 border-dashed border-[#4a5d36]/60 rounded-2xl p-5 shadow-xs space-y-3 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="bg-[#4a5d36]/20 text-[#2e3b22] text-[10px] font-label-caps font-bold px-2.5 py-0.5 rounded-full uppercase">
                            {voucher.category} • Active Pass
                          </span>
                          <h4 className="font-headline-sm text-base text-[#242e1d] font-bold mt-1">
                            {voucher.title}
                          </h4>
                          <p className="text-xs font-bold text-[#4a5d36] mt-0.5">
                            {voucher.discountText}
                          </p>
                        </div>
                        <span className="material-symbols-outlined text-3xl text-[#4a5d36]">
                          qr_code_2
                        </span>
                      </div>

                      <div className="bg-[#eae5d9] p-3 rounded-xl flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-label-caps text-[#5a6b47] block font-bold">
                            Voucher Promo Code
                          </span>
                          <span className="font-mono text-sm font-bold text-[#2e3b22]">
                            {voucher.code}
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveVoucherModal(voucher)}
                          className="bg-[#2e3b22] text-white text-xs px-3 py-1.5 rounded-lg font-label-caps font-bold hover:bg-[#3b482b] cursor-pointer"
                        >
                          Show Pass
                        </button>
                      </div>

                      <div className="text-[10px] text-[#5a6b47] flex justify-between pt-1">
                        <span>Redeemed on {voucher.redeemedAt}</span>
                        <span>Show at counter</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FIELD NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <form onSubmit={handleAddNote} className="bg-[#f8f6f0] border border-[#c8c1b0] p-5 rounded-2xl space-y-3 shadow-xs">
                <label className="font-label-caps text-xs font-bold text-[#242e1d] block">
                  📝 Add Quick Field Note or Reminder for {locationName}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g., Remember to try the sunset cafe voucher before 6 PM..."
                    value={newNoteInput}
                    onChange={(e) => setNewNoteInput(e.target.value)}
                    className="flex-1 bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs font-body-md text-[#242e1d] focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50"
                  />
                  <button
                    type="submit"
                    className="bg-[#2e3b22] hover:bg-[#3b482b] text-white px-5 py-2.5 rounded-xl font-label-caps text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    Save Note
                  </button>
                </div>
              </form>

              {/* Notes List */}
              <div className="space-y-3">
                <h4 className="font-label-caps text-xs text-[#5a6b47] font-bold uppercase tracking-wider">
                  Active Notes ({fieldNotes.length + 2})
                </h4>

                <div className="p-4 bg-[#eae5d9] border border-[#c8c1b0] rounded-xl text-xs text-[#242e1d] font-body-md flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-[#4a5d36]">
                      push_pin
                    </span>
                    <span>Check out local night market near beach entrance after 7 PM</span>
                  </div>
                  <span className="text-[10px] font-label-caps text-[#5a6b47]">Saved today</span>
                </div>

                <div className="p-4 bg-[#eae5d9] border border-[#c8c1b0] rounded-xl text-xs text-[#242e1d] font-body-md flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-[#4a5d36]">
                      push_pin
                    </span>
                    <span>Use 150 XP discount voucher at Palolem Eco-Resort for check-in tomorrow</span>
                  </div>
                  <span className="text-[10px] font-label-caps text-[#5a6b47]">Saved today</span>
                </div>

                {fieldNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#f8f6f0] border border-[#c8c1b0] rounded-xl text-xs text-[#242e1d] font-body-md flex justify-between items-center"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-[#4a5d36]">
                        edit_note
                      </span>
                      <span>{note}</span>
                    </div>
                    <span className="text-[10px] font-label-caps text-[#5a6b47]">Just now</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* ACTIVE VOUCHER PASS MODAL OVERLAY */}
      <AnimatePresence>
        {activeVoucherModal && (
          <div className="fixed inset-0 z-[2100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#f8f6f0] border-2 border-[#2e3b22] rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6 relative text-center"
            >
              <button
                onClick={() => setActiveVoucherModal(null)}
                className="absolute top-4 right-4 text-[#5a6b47] hover:text-[#242e1d] text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>

              <div className="w-12 h-12 bg-[#4a5d36] text-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <span className="material-symbols-outlined text-2xl">verified</span>
              </div>

              <div>
                <span className="bg-[#4a5d36]/20 text-[#2e3b22] text-[10px] font-label-caps font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Official Discount Pass
                </span>
                <h3 className="font-headline-sm text-xl text-[#242e1d] font-bold mt-2">
                  {activeVoucherModal.title}
                </h3>
                <p className="text-xs text-[#4a5d36] font-bold mt-1">
                  {activeVoucherModal.discountText}
                </p>
              </div>

              {/* QR Code Box */}
              <div className="bg-white p-6 rounded-2xl border border-[#c8c1b0] shadow-inner space-y-3">
                <div className="w-36 h-36 bg-gray-100 border-2 border-dashed border-gray-300 mx-auto flex items-center justify-center rounded-xl relative overflow-hidden">
                  <span className="material-symbols-outlined text-7xl text-[#2e3b22]">
                    qr_code_2
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-label-caps text-[#5a6b47] block uppercase font-bold">
                    Scan at Counter or Show Code
                  </span>
                  <span className="font-mono text-base font-bold text-[#2e3b22] tracking-wider">
                    {activeVoucherModal.code}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#5a6b47] leading-relaxed">
                {activeVoucherModal.terms}
              </p>

              <button
                onClick={() => setActiveVoucherModal(null)}
                className="w-full bg-[#2e3b22] text-white py-3 rounded-xl font-label-caps text-xs font-bold hover:bg-[#3b482b] transition-colors cursor-pointer shadow-md"
              >
                Close Pass & Save to Phone
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
