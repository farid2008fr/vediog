import React from 'react';
import { ResetIcon, DownloadIcon } from './Icons';

interface VideoPlayerProps {
  videoUrl: string;
  prompt: string;
  onReset: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, prompt, onReset }) => {
  
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `vivid-ai-video-${Date.now()}.mp4`; // Suggest a filename
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg w-full transition-all duration-300 flex flex-col items-center">
        <h2 className="text-2xl font-bold text-slate-100 mb-4 text-center">Your Video is Ready!</h2>
        <div className="w-full max-w-2xl mb-4 aspect-video bg-black rounded-lg overflow-hidden">
            <video
                src={videoUrl}
                controls
                autoPlay
                loop
                className="w-full h-full object-contain"
            />
        </div>

        <div className="w-full max-w-2xl bg-slate-900/50 p-4 rounded-lg mb-6">
            <p className="text-sm font-medium text-slate-400 mb-1">Prompt:</p>
            <p className="text-slate-200">{prompt}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
            <button
                onClick={onReset}
                className="inline-flex items-center justify-center px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-full transition-colors"
            >
                <ResetIcon className="h-5 w-5 mr-2" />
                Create Another
            </button>
            <button
                onClick={handleDownload}
                className="inline-flex items-center justify-center px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-full transition-colors"
            >
                <DownloadIcon className="h-5 w-5 mr-2" />
                Download Video
            </button>
        </div>
    </div>
  );
};

export default VideoPlayer;
