import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface TakeoffIntroProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const TakeoffIntro: React.FC<TakeoffIntroProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [stage, setStage] = useState<'idle' | 'spooling' | 'liftoff' | 'airborne'>('idle');
  const [speed, setSpeed] = useState(0);
  const [altitude, setAltitude] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    setStage('idle');
    setSpeed(0);
    setAltitude(0);

    // Auto-start takeoff sequence after 300ms brief pause
    const startTimer = setTimeout(() => {
      handleLaunchTakeoff();
    }, 300);

    return () => clearTimeout(startTimer);
  }, [isOpen]);

  const handleLaunchTakeoff = () => {
    if (stage !== 'idle') return;
    setStage('spooling');

    // High-Frequency Smooth Telemetry Counter Animation (Updates every 25ms)
    let currentSpeed = 0;
    let currentAlt = 0;

    const interval = setInterval(() => {
      currentSpeed += 10;
      currentAlt += 450;
      if (currentSpeed <= 480) setSpeed(currentSpeed);
      if (currentAlt <= 24000) setAltitude(currentAlt);
    }, 25);

    // Quick turbine spooling (400ms)
    const liftoffTimer = setTimeout(() => {
      setStage('liftoff');
    }, 400);

    // Airborne completion after swift flight (2500ms)
    const completeTimer = setTimeout(() => {
      setStage('airborne');
      clearInterval(interval);
      onComplete();
    }, 2500);

    // Fade out overlay (2900ms)
    const fadeTimer = setTimeout(() => {
      onClose();
    }, 2900);

    return () => {
      clearInterval(interval);
      clearTimeout(liftoffTimer);
      clearTimeout(completeTimer);
      clearTimeout(fadeTimer);
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[100] bg-[#0a1324]/85 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8 md:p-12 overflow-hidden select-none"
        >
          {/* Top Telemetry Header Bar */}
          <div className="w-full max-w-6xl mx-auto flex items-center justify-between border-b border-[#2563eb]/40 pb-4 z-30 text-[#f4f1ea]">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#38bdf8] animate-ping" />
              <div>
                <span className="font-label-caps text-xs tracking-widest text-[#93c5fd] font-bold uppercase block">
                  FLIGHT TN-808 • TRIPNEST DEPARTURES
                </span>
                <span className="text-[10px] text-[#38bdf8] font-mono">
                  DESTINATION: DISCOVER COASTAL & AZURE ESCAPES
                </span>
              </div>
            </div>

            {/* Speed & Altitude Live Gauges */}
            <div className="flex items-center gap-4 sm:gap-8 font-mono text-xs text-[#bfdbfe]">
              <div className="flex flex-col text-right">
                <span className="text-[10px] font-label-caps text-[#38bdf8]">AIRSPEED</span>
                <span className="font-bold text-sm sm:text-base text-[#f4f1ea]">{speed} KTS</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] font-label-caps text-[#38bdf8]">ALTITUDE</span>
                <span className="font-bold text-sm sm:text-base text-[#f4f1ea]">{altitude} FT</span>
              </div>
              <button
                onClick={() => {
                  onComplete();
                  onClose();
                }}
                className="bg-[#1e293b]/90 hover:bg-[#1e3a8a] text-[#93c5fd] hover:text-white px-3.5 py-1.5 rounded-full border border-[#2563eb]/50 text-xs font-label-caps transition-colors cursor-pointer ml-2"
                title="Skip to Discover"
              >
                Skip Intro ✕
              </button>
            </div>
          </div>

          {/* Environmental Runway & Coastal Blue Edge Visuals */}
          <div className="absolute inset-x-0 bottom-0 h-48 sm:h-64 pointer-events-none z-10 overflow-hidden flex flex-col justify-end">
            {/* Perspective Runway Surface */}
            <div className="w-full h-24 sm:h-32 bg-gradient-to-t from-[#0f172a] to-transparent relative flex justify-center items-end border-t border-[#2563eb]/30">
              {/* Center Dashed Runway Lines */}
              <motion.div
                animate={{ y: [0, 120] }}
                transition={{ duration: stage === 'liftoff' ? 0.1 : 0.35, repeat: Infinity, ease: 'linear' }}
                className="w-3 h-full bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent [background-size:1px_36px] [background-image:linear-gradient(to_bottom,#38bdf8_50%,transparent_50%)]"
              />
            </div>

            {/* Blue Waves/Horizon Overlay along bottom margin */}
            <div className="w-full h-20 sm:h-28 relative flex items-end justify-between px-2 text-[#1d4ed8]">
              {/* Left Coastal Wave SVG */}
              <svg className="w-64 sm:w-96 h-20 sm:h-28 text-[#1e40af] drop-shadow-lg" viewBox="0 0 300 100" fill="currentColor">
                <path d="M0 100 L0 40 Q20 10, 40 50 Q60 20, 80 60 Q100 5, 120 70 Q140 30, 160 65 Q180 15, 200 80 Q220 35, 240 75 Q260 25, 280 85 L300 100 Z" />
                <path d="M10 100 Q30 25, 50 65 Q70 15, 90 75 Q110 35, 130 80 Q150 20, 170 85 Q190 30, 210 90 L300 100 Z" fill="#2563eb" opacity="0.8" />
              </svg>

              {/* Center Runway Field Light Pillars */}
              <div className="flex-1 h-12 flex items-end justify-around px-4 opacity-75">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ rotate: [i % 2 === 0 ? -4 : 4, i % 2 === 0 ? 4 : -4] }}
                    transition={{ duration: 2 + (i % 3), repeat: Infinity, ease: 'easeInOut' }}
                    className="w-1.5 h-10 sm:h-14 bg-gradient-to-t from-[#0f1d38] via-[#1d4ed8] to-[#38bdf8] rounded-t-full origin-bottom"
                  />
                ))}
              </div>

              {/* Right Coastal Wave SVG */}
              <svg className="w-64 sm:w-96 h-20 sm:h-28 text-[#1e40af] drop-shadow-lg transform scale-x-[-1]" viewBox="0 0 300 100" fill="currentColor">
                <path d="M0 100 L0 40 Q20 10, 40 50 Q60 20, 80 60 Q100 5, 120 70 Q140 30, 160 65 Q180 15, 200 80 Q220 35, 240 75 Q260 25, 280 85 L300 100 Z" />
                <path d="M10 100 Q30 25, 50 65 Q70 15, 90 75 Q110 35, 130 80 Q150 20, 170 85 Q190 30, 210 90 L300 100 Z" fill="#2563eb" opacity="0.8" />
              </svg>
            </div>
          </div>

          {/* Drifting Clouds & Sky Particles */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-30">
            <motion.div
              animate={{ x: [0, -1200] }}
              transition={{ duration: stage === 'liftoff' ? 4 : 20, repeat: Infinity, ease: 'linear' }}
              className="w-[2400px] h-full flex gap-32 items-center justify-around"
            >
              <div className="w-80 h-28 bg-blue-200/20 rounded-full blur-2xl" />
              <div className="w-96 h-36 bg-blue-100/30 rounded-full blur-3xl" />
              <div className="w-72 h-24 bg-sky-200/20 rounded-full blur-2xl" />
            </motion.div>
          </div>

          {/* Center Display: PROMINENT LARGE AIRPLANE TAKEOFF CANVAS */}
          <div className="relative z-20 flex-1 w-full max-w-6xl mx-auto flex flex-col items-center justify-center my-auto min-h-[380px] sm:min-h-[460px] overflow-visible">
            {/* Jet Engine Thrust Exhaust Particles */}
            {(stage === 'spooling' || stage === 'liftoff') && (
              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0.3, 0.9, 1], scale: [0.8, 1.8, 2.8] }}
                transition={{ duration: stage === 'liftoff' ? 0.3 : 0.8, repeat: Infinity }}
                className="absolute w-96 h-20 bg-gradient-to-r from-transparent via-[#38bdf8]/80 to-white/90 blur-2xl rounded-full pointer-events-none -translate-x-32 translate-y-16"
              />
            )}

            {/* VERY LARGE HIGH-CRAFT AIRPLANE VECTOR - STARTING BOTTOM LEFT, FLYING TO TOP RIGHT */}
            <motion.div
              initial={{ x: '-28vw', y: '16vh', scale: 1, rotate: -6 }}
              animate={
                stage === 'idle'
                  ? {
                      x: ['-28vw', '-26vw', '-28vw'],
                      y: ['16vh', '14vh', '16vh'],
                      scale: 1,
                      rotate: [-6, -4, -6],
                    }
                  : stage === 'spooling'
                  ? {
                      x: ['-28vw', '-24vw', '-26vw'],
                      y: ['16vh', '13vh', '15vh'],
                      scale: 1.05,
                      rotate: [-6, -10, -8],
                    }
                  : stage === 'liftoff'
                  ? {
                      x: ['-26vw', '-15vw', '10vw', '45vw', '85vw'],
                      y: ['15vh', '8vh', '-16vh', '-52vh', '-95vh'],
                      scale: [1, 1.2, 1.6, 2.3, 3.2],
                      rotate: [-8, -14, -28, -38, -48],
                      opacity: [1, 1, 1, 0.85, 0],
                    }
                  : {
                      x: '85vw',
                      y: '-100vh',
                      scale: 3.5,
                      opacity: 0,
                    }
              }
              transition={{
                duration: stage === 'idle' ? 3.5 : stage === 'spooling' ? 0.4 : 2.2,
                repeat: stage === 'idle' ? Infinity : 0,
                ease: stage === 'liftoff' ? [0.16, 1, 0.3, 1] : 'easeInOut',
              }}
              className="relative cursor-pointer text-[#f4f1ea] drop-shadow-[0_35px_50px_rgba(0,0,0,0.85)] flex flex-col items-center group z-30"
              onClick={handleLaunchTakeoff}
            >
              {/* Detailed Side-Profile Commercial Airliner Facing Horizontally Right */}
              <svg
                width="400"
                height="220"
                viewBox="0 0 160 90"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-72 sm:w-96 md:w-[460px] h-auto text-[#f4f1ea] group-hover:text-[#38bdf8] transition-colors duration-300 drop-shadow-2xl"
              >
                {/* Main Fuselage Body Horizontal Side Profile */}
                <path
                  d="M12 48 C12 42, 22 36, 50 36 L120 36 C142 36, 154 42, 156 46 C158 50, 152 54, 130 54 L50 54 C24 54, 12 52, 12 48 Z"
                  fill="currentColor"
                />
                {/* Cockpit Nose Nosecone (Right facing) */}
                <path
                  d="M140 38 C152 40, 158 45, 156 46 C152 48, 142 49, 138 49 Z"
                  fill="#38bdf8"
                />
                {/* Cockpit Glass Windshield */}
                <path d="M136 40 Q144 40 148 43 L138 45 Z" fill="#0f172a" />

                {/* Cabin Windows Row (Horizontal) */}
                <g fill="#1e293b">
                  <circle cx="50" cy="42" r="1.2" />
                  <circle cx="58" cy="42" r="1.2" />
                  <circle cx="66" cy="42" r="1.2" />
                  <circle cx="74" cy="42" r="1.2" />
                  <circle cx="82" cy="42" r="1.2" />
                  <circle cx="90" cy="42" r="1.2" />
                  <circle cx="98" cy="42" r="1.2" />
                  <circle cx="106" cy="42" r="1.2" />
                  <circle cx="114" cy="42" r="1.2" />
                  <circle cx="122" cy="42" r="1.2" />
                  <circle cx="130" cy="42" r="1.2" />
                </g>

                {/* Swept Main Wing (Bottom/Side profile facing right) */}
                <path
                  d="M62 48 L88 78 C92 82, 98 80, 96 74 L82 48 Z"
                  fill="currentColor"
                  opacity="0.95"
                />
                {/* Main Wing Tip Accent */}
                <path d="M88 78 L94 82 L90 76 Z" fill="#38bdf8" />

                {/* Jet Engine Underwing Turbine Nacelle */}
                <rect x="70" y="52" width="18" height="8" rx="4" fill="#0f172a" />
                <rect x="82" y="52" width="6" height="8" rx="2" fill="#38bdf8" />
                <ellipse cx="71" cy="56" rx="2" ry="4" fill="#38bdf8" />

                {/* Tail Fin Vertical Stabilizer (Left rear facing right) */}
                <path
                  d="M18 38 L32 14 C35 10, 42 12, 40 18 L34 38 Z"
                  fill="currentColor"
                />
                {/* Tail Fin Accent Stripe */}
                <path d="M30 18 L36 12 L38 18 Z" fill="#38bdf8" />

                {/* Rear Horizontal Tail Plane */}
                <path d="M14 44 L26 34 L32 44 Z" fill="currentColor" opacity="0.85" />
              </svg>
            </motion.div>

            {/* Subtitle & Status Announcement */}
            <div className="mt-6 text-center max-w-lg mx-auto relative z-30">
              <h2 className="font-headline-md text-3xl sm:text-4xl text-[#f4f1ea] font-bold tracking-tight mb-2">
                {stage === 'idle'
                  ? 'Departing for TripNest'
                  : stage === 'spooling'
                  ? 'Engines Spooling to Full Thrust...'
                  : stage === 'liftoff'
                  ? 'Lifting Off To Discover!'
                  : 'Welcome to Discover'}
              </h2>
              <p className="text-xs sm:text-sm text-[#93c5fd] font-body-md leading-relaxed mb-6">
                {stage === 'idle'
                  ? 'Click the airliner above or press Takeoff below to launch your journey.'
                  : stage === 'liftoff'
                  ? 'Ascending to cruise altitude over azure coastline sanctuaries...'
                  : 'Arriving at curated ocean escapes & design hideaways.'}
              </p>

              {/* Takeoff Action Button */}
              {stage === 'idle' && (
                <button
                  onClick={handleLaunchTakeoff}
                  className="px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#3b82f6] text-white font-label-caps text-xs sm:text-sm tracking-wider font-bold shadow-xl transition-all hover:scale-105 flex items-center justify-center gap-2.5 mx-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">flight_takeoff</span>
                  <span>START TAKEOFF TO DISCOVER</span>
                </button>
              )}
            </div>
          </div>

          {/* Footer Navigation Bar */}
          <div className="w-full max-w-6xl mx-auto flex items-center justify-between border-t border-[#2563eb]/40 pt-4 z-30 text-xs text-[#93c5fd]">
            <span className="font-label-caps text-[10px] text-[#38bdf8] tracking-widest uppercase font-semibold">
              CRUISE HEIGHT 35,000 FT • AZURE OCEAN ROUTE
            </span>
            <span className="font-label-caps text-[11px] text-[#bfdbfe] font-medium">
              BACKGROUND BLUR ACTIVE
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
