'use client';

import { memo } from 'react';
import { Play } from 'lucide-react';
import { FileDetails } from '../../core/types';
import { CustomAudioPlayer } from './custom-audio-player';

interface MediaPreviewProps {
  activeFile: FileDetails;
  validationWarning?: string | null;
}

export const MediaPreview = memo(function MediaPreview({ activeFile, validationWarning }: MediaPreviewProps) {
  const isVideo = activeFile.type === 'video';
  const isImage = activeFile.type === 'image';
  
  // Check if we should render a fallback player or visual card
  // If we have a validationWarning or it's a known non-native audio extension, use fallback card
  const fileName = activeFile.name.toLowerCase();
  const isNonPlayableAudio = !isVideo && !isImage && (
    validationWarning !== null ||
    /\.(flac|ogg|opus|wma|amr|mid|midi|aif|aiff|weba)$/.test(fileName)
  );

  if (isNonPlayableAudio) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-zinc-900/60 to-black/80 rounded-2xl overflow-hidden border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.05)] backdrop-blur-3xl relative group transition-all duration-500 hover:border-white/20" dir="rtl">
      {/* Film Grain/Noise Effect */}
      <span className="absolute inset-0 pointer-events-none opacity-[0.04] bg-repeat mix-blend-overlay z-0" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")" }} />
      
      {/* Top right label */}
      <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 z-20 border border-white/5 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Play className="w-3 h-3 text-zinc-300 fill-current" />
        <span className="text-xs font-medium text-zinc-300">پیش‌نمایش محلی</span>
      </div>
      
      <div className="relative z-10 w-full h-full flex items-center justify-center p-1">
        {isVideo ? (
          <video src={activeFile.url} controls className="w-full max-h-[350px] object-contain rounded-xl bg-black/40" />
        ) : isImage ? (
          <img src={activeFile.url} alt={activeFile.name} className="w-full max-h-[350px] object-contain rounded-xl" />
        ) : (
          <div className="p-8 w-full flex items-center justify-center">
            <CustomAudioPlayer key={activeFile.url} src={activeFile.url} />
          </div>
        )}
      </div>
    </div>
  );
});

