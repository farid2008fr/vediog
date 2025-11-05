import React from 'react';
import { GalleryVideo } from '../types';
import GalleryItem from './GalleryItem';
import { CollectionIcon } from './Icons';

interface VideoGalleryProps {
  videos: GalleryVideo[];
  onSelect: (video: GalleryVideo) => void;
  onDelete: (id: string) => void;
}

const VideoGallery: React.FC<VideoGalleryProps> = ({ videos, onSelect, onDelete }) => {
  return (
    <div className="mt-12 w-full">
      <h2 className="text-2xl font-bold text-slate-200 mb-6 flex items-center gap-3">
        <CollectionIcon className="h-7 w-7 text-cyan-400" />
        My Creations
      </h2>
      {videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((video) => (
            <GalleryItem key={video.id} video={video} onSelect={onSelect} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 px-6 bg-slate-800 rounded-lg border border-dashed border-slate-700">
          <p className="text-slate-400">You haven't generated any videos yet.</p>
          <p className="text-slate-500 text-sm mt-2">Your creations will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default VideoGallery;
