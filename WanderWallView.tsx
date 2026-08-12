import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TripJournal, WanderPost, TabType } from '../types';
import { USER_PROFILE } from '../data/mockData';
import { TypewriterHeading } from './TypewriterHeading';

interface WanderWallViewProps {
  journal: TripJournal;
  onUpdateJournal: (updated: TripJournal) => void;
  onNavigateTab: (tab: TabType) => void;
}

export const WanderWallView: React.FC<WanderWallViewProps> = ({
  journal,
  onUpdateJournal,
  onNavigateTab,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'wall' | 'proof' | 'create'>('wall');
  const [xp, setXp] = useState<number>(120);
  const [showXpAnim, setShowXpAnim] = useState<boolean>(false);
  const [planePos, setPlanePos] = useState<{ x: number; y: number } | null>(null);

  // Community Posts State
  const [posts, setPosts] = useState<WanderPost[]>([
    {
      id: 'w1',
      img: 'https://images.unsplash.com/photo-1512789675414-061d3c714990?auto=format&fit=crop&w=800&q=80',
      place: 'Palolem, Goa',
      user: '@meera.travels',
      caption: 'Golden hour on Palolem beach 🌅',
      likes: 128,
      verified: true,
      date: '2 hours ago',
    },
    {
      id: 'w2',
      img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
      place: 'Paris, France',
      user: '@arjun_wanders',
      caption: 'First glimpse of the Eiffel Tower from Rue de l’Université',
      likes: 94,
      verified: false,
      date: '5 hours ago',
    },
    {
      id: 'w3',
      img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
      place: 'Ubud, Bali',
      user: '@thetravelinginks',
      caption: 'Rice terraces at dawn with quiet morning mist 🌾',
      likes: 211,
      verified: true,
      date: '1 day ago',
    },
    {
      id: 'w4',
      img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80',
      place: 'Tokyo, Japan',
      user: '@kenji.explores',
      caption: 'Shibuya crossing at night — cyber neon magic!',
      likes: 76,
      verified: false,
      date: '1 day ago',
    },
    {
      id: 'w5',
      img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
      place: 'Manali, India',
      user: '@priya.on.the.go',
      caption: 'Froze my fingers off at Solang valley but worth it ❄️',
      likes: 153,
      verified: true,
      date: '2 days ago',
    },
    {
      id: 'w6',
      img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80',
      place: 'Santorini, Greece',
      user: '@wanderlust_vee',
      caption: 'Every single corner in Oia is an editorial postcard',
      likes: 302,
      verified: false,
      date: '3 days ago',
    },
  ]);

  // Proof Uploads State (key -> base64/url)
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentProofKey, setCurrentProofKey] = useState<string | null>(null);

  // Collage State
  const [collagePhotos, setCollagePhotos] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<'vintage' | 'modern' | 'minimal' | 'dump'>('vintage');
  const [collageCaption, setCollageCaption] = useState<string>('');
  const [generatedCollage, setGeneratedCollage] = useState<boolean>(false);
  const collageFileInputRef = useRef<HTMLInputElement>(null);

  // Award XP with flying plane animation
  const awardXP = (amount: number, e?: React.MouseEvent) => {
    setXp((prev) => prev + amount);
    setShowXpAnim(true);
    setTimeout(() => setShowXpAnim(false), 800);

    if (e) {
      setPlanePos({ x: e.clientX, y: e.clientY });
      setTimeout(() => setPlanePos(null), 1200);
    }
  };

  const handleLikePost = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  // Proof File Selection
  const handleTriggerProof = (key: string) => {
    setCurrentProofKey(key);
    fileInputRef.current?.click();
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentProofKey) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setProofs((prev) => ({ ...prev, [currentProofKey]: result }));
      awardXP(15);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleShareProofToWall = (key: string) => {
    const imgUrl = proofs[key];
    if (!imgUrl) return;

    const newPost: WanderPost = {
      id: `w-${Date.now()}`,
      img: imgUrl,
      place: journal.activeLocation || journal.title || 'Expedition Destination',
      user: `@${USER_PROFILE.name.toLowerCase().replace(/\s+/g, '')}`,
      caption: `Verified activity proof: ${key.replace(/^Day\d+-/, '')}`,
      likes: 1,
      verified: true,
      date: 'Just now',
    };

    setPosts([newPost, ...posts]);
    awardXP(25);
    setActiveSubTab('wall');
  };

  // Collage File Upload
  const handleCollageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        setCollagePhotos((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveCollagePhoto = (index: number) => {
    setCollagePhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePostCollageToWall = () => {
    if (collagePhotos.length === 0) return;

    const newPost: WanderPost = {
      id: `w-col-${Date.now()}`,
      img: collagePhotos[0],
      place: journal.title || 'My Travel Collage',
      user: `@${USER_PROFILE.name.toLowerCase().replace(/\s+/g, '')}`,
      caption: collageCaption || 'Scrapbook memories from my expedition ✨',
      likes: 0,
      verified: true,
      date: 'Just now',
    };

    setPosts([newPost, ...posts]);
    awardXP(30);
    setCollagePhotos([]);
    setCollageCaption('');
    setGeneratedCollage(false);
    setActiveSubTab('wall');
  };

  // Active Trip To-Do List Items for Proof Upload
  const activityProofItems = [
    { key: 'Day1-Sightseeing', label: 'Day 1 • Primary Landmark Sightseeing' },
    { key: 'Day1-LocalDish', label: 'Day 1 • Tasting Signature Local Dish' },
    { key: 'Day1-Market', label: 'Day 1 • Cultural Night Market Exploration' },
    { key: 'Day2-NatureTrail', label: 'Day 2 • Scenic Sunrise Hike & Viewpoint' },
    { key: 'Day2-Photography', label: 'Day 2 • Golden Hour Photography Walk' },
    { key: 'Day3-Souvenir', label: 'Day 3 • Local Artisan Workshop Visit' },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f2ebe1] text-[#050e1c] paper-texture pb-24 md:pb-12">
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleProofFileChange}
      />
      <input
        type="file"
        ref={collageFileInputRef}
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleCollageUpload}
      />

      {/* Floating Animated Airplane XP Trail */}
      {planePos && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, x: planePos.x - 20, y: planePos.y - 20 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.6, 1.2, 1, 0.7],
            x: [planePos.x - 20, planePos.x + 80, planePos.x + 160],
            y: [planePos.y - 20, planePos.y - 100, planePos.y - 180],
          }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="fixed z-50 pointer-events-none text-2xl font-bold text-[#9f4125] flex items-center gap-1 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-2xl border border-[#fd8867]"
        >
          <span>✈</span>
          <span className="text-xs font-label-caps font-bold text-[#050e1c]">+15 XP</span>
        </motion.div>
      )}

      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-[#f2ebe1]/95 backdrop-blur-md border-b border-[#c5c6cc]/20 px-6 lg:px-12 py-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#050e1c] text-white flex items-center justify-center shadow-md shrink-0 relative overflow-hidden">
              <span className="material-symbols-outlined text-xl text-[#fd8867]">
                grid_view
              </span>
            </div>
            <div>
              <TypewriterHeading text="WanderWall" className="font-headline-sm text-2xl text-[#050e1c]" />
              <p className="font-label-caps text-[10px] text-[#9f4125] font-semibold tracking-widest uppercase">
                Community Scrapbook & Trip Verification
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* XP Pill Counter */}
            <motion.div
              animate={showXpAnim ? { scale: [1, 1.15, 1] } : {}}
              className="bg-white/80 border border-[#c5c6cc]/40 px-3.5 py-1.5 rounded-full shadow-xs flex items-center gap-2 cursor-pointer hover:border-[#9f4125] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#9f4125] animate-ping" />
              <span className="material-symbols-outlined text-base text-[#fd8867]">
                military_tech
              </span>
              <span className="font-label-caps text-xs font-extrabold text-[#050e1c]">
                {xp} XP
              </span>
            </motion.div>

            <div className="w-9 h-9 rounded-full overflow-hidden border border-[#c5c6cc]/30 shadow-xs">
              <img src={USER_PROFILE.avatar} alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-6 lg:px-12 py-8 space-y-8">
        {/* Intro Banner */}
        <div className="bg-gradient-to-r from-[#050e1c] via-[#14213d] to-[#050e1c] text-white rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-2xl relative z-10">
            <span className="bg-[#9f4125] text-white text-[10px] font-label-caps px-3 py-1 rounded-full uppercase tracking-widest font-semibold inline-block">
              🧵 Community Wall & Proof Verification
            </span>
            <h2 className="font-headline-md text-2xl md:text-3xl text-white">
              Plan trips that feel like play — share real memories
            </h2>
            <p className="font-body-md text-xs text-white/80 leading-relaxed">
              Explore authentic postcards from verified travelers, upload activity proof from your active itinerary to earn XP badges, or generate an editorial scrapbook collage.
            </p>
          </div>

          <div className="flex gap-2 shrink-0 relative z-10">
            <button
              onClick={() => setActiveSubTab('create')}
              className="bg-gradient-to-r from-[#9f4125] to-[#fd8867] text-white px-5 py-2.5 rounded-2xl font-label-caps text-xs font-bold hover:brightness-110 transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">photo_album</span>
              <span>Create Collage</span>
            </button>
          </div>
        </div>

        {/* Sub Navigation Bar */}
        <div className="flex items-center gap-2 border-b border-[#c5c6cc]/30 pb-3 overflow-x-auto minimal-scrollbar">
          <button
            onClick={() => setActiveSubTab('wall')}
            className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
              activeSubTab === 'wall'
                ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-md'
                : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">forum</span>
            <span>Community Wall</span>
            <span className="bg-[#9f4125] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
              {posts.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('proof')}
            className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
              activeSubTab === 'proof'
                ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-md'
                : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">verified</span>
            <span>Upload Activity Proof</span>
            <span className="bg-[#fd8867] text-[#050e1c] text-[10px] px-2 py-0.5 rounded-full font-bold">
              +15 XP
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('create')}
            className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
              activeSubTab === 'create'
                ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-md'
                : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">auto_awesome_motion</span>
            <span>Create Scrapbook Collage</span>
          </button>
        </div>

        {/* SUB TAB 1: COMMUNITY WALL */}
        {activeSubTab === 'wall' && (
          <div className="space-y-6">
            <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
              {posts.map((post, idx) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`break-inside-avoid bg-white rounded-2xl p-4 border border-[#c5c6cc]/30 shadow-lg hover:shadow-2xl transition-all group relative overflow-hidden ${
                    idx % 3 === 0
                      ? 'rotate-[-1deg]'
                      : idx % 3 === 1
                      ? 'rotate-[1deg]'
                      : 'rotate-[-0.5deg]'
                  }`}
                >
                  {/* Verified Tag */}
                  <div className="absolute top-6 left-6 z-10 flex items-center gap-1">
                    <span
                      className={`text-[9px] font-label-caps font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md text-white ${
                        post.verified ? 'bg-[#1f6f63]' : 'bg-[#9f4125]'
                      }`}
                    >
                      {post.verified ? '✓ Verified Trip' : 'Community'}
                    </span>
                  </div>

                  {/* Image */}
                  <div className="relative rounded-xl overflow-hidden aspect-[4/5] bg-black/5 mb-3 border border-black/5">
                    <img
                      src={post.img}
                      alt={post.place}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Details */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-sm text-lg text-[#050e1c]">
                        {post.place}
                      </h3>
                      <button
                        onClick={(e) => {
                          handleLikePost(post.id);
                          awardXP(5, e);
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-[#9f4125] hover:scale-110 transition-transform cursor-pointer bg-[#9f4125]/10 px-2.5 py-1 rounded-full"
                      >
                        <span>♥</span>
                        <span>{post.likes}</span>
                      </button>
                    </div>

                    <p className="font-body-md text-xs text-[#44474c] line-clamp-2">
                      {post.caption}
                    </p>

                    <div className="pt-2 border-t border-[#c5c6cc]/20 flex items-center justify-between text-[10px] font-label-caps text-[#75777d]">
                      <span className="font-bold text-[#050e1c]">{post.user}</span>
                      <span>{post.date || 'Recent'}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* SUB TAB 2: UPLOAD PROOF */}
        {activeSubTab === 'proof' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#c5c6cc]/30 shadow-xl space-y-6">
            <div className="border-b border-[#c5c6cc]/20 pb-4 space-y-1">
              <div className="flex items-center gap-2 text-[#9f4125]">
                <span className="material-symbols-outlined text-xl">workspace_premium</span>
                <h3 className="font-headline-sm text-2xl text-[#050e1c]">
                  Activity Proof Verification
                </h3>
              </div>
              <p className="font-body-md text-xs text-[#44474c]">
                Upload a real photo for each itinerary landmark or activity to prove your expedition progress. Each verified proof earns +15 XP and can be instantly posted to the WanderWall community!
              </p>
            </div>

            <div className="space-y-4">
              {activityProofItems.map((item) => {
                const isUploaded = Boolean(proofs[item.key]);
                return (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl border border-[#c5c6cc]/40 bg-[#fbf9f4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-[#9f4125]/40"
                  >
                    <div className="flex items-center gap-4">
                      {isUploaded ? (
                        <img
                          src={proofs[item.key]}
                          alt="Proof thumb"
                          className="w-14 h-14 rounded-xl object-cover border-2 border-[#1f6f63] shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl border-2 border-dashed border-[#c5c6cc] flex items-center justify-center text-[#75777d] bg-white shrink-0">
                          <span className="material-symbols-outlined text-xl">photo_camera</span>
                        </div>
                      )}

                      <div>
                        <h4 className="font-headline-sm text-base text-[#050e1c]">
                          {item.label}
                        </h4>
                        <span className="text-[11px] font-label-caps text-[#75777d] block mt-0.5">
                          {isUploaded ? '✓ Verified Proof Attached (+15 XP)' : 'Awaiting Proof Photo'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleTriggerProof(item.key)}
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-xl font-label-caps text-xs font-semibold cursor-pointer transition-all ${
                          isUploaded
                            ? 'bg-[#1f6f63] text-white hover:bg-[#154d45]'
                            : 'bg-[#050e1c] text-white hover:bg-[#9f4125]'
                        }`}
                      >
                        {isUploaded ? 'Replace Proof' : 'Upload Proof'}
                      </button>

                      {isUploaded && (
                        <button
                          onClick={() => handleShareProofToWall(item.key)}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl font-label-caps text-xs font-semibold bg-gradient-to-r from-[#9f4125] to-[#fd8867] text-white hover:brightness-110 cursor-pointer transition-all flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">share</span>
                          <span>Share to Wall</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUB TAB 3: CREATE SCRAPBOOK COLLAGE */}
        {activeSubTab === 'create' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#c5c6cc]/30 shadow-xl space-y-8">
            <div className="border-b border-[#c5c6cc]/20 pb-4 space-y-1">
              <div className="flex items-center gap-2 text-[#9f4125]">
                <span className="material-symbols-outlined text-xl">auto_awesome_motion</span>
                <h3 className="font-headline-sm text-2xl text-[#050e1c]">
                  Scrapbook Collage Builder
                </h3>
              </div>
              <p className="font-body-md text-xs text-[#44474c]">
                Upload your trip photos and select a visual theme to generate an editorial collage frame.
              </p>
            </div>

            {/* Dropzone Upload */}
            <div
              onClick={() => collageFileInputRef.current?.click()}
              className="border-2 border-dashed border-[#c5c6cc] hover:border-[#050e1c] bg-[#fbf9f4] hover:bg-[#f5f0e6] rounded-2xl p-8 text-center cursor-pointer transition-colors space-y-2"
            >
              <div className="w-12 h-12 rounded-full bg-[#050e1c] text-white flex items-center justify-center mx-auto shadow-md">
                <span className="material-symbols-outlined text-2xl">add_a_photo</span>
              </div>
              <h4 className="font-headline-sm text-lg text-[#050e1c]">
                Upload Your Trip Photos
              </h4>
              <p className="font-body-md text-xs text-[#75777d]">
                Click or drag images here to add photos to your collage builder.
              </p>
            </div>

            {/* Uploaded Photos Preview Strip */}
            {collagePhotos.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-label-caps text-[#050e1c] font-bold block">
                  Uploaded Photos ({collagePhotos.length})
                </span>
                <div className="flex gap-3 overflow-x-auto pb-2 minimal-scrollbar">
                  {collagePhotos.map((src, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-black/10 group">
                      <img src={src} alt="Thumb" className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleRemoveCollagePhoto(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#9f4125] text-white flex items-center justify-center text-xs font-bold shadow-md cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Theme Selectors */}
            <div className="space-y-3">
              <h4 className="font-headline-sm text-lg text-[#050e1c]">
                Choose Scrapbook Theme
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    id: 'vintage',
                    title: 'Vintage Scrapbook',
                    desc: 'Polaroid frames, paper texture, stamps',
                  },
                  {
                    id: 'modern',
                    title: 'Modern Minimal',
                    desc: 'Clean cards, soft elevation',
                  },
                  {
                    id: 'minimal',
                    title: 'Grid View',
                    desc: 'Tight align, full bleed photos',
                  },
                  {
                    id: 'dump',
                    title: 'Aesthetic Photo Dump',
                    desc: 'Scattered tilt, dreamy gradient',
                  },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTheme(t.id as any)}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                      selectedTheme === t.id
                        ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-md'
                        : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/40 hover:bg-white'
                    }`}
                  >
                    <span className="font-headline-sm text-base block font-bold">
                      {t.title}
                    </span>
                    <span
                      className={`text-[11px] block mt-1 ${
                        selectedTheme === t.id ? 'text-white/70' : 'text-[#75777d]'
                      }`}
                    >
                      {t.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={() => setGeneratedCollage(true)}
              disabled={collagePhotos.length === 0}
              className="w-full py-3.5 rounded-2xl bg-[#050e1c] text-white font-label-caps text-xs hover:bg-[#9f4125] transition-colors disabled:opacity-40 cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">auto_awesome</span>
              <span>Generate Scrapbook Collage</span>
            </button>

            {/* Generated Collage Display */}
            {generatedCollage && collagePhotos.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="pt-6 border-t border-[#c5c6cc]/20 space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-headline-sm text-xl text-[#050e1c]">
                    Collage Preview ({selectedTheme.toUpperCase()})
                  </h4>
                  <span className="text-xs font-label-caps text-[#9f4125] font-bold">
                    ✓ Rendered
                  </span>
                </div>

                {/* THEME 1: VINTAGE SCRAPBOOK */}
                {selectedTheme === 'vintage' && (
                  <div className="bg-[#efe3c8] border-2 border-[#c9a25b] rounded-3xl p-6 shadow-2xl relative overflow-hidden space-y-4">
                    <div className="flex flex-wrap gap-6 justify-center items-center">
                      {collagePhotos.map((src, idx) => (
                        <div
                          key={idx}
                          className={`bg-white p-3 pb-8 rounded-xl shadow-xl border border-black/10 w-48 relative ${
                            idx % 2 === 0 ? 'rotate-[-3deg]' : 'rotate-[2deg]'
                          }`}
                        >
                          <div className="w-full h-40 rounded-lg overflow-hidden border border-black/5 bg-black/5">
                            <img src={src} alt="Photo" className="w-full h-full object-cover" />
                          </div>
                          <span className="absolute bottom-2 right-3 font-headline-sm text-[10px] text-[#75777d]">
                            ✦ Memory #{idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* THEME 2: MODERN */}
                {selectedTheme === 'modern' && (
                  <div className="bg-[#f7f5f0] border border-[#c5c6cc]/30 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {collagePhotos.map((src, idx) => (
                        <div key={idx} className="rounded-2xl overflow-hidden aspect-square border border-black/10 shadow-md">
                          <img src={src} alt="Photo" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* THEME 3: MINIMAL GRID */}
                {selectedTheme === 'minimal' && (
                  <div className="bg-white border border-[#c5c6cc]/40 rounded-2xl p-2 shadow-md">
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1">
                      {collagePhotos.map((src, idx) => (
                        <div key={idx} className="aspect-square overflow-hidden">
                          <img src={src} alt="Photo" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* THEME 4: AESTHETIC DUMP */}
                {selectedTheme === 'dump' && (
                  <div className="bg-gradient-to-br from-[#f7eedf] to-[#f1e1e6] border border-[#fd8867]/30 rounded-3xl p-6 shadow-xl">
                    <div className="flex flex-wrap gap-4 justify-center items-center">
                      {collagePhotos.map((src, idx) => (
                        <div
                          key={idx}
                          className={`w-36 h-48 rounded-2xl overflow-hidden border border-white/40 shadow-xl ${
                            idx % 2 === 0 ? 'rotate-[-5deg]' : 'rotate-[4deg] mt-3'
                          }`}
                        >
                          <img src={src} alt="Photo" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Post To Wall Bar */}
                <div className="bg-[#fbf9f4] p-4 rounded-2xl border border-[#c5c6cc]/30 flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="text"
                    placeholder="Add a caption for the WanderWall community..."
                    value={collageCaption}
                    onChange={(e) => setCollageCaption(e.target.value)}
                    className="flex-1 w-full bg-white border border-[#c5c6cc]/40 rounded-xl px-4 py-2.5 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                  />
                  <button
                    onClick={handlePostCollageToWall}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1f6f63] text-white font-label-caps text-xs hover:bg-[#154d45] transition-colors cursor-pointer shadow-md whitespace-nowrap"
                  >
                    Post to WanderWall (+30 XP)
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
