
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

const VoiceModule: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcripts, setTranscripts] = useState<string[]>([]);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      inputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'You are a friendly, conversational AI assistant. Keep responses brief and helpful.'
        },
        callbacks: {
          onopen: () => {
            console.log('Voice session opened');
            setIsActive(true);
            setIsConnecting(false);

            // Setup mic streaming
            const source = inputAudioCtxRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioCtxRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioCtxRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioCtxRef.current) {
              const ctx = audioCtxRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await GeminiService.decodeAudioData(
                GeminiService.decode(audioData),
                ctx,
                24000,
                1
              );

              const sourceNode = ctx.createBufferSource();
              sourceNode.buffer = buffer;
              sourceNode.connect(ctx.destination);
              sourceNode.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              
              sourcesRef.current.add(sourceNode);
              sourceNode.onended = () => sourcesRef.current.delete(sourceNode);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error('Voice error:', e),
          onclose: () => stopSession()
        }
      });

      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error(err);
      setIsConnecting(false);
      alert('Could not access microphone or start voice session.');
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    sessionRef.current = null;
    streamRef.current?.getTracks().forEach(t => t.stop());
    inputAudioCtxRef.current?.close();
    audioCtxRef.current?.close();
    setIsActive(false);
    setIsConnecting(false);
  };

  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: GeminiService.encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000'
    };
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-gray-950/80 p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/30 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] bg-purple-600/20 blur-[100px] rounded-full"></div>
      </div>

      <div className="z-10 text-center max-w-xl space-y-8">
        <div className="relative">
          <div className={`w-40 h-40 mx-auto rounded-full flex items-center justify-center transition-all duration-700 ${
            isActive ? 'bg-blue-600 shadow-[0_0_60px_-10px_rgba(37,99,235,0.6)] scale-110' : 'bg-gray-800'
          }`}>
            <i className={`fas fa-microphone text-5xl text-white ${isActive ? 'animate-bounce' : ''}`}></i>
          </div>
          {isActive && (
            <div className="absolute -inset-4 border-2 border-blue-500/30 rounded-full animate-ping"></div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl font-bold tracking-tight">
            {isActive ? "I'm Listening..." : isConnecting ? "Establishing Connection..." : "Live Voice Assistant"}
          </h2>
          <p className="text-gray-400 leading-relaxed">
            {isActive 
              ? "Speak naturally. Gemini 2.5 Flash can understand audio, tone, and context in real-time."
              : "Experience low-latency conversational AI. Click the button below to start a voice-first interaction."}
          </p>
        </div>

        <div className="pt-4">
          {!isActive ? (
            <button
              onClick={startSession}
              disabled={isConnecting}
              className="px-10 py-4 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center space-x-3 mx-auto"
            >
              {isConnecting ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i>
                  <span>Initializing...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-bolt"></i>
                  <span>Start Conversation</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={stopSession}
              className="px-10 py-4 bg-red-600/20 text-red-400 border border-red-500/30 font-bold rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-xl flex items-center justify-center space-x-3 mx-auto"
            >
              <i className="fas fa-stop"></i>
              <span>End Session</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-500 mt-12">
          <div className="glass-panel p-3 rounded-lg flex items-center justify-center space-x-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span>24kHz PCM Audio</span>
          </div>
          <div className="glass-panel p-3 rounded-lg flex items-center justify-center space-x-2">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            <span>Real-time Native</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceModule;
