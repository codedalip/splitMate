import React from 'react';
import { Share2, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

export const Navbar = ({
  pageTitle,
  onNavigateLanding,
  currentGroup,
  onBack,
  onShareGroup,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-gradient-to-b from-[#000000] via-[#000000]/85 to-transparent backdrop-blur-[3px] pb-3">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Optional Group Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            onClick={onNavigateLanding}
            className="flex items-center gap-2.5 cursor-pointer select-none group shrink-0"
            title="Back to Home"
          >
            <div className="flex flex-col gap-1 w-5">
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
              <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
            </div>
            <span className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-[#7EBDF7] transition-colors">
              SplitMate
            </span>
          </div>

          {currentGroup && (
            <>
              <span className="text-slate-600 select-none hidden sm:inline">/</span>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="px-2.5 py-1 text-slate-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors inline-flex items-center gap-1.5 text-xs font-semibold shrink-0"
                  title="Back to Groups"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Groups</span>
                </button>
              )}
              <span className="text-slate-600 select-none hidden sm:inline">/</span>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate hidden sm:block">
                {pageTitle}
              </h1>
            </>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {currentGroup ? (
            <Button
              variant="outline"
              size="sm"
              icon={Share2}
              onClick={onShareGroup}
              className="text-xs"
            >
              <span className="hidden sm:inline">Share Link</span>
            </Button>
          ) : (
            <button
              type="button"
              onClick={onNavigateLanding}
              className="px-4 py-1.5 rounded-xl bg-[#161616] hover:bg-[#222222] border border-white/[0.08] text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all cursor-pointer"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
