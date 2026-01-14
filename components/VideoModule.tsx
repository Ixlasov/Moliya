
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { GeneratedVideo } from '../types';

const VideoModule: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    // Assuming success based on instructions
    setHasKey(true);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setVideoUrl(null);
    setProgress(0);

    // Simulated progress increment while waiting for Veo
    const timer = setInterval(() => {
      setProgress(p => Math.min(p + 1, 95));
    }, 2000);

    try {
      const url = await GeminiService.generateVideo(prompt);
      setVideoUrl(url);
      setProgress(100);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('Requested entity was not found')) {
        setHasKey(false);
        alert('Your API key seems invalid for Veo. Please select a key from a paid project.');
      } else {
        alert('Failed to generate video. Veo generation may take 2-5 minutes.');
      }
    } finally {
      clearInterval(timer);
      setIsLoading(false);
    }
  };

  if (!hasKey) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-950/50 p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-purple-600/20 rounded-3xl flex items-center justify-center text-purple-400 border border-purple-500/30">
          <i className="fas fa-key text-3xl"></i>
        </div>
        <div className="max-w-md">
          <h2 className="text-2xl font-bold mb-2">Unlock Veo Video Generation</h2>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            Veo high-fidelity video generation requires a specific paid project API key. 
            Please select your key to proceed with cinematic AI video creation.
          </p>
          <div className="space-y-3">
            <button
              onClick={handleSelectKey}
              className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20"
            >
              Select API Key
            </button>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              className="block text-xs text-gray-500 hover:text-gray-300 underline"
            >
              How to setup billing for Veo
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-950/50">
      <div className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl glass-panel rounded-3xl overflow-hidden border-gray-800 shadow-2xl relative">
          {videoUrl ? (
            <video 
              src={videoUrl} 
              controls 
              autoPlay 
              loop 
              className="w-full aspect-video object-cover"
            />
          ) : isLoading ? (
            <div className="aspect-video bg-gray-900/80 flex flex-col items-center justify-center space-y-6 p-8">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                <i className="fas fa-video absolute inset-0 flex items-center justify-center text-blue-400 text-2xl"></i>
              </div>
              <div className="text-center space-y-2">
                <h4 className="text-xl font-bold">Rendering Cinema...</h4>
                <p className="text-gray-500 text-sm italic">"Good things take time. Veo is generating cinematic frames."</p>
                <div className="w-64 h-2 bg-gray-800 rounded-full mt-4 overflow-hidden mx-auto">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-gray-600 uppercase tracking-widest">{progress}% Complete</span>
              </div>
            </div>
          ) : (
            <div className="aspect-video bg-gray-900/40 flex flex-col items-center justify-center text-gray-600 p-8 text-center">
              <i className="fas fa-film text-6xl mb-6 text-gray-800"></i>
              <h3 className="text-xl font-semibold text-gray-400 mb-2">Visualize the Unseen</h3>
              <p className="text-sm max-w-sm">Enter a cinematic prompt below to generate a 1080p high-fidelity video using Veo's fast preview model.</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 md:p-10 border-t border-gray-800 glass-panel">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic cybernetic tiger prowling through a rain-slicked Tokyo alleyway, cinematic lighting, 4k..."
              className="w-full h-16 bg-gray-900/50 border border-gray-700 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
            <div className="absolute right-4 bottom-2 text-[10px] text-gray-500 font-mono">
              VEO-3.1-FAST
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold px-8 py-3 rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2 whitespace-nowrap"
          >
            {isLoading ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className="fas fa-play"></i>
            )}
            <span>Generate Video</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoModule;
