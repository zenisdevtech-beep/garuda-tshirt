'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] w-full overflow-hidden bg-garud-teal-deep grain flex flex-col justify-between">
      {/* Background Photography */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 opacity-35 mix-blend-luminosity"
        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80&fit=crop)` }}
      />

      {/* Deep Peacock Teal Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-garud-teal-deep via-garud-teal/75 to-garud-teal-deep/85" />
      <div className="absolute inset-0 bg-gradient-to-r from-garud-teal-deep/95 via-garud-teal/55 to-transparent" />

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center max-w-5xl w-full mx-auto px-6 md:px-16 py-16">
        <div className="w-full flex flex-col items-center text-center">
          {/* Centered Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="flex flex-col items-center text-center"
          >
            <p className="text-garud-cream/80 text-[10px] sm:text-xs tracking-[0.22em] sm:tracking-mega uppercase font-semibold mb-4 sm:mb-5 flex items-center justify-center gap-3">
              <span className="w-8 sm:w-10 h-[1px] bg-garud-ochre inline-block flex-shrink-0" />
              Mythic Indian Streetwear · AW 2024
              <span className="w-8 sm:w-10 h-[1px] bg-garud-ochre inline-block flex-shrink-0" />
            </p>

            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] leading-[0.95] tracking-wider text-garud-cream mb-2 font-bold">
              BORN FROM
            </h1>
            <h1
              className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] leading-[0.95] tracking-wider mb-6 sm:mb-7 font-bold"
              style={{
                WebkitTextStroke: '1.5px #FBF4D8',
                color: 'transparent',
              }}
            >
              MYTH
            </h1>

            <p className="text-garud-cream/75 text-xs sm:text-sm md:text-base tracking-[0.14em] sm:tracking-widest uppercase mb-8 sm:mb-10 font-light max-w-lg leading-relaxed">
              Born From Myth. Made Real By Us.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/collections" className="btn-cream text-center">
                Explore Collections
              </Link>
              <Link href="/new-arrivals" className="btn-outline-cream text-center">
                New Arrivals
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="hidden md:flex absolute bottom-24 right-10 flex-col items-center gap-2 text-garud-cream/50"
        >
          <span className="text-[10px] tracking-ultra uppercase">Scroll</span>
          <ChevronDown size={14} className="animate-bounce" />
        </motion.div>
      </div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="relative z-10 bg-garud-cream border-t border-garud-cream-border"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-16 py-4 grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { num: '10,000+', label: 'Warriors' },
            { num: '50+', label: 'Styles' },
            { num: '4.9★', label: 'Avg Rating' },
          ].map((stat, i) => (
            <div key={i} className={`text-center ${i > 0 ? 'border-l border-garud-cream-border' : ''}`}>
              <p className="font-display text-lg sm:text-xl md:text-2xl text-garud-teal tracking-wider sm:tracking-widest font-bold">{stat.num}</p>
              <p className="text-[9px] sm:text-[10px] text-garud-muted tracking-[0.14em] sm:tracking-ultra uppercase font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
