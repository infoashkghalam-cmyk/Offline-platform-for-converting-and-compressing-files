import React, { useState, useRef, useEffect, createContext, ReactNode, createElement, useCallback, useMemo } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import { progressListeners } from './use-ffmpeg-progress';

export interface FFmpegContextType {
  isLoadingEngine: boolean;
  engineError: string | null;
  setEngineError: (err: string | null) => void;
  loadFFmpeg: (background?: boolean) => Promise<FFmpeg>;
  ffmpegRef: React.MutableRefObject<FFmpeg | null>;
}

export const FFmpegContext = createContext<FFmpegContextType | null>(null);

/**
 * Context Provider to share a singleton FFmpeg core engine instance and states across components.
 */
export function FFmpegProvider({ children }: { children: ReactNode }) {
  const [isLoadingEngine, setIsLoadingEngine] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const loadPromiseRef = useRef<Promise<FFmpeg> | null>(null);

  const loadFFmpeg = useCallback(async (background = false) => {
    if (ffmpegRef.current && ffmpegRef.current.loaded) {
      return ffmpegRef.current;
    }
    
    if (loadPromiseRef.current) {
      if (!background) setIsLoadingEngine(true);
      try {
        const instance = await loadPromiseRef.current;
        setIsLoadingEngine(false);
        return instance;
      } catch (error) {
        setIsLoadingEngine(false);
        throw error;
      }
    }
    
    if (!background) setIsLoadingEngine(true);
    setEngineError(null);
    const ffmpeg = new FFmpeg();
    ffmpegRef.current = ffmpeg;
    
    ffmpeg.on('progress', ({ progress: prog }) => {
      const roundedVal = Math.round(prog * 100);
      progressListeners.forEach(listener => {
        try { listener(roundedVal); } catch (e) { console.error(e); }
      });
    });

    ffmpeg.on('log', ({ message }) => {
      console.log('FFmpeg Log:', message);
    });

    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    
    const fetchWithCache = async (url: string, mimeType: string) => {
      try {
        const cache = await caches.open('ffmpeg-core-cache-v3');
        let response = await cache.match(url);
        if (!response) {
          response = await fetch(url, { cache: 'force-cache' });
          if (response.ok) {
            await cache.put(url, response.clone());
          }
        }
        const blob = await response.blob();
        const newBlob = new Blob([blob], { type: mimeType });
        return URL.createObjectURL(newBlob);
      } catch (error) {
        console.warn('Cache API failed, falling back to network fetch', error);
        return await toBlobURL(url, mimeType);
      }
    };

    loadPromiseRef.current = (async () => {
      let coreURL: string | null = null;
      let wasmURL: string | null = null;
      try {
        [coreURL, wasmURL] = await Promise.all([
          fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
        ]);
        await ffmpeg.load({
          coreURL,
          wasmURL,
        });
        return ffmpeg;
      } catch (e) {
        console.error("Failed to load FFmpeg", e);
        loadPromiseRef.current = null;
        setEngineError("خطا در دانلود یا بارگذاری موتور پردازش. لطفا اتصال اینترنت خود را بررسی کنید.");
        throw e;
      } finally {
        if (coreURL) {
          try { URL.revokeObjectURL(coreURL); } catch (e) { console.warn("Failed to revoke coreURL", e); }
        }
        if (wasmURL) {
          try { URL.revokeObjectURL(wasmURL); } catch (e) { console.warn("Failed to revoke wasmURL", e); }
        }
      }
    })();

    try {
      const loadedFFmpeg = await loadPromiseRef.current;
      if (!background) setIsLoadingEngine(false);
      return loadedFFmpeg;
    } catch (err) {
      if (!background) setIsLoadingEngine(false);
      throw err;
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFFmpeg(true).catch(console.error);
  }, [loadFFmpeg]);

  const contextValue = useMemo(() => ({
    isLoadingEngine,
    engineError,
    setEngineError,
    loadFFmpeg,
    ffmpegRef,
  }), [isLoadingEngine, engineError, loadFFmpeg]);

  // eslint-disable-next-line react-hooks/refs
  return createElement(FFmpegContext.Provider, {
    value: contextValue
  }, children);
}
