export interface ArgOptions {
  type: 'video' | 'audio' | 'image';
  targetFormat: string;
  targetQuality: string;
  isFormatOnly: boolean;
  threads: string;
}
