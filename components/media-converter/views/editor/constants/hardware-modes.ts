import { Cpu, Zap, Battery, Sliders } from 'lucide-react';
import { HardwareMode } from '../../../hooks/use-hardware-config';

export interface HardwareModeConfig {
  id: HardwareMode;
  label: string;
  desc: string;
  icon: typeof Cpu;
}

export const HARDWARE_MODES: HardwareModeConfig[] = [
  { 
    id: 'auto', 
    label: 'خودکار', 
    desc: 'تعادل هوشمند بین سرعت و پایداری سیستم', 
    icon: Cpu 
  },
  { 
    id: 'max', 
    label: 'حداکثر توان', 
    desc: 'استفاده از تمام هسته‌ها برای بالاترین سرعت', 
    icon: Zap 
  },
  { 
    id: 'low', 
    label: 'کم‌مصرف', 
    desc: 'کاهش بار پردازشی برای پایداری و حفظ باتری', 
    icon: Battery 
  },
  { 
    id: 'manual', 
    label: 'دستی', 
    desc: 'تعیین دقیق تعداد هسته‌های پردازشی', 
    icon: Sliders 
  },
];
