import React, { useCallback, useRef } from 'react';
import { ImageFile } from '../types';
import { UploadIcon, XIcon, SparklesIcon } from './Icons';

type VideoQuality = 'standard' | 'high';

interface PromptInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  imageFile: ImageFile | null;
  setImageFile: (file: ImageFile | null) => void;
  quality: VideoQuality;
  setQuality: (quality: VideoQuality) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({
  prompt,
  setPrompt,
  imageFile,
  setImageFile,
  quality,
  setQuality,
  onSubmit,
  isLoading,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (imageFile) {
        URL.revokeObjectURL(imageFile.previewUrl);
      }
      setImageFile({ file, previewUrl: URL.createObjectURL(file) });
    }
  };

  const removeImage = useCallback(() => {
    if (imageFile) {
      URL.revokeObjectURL(imageFile.previewUrl);
      setImageFile(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [imageFile, setImageFile]);

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg w-full transition-all duration-300">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-grow">
          <label htmlFor="prompt" className="block text-sm font-medium text-slate-300 mb-2">
            Describe the video you want to create
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A cinematic shot of a koala bear meditating in a forest on a rainy day"
            className="w-full h-32 p-3 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors placeholder-slate-500 text-slate-100 resize-none"
            disabled={isLoading}
          />
        </div>

        <div className="md:w-64 flex-shrink-0">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Add an image (optional)
          </label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg"
            className="hidden"
            disabled={isLoading}
          />
          <div
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className={`w-full h-32 border-2 border-dashed border-slate-600 rounded-md flex items-center justify-center relative cursor-pointer hover:border-cyan-500 transition-colors group ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {imageFile ? (
              <>
                <img
                  src={imageFile.previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover rounded-md"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // prevent opening file dialog
                    if (!isLoading) removeImage();
                  }}
                  className="absolute top-1 right-1 bg-slate-900/50 hover:bg-slate-900 rounded-full p-1 transition-colors"
                  aria-label="Remove image"
                  disabled={isLoading}
                >
                  <XIcon className="h-4 w-4 text-white" />
                </button>
              </>
            ) : (
              <div className="text-center text-slate-400 group-hover:text-cyan-400 transition-colors">
                <UploadIcon className="h-8 w-8 mx-auto" />
                <p className="text-sm mt-1">Click to upload</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Video Quality
        </label>
        <div className="flex bg-slate-900 border border-slate-700 rounded-lg p-1 space-x-1">
          <button
            onClick={() => !isLoading && setQuality('standard')}
            disabled={isLoading}
            className={`w-1/2 rounded-md py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 ${
              quality === 'standard'
                ? 'bg-cyan-500 text-white shadow'
                : 'text-slate-300 hover:bg-slate-700/50'
            }`}
          >
            Standard (720p)
          </button>
          <button
            onClick={() => !isLoading && setQuality('high')}
            disabled={isLoading}
            className={`w-1/2 rounded-md py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 ${
              quality === 'high'
                ? 'bg-cyan-500 text-white shadow'
                : 'text-slate-300 hover:bg-slate-700/50'
            }`}
          >
            High (1080p)
          </button>
        </div>
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={onSubmit}
          disabled={isLoading || !prompt.trim()}
          className="w-full md:w-auto inline-flex items-center justify-center px-8 py-3 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold rounded-full transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105"
        >
          {isLoading ? (
            'Generating...'
          ) : (
            <>
              <SparklesIcon className="h-5 w-5 mr-2" />
              Generate Video
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PromptInput;