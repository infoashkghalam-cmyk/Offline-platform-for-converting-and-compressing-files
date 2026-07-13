import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Cookie, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CookieBannerProps {
  onAcceptAll: () => void;
  onCustomSettings: () => void;
  onDeclineOptional: () => void;
}

export function CookieBanner({
  onAcceptAll,
  onCustomSettings,
  onDeclineOptional,
}: CookieBannerProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      onPointerMove={handlePointerMove}
      style={{
        ['--pointer-x' as any]: `${mousePosition.x}px`,
        ['--pointer-y' as any]: `${mousePosition.y}px`,
      } as React.CSSProperties}
      className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 rounded-2xl bg-gradient-to-br from-zinc-900/90 to-zinc-950/90 border border-white/10 backdrop-blur-2xl shadow-[0_24px_64px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)] overflow-hidden"
      dir="rtl"
    >
      <div
        className="absolute inset-0 -z-10 pointer-events-none opacity-100 transition-opacity duration-300 hidden sm:block"
        style={{
          background: `radial-gradient(circle 120px at var(--pointer-x, 50%) var(--pointer-y, 50%), rgba(255, 255, 255, 0.05), transparent 100%)`,
        }}
      />
      <div
        className="absolute inset-0 -z-20 opacity-[0.03] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="p-5 md:p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/5 shadow-inner shrink-0 mt-0.5 text-zinc-300">
            <Cookie className="w-5 h-5 text-zinc-300" />
          </div>
          <div className="space-y-1 text-start">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              حفظ حریم خصوصی شما
              <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              ما از کوکی‌های محلی برای ذخیره‌سازی ترجیحات تبدیل شما (فرمت و کیفیت) و افزایش سرعت پردازش ۱۰۰٪ آفلاین استفاده می‌کنیم. هیچ فایلی از سیستم شما خارج نمی‌شود.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 sm:justify-end">
          <Button
            size="sm"
            onClick={onAcceptAll}
            className="order-1 sm:order-last w-full sm:w-auto px-4 py-2.5 sm:py-1.5 rounded-xl sm:rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs border border-white/25 shadow-[0_4px_16px_rgba(255,255,255,0.08)] cursor-pointer text-center flex justify-center items-center h-auto"
          >
            پذیرش همه کوکی‌ها
          </Button>

          <button
            onClick={onCustomSettings}
            className="order-2 sm:order-first w-full sm:w-auto px-3.5 py-2.5 sm:py-1.5 rounded-xl sm:rounded-lg border border-white/5 hover:border-white/15 bg-white/[0.02] hover:bg-white/[0.06] text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-all cursor-pointer text-center flex justify-center items-center"
          >
            تنظیمات سفارشی
          </button>
          
          <button
            onClick={onDeclineOptional}
            className="order-3 sm:order-2 w-full sm:w-auto px-3.5 py-2.5 sm:py-1.5 rounded-xl sm:rounded-lg border border-transparent hover:bg-white/[0.04] text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer text-center flex justify-center items-center"
          >
            رد اختیاری‌ها
          </button>
        </div>
      </div>
    </motion.div>
  );
}
