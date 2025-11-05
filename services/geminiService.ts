import { GoogleGenAI } from "@google/genai";
import { ImageFile } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const fileToBase64 = (file: File): Promise<{mimeType: string, data: string}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const mimeType = result.split(';')[0].split(':')[1];
            const base64Data = result.split(',')[1];
            if (mimeType && base64Data) {
              resolve({ mimeType, data: base64Data });
            } else {
              reject(new Error("Failed to parse file data."));
            }
        };
        reader.onerror = (error) => reject(error);
    });
};

const pollOperation = async (operation: any, ai: GoogleGenAI) => {
    let currentOperation = operation;
    while (!currentOperation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
        try {
            currentOperation = await ai.operations.getVideosOperation({ operation: currentOperation });
        } catch (error) {
            console.error("Polling failed:", error);
            throw new Error("Failed to get video operation status.");
        }
    }
    return currentOperation;
};


export const generateVideo = async (prompt: string, image: ImageFile | null, quality: 'standard' | 'high'): Promise<Blob> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const resolution = quality === 'high' ? '1080p' : '720p';

        let operation;
        const config = {
            numberOfVideos: 1,
            resolution,
        };

        if (image) {
            const { mimeType, data: base64Data } = await fileToBase64(image.file);
            operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt,
                image: {
                    imageBytes: base64Data,
                    mimeType: mimeType,
                },
                config
            });
        } else {
            operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt,
                config
            });
        }
        
        const completedOperation = await pollOperation(operation, ai);

        const downloadLink = completedOperation.response?.generatedVideos?.[0]?.video?.uri;

        if (!downloadLink) {
            throw new Error("Video generation completed, but no download link was found.");
        }
        
        // Fetch the video file
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            throw new Error(`Failed to download the video. Status: ${videoResponse.statusText}`);
        }
        
        const videoBlob = await videoResponse.blob();
        
        return videoBlob;

    } catch (error) {
        console.error('Error in generateVideo:', error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error('An unknown error occurred during video generation.');
    }
};