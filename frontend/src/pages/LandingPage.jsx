import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DeepBookCanvas } from '../components/home/DeepBookCanvas';
import { HowItWorksSection } from '../components/home/HowItWorksSection';
import {
  ArrowRight,
  Sparkles,
  Zap,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Receipt,
  Users2,
  Split,
  ChevronRight,
  Sliders,
  DollarSign,
  PieChart,
  Layers,
  ArrowUpRight,
  Copy,
  Check,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export const PlusMarker = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    className={`text-slate-600/60 select-none ${className}`}
  >
    <path
      d="M6.75 5.25H12V6.75H6.75V12H5.25V6.75H0V5.25H5.25V0H6.75V5.25Z"
      fill="currentColor"
    />
  </svg>
);

export const LandingPage = ({ onGetStarted, onExploreFeatures }) => {
  // Stack 4 Primitives Definitions
  const stackSlides = [
    {
      title: 'Equal. Unequal. Percent.',
      subtitle: 'Three primitives, integer paise accuracy, and one financial stack.',
    },
    {
      title: '1. Equal Split (=)',
      subtitle: 'Divide dining, fuel, and trip tabs evenly with automatic paise remainder balance.',
    },
    {
      title: '2. Unequal Split (₹)',
      subtitle: 'Enter exact rupee amounts per person protected by real-time math discrepancy guards.',
    },
    {
      title: '3. Percentage Split (%)',
      subtitle: 'Assign custom ratios strictly verified to sum to exactly 100%.',
    },
  ];

  // Auto-shift state for 4 tabs
  const [activeStackSlide, setActiveStackSlide] = useState(0);
  const [isStackPaused, setIsStackPaused] = useState(false);

  // Auto-shift interval: cycles through 4 tabs every 4.2 seconds
  useEffect(() => {
    if (isStackPaused) return;
    const interval = setInterval(() => {
      setActiveStackSlide((prev) => (prev + 1) % 4);
    }, 4200);

    return () => clearInterval(interval);
  }, [isStackPaused]);

  // Typewriter effect cycling between 'Friendships.' and 'Relationships.'
  const WORDS = ['Friendships.', 'Relationships.'];
  const [wordIndex, setWordIndex] = useState(0);
  const [typedWord, setTypedWord] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentTarget = WORDS[wordIndex % WORDS.length];
    let timer;

    if (!isDeleting) {
      if (typedWord.length < currentTarget.length) {
        timer = setTimeout(() => {
          setTypedWord(currentTarget.slice(0, typedWord.length + 1));
        }, 110);
      } else {
        // Full word typed - wait 2.4s so user can read comfortably
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 2400);
      }
    } else {
      if (typedWord.length > 0) {
        // Backspacing characters
        timer = setTimeout(() => {
          setTypedWord(currentTarget.slice(0, typedWord.length - 1));
        }, 55);
      } else {
        // Fully erased - switch to next word and start typing
        setIsDeleting(false);
        setWordIndex((prev) => (prev + 1) % WORDS.length);
      }
    }

    return () => clearTimeout(timer);
  }, [typedWord, isDeleting, wordIndex]);

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 flex flex-col font-sans selection:bg-[#1E6EF3] selection:text-white relative overflow-x-hidden">
      {/* Floating Capsule Navbar */}
      <header className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none w-full">
        <div className="pointer-events-auto flex items-center justify-between gap-6 sm:gap-12 px-5 py-2.5 rounded-2xl bg-[#161616]/95 border border-white/[0.08] shadow-2xl backdrop-blur-md">
          {/* Logo: Two horizontal blue bars + Brand */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={onGetStarted}
          >
            <div className="flex flex-col gap-1 w-5">
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
            </div>
            <span className="text-white font-bold tracking-tight text-sm sm:text-base">
              SplitMate
            </span>
          </div>

          {/* Center Links */}
          <nav className="hidden sm:flex items-center gap-6 text-xs sm:text-sm font-medium text-slate-300">
            <a href="#primitives" className="hover:text-white transition-colors">
              Primitives
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
          </nav>

          {/* Action button */}
          <button
            onClick={onGetStarted}
            className="px-4 py-1.5 rounded-xl bg-[#1E6EF3] hover:bg-[#155cbf] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Launch App
          </button>
        </div>
      </header>

      {/* 3. HERO SECTION WITH KINETIC CANVAS ANIMATION - EXPANDED FULL SCREEN */}
      <section className="relative h-screen min-h-screen w-full flex flex-col items-center justify-center text-center px-6 sm:px-12 overflow-hidden">
        {/* Kinetic Canvas Wave Background - Full Screen coverage */}
        <DeepBookCanvas className="opacity-95" />

        {/* Soft top blur and gradient fade vignette */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#000000] via-[#000000]/70 to-transparent pointer-events-none z-20 backdrop-blur-[2px]" />

        {/* Soft bottom blur and gradient fade vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#000000] via-[#000000]/70 to-transparent pointer-events-none z-20 backdrop-blur-[2px]" />

        <div className="relative z-30 max-w-5xl mx-auto flex flex-col items-center justify-center my-auto">
          {/* Animated Headline with Typewriter: Split Expenses. Not Friendships. */}
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white tracking-tight leading-[1.08] mb-10 text-center select-none">
            Split Expenses.{' '}
            <br />
            <span className="text-white">Not </span>
            <span className="text-[#1E6EF3]">
              {typedWord}
            </span>
            <span className="text-[#1E6EF3] font-light animate-pulse ml-1 inline-block">|</span>
          </h1>

          {/* Action CTAs */}
          <div className="flex flex-row items-center justify-center gap-3.5 w-full sm:w-auto select-none">
            <button
              onClick={onGetStarted}
              className="h-[52px] px-8 bg-[#1E6EF3] hover:bg-[#155cbf] text-white rounded-lg font-semibold text-base sm:text-lg tracking-tight flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
            >
              Start Splitting
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('primitives');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="h-[52px] px-8 bg-[#FFFFFF] hover:bg-slate-100 text-[#000000] rounded-lg font-semibold text-base sm:text-lg tracking-tight flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
            >
              Explore
            </button>
          </div>
        </div>
      </section>

      {/* 4. THE SPLITMATE FINANCIAL STACK (LOCKED IDENTICAL HEIGHT ACROSS ALL SLIDES) */}
      <section
        id="primitives"
        className="py-16 sm:py-20 px-4 sm:px-8 md:px-12 bg-[#000000] relative"
      >
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-6xl mx-auto"
        >
          {/* Main 50/50 Grid container */}
          <div
            onMouseEnter={() => setIsStackPaused(true)}
            onMouseLeave={() => setIsStackPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-stretch"
          >
            {/* LEFT CARD: Electric Blue Card - LOCKED HEIGHT (h-[480px] sm:h-[510px]) */}
            <div className="relative h-[480px] sm:h-[510px] rounded-3xl bg-[#1E6EF3] p-7 sm:p-9 flex flex-col justify-between overflow-hidden shadow-2xl border border-blue-400/30">
              {/* White corner plus markers */}
              <PlusMarker className="absolute top-5 left-5 text-white/70" />
              <PlusMarker className="absolute top-5 right-5 text-white/70" />
              <PlusMarker className="absolute bottom-5 left-5 text-white/70" />
              <PlusMarker className="absolute bottom-5 right-5 text-white/70" />

              {/* Top Subtitle */}
              <div className="text-center pt-1">
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-white/90">
                  The SplitMate Stack
                </span>
              </div>

              {/* Center Content: Fixed-height slots prevent ANY layout jumping */}
              <div className="my-auto py-2 text-center flex flex-col items-center justify-center">
                {/* Fixed Title Slot */}
                <div className="h-[96px] sm:h-[110px] flex items-center justify-center px-2">
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-[1.12] max-w-md mx-auto transition-all duration-300">
                    {stackSlides[activeStackSlide].title}
                  </h2>
                </div>

                {/* Fixed Subtitle Slot */}
                <div className="h-[44px] sm:h-[50px] flex items-center justify-center mt-2 px-2">
                  <p className="text-white/85 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed font-normal">
                    {stackSlides[activeStackSlide].subtitle}
                  </p>
                </div>

                {/* Action button in fixed position */}
                <button
                  onClick={onGetStarted}
                  className="mt-6 px-6 py-2.5 rounded-xl bg-white text-[#1E6EF3] font-bold text-xs sm:text-sm tracking-wide shadow-md hover:bg-slate-100 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  <span>Launch Primitives</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom Interactive Pill Slider Indicator [ —— • • • ] */}
              <div className="pb-1 flex justify-center">
                <div className="px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 flex items-center gap-2.5 shadow-sm">
                  {stackSlides.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveStackSlide(idx)}
                      title={`Go to ${s.title}`}
                      className="group flex items-center cursor-pointer transition-all duration-300 focus:outline-none"
                    >
                      {activeStackSlide === idx ? (
                        <div className="h-[4px] w-7 bg-white rounded-full transition-all duration-300 shadow-sm" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-white transition-all duration-200" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT CARD: Black background - LOCKED IDENTICAL HEIGHT (h-[480px] sm:h-[510px]) */}
            <div className="relative h-[480px] sm:h-[510px] rounded-3xl bg-[#080808] border border-white/[0.08] p-7 sm:p-9 flex flex-col justify-between overflow-hidden shadow-2xl">
              {/* Subtle corner plus markers */}
              <PlusMarker className="absolute top-5 left-5 text-slate-700/60" />
              <PlusMarker className="absolute top-5 right-5 text-slate-700/60" />
              <PlusMarker className="absolute bottom-5 left-5 text-slate-700/60" />
              <PlusMarker className="absolute bottom-5 right-5 text-slate-700/60" />

              {/* Dot Grid Background */}
              <img
                src="/dots-grid.svg"
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
              />

              {/* Top Header */}
              <div className="relative z-10 flex items-center justify-between pt-1">
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-slate-400">
                  Live Ledger Preview
                </span>
                <span className="text-xs font-bold text-[#1E6EF3] px-2.5 py-0.5 rounded-full bg-[#1E6EF3]/10 border border-[#1E6EF3]/25">
                  Real-Time Math
                </span>
              </div>

              {/* Center Content: Fixed Height container (h-[320px]) so size never shifts */}
              <div className="relative z-10 my-auto h-[320px] flex flex-col justify-between py-1">
                {/* SLIDE 0: Overview */}
                {activeStackSlide === 0 && (
                  <div className="h-full flex flex-col justify-between">
                    <div className="flex items-baseline justify-between pb-2 border-b border-white/[0.08]">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                          Financial Stack
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            3 Primitives
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-[#1E6EF3]">
                            All-in-One
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-300 px-2 py-0.5 rounded-md bg-white/[0.05]">
                        Unified
                      </span>
                    </div>

                    <div className="space-y-2.5 my-auto">
                      <div className="p-3.5 sm:p-4 rounded-xl bg-[#0D1320] border border-white/[0.06] flex items-center justify-between">
                        <span className="text-sm sm:text-base font-bold text-white">
                          Equal Split (=)
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                          ₹600 / person
                        </span>
                      </div>

                      <div className="p-3.5 sm:p-4 rounded-xl bg-[#0D1320] border border-white/[0.06] flex items-center justify-between">
                        <span className="text-sm sm:text-base font-bold text-white">
                          Unequal Split (₹)
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                          Exact Rupee
                        </span>
                      </div>

                      <div className="p-3.5 sm:p-4 rounded-xl bg-[#0D1320] border border-white/[0.06] flex items-center justify-between">
                        <span className="text-sm sm:text-base font-bold text-white">
                          Percentage Split (%)
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                          100% Total
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* SLIDE 1: Equal Split */}
                {activeStackSlide === 1 && (
                  <div className="h-full flex flex-col justify-between">
                    <div className="flex items-baseline justify-between pb-2 border-b border-white/[0.08]">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                          Bill: ₹2,400.00
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            ₹600.00
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-[#1E6EF3]">
                            per person
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-300 px-2 py-0.5 rounded-md bg-white/[0.05]">
                        4 Friends
                      </span>
                    </div>

                    <div className="space-y-2 my-auto">
                      {['Dalip', 'Rahul', 'Aman', 'Krish'].map((name) => (
                        <div
                          key={name}
                          className="flex items-center justify-between px-4 py-2.5 sm:py-3 rounded-xl bg-[#0D1320] border border-white/[0.06]"
                        >
                          <span className="text-sm sm:text-base font-bold text-white">
                            {name}
                          </span>
                          <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                            ₹600.00
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SLIDE 2: Unequal Split */}
                {activeStackSlide === 2 && (
                  <div className="h-full flex flex-col justify-between">
                    <div className="flex items-baseline justify-between pb-2 border-b border-white/[0.08]">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                          Unequal Split
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            ₹3,000.00
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-[#1E6EF3]">
                            Total Bill
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1E6EF3] px-2 py-0.5 rounded-md bg-[#1E6EF3]/10 border border-[#1E6EF3]/20">
                        ₹0.00 Diff
                      </span>
                    </div>

                    <div className="space-y-2 my-auto">
                      {[
                        { name: 'Dalip', amount: '₹1,400.00' },
                        { name: 'Rahul', amount: '₹850.00' },
                        { name: 'Aman', amount: '₹450.00' },
                        { name: 'Krish', amount: '₹300.00' },
                      ].map((m) => (
                        <div
                          key={m.name}
                          className="flex items-center justify-between px-4 py-2.5 sm:py-3 rounded-xl bg-[#0D1320] border border-white/[0.06]"
                        >
                          <span className="text-sm sm:text-base font-bold text-white">
                            {m.name}
                          </span>
                          <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                            {m.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SLIDE 3: Percentage Split */}
                {activeStackSlide === 3 && (
                  <div className="h-full flex flex-col justify-between">
                    <div className="flex items-baseline justify-between pb-2 border-b border-white/[0.08]">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                          Percentage Ratios
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            ₹4,000.00
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-[#1E6EF3]">
                            100% Total
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1E6EF3] px-2 py-0.5 rounded-md bg-[#1E6EF3]/10 border border-[#1E6EF3]/20">
                        Locked
                      </span>
                    </div>

                    <div className="space-y-2 my-auto">
                      {[
                        { name: 'Dalip', pct: '40%', amount: '₹1,600.00' },
                        { name: 'Rahul', pct: '30%', amount: '₹1,200.00' },
                        { name: 'Aman', pct: '20%', amount: '₹800.00' },
                        { name: 'Krish', pct: '10%', amount: '₹400.00' },
                      ].map((m) => (
                        <div
                          key={m.name}
                          className="flex items-center justify-between px-4 py-2.5 sm:py-3 rounded-xl bg-[#0D1320] border border-white/[0.06]"
                        >
                          <span className="text-sm sm:text-base font-bold text-white">
                            {m.name}{' '}
                            <span className="text-slate-400 font-semibold text-xs ml-0.5">
                              ({m.pct})
                            </span>
                          </span>
                          <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3]">
                            {m.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Bar */}
              <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs text-slate-400 font-medium">
                <span>Integer Paise Arithmetic</span>
                <span className="text-[#1E6EF3] font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#1E6EF3]" />
                  Zero Discrepancy
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 7. HOW IT WORKS */}
      <HowItWorksSection onGetStarted={onGetStarted} />

      {/* 8. CALL TO ACTION (CTA) SECTION - SEAMLESS GRADIENT TRANSITION FROM #000000 */}
      <section className="py-24 px-6 sm:px-12 bg-gradient-to-b from-[#000000] via-[#060911] to-[#000000] relative overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Ready to Stop the Money Confusion?
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto mb-8">
            Create your first group in 5 seconds. No passwords, no credit cards, zero registration friction.
          </p>

          <button
            onClick={onGetStarted}
            className="px-9 py-4 bg-[#1E6EF3] hover:bg-[#155cbf] text-white rounded-2xl font-bold text-sm tracking-wide inline-flex items-center gap-3 transition-all cursor-pointer transform hover:-translate-y-0.5 active:scale-95 border border-blue-400/50 shadow-lg shadow-[#1E6EF3]/25"
          >
            <span>Start Splitting Expenses</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </section>

      {/* 9. MINIMAL FOOTER MATCHING HEADER */}
      <footer className="mt-auto bg-[#000000] border-t border-white/[0.06] py-10 px-6 sm:px-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Logo matching Header: Two horizontal blue bars + Brand */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="flex flex-col gap-1 w-5">
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
            </div>
            <span className="text-white font-bold tracking-tight text-sm sm:text-base">
              SplitMate
            </span>
          </div>

          {/* Contacts */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs sm:text-sm font-medium">
            <span className="text-slate-400">Contacts</span>
            <a
              href="mailto:drdzcreations@gmail.com"
              className="text-white hover:text-[#1E6EF3] transition-colors font-semibold tracking-tight"
            >
              drdzcreations@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
