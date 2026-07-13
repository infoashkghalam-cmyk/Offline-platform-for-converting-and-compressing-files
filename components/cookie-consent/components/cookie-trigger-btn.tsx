import { Cookie } from 'lucide-react';
import { motion } from 'motion/react';

interface CookieTriggerBtnProps {
  onClick: () => void;
}

export function CookieTriggerBtn({ onClick }: CookieTriggerBtnProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 20 }}
      className="fixed bottom-6 left-6 z-40"
    >
      <button
        onClick={onClick}
        className="group flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-zinc-100 p-3 rounded-full backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.05)] transition-all cursor-pointer"
        aria-label="تنظیمات کوکی"
        title="تنظیمات کوکی"
      >
        <Cookie className="w-5 h-5 animate-pulse text-zinc-400 group-hover:text-zinc-200" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap text-xs font-medium pe-1">
          تنظیمات کوکی‌ها
        </span>
      </button>
    </motion.div>
  );
}
