import React from 'react';
import { motion } from 'motion/react';

export const AirplaneTakeoffAnimation: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Gentle Floating Background Clouds */}
      <div className="absolute inset-0 opacity-40">
        {/* Cloud Layer 1 - High altitude slow */}
        <motion.div
          animate={{ x: ['-20%', '110%'] }}
          transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
          className="absolute top-[8%] left-0 w-72 h-20 bg-gradient-to-r from-white/0 via-white/80 to-white/0 rounded-full blur-xl transform -rotate-2"
        />

        {/* Cloud Layer 2 - Mid altitude */}
        <motion.div
          animate={{ x: ['-30%', '120%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear', delay: 6 }}
          className="absolute top-[25%] left-0 w-96 h-28 bg-gradient-to-r from-white/0 via-[#e2dbcd]/60 to-white/0 rounded-full blur-2xl"
        />

        {/* Cloud Layer 3 - Low horizon warm accent */}
        <motion.div
          animate={{ x: ['-15%', '115%'] }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear', delay: 14 }}
          className="absolute top-[65%] left-0 w-[500px] h-32 bg-gradient-to-r from-white/0 via-[#d8cfbe]/50 to-white/0 rounded-full blur-2xl"
        />
      </div>

      {/* Runway / Takeoff Ground Horizon Shadow Accent (Subtle) */}
      <div className="absolute bottom-0 left-0 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#c8c1b0]/40 to-transparent blur-[1px]" />

      {/* Animated Airplane Container */}
      <motion.div
        className="absolute bottom-0 left-0 w-full h-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <motion.div
          className="absolute top-0 left-0 origin-center flex items-center justify-center"
          style={{ width: '120px', height: '60px' }}
          animate={{
            x: ['-10vw', '15vw', '55vw', '105vw'],
            y: ['75vh', '62vh', '28vh', '-15vh'],
            rotate: [10, 18, 28, 30],
            scale: [0.6, 0.85, 1.0, 0.75],
            opacity: [0, 0.9, 0.95, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            repeatDelay: 3,
            ease: [0.25, 0.1, 0.25, 1.0],
            times: [0, 0.2, 0.7, 1.0],
          }}
        >
          {/* Engine Contrail / Vapor Trail Ribbon */}
          <div className="absolute right-[85%] top-[50%] -translate-y-1/2 w-[220px] md:w-[380px] h-[8px] pointer-events-none origin-right transform rotate-1">
            {/* Top Engine Contrail */}
            <motion.div
              animate={{ opacity: [0.2, 0.7, 0.8, 0], scaleY: [1, 1.8, 2.5, 3] }}
              transition={{ duration: 12, repeat: Infinity, repeatDelay: 3, times: [0, 0.2, 0.7, 1.0] }}
              className="w-full h-full bg-gradient-to-l from-white/80 via-white/40 to-transparent rounded-full blur-[2px]"
            />
            {/* Engine Heat Shimmer Glow */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-3 bg-[#60a5fa]/40 rounded-full blur-[3px]" />
          </div>

          {/* Realistic Sleek Passenger Airliner SVG */}
          <svg
            viewBox="0 0 240 120"
            className="w-full h-full drop-shadow-md transform -rotate-6 filter brightness-[0.98]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Aircraft Metallic Body Gradient */}
              <linearGradient id="fuselageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor="#f1f5f9" />
                <stop offset="75%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>

              {/* Wing Shadow & Detail Gradient */}
              <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="60%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* Gold & Blue TripNest Accent Stripe */}
              <linearGradient id="stripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="70%" stopColor="#1d3557" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>

              {/* Tailfin Accent Gradient */}
              <linearGradient id="tailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1d3557" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
            </defs>

            {/* Rear Stabilizer Wings */}
            <path d="M 30 55 L 10 40 L 25 58 Z" fill="url(#wingGrad)" />
            <path d="M 32 60 L 15 72 L 28 62 Z" fill="url(#wingGrad)" />

            {/* Tail Fin (Vertical Stabilizer) */}
            <path d="M 28 58 L 12 20 L 38 20 L 52 56 Z" fill="url(#tailGrad)" />
            {/* Tail Fin Logo Emblem Line */}
            <path d="M 22 28 L 35 28 L 44 50 L 32 50 Z" fill="#38bdf8" opacity="0.8" />

            {/* Engine Pod - Left (Underwing) */}
            <rect x="110" y="70" width="32" height="12" rx="6" fill="#475569" />
            <rect x="136" y="72" width="6" height="8" rx="2" fill="#1e293b" />
            <circle cx="113" cy="76" r="4" fill="#38bdf8" opacity="0.6" />

            {/* Engine Pod - Right (Far Wing) */}
            <rect x="100" y="42" width="26" height="10" rx="5" fill="#334155" />

            {/* Main Swept Wing - Far side */}
            <path d="M 105 52 L 130 15 L 155 15 L 140 52 Z" fill="url(#wingGrad)" opacity="0.85" />

            {/* Fuselage / Main Body */}
            <path
              d="M 20 60 Q 20 52 50 52 L 180 52 Q 225 52 235 60 Q 225 68 180 68 L 50 68 Q 20 68 20 60 Z"
              fill="url(#fuselageGrad)"
            />

            {/* Aerodynamic Cockpit Nose Cone & Windows */}
            <path d="M 210 54 Q 228 58 235 60 Q 228 62 210 66 Z" fill="#0f172a" />
            <path d="M 212 55 Q 220 58 226 60 Q 218 59 212 57 Z" fill="#38bdf8" />

            {/* Passenger Cabin Windows Line */}
            <g fill="#0f172a" opacity="0.85">
              <circle cx="70" cy="58" r="1.5" />
              <circle cx="78" cy="58" r="1.5" />
              <circle cx="86" cy="58" r="1.5" />
              <circle cx="94" cy="58" r="1.5" />
              <circle cx="102" cy="58" r="1.5" />
              <circle cx="110" cy="58" r="1.5" />
              <circle cx="118" cy="58" r="1.5" />
              <circle cx="126" cy="58" r="1.5" />
              <circle cx="134" cy="58" r="1.5" />
              <circle cx="142" cy="58" r="1.5" />
              <circle cx="150" cy="58" r="1.5" />
              <circle cx="158" cy="58" r="1.5" />
              <circle cx="166" cy="58" r="1.5" />
              <circle cx="174" cy="58" r="1.5" />
              <circle cx="182" cy="58" r="1.5" />
              <circle cx="190" cy="58" r="1.5" />
            </g>

            {/* Elegant Body Speed Stripe */}
            <path d="M 45 61 L 205 61 Q 212 61 218 60 Q 212 60 205 60 L 45 60 Z" fill="url(#stripeGrad)" />

            {/* Main Swept Wing - Foreground */}
            <path
              d="M 115 62 L 142 102 L 170 102 L 152 62 Z"
              fill="url(#wingGrad)"
            />
            {/* Wingtip Winglet */}
            <path d="M 166 102 L 175 110 L 171 102 Z" fill="#2563eb" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
};
