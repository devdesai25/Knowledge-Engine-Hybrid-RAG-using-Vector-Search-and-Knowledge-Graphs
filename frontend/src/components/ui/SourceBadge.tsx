import React from 'react';
import { SourceType } from '@/lib/api';
import { cn } from '@/lib/utils';

interface SourceBadgeProps {
  type: SourceType | 'error';
  className?: string;
  size?: 'sm' | 'default';
}

const BADGE_STYLES: Record<SourceType | 'error', string> = {
  vector: 'bg-[#DDE8D5] text-[#3F5A36] border-[#CADBBE]',
  keyword: 'bg-[#F6E7B4] text-[#7A5C0E] border-[#E8D498]',
  graph: 'bg-[#D6E4EE] text-[#2F5670] border-[#C0D4E4]',
  error: 'bg-[#F4D5D5] text-[#8A3030] border-[#E5BCBC]',
};

const BADGE_LABELS: Record<SourceType | 'error', string> = {
  vector: 'Vector',
  keyword: 'Keyword',
  graph: 'Graph',
  error: 'Notice',
};

export const SourceBadge: React.FC<SourceBadgeProps> = ({
  type,
  className,
  size = 'default',
}) => {
  const styles = BADGE_STYLES[type] || 'bg-sunken text-muted border-border';
  const labels = BADGE_LABELS[type] || type;

  return (
    <span
      className={cn(
        'inline-flex items-center font-mono font-medium rounded-btn border leading-none tracking-tight transition-colors',
        size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs',
        styles,
        className
      )}
    >
      {labels}
    </span>
  );
};

interface FootnoteMarkerProps {
  index: number;
  type?: SourceType;
  isActive?: boolean;
  onClick?: () => void;
}

const FOOTNOTE_STYLES: Record<SourceType, string> = {
  vector: 'bg-[#DDE8D5] text-[#3F5A36] hover:bg-[#D0DFCE]',
  keyword: 'bg-[#F6E7B4] text-[#7A5C0E] hover:bg-[#EFDC9F]',
  graph: 'bg-[#D6E4EE] text-[#2F5670] hover:bg-[#C6DBE8]',
};

export const FootnoteMarker: React.FC<FootnoteMarkerProps> = ({
  index,
  type = 'vector',
  isActive = false,
  onClick,
}) => {
  const colorStyles = FOOTNOTE_STYLES[type] || FOOTNOTE_STYLES.vector;

  return (
    <button
      type="button"
      onClick={onClick}
      title={`View source [${index}] (${type})`}
      className={cn(
        'inline-flex items-center justify-center align-super mx-0.5 px-1 py-0.2 rounded font-mono text-[11px] font-semibold transition-all border leading-none cursor-pointer',
        colorStyles,
        isActive
          ? 'border-accent ring-1 ring-accent font-bold scale-105 shadow-xs'
          : 'border-border/60'
      )}
    >
      [{index}]
    </button>
  );
};
