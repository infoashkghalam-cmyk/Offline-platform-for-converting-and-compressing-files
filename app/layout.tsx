import type { Metadata, Viewport } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';
import { cn } from "@/lib/utils";
import { CustomCursor } from '@/components/custom-cursor';
import { SmoothScrollProvider } from '@/components/smooth-scroll-provider';
import { CookieConsent } from '@/components/cookie-consent';
import { PWARegister } from '@/components/pwa-register';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'مبدل آفلاین مدیا',
  description: 'ابزار آفلاین برای تبدیل فرمت‌های صدا و تصویر بدون نیاز به سرور',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'مبدل مدیا',
  },
};

export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="fa" dir="rtl" className={cn("dark", vazirmatn.variable, vazirmatn.className, "font-sans")}>
      <body className={cn(vazirmatn.className, "font-sans bg-zinc-950 text-zinc-100 selection:bg-zinc-800 selection:text-white")} suppressHydrationWarning>
        <SmoothScrollProvider>
          <CustomCursor />
          <PWARegister />
          {children}
          <CookieConsent />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
