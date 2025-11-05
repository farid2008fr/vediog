import React from 'react';
import { GalleryVideo } from '../types';
import { TrashIcon } from './Icons';

interface GalleryItemProps {
  video: GalleryVideo;
  onSelect: (video: GalleryVideo) => void;
  onDelete: (id: string) => void;
}

const GalleryItem: React.FC<GalleryItemProps> = ({ video, onSelect, onDelete }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this video?')) {
      onDelete(video.id);
    }
  };

  return (
    <div 
      className="group relative aspect-video bg-slate-900 rounded-lg overflow-hidden cursor-pointer shadow-md hover:shadow-cyan-500/30 transition-shadow duration-300"
      onClick={() => onSelect(video)}
      aria-label={`Select video with prompt: ${video.prompt}`}
    >
      <img src={video.thumbnailUrl} alt={video.prompt} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
        <p className="text-white text-xs font-medium line-clamp-2">{video.prompt}</p>
      </div>
      <button 
        onClick={handleDelete}
        className="absolute top-2 right-2 bg-slate-900/50 hover:bg-red-600 rounded-full p-1.5 transition-all duration-300 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
        aria-label="Delete video"
      >
        <TrashIcon className="h-4 w-4 text-white" />
      </button>
    </div>
  );
};

export default GalleryItem;
