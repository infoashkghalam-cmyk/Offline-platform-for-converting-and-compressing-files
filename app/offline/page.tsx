'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { WifiOff, Cpu, RefreshCw, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OfflinePage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isRetrying, setIsRetrying] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleRetry = () => {
    setIsRetrying(true);
    // Simulate a brief check before reloading
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    }, 800);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center" dir="rtl">
        <div className="w-10 h-10 border-2 border-t-white border-white/20 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4 md:p-8 select-none relative overflow-hidden" 
      dir="rtl"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 start-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[500px] h-[350px] md:h-[500px] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 start-1/3 -translate-x-1/2 translate-y-1/2 w-[250px] md:w-[400px] h-[250px] md:h-[400px] rounded-full bg-zinc-400/5 blur-[80px] pointer-events-none" />

      {/* Main glass card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 140 }}
        onPointerMove={handlePointerMove}
        className="group relative max-w-xl w-full rounded-2xl bg-gradient-to-br from-zinc-900/80 to-zinc-950/90 border border-white/10 backdrop-blur-2xl shadow-[0_24px_64px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)] p-6 md:p-8 overflow-hidden"
      >
        {/* Dynamic cursor-tracking spotlight highlight */}
        <span
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 hidden sm:block"
          style={{
            background: `radial-gradient(circle 200px at ${mousePosition.x}px ${mousePosition.y}px, rgba(255, 255, 255, 0.04), transparent 100%)`,
          }}
        />

        {/* Film grain noise overlay */}
        <span
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.03] mix-blend-overlay dark:opacity-[0.05]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Card header / Icon layout */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full scale-110" />
            <motion.div 
              className="relative size-16 md:size-20 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.2)] flex items-center justify-center"
              animate={{
                boxShadow: [
                  "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.2)",
                  "0 8px 32px rgba(59,130,246,0.2), inset 0 1px 1px rgba(255,255,255,0.3)",
                  "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.2)"
                ]
              }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <WifiOff className="size-8 md:size-10 text-zinc-300" />
            </motion.div>
          </div>

          <span className="text-xs font-medium tracking-wider text-zinc-400 bg-white/5 border border-white/10 rounded-full px-3 py-1 mb-4 select-none">
            حالت آفلاین فعال شد
          </span>

          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-white mb-3">
            ارتباط قطع شد، اما پردازش زنده است!
          </h1>
          
          <p className="text-sm md:text-base text-zinc-400 max-w-sm leading-relaxed">
            مبدل مدیا به گونه‌ای طراحی شده است که تمام فرآیندهای پردازش فایل‌ها را به صورت کاملاً محلی درون سیستم شما انجام می‌دهد.
          </p>
        </div>

        {/* Informative bullet points with glass styling */}
        <div className="space-y-3 mb-8">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all">
            <Cpu className="size-5 text-blue-400 mt-0.5 shrink-0" />
            <div className="text-start">
              <h3 className="text-sm font-medium text-zinc-200">پردازش ۱۰۰٪ محلی و کلاینت‌ساید</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                بدون نیاز به آپلود فایل روی هیچ سروری، فرآیند تبدیل با سرعت بالا و به کمک سخت‌افزار دستگاه شما (FFmpeg.wasm) انجام می‌شود.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all">
            <Layers className="size-5 text-purple-400 mt-0.5 shrink-0" />
            <div className="text-start">
              <h3 className="text-sm font-medium text-zinc-200 font-sans">فایل‌های پیش‌ذخیره‌شده ایمن</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                هسته پردازشی و فایل‌های کلیدی از پیش در حافظه مرورگر شما (Cache) ذخیره شده‌اند و آماده به کار هستند.
              </p>
            </div>
          </div>
        </div>

        {/* Actions section */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <Button 
            variant="default"
            size="lg"
            className="w-full sm:w-auto bg-white text-zinc-950 hover:bg-zinc-200 font-semibold px-6 shadow-lg shadow-white/5"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.location.href = '/';
              }
            }}
          >
            ورود به برنامه و شروع تبدیل فایل‌ها
          </Button>

          <Button 
            variant="outline"
            size="lg"
            className="w-full sm:w-auto border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 px-6"
            onClick={handleRetry}
            disabled={isRetrying}
          >
            {isRetrying ? (
              <>
                <RefreshCw className="size-4 animate-spin me-2" />
                در حال بررسی...
              </>
            ) : (
              <>
                <RefreshCw className="size-4 me-2" />
                تلاش مجدد اتصال
              </>
            )}
          </Button>
        </div>

        {/* Footer info label */}
        <div className="text-center mt-6 text-[10px] font-mono text-zinc-500">
          POWERED BY LOCAL FFMPEG.WASM & SERVICE WORKERS
        </div>
      </motion.div>
    </div>
  );
}
