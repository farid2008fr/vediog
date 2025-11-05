export enum AppState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
}

export interface ImageFile {
    file: File;
    previewUrl: string;
}

export interface GalleryVideo {
  id: string;
  prompt: string;
  videoBlob: Blob;
  thumbnailUrl: string; // Stored as data URL
  videoUrl?: string; // Generated at runtime for playback
}