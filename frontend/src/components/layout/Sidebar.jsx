import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users2,
  Receipt,
  Settings,
  Sparkles,
  PlusCircle,
} from 'lucide-react';

export const Sidebar = ({
  currentTab,
  onNavigate,
  onOpenCreateGroup,
  onSeedDemo,
  seeding,
  alwaysExpanded = false,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const expanded = alwaysExpanded || isHovered;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'groups', label: 'My Groups', icon: Users2 },
    { id: 'expenses', label: 'All Expenses', icon: Receipt },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      onMouseEnter={() => !alwaysExpanded && setIsHovered(true)}
      onMouseLeave={() => !alwaysExpanded && setIsHovered(false)}
      className={`${
        alwaysExpanded
          ? 'w-64 h-full bg-[#080808] border-r border-white/[0.08]'
          : `fixed left-3 top-3 bottom-3 z-40 rounded-2xl bg-[#111318]/95 border border-white/[0.08] shadow-2xl backdrop-blur-md transition-[width] duration-200 ease-out ${
              expanded ? 'w-[216px]' : 'w-[60px]'
            }`
      } flex flex-col select-none overflow-hidden ${className}`}
    >
      {/* Brand Header matching Landing Page Logo */}
      <div className="h-16 px-5 border-b border-white/[0.06] flex items-center shrink-0">
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-3 cursor-pointer group w-full"
          title="Back to Landing Page"
        >
          <div className="flex flex-col gap-1 w-5 shrink-0">
            <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
            <div className="h-[5px] w-full rounded-full bg-[#1E6EF3]" />
          </div>
          <span
            className={`text-base font-bold text-white tracking-tight whitespace-nowrap transition-opacity duration-150 group-hover:text-[#7EBDF7] ${
              expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            SplitMate
          </span>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="p-2.5 pt-3 shrink-0">
        <button
          onClick={onOpenCreateGroup}
          title="New Group"
          className="w-full h-10 px-2.5 bg-[#1E6EF3] hover:bg-[#155cbf] text-white rounded-xl font-semibold text-xs flex items-center transition-all active:scale-[0.98] overflow-hidden"
        >
          <div className="w-5 flex items-center justify-center shrink-0">
            <PlusCircle className="w-4 h-4" />
          </div>
          <span
            className={`ml-2.5 whitespace-nowrap transition-opacity duration-150 ${
              expanded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            New Group
          </span>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-2 space-y-1.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={!expanded ? item.label : undefined}
              className={`w-full h-10 flex items-center px-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all duration-150 overflow-hidden ${
                isActive
                  ? 'bg-[#1E6EF3]/15 text-white border border-[#1E6EF3]/30 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              <div className="w-5 flex items-center justify-center shrink-0">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-[#1E6EF3]' : 'text-slate-400'
                  }`}
                />
              </div>
              <span
                className={`ml-3 whitespace-nowrap transition-opacity duration-150 ${
                  expanded ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sample Data Trigger */}
      <div className="p-2.5 border-t border-white/[0.06] shrink-0">
        <button
          onClick={onSeedDemo}
          disabled={seeding}
          title="Load Sample Trip"
          className="w-full h-10 px-2.5 bg-[#0D1320] hover:bg-[#151e30] border border-white/[0.08] hover:border-[#1E6EF3]/30 rounded-xl flex items-center transition-all text-xs group overflow-hidden"
        >
          <div className="w-5 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#1E6EF3] group-hover:rotate-12 transition-transform" />
          </div>
          <span
            className={`ml-3 font-semibold text-slate-200 whitespace-nowrap transition-opacity duration-150 ${
              expanded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {seeding ? 'Loading Demo...' : 'Sample Trip'}
          </span>
        </button>
      </div>
    </aside>
  );
};
