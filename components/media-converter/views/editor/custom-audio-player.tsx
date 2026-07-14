'use client';

import { Play, Pause } from 'lucide-react';
import { useRef, useState } from 'react';

export function CustomAudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        if (audioRef.current.currentTime >= audioRef.current.duration) {
          audioRef.current.currentTime = 0;
          setProgress(0);
        }
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const cur = audioRef.current.currentTime || 0;
      const dur = audioRef.current.duration || 0;
      setCurrentTime(cur);
      if (dur > 0 && !isNaN(dur)) {
        setProgress(Math.max(0, Math.min(100, (cur / dur) * 100)));
      } else {
        setProgress(0);
      }
    }
  };

  const handleLoadedMetadata = () => audioRef.current && setDuration(audioRef.current.duration);

  const handleProgressBarInteraction = (e: React.PointerEvent<HTMLDivElement>) => {
    if (audioRef.current && duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const newProgress = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      audioRef.current.currentTime = (newProgress / 100) * duration;
      setProgress(newProgress);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    handleProgressBarInteraction(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 1) handleProgressBarInteraction(e);
  };

  const formatTime = (t: number) => isNaN(t) ? '0:00' : `${Math.floor(t/60)}:${Math.floor(t%60).toString().padStart(2, '0')}`;

  return (
    <div className="w-full max-w-sm bg-zinc-900/60 backdrop-blur-xl rounded-[24px] border border-white/10 p-5 shadow-2xl flex flex-col gap-4 mx-auto" dir="ltr">
      <audio 
        ref={audioRef} 
        src={src} 
        onTimeUpdate={handleTimeUpdate} 
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
      <div className="flex items-center gap-5">
        <button 
          onClick={togglePlay}
          className="w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)]"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black ml-1" />}
        </button>
        
        <div className="flex-1 flex flex-col justify-center gap-2.5 h-full">
           <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 px-1 font-medium tracking-widest">
             <span>{formatTime(currentTime)}</span>
             <span>{formatTime(duration)}</span>
           </div>
           
           <div 
             className="relative w-full h-2 bg-black/40 rounded-full overflow-hidden group flex items-center shadow-inner cursor-pointer"
             onPointerDown={handlePointerDown}
             onPointerMove={handlePointerMove}
           >
             <div className="absolute top-0 left-0 h-full bg-white/20 w-full rounded-full pointer-events-none" />
             <div className="absolute top-0 left-0 h-full bg-white rounded-full transition-all duration-75 pointer-events-none" style={{ width: `${progress}%` }}>
               <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,1)] translate-x-1" />
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
