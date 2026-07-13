export type MediaType = 'audio' | 'video' | 'image';

export interface FileDetails {
  file: File;
  type: MediaType;
  name: string;
  size: string;
  url: string;
}
