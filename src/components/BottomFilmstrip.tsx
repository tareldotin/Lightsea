import React from 'react';
import { Flag, Star, Film, Plus } from 'lucide-react';
import type { PhotoItem } from '../types/lightroom';
import { computeCssFilter } from '../utils/samplePhotos';

interface BottomFilmstripProps {
  photos: PhotoItem[];
  activePhotoId: string | null;
  onSelectPhoto: (id: string) => void;
  onImportClick: () => void;
}

export const BottomFilmstrip: React.FC<BottomFilmstripProps> = ({
  photos,
  activePhotoId,
  onSelectPhoto,
  onImportClick,
}) => {
  const activeIndex = photos.findIndex((p) => p.id === activePhotoId);

  return (
    <footer className="h-[110px] min-h-[110px] w-full bg-[#0d0d0d] border-t border-[#260000] flex flex-col overflow-hidden select-none">
      {/* Mini Filmstrip Header Bar */}
      <div className="h-[22px] min-h-[22px] px-3 bg-[#141414] border-b border-[#260000] flex items-center justify-between text-[10px] text-[#a3a3a3]">
        <div className="flex items-center gap-2">
          <Film className="w-3 h-3 text-[#e60000]" />
          <span className="text-white font-semibold uppercase tracking-wider">
            Filmstrip
          </span>
          <span>
            {photos.length > 0 && activeIndex >= 0
              ? `— ${activeIndex + 1} of ${photos.length} photos`
              : `— 0 photos`}
          </span>
        </div>
        <div className="font-mono text-[#a3a3a3]">
          {activeIndex >= 0 ? photos[activeIndex]?.filename : 'No Selection'}
        </div>
      </div>

      {/* Horizontal Thumbnail Strip */}
      <div className="flex-1 px-2.5 py-1.5 flex items-center gap-2 overflow-x-auto lr-scroll">
        {/* Import + Button on Far Left */}
        <button
          type="button"
          onClick={onImportClick}
          title="Import Photos (JPG, PNG, WEBP)"
          className="h-[74px] w-[74px] min-w-[74px] bg-[#141414] hover:bg-[#330000] border border-dashed border-[#990000] hover:border-[#ff0000] rounded-[2px] flex flex-col items-center justify-center gap-1 text-white transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#ff0000]" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">
            Import +
          </span>
        </button>

        {photos.map((photo, idx) => {
          const isActive = photo.id === activePhotoId;
          const filterCss = computeCssFilter(photo.settings);
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => onSelectPhoto(photo.id)}
              className={`group relative h-[74px] w-[108px] min-w-[108px] rounded-[2px] overflow-hidden flex flex-col justify-between transition-all cursor-pointer p-[2px] ${
                isActive
                  ? 'bg-[#262626] border-2 border-[#ff0000] shadow-[0_0_10px_rgba(255,0,0,0.4)]'
                  : 'bg-[#0a0a0a] border border-[#260000] hover:border-[#990000]'
              }`}
            >
              {/* Index Number */}
              <span
                className={`absolute top-1 left-1 z-10 px-1 text-[9px] font-mono rounded-[1px] ${
                  isActive ? 'bg-[#ff0000] text-white font-bold' : 'bg-black/75 text-[#a3a3a3]'
                }`}
              >
                {idx + 1}
              </span>

              {/* Pick Flag */}
              {photo.flag === 'picked' && (
                <span className="absolute top-1 right-1 z-10 bg-black/75 p-0.5 rounded-[1px]">
                  <Flag className="w-2.5 h-2.5 text-[#ff0000]" />
                </span>
              )}

              {/* Thumbnail Image */}
              <div className="flex-1 w-full h-full flex items-center justify-center overflow-hidden bg-black">
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="w-full h-full object-cover"
                  style={{
                    filter: filterCss,
                    transform: `rotate(${photo.settings.rotation}deg)`,
                  }}
                />
              </div>

              {/* Bottom Mini Rating & Filename Bar */}
              <div
                className={`h-[15px] w-full px-1 flex items-center justify-between text-[9px] ${
                  isActive ? 'bg-[#1f1f1f]' : 'bg-[#141414]/95'
                }`}
              >
                <span className="truncate text-white/85 max-w-[60px]">
                  {photo.title}
                </span>
                <div className="flex items-center gap-[1px]">
                  {photo.rating > 0 &&
                    Array.from({ length: photo.rating }).map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        className="w-2 h-2 fill-[#ff0000] text-[#ff0000]"
                      />
                    ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </footer>
  );
};
