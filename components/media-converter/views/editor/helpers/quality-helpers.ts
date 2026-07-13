// Helper utilities and metadata for Video/Image Quality Slider

/**
 * Converts English digits to Persian digits.
 * 
 * @param num The number or string to convert
 * @returns String with Persian digits
 */
export function toPersianDigits(num: number | string): string {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x, 10)]);
}

/**
 * Linearly interpolates between two colors.
 */
export function lerpColor(color1: number[], color2: number[], factor: number): string {
  const r = Math.round(color1[0] + factor * (color2[0] - color1[0]));
  const g = Math.round(color1[1] + factor * (color2[1] - color1[1]));
  const b = Math.round(color1[2] + factor * (color2[2] - color1[2]));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Generates a smooth color transition based on the value.
 */
export function getSmoothColor(val: number): string {
  const c1 = [16, 185, 129]; // emerald-500
  const c2 = [245, 158, 11]; // amber-500
  const c3 = [249, 115, 22]; // orange-500
  const c4 = [244, 63, 94];  // rose-500

  if (val <= 50) {
    const factor = (val - 1) / 49;
    return lerpColor(c1, c2, Math.max(0, Math.min(1, factor)));
  } else if (val <= 75) {
    const factor = (val - 50) / 25;
    return lerpColor(c2, c3, Math.max(0, Math.min(1, factor)));
  } else {
    const factor = (val - 75) / 25;
    return lerpColor(c3, c4, Math.max(0, Math.min(1, factor)));
  }
}

export interface CompressionDetails {
  compressionLabel: string;
  mobileLabel: string;
  compressionColorClass: string;
  description: string;
}

/**
 * Returns labels, styling, and descriptions for a given compression rate.
 * 
 * @param c The compression percentage (1 to 100)
 */
export function getCompressionDetails(c: number): CompressionDetails {
  if (c >= 90) {
    return {
      compressionLabel: 'فشرده‌سازی فوق‌العاده بالا (کاهش شدید حجم)',
      mobileLabel: 'فوق‌العاده بالا',
      compressionColorClass: 'text-rose-400',
      description: 'بیشترین میزان فشرده‌سازی برای دستیابی به کمترین حجم ممکن. مناسب برای شرایطی که اندازه فایل اولویت مطلق است.',
    };
  }
  if (c >= 75) {
    return {
      compressionLabel: 'فشرده‌سازی بالا (بهینه برای وب)',
      mobileLabel: 'بالا (وب)',
      compressionColorClass: 'text-orange-400',
      description: 'فشرده‌سازی قوی جهت کاهش چشمگیر حجم فایل با افت اندک جزئیات تصویر.',
    };
  }
  if (c >= 50) {
    return {
      compressionLabel: 'فشرده‌سازی استاندارد (متعادل)',
      mobileLabel: 'استاندارد',
      compressionColorClass: 'text-amber-400',
      description: 'تعادل بهینه بین حفظ جزئیات تصویر و کاهش منطقی حجم فایل. پرکاربردترین حالت برای اشتراک‌گذاری عمومی.',
    };
  }
  if (c >= 25) {
    return {
      compressionLabel: 'فشرده‌سازی سبک (حفظ کیفیت بالا)',
      mobileLabel: 'سبک',
      compressionColorClass: 'text-emerald-400',
      description: 'فشرده‌سازی ملایم با هدف حفظ کیفیت بسیار بالا و پایداری کامل رنگ‌ها و بافت تصویر.',
    };
  }
  return {
    compressionLabel: 'فشرده‌سازی حداقلی (کیفیت اصلی)',
    mobileLabel: 'کیفیت اصلی',
    compressionColorClass: 'text-cyan-400',
    description: 'کمترین میزان فشرده‌سازی ممکن برای شبیه‌ترین حالت به فایل ورودی و عدم تغییر در وضوح جزئیات.',
  };
}
