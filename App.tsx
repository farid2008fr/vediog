import React, { useState, useCallback, useEffect } from 'react';
import { AppState, ImageFile, GalleryVideo } from './types';
import { generateVideo } from './services/geminiService';
import { initDB, addVideo, getAllVideos, deleteVideo } from './services/db';
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import LoadingScreen from './components/LoadingScreen';
import VideoPlayer from './components/VideoPlayer';
import ErrorDisplay from './components/ErrorDisplay';
import Footer from './components/Footer';
import VideoGallery from './components/VideoGallery';
import { KeyIcon } from './components/Icons';

type VideoQuality = 'standard' | 'high';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<VideoQuality>('standard');
  const [apiKeyReady, setApiKeyReady] = useState<boolean>(false);
  const [galleryVideos, setGalleryVideos] = useState<GalleryVideo[]>([]);

  const generateThumbnail = (videoBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        const videoUrl = URL.createObjectURL(videoBlob);
        video.src = videoUrl;
        
        const cleanup = () => URL.revokeObjectURL(videoUrl);

        video.onloadeddata = () => {
            video.currentTime = 1; // Seek to 1s
        };

        video.onseeked = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg'));
            } else {
                reject(new Error('Failed to get canvas context for thumbnail.'));
            }
            cleanup();
        };
        
        video.onerror = () => {
            reject(new Error('Video load error while generating thumbnail.'));
            cleanup();
        };
    });
  };

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        if (await window.aistudio.hasSelectedApiKey()) {
          setApiKeyReady(true);
        }
      }
    };
    checkApiKey();
    
    const loadVideos = async () => {
        try {
            await initDB();
            const storedVideos = await getAllVideos();
            const videosWithUrls = storedVideos.map(v => ({
                ...v,
                videoUrl: URL.createObjectURL(v.videoBlob),
            }));
            setGalleryVideos(videosWithUrls);
        } catch (err) {
            console.error("Failed to initialize DB or load videos:", err);
            // Non-critical error, so we won't show a blocking error screen.
            setError("Could not load previously saved videos from your browser's database.");
        }
    };
    loadVideos();

  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setPrompt('');
    setImageFile(null);
    setVideoUrl(null); // The actual URL is revoked in the main cleanup effect
    setError(null);
  }, []);
  
  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      galleryVideos.forEach(v => {
        if (v.videoUrl) {
          URL.revokeObjectURL(v.videoUrl);
        }
      });
    };
  }, [galleryVideos]);

  const handleGenerateClick = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt to generate a video.");
      setAppState(AppState.ERROR);
      return;
    }

    setAppState(AppState.LOADING);
    setError(null);
    
    try {
      const videoBlob = await generateVideo(prompt, imageFile, quality);
      const generatedVideoUrl = URL.createObjectURL(videoBlob);
      setVideoUrl(generatedVideoUrl);
      setAppState(AppState.SUCCESS);

      // Create and save to gallery
      const thumbnailUrl = await generateThumbnail(videoBlob);
      const newVideo: GalleryVideo = {
        id: `video-${Date.now()}`,
        prompt,
        videoBlob,
        thumbnailUrl,
        videoUrl: generatedVideoUrl,
      };
      
      await addVideo({
        id: newVideo.id,
        prompt: newVideo.prompt,
        videoBlob: newVideo.videoBlob,
        thumbnailUrl: newVideo.thumbnailUrl,
      });

      setGalleryVideos(prev => [newVideo, ...prev]);

    } catch (err) {
      console.error(err);
      let errorMessage = 'An unknown error occurred.';
      if (err instanceof Error) {
        errorMessage = err.message;
        if (errorMessage.includes('Requested entity was not found')) {
            setApiKeyReady(false);
            errorMessage = "Your API key is invalid or not configured for this project. Please select a valid API key to continue.";
        }
      }
      setError(`Video generation failed: ${errorMessage}`);
      setAppState(AppState.ERROR);
    }
  }, [prompt, imageFile, quality]);

  const handleSelectVideo = useCallback((video: GalleryVideo) => {
    if (video.videoUrl) {
      setVideoUrl(video.videoUrl);
      setPrompt(video.prompt);
      setAppState(AppState.SUCCESS);
    }
  }, []);

  const handleDeleteVideo = useCallback(async (id: string) => {
    try {
        await deleteVideo(id);
        setGalleryVideos(prev => {
            const videoToDelete = prev.find(v => v.id === id);
            if (videoToDelete?.videoUrl) {
                URL.revokeObjectURL(videoToDelete.videoUrl);
            }
            return prev.filter(v => v.id !== id);
        });
    } catch (err) {
        console.error("Failed to delete video:", err);
        setError("Could not delete the selected video.");
    }
  }, []);
  
  const handleSelectKeyClick = async () => {
    try {
      await window.aistudio.openSelectKey();
      setApiKeyReady(true);
    } catch (e) {
      console.error('API key selection failed', e);
      setError('Could not open API key selection. Please check your environment.');
      setAppState(AppState.ERROR);
    }
  };
  
  const renderApiKeySelector = () => (
    <div className="bg-slate-800 p-8 rounded-xl shadow-lg w-full max-w-lg mx-auto text-center">
      <KeyIcon className="h-12 w-12 text-cyan-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-slate-100 mb-2">Select Your API Key</h2>
      <p className="text-slate-400 mb-6">
        This application uses the Veo video generation model, which requires you to select a Google AI API key associated with a project that has billing enabled.
      </p>
      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline text-sm mb-6 block">
        Learn more about billing
      </a>
      <button
        onClick={handleSelectKeyClick}
        className="w-full inline-flex items-center justify-center px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-full transition-all duration-300 shadow-lg hover:shadow-cyan-500/50"
      >
        <KeyIcon className="h-5 w-5 mr-2" />
        Select API Key
      </button>
    </div>
  );

  const renderContent = () => {
    const isLoading = appState === AppState.LOADING;

    if (appState === AppState.SUCCESS) {
      return videoUrl ? <VideoPlayer videoUrl={videoUrl} prompt={prompt} onReset={handleReset} /> : <ErrorDisplay error="Video generated but URL is missing." onReset={handleReset} />;
    }

    if (appState === AppState.ERROR) {
      return <ErrorDisplay error={error} onReset={handleReset} />;
    }

    // This part covers IDLE and LOADING states.
    return (
      <>
        <PromptInput
          prompt={prompt}
          setPrompt={setPrompt}
          imageFile={imageFile}
          setImageFile={setImageFile}
          quality={quality}
          setQuality={setQuality}
          onSubmit={handleGenerateClick}
          isLoading={isLoading}
        />
        {isLoading && (
          <div className="mt-8">
            <LoadingScreen />
          </div>
        )}
        {!isLoading && <VideoGallery videos={galleryVideos} onSelect={handleSelectVideo} onDelete={handleDeleteVideo} />}
      </>
    );
  };

  const renderApp = () => {
    if (appState === AppState.ERROR && !videoUrl) { // Only show full-screen error if not recoverable
      return <ErrorDisplay error={error} onReset={handleReset} />;
    }
    if (!apiKeyReady) {
      return renderApiKeySelector();
    }
    return renderContent();
  }

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-grow flex flex-col items-center p-4 w-full">
        <div className="w-full max-w-4xl">
          {renderApp()}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;