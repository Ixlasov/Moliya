
import React from 'react';
import { Transaction } from '../types';

interface Props {
  transactions: Transaction[];
}

const FinanceDashboard: React.FC<Props> = ({ transactions }) => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const categories = Array.from(new Set(transactions.map(t => t.category)));
  const categoryTotals = categories.map(cat => ({
    name: cat,
    total: transactions.filter(t => t.category === cat && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-emerald-500/20 shadow-xl shadow-emerald-900/10">
          <div className="flex justify-between items-start mb-4">
            <p className="text-gray-400 text-sm font-medium">Umumiy Balans</p>
            <i className="fas fa-wallet text-emerald-400"></i>
          </div>
          <h2 className="text-3xl font-bold">{balance.toLocaleString()} <span className="text-sm font-normal text-gray-400">so'm</span></h2>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl border-blue-500/20">
          <div className="flex justify-between items-start mb-4">
            <p className="text-gray-400 text-sm font-medium">Kirim</p>
            <i className="fas fa-arrow-down text-blue-400"></i>
          </div>
          <h2 className="text-3xl font-bold text-blue-400">{totalIncome.toLocaleString()} <span className="text-sm font-normal text-gray-400">so'm</span></h2>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-rose-500/20">
          <div className="flex justify-between items-start mb-4">
            <p className="text-gray-400 text-sm font-medium">Chiqim</p>
            <i className="fas fa-arrow-up text-rose-400"></i>
          </div>
          <h2 className="text-3xl font-bold text-rose-400">{totalExpense.toLocaleString()} <span className="text-sm font-normal text-gray-400">so'm</span></h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Kategoriyalar bo'yicha taqsimot */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-6 flex items-center">
            <i className="fas fa-chart-pie mr-3 text-emerald-400"></i> Xarajatlar taqsimoti
          </h3>
          <div className="space-y-4">
            {categoryTotals.length === 0 ? (
              <p className="text-gray-500 text-center py-10">Ma'lumotlar mavjud emas</p>
            ) : (
              categoryTotals.map(cat => (
                <div key={cat.name} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{cat.name}</span>
                    <span className="font-semibold">{cat.total.toLocaleString()} so'm</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full" 
                      style={{ width: `${Math.min(100, (cat.total / totalExpense) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Oxirgi amallar */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-6 flex items-center">
            <i className="fas fa-history mr-3 text-blue-400"></i> Oxirgi tranzaksiyalar
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {transactions.length === 0 ? (
              <p className="text-gray-500 text-center py-10">Hali amallar bajarilmagan</p>
            ) : (
              transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-800/30 border border-gray-700/30">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-blue-500/10 text-blue-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      <i className={`fas ${t.type === 'income' ? 'fa-plus' : 'fa-minus'} text-xs`}></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.description || t.category}</p>
                      <p className="text-[10px] text-gray-500 uppercase">{t.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${t.type === 'income' ? 'text-blue-400' : 'text-rose-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-gray-500">{new Date(t.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;
