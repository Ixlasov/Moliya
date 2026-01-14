
export enum AppView {
  DASHBOARD = 'dashboard',
  VOICE_INPUT = 'voice_input',
  ADVICE = 'advice'
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  type: 'expense' | 'income';
  timestamp: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  // Added to support grounding metadata from Gemini search/maps tools
  groundingMetadata?: any;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}
