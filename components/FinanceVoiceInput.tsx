
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

interface Props {
  onAddTransaction: (t: any) => void;
}

const FinanceVoiceInput: React.FC<Props> = ({ onAddTransaction }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const handleProcessText = async (text: string) => {
    if (!text.trim()) return;
    setIsProcessing(true);
    try {
      const data = await GeminiService.parseTransaction(text);
      if (data && data.amount) {
        onAddTransaction(data);
        setManualInput('');
        setTranscript(`Qo'shildi: ${data.amount.toLocaleString()} so'm, Kategoriya: ${data.category}`);
      } else {
        alert("Ma'lumotni tushunolmadim. Iltimos, aniqroq ayting (masalan: 20 ming so'm taksiga ishlatdim)");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const startMic = async () => {
    // Note: To keep it robust, we'll use standard Speech Recognition if available for transcript, 
    // or just a simplified voice capture. Here we'll use browser Web Speech API for UI feedback
    // and Gemini Flash for parsing the final text.
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Brauzeringiz ovozli kiritishni qo'llab-quvvatlamaydi.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'uz-UZ';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      handleProcessText(text);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 space-y-10">
      <div className="text-center space-y-4 max-w-md">
        <h2 className="text-3xl font-bold">Ovozli buyruq</h2>
        <p className="text-gray-400">
          "25000 so'm tushlikka sarfladim" yoki "Bugun 1 million so'm maosh oldim" deb ayting.
        </p>
      </div>

      <div className="relative">
        <button
          onClick={startMic}
          disabled={isProcessing}
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
            isListening 
              ? 'bg-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.4)] scale-110 animate-pulse' 
              : 'bg-emerald-600 hover:bg-emerald-500 shadow-xl'
          } disabled:opacity-50`}
        >
          <i className={`fas ${isProcessing ? 'fa-spinner fa-spin' : 'fa-microphone'} text-4xl text-white`}></i>
        </button>
        {isListening && (
          <div className="absolute -inset-4 border-4 border-rose-500/20 rounded-full animate-ping"></div>
        )}
      </div>

      <div className="w-full max-w-xl space-y-6">
        {transcript && (
          <div className="glass-panel p-4 rounded-xl text-center italic text-emerald-400 bg-emerald-500/5 border-emerald-500/20">
            "{transcript}"
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleProcessText(manualInput)}
            placeholder="Yoki matn ko'rinishida yozing..."
            className="flex-1 bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          <button 
            onClick={() => handleProcessText(manualInput)}
            disabled={isProcessing || !manualInput.trim()}
            className="bg-emerald-600 px-6 rounded-xl hover:bg-emerald-500 transition-colors disabled:opacity-50"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinanceVoiceInput;
