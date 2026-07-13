import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'مبدل آفلاین مدیا',
    short_name: 'مبدل مدیا',
    description: 'ابزار آفلاین برای تبدیل فرمت‌های صدا و تصویر بدون نیاز به سرور',
    start_url: '/',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#09090b',
    dir: 'rtl',
    lang: 'fa',
    orientation: 'any',
    categories: ['utilities', 'productivity'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
