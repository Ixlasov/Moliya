
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { GeneratedImage } from '../types';

const ImageModule: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">("1:1");
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    
    setIsLoading(true);
    try {
      const url = await GeminiService.generateImage(prompt, aspectRatio);
      const newImg: GeneratedImage = {
        id: Date.now().toString(),
        url,
        prompt,
        timestamp: Date.now()
      };
      setHistory(prev => [newImg, ...prev]);
    } catch (error) {
      console.error(error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-gray-950/50">
      {/* Controls */}
      <div className="w-full md:w-80 p-6 glass-panel border-r border-gray-800 flex flex-col space-y-6">
        <h3 className="text-lg font-bold flex items-center">
          <i className="fas fa-sliders-h mr-3 text-blue-400"></i> Studio Controls
        </h3>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Aspect Ratio</label>
          <div className="grid grid-cols-3 gap-2">
            {(["1:1", "4:3", "3:4", "16:9", "9:16"] as const).map(ratio => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`text-xs py-2 rounded-lg border transition-all ${
                  aspectRatio === ratio 
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                    : 'bg-gray-800/40 border-gray-700 text-gray-500 hover:border-gray-600'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <label className="text-sm font-medium text-gray-400 mb-2 block">Prompt Description</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A surreal landscape with floating islands and neon bioluminescent flora..."
            className="w-full h-40 bg-gray-900/50 border border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !prompt.trim()}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 py-3 rounded-xl font-bold shadow-lg disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <i className="fas fa-circle-notch fa-spin"></i>
          ) : (
            <>
              <i className="fas fa-wand-magic-sparkles"></i>
              <span>Generate Art</span>
            </>
          )}
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        {history.length === 0 && !isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
            <div className="w-20 h-20 rounded-2xl bg-gray-800/40 border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
              <i className="fas fa-image text-3xl"></i>
            </div>
            <h4 className="text-xl font-medium">Your canvas is empty</h4>
            <p className="text-gray-500 text-sm">Describe your vision on the left to start generating unique digital art with Gemini 2.5 Flash Image.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading && (
              <div className="aspect-square glass-panel rounded-2xl animate-pulse flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-blue-500/20">
                <i className="fas fa-palette text-4xl mb-3"></i>
                <span>Painting...</span>
              </div>
            )}
            {history.map(img => (
              <div key={img.id} className="group relative glass-panel rounded-2xl overflow-hidden border-gray-800 transition-transform hover:scale-[1.02]">
                <img src={img.url} alt={img.prompt} className="w-full h-auto object-cover" />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-black/60 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-gray-200 line-clamp-2">{img.prompt}</p>
                  <button 
                    onClick={() => window.open(img.url, '_blank')}
                    className="mt-2 text-[10px] uppercase font-bold tracking-widest text-blue-400 hover:text-blue-300"
                  >
                    View Original <i className="fas fa-external-link-alt ml-1"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageModule;
