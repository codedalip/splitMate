import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    id: '01',
    title: 'Create Group',
    description:
      'Add friends, pick trip currency, and copy the shareable link. No signups or logins required.',
    highlight: 'splitmate.app/g/goa-trip',
  },
  {
    id: '02',
    title: 'Record Bills',
    description:
      'Whenever someone pays for lunch, cabin rent, or fuel, record amount and select who participated.',
    highlight: 'Equal  •  Unequal  •  Percentage',
  },
  {
    id: '03',
    title: 'Settle Up',
    description:
      'Review the greedy settlement plan, transfer via UPI or bank, and mark as settled in one tap.',
    highlight: '6 Debts  →  2 Transfers',
  },
];

export const HowItWorksSection = ({ onGetStarted }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-cycle vertically when user is not hovering/interacting
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeStep = STEPS[activeIndex];

  // Vertical tick ruler: 25 subtle ticks along the left edge
  const TOTAL_TICKS = 25;
  const activeTickCenter = Math.round(((activeIndex + 0.5) / STEPS.length) * (TOTAL_TICKS - 1));

  return (
    <section
      id="how-it-works"
      className="py-24 px-6 sm:px-12 bg-[#000000] relative overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-6xl mx-auto"
      >
        {/* Section Eyebrow & Heading */}
        <div className="mb-14 sm:mb-16">
          <h2 className="text-xs font-bold text-[#1E6EF3] uppercase tracking-widest mb-2 font-mono">
            THREE SIMPLE STEPS
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How SplitMate Works
          </h3>
        </div>

        {/* Interactive Split Layout: Left Vertical Headings + Arrow | Right Framer Motion Card */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          {/* LEFT: Ruler Ticks + Large Stacked Vertical Headings with Moving Arrow */}
          <div className="lg:col-span-6 relative flex items-stretch select-none">
            {/* Precision Left Tick Ruler */}
            <div
              aria-hidden="true"
              className="hidden sm:flex flex-col justify-between py-4 pr-6 w-8 shrink-0"
            >
              {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
                const dist = Math.abs(i - activeTickCenter);
                const isNear = dist <= 2;
                const width = dist === 0 ? 18 : dist === 1 ? 12 : dist === 2 ? 8 : 5;
                return (
                  <motion.div
                    key={i}
                    animate={{
                      width,
                      backgroundColor: isNear ? '#1E6EF3' : '#2a2f36',
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="h-[1px] rounded-full"
                  />
                );
              })}
            </div>

            {/* Stacked Vertical Headings */}
            <div className="flex flex-col justify-center gap-3 sm:gap-5 w-full">
              {STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className="group relative flex items-center text-left py-2 sm:py-3 cursor-pointer focus:outline-none w-full"
                  >
                    {/* Gliding Framer Motion Arrow */}
                    {isActive && (
                      <motion.span
                        layoutId="how-it-works-arrow"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute left-0 flex items-center justify-center text-[#1E6EF3]"
                      >
                        <ArrowRight className="w-7 h-7 sm:w-9 sm:h-9 stroke-[2.5]" />
                      </motion.span>
                    )}

                    {/* Heading Text shifts right smoothly when active to make room for the arrow */}
                    <motion.div
                      animate={{ x: isActive ? 44 : 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="flex items-baseline gap-3"
                    >
                      <span
                        className={`text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight transition-colors duration-200 ${
                          isActive
                            ? 'text-white'
                            : 'text-[#555c65] group-hover:text-slate-300'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span
                        className={`text-xs font-mono font-bold transition-colors duration-200 ${
                          isActive ? 'text-[#1E6EF3]' : 'text-[#3a4048]'
                        }`}
                      >
                        {step.id}
                      </span>
                    </motion.div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Clean, Minimal Framer Motion Card */}
          <div className="lg:col-span-6">
            <div className="relative h-[280px] sm:h-[300px] w-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 22, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -22, scale: 0.97 }}
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 28,
                  }}
                  className="h-full w-full rounded-3xl bg-[#0A0E17] border border-white/[0.08] p-8 sm:p-10 flex flex-col justify-between shadow-2xl"
                >
                  {/* Step Number */}
                  <span className="text-sm font-mono font-bold text-[#1E6EF3]">
                    {activeStep.id}
                  </span>

                  {/* Title & Description */}
                  <div className="my-auto">
                    <h4 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
                      {activeStep.title}
                    </h4>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
                      {activeStep.description}
                    </p>
                  </div>

                  {/* Clean Single-Line Highlight */}
                  <div className="pt-4 border-t border-white/[0.06]">
                    <span className="text-xs sm:text-sm font-mono font-medium text-[#1E6EF3]">
                      {activeStep.highlight}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
