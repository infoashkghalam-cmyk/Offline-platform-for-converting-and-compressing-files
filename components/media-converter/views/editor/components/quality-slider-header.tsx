'use client';

import { memo } from 'react';

import { Sparkles, Sliders } from 'lucide-react';
import { toPersianDigits } from '../helpers/quality-helpers';

interface QualitySliderHeaderProps {
  compressionColorClass: string;
  compressionLabel: string;
  mobileLabel: string;
  c: number;
}

export const QualitySliderHeader = memo(function QualitySliderHeader({
  compressionColorClass,
  compressionLabel,
  mobileLabel,
  c,
}: QualitySliderHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2.5 text-xs sm:text-sm">
      <div className="flex items-center gap-1.5 text-zinc-400 shrink-0">
        <Sliders className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
        <span className="text-[11px] sm:text-xs font-medium" style={{ fontFamily: 'var(--font-vazirmatn)' }}>
          میزان فشرده‌سازی
        </span>
      </div>
      
      <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg min-w-0 max-w-[65%] sm:max-w-none">
        <Sparkles className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${compressionColorClass} shrink-0`} />
        <span 
          className={`text-[10px] sm:text-xs font-semibold ${compressionColorClass} truncate`}
          style={{ fontFamily: 'var(--font-vazirmatn)' }}
        >
          <span className="hidden sm:inline">{compressionLabel}</span>
          <span className="inline sm:hidden">{mobileLabel}</span>
        </span>
        <span className="text-xs text-zinc-500 font-sans select-none shrink-0" style={{ fontFamily: 'var(--font-vazirmatn)' }}>|</span>
        <span 
          className="text-[10px] sm:text-xs font-bold text-zinc-200 font-sans tracking-tight shrink-0"
          style={{ fontFamily: 'var(--font-vazirmatn)' }}
        >
          ٪{toPersianDigits(c)}
        </span>
      </div>
    </div>
  );
});
