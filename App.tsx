
import React, { useState, useEffect } from 'react';
import { AppView, Transaction } from './types';
import FinanceDashboard from './components/FinanceDashboard';
import FinanceVoiceInput from './components/FinanceVoiceInput';
import FinanceAdvice from './components/FinanceAdvice';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('moliya_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('moliya_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (t: Omit<Transaction, 'id' | 'timestamp'>) => {
    const newTransaction: Transaction = {
      ...t,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const NavItem: React.FC<{ view: AppView; icon: string; label: string }> = ({ view, icon, label }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        activeView === view 
          ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' 
          : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
      }`}
    >
      <i className={`fas ${icon} text-lg w-6 text-center`}></i>
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#030712] text-gray-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-gray-800 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <i className="fas fa-wallet text-white text-xl"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight gradient-text">Moliya AI</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavItem view={AppView.DASHBOARD} icon="fa-chart-pie" label="Dashboard" />
          <NavItem view={AppView.VOICE_INPUT} icon="fa-microphone" label="Ovozli kiritish" />
          <NavItem view={AppView.ADVICE} icon="fa-lightbulb" label="AI Tavsiyalar" />
        </nav>

        <div className="p-6 border-t border-gray-800">
          <div className="bg-gray-800/40 p-3 rounded-lg border border-gray-700/50">
            <div className="flex items-center space-x-2 text-xs text-emerald-400 mb-2 uppercase tracking-wider font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Gemini 3 Faol</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Moliyaviy ma'lumotlaringiz qurilmangizda xavfsiz saqlanadi.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="md:hidden flex items-center justify-between p-4 glass-panel border-b border-gray-800">
          <h1 className="text-lg font-bold text-emerald-400">Moliya AI</h1>
          <div className="flex space-x-4">
            <button onClick={() => setActiveView(AppView.DASHBOARD)}><i className={`fas fa-chart-pie ${activeView === AppView.DASHBOARD ? 'text-emerald-400' : 'text-gray-400'}`}></i></button>
            <button onClick={() => setActiveView(AppView.VOICE_INPUT)}><i className={`fas fa-microphone ${activeView === AppView.VOICE_INPUT ? 'text-emerald-400' : 'text-gray-400'}`}></i></button>
            <button onClick={() => setActiveView(AppView.ADVICE)}><i className={`fas fa-lightbulb ${activeView === AppView.ADVICE ? 'text-emerald-400' : 'text-gray-400'}`}></i></button>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          {activeView === AppView.DASHBOARD && <FinanceDashboard transactions={transactions} />}
          {activeView === AppView.VOICE_INPUT && <FinanceVoiceInput onAddTransaction={addTransaction} />}
          {activeView === AppView.ADVICE && <FinanceAdvice transactions={transactions} />}
        </div>
      </main>
    </div>
  );
};

export default App;
