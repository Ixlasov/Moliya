
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { Transaction } from '../types';

interface Props {
  transactions: Transaction[];
}

const FinanceAdvice: React.FC<Props> = ({ transactions }) => {
  const [advice, setAdvice] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const getAdvice = async () => {
    if (transactions.length < 3) {
      setAdvice("Tavsiyalar berishim uchun kamida 3 ta tranzaksiya bo'lishi kerak. Iltimos, ko'proq ma'lumot kiriting.");
      return;
    }
    setIsLoading(true);
    try {
      const result = await GeminiService.getFinancialAdvice(transactions);
      setAdvice(result || "Kechirasiz, hozircha tavsiya berolmayman.");
    } catch (e) {
      setAdvice("Xatolik yuz berdi. Iltimos, keyinroq urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getAdvice();
  }, []);

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold flex items-center">
          <i className="fas fa-lightbulb mr-4 text-yellow-400"></i> AI Tavsiyalar
        </h2>
        <button 
          onClick={getAdvice}
          disabled={isLoading}
          className="text-emerald-400 hover:text-emerald-300 text-sm font-medium flex items-center"
        >
          <i className={`fas fa-sync-alt mr-2 ${isLoading ? 'fa-spin' : ''}`}></i> Yangilash
        </button>
      </div>

      <div className="glass-panel p-8 rounded-3xl border-emerald-500/20 bg-gradient-to-br from-gray-900/50 to-emerald-900/5">
        {isLoading ? (
          <div className="space-y-4 py-10">
            <div className="h-4 bg-gray-800 rounded animate-pulse w-3/4"></div>
            <div className="h-4 bg-gray-800 rounded animate-pulse w-5/6"></div>
            <div className="h-4 bg-gray-800 rounded animate-pulse w-2/3"></div>
          </div>
        ) : (
          <div className="prose prose-invert max-w-none">
            <p className="text-lg leading-relaxed text-gray-200 whitespace-pre-wrap">
              {advice}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20">
          <h4 className="font-bold text-blue-400 mb-2"><i className="fas fa-info-circle mr-2"></i> Bu qanday ishlaydi?</h4>
          <p className="text-xs text-gray-400">Gemini AI sizning xarajatlaringizni tahlil qiladi va qayerda tejash mumkinligini aniqlaydi.</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <h4 className="font-bold text-emerald-400 mb-2"><i className="fas fa-shield-alt mr-2"></i> Maxfiylik</h4>
          <p className="text-xs text-gray-400">Sizning moliyaviy ma'lumotlaringiz faqat tavsiya olish uchun vaqtincha tahlil qilinadi.</p>
        </div>
      </div>
    </div>
  );
};

export default FinanceAdvice;
