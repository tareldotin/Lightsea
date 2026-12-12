import React from 'react';
import { Upload, SlidersHorizontal } from 'lucide-react';
import type { ModuleType } from '../types/lightroom';

interface TopHeaderBarProps {
  activeModule: ModuleType;
  onSelectModule: (mod: ModuleType) => void;
  onImportClick: () => void;
  activePhotoTitle: string;
}

const MODULES: ModuleType[] = ['Library', 'Develop', 'Export'];

export const TopHeaderBar: React.FC<TopHeaderBarProps> = ({
  activeModule,
  onSelectModule,
  onImportClick,
  activePhotoTitle,
}) => {
  return (
    <header
      className="h-[40px] min-h-[40px] w-full bg-[#0d0d0d] border-b border-[#260000] flex items-center justify-between px-3 select-none z-30"
    >
      {/* Left: App Logo & Catalog Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-[3px] bg-[#141414] border border-[#e60000] flex items-center justify-center shadow-[0_0_8px_rgba(230,0,0,0.25)]">
            <span className="text-[11px] font-bold tracking-tight text-white">LrC</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[12px] font-semibold tracking-wide text-white">
              Lightroom Classic
            </span>
            <span className="text-[11px] text-[#a3a3a3] hidden sm:inline">
              — {activePhotoTitle}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onImportClick}
          title="Import local image"
          className="ml-2 flex items-center gap-1.5 px-2 py-0.5 text-[11px] text-[#a3a3a3] hover:text-white bg-[#141414] hover:bg-[#1f0505] border border-[#260000] hover:border-[#990000] rounded-[2px] transition-colors cursor-pointer"
        >
          <Upload className="w-3 h-3 text-[#e60000]" />
          <span>Import...</span>
        </button>
      </div>

      {/* Right: Module Picker */}
      <nav className="flex items-center h-full gap-1" aria-label="Module Picker">
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#a3a3a3] mr-1.5 hidden md:block" />
        {MODULES.map((mod) => {
          const isActive = activeModule === mod;
          return (
            <button
              key={mod}
              type="button"
              onClick={() => onSelectModule(mod)}
              className={`relative h-full px-3.5 text-[12px] tracking-wide transition-colors cursor-pointer flex items-center ${
                isActive
                  ? 'text-[#e60000] font-semibold bg-[#141414]'
                  : 'text-[#a3a3a3] hover:text-white font-medium hover:bg-[#141414]/60'
              }`}
            >
              {mod}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#e60000] shadow-[0_0_6px_#e60000]" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
