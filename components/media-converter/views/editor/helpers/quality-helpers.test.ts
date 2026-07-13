import { describe, it, expect } from 'vitest';
import { toPersianDigits, lerpColor, getSmoothColor, getCompressionDetails } from './quality-helpers';

describe('quality-helpers', () => {
  describe('toPersianDigits', () => {
    it('should convert numbers to Persian digits', () => {
      expect(toPersianDigits(0)).toBe('۰');
      expect(toPersianDigits(1234567890)).toBe('۱۲۳۴۵۶۷۸۹۰');
    });

    it('should convert strings with digits to Persian digits', () => {
      expect(toPersianDigits('456')).toBe('۴۵۶');
      expect(toPersianDigits('12a34')).toBe('۱۲a۳۴');
    });

    it('should leave non-digit characters unchanged', () => {
      expect(toPersianDigits('abc')).toBe('abc');
      expect(toPersianDigits('سلام')).toBe('سلام');
    });
  });

  describe('lerpColor', () => {
    it('should correctly interpolate between two colors', () => {
      const red = [255, 0, 0];
      const blue = [0, 0, 255];
      expect(lerpColor(red, blue, 0)).toBe('rgb(255, 0, 0)');
      expect(lerpColor(red, blue, 1)).toBe('rgb(0, 0, 255)');
      expect(lerpColor(red, blue, 0.5)).toBe('rgb(128, 0, 128)');
    });
  });

  describe('getSmoothColor', () => {
    it('should return valid rgb color strings for various inputs', () => {
      const color1 = getSmoothColor(0);
      const color2 = getSmoothColor(50);
      const color3 = getSmoothColor(75);
      const color4 = getSmoothColor(100);

      expect(color1).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      expect(color2).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      expect(color3).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      expect(color4).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
    });
  });

  describe('getCompressionDetails', () => {
    it('should return details for compression rate >= 90', () => {
      const details = getCompressionDetails(95);
      expect(details.mobileLabel).toBe('فوق‌العاده بالا');
      expect(details.compressionColorClass).toBe('text-rose-400');
    });

    it('should return details for compression rate >= 75 and < 90', () => {
      const details = getCompressionDetails(80);
      expect(details.mobileLabel).toBe('بالا (وب)');
      expect(details.compressionColorClass).toBe('text-orange-400');
    });

    it('should return details for compression rate >= 50 and < 75', () => {
      const details = getCompressionDetails(60);
      expect(details.mobileLabel).toBe('استاندارد');
      expect(details.compressionColorClass).toBe('text-amber-400');
    });

    it('should return details for compression rate >= 25 and < 50', () => {
      const details = getCompressionDetails(30);
      expect(details.mobileLabel).toBe('سبک');
      expect(details.compressionColorClass).toBe('text-emerald-400');
    });

    it('should return details for compression rate < 25', () => {
      const details = getCompressionDetails(10);
      expect(details.mobileLabel).toBe('کیفیت اصلی');
      expect(details.compressionColorClass).toBe('text-cyan-400');
    });
  });
});
