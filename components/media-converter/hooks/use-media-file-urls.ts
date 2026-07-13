import { useEffect, useRef } from 'react';

export function useMediaFileUrls(activeUrl: string | undefined, convertedUrl: string | null) {
  const activeUrlRef = useRef<string | null>(null);
  const convertedUrlRef = useRef<string | null>(null);

  // Sync and revoke active file url
  useEffect(() => {
    const currentUrl = activeUrl || null;
    const previousUrl = activeUrlRef.current;
    if (currentUrl !== previousUrl) {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      activeUrlRef.current = currentUrl;
    }
  }, [activeUrl]);

  // Sync and revoke converted file url
  useEffect(() => {
    const currentUrl = convertedUrl;
    const previousUrl = convertedUrlRef.current;
    if (currentUrl !== previousUrl) {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      convertedUrlRef.current = currentUrl;
    }
  }, [convertedUrl]);

  // Cleanup all remaining urls on complete unmount
  useEffect(() => {
    return () => {
      if (activeUrlRef.current) URL.revokeObjectURL(activeUrlRef.current);
      if (convertedUrlRef.current) URL.revokeObjectURL(convertedUrlRef.current);
    };
  }, []);
}
