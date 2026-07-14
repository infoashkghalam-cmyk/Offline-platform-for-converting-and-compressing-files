'use client';

import { memo, useCallback } from 'react';

import { motion, AnimatePresence } from 'motion/react';
import { 
  getSmoothColor, 
  getCompressionDetails 
} from './helpers/quality-helpers';
import { QualitySliderHeader } from './components/quality-slider-header';
import { QualitySliderTrack } from './components/quality-slider-track';

interface VideoImageQualitySliderProps {
  targetQuality: string;
  setTargetQuality: (q: string) => void;
  isConverting: boolean;
  isDone: boolean;
}

export const VideoImageQualitySlider = memo(function VideoImageQualitySlider({
  targetQuality,
  setTargetQuality,
}: VideoImageQualitySliderProps) {
  // Parse targetQuality to quality value q (1 to 100)
  let q = 85;
  if (targetQuality === 'high') q = 85;
  else if (targetQuality === 'medium') q = 60;
  else if (targetQuality === 'low') q = 30;
  else {
    const parsed = parseInt(targetQuality, 10);
    if (!isNaN(parsed)) q = parsed;
  }

  // Clamp within 1 to 100 range
  q = Math.max(1, Math.min(100, q));

  // The compression level C is 101 - Q (so 1% quality is 100% compression, 100% quality is 1% compression)
  const c = 101 - q;

  // Retrieve label, color and description based on compression rate C
  const {
    compressionLabel,
    mobileLabel,
    compressionColorClass,
    description
  } = getCompressionDetails(c);

  // Smoothly interpolated glow and current color
  const dynamicColor = getSmoothColor(c);
  const glowColor = dynamicColor.replace('rgb', 'rgba').replace(')', ', 0.12)');

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const sliderVal = parseInt(e.target.value, 10);
    // map compression back to quality: Q = 101 - C
    const qualityVal = 101 - sliderVal;
    setTargetQuality(qualityVal.toString());
  }, [setTargetQuality]);

  return (
    <div 
      className="flex flex-col gap-5 bg-zinc-900/40 backdrop-blur-md p-5 rounded-2xl border border-white/[0.04] relative overflow-hidden transition-all duration-500"
      style={{
        boxShadow: `0 12px 40px -10px ${glowColor}, inset 0 1px 1px rgba(255, 255, 255, 0.03)`
      }}
    >
      {/* Decorative background glow that matches the current compression color */}
      <div 
        className="absolute -right-16 -top-16 w-32 h-32 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-30"
        style={{ backgroundColor: glowColor }}
      />

      <QualitySliderHeader
        compressionColorClass={compressionColorClass}
        compressionLabel={compressionLabel}
        mobileLabel={mobileLabel}
        c={c}
      />

      <QualitySliderTrack
        c={c}
        dynamicColor={dynamicColor}
        handleChange={handleChange}
      />

      <div className="min-h-[40px] flex items-start">
        <AnimatePresence mode="wait">
          <motion.p 
            key={description}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="text-xs text-zinc-400 leading-relaxed text-right w-full"
          >
            {description}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
});
