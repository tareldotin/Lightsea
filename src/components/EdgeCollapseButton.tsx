import React from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react';

interface EdgeCollapseButtonProps {
  edge: 'left' | 'right' | 'bottom';
  collapsed: boolean;
  onToggle: () => void;
}

export const EdgeCollapseButton: React.FC<EdgeCollapseButtonProps> = ({
  edge,
  collapsed,
  onToggle,
}) => {
  if (edge === 'left') {
    const Icon = collapsed ? ChevronRight : ChevronLeft;
    return (
      <button
        type="button"
        onClick={onToggle}
        title={collapsed ? 'Expand Left Panel' : 'Collapse Left Panel'}
        className="w-[14px] h-14 bg-[#141414] hover:bg-[#260000] border-y border-r border-[#260000] hover:border-[#e60000] flex items-center justify-center text-[#e60000] hover:text-white transition-colors cursor-pointer z-20 shrink-0 self-center rounded-r-[2px]"
      >
        <Icon className="w-3 h-3" />
      </button>
    );
  }

  if (edge === 'right') {
    const Icon = collapsed ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        onClick={onToggle}
        title={collapsed ? 'Expand Right Panel' : 'Collapse Right Panel'}
        className="w-[14px] h-14 bg-[#141414] hover:bg-[#260000] border-y border-l border-[#260000] hover:border-[#e60000] flex items-center justify-center text-[#e60000] hover:text-white transition-colors cursor-pointer z-20 shrink-0 self-center rounded-l-[2px]"
      >
        <Icon className="w-3 h-3" />
      </button>
    );
  }

  const Icon = collapsed ? ChevronUp : ChevronDown;
  return (
    <button
      type="button"
      onClick={onToggle}
      title={collapsed ? 'Expand Filmstrip' : 'Collapse Filmstrip'}
      className="h-[13px] w-16 bg-[#141414] hover:bg-[#260000] border-x border-t border-[#260000] hover:border-[#e60000] flex items-center justify-center text-[#e60000] hover:text-white transition-colors cursor-pointer z-20 mx-auto rounded-t-[2px]"
    >
      <Icon className="w-3 h-3" />
    </button>
  );
};
