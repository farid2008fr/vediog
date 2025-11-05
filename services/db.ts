import { GalleryVideo } from '../types';

const DB_NAME = 'VividAIVideoDB';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

let db: IDBDatabase;

export const initDB = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(true);
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Error opening IndexedDB:', request.error);
      reject(false);
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(true);
    };

    request.onupgradeneeded = () => {
      const dbInstance = request.result;
      if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
        dbInstance.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

export const addVideo = (video: Omit<GalleryVideo, 'videoUrl'>): Promise<void> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(video);

    request.onsuccess = () => resolve();
    request.onerror = () => {
      console.error('Error adding video to DB:', request.error);
      reject(request.error);
    };
  });
};

export const getAllVideos = (): Promise<Omit<GalleryVideo, 'videoUrl'>[]> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result.reverse()); // Show newest first
    request.onerror = () => {
      console.error('Error getting all videos from DB:', request.error);
      reject(request.error);
    };
  });
};

export const deleteVideo = (id: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => {
      console.error(`Error deleting video ${id} from DB:`, request.error);
      reject(request.error);
    };
  });
};
