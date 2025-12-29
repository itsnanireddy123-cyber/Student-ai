
import React, { useState, useEffect, useMemo } from 'react';
import { Expense, Category, PaymentMode, Budget } from './types';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import AnalysisPanel from './components/AnalysisPanel';
import ChatAdvisor from './components/ChatAdvisor';
import History from './components/History';

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState<Budget>({ monthlyLimit: 500, startDate: new Date().toISOString() });
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'add' | 'analysis' | 'chat'>('home');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedExp = localStorage.getItem('student_expenses_v2');
    const savedBudget = localStorage.getItem('student_budget_v2');
    if (savedExp) setExpenses(JSON.parse(savedExp));
    if (savedBudget) setBudget(JSON.parse(savedBudget));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('student_expenses_v2', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('student_budget_v2', JSON.stringify(budget));
  }, [budget]);

  const addExpense = (newExpense: Omit<Expense, 'id'>) => {
    const expense: Expense = {
      ...newExpense,
      id: Math.random().toString(36).substr(2, 9)
    };
    setExpenses(prev => [expense, ...prev]);
    setActiveTab('home');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const streak = useMemo(() => {
    if (expenses.length === 0) return 0;
    const sorted = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let currentStreak = 0;
    let checkDate = new Date();
    
    // Simple streak: consecutive days with logs
    const loggedDates = new Set(expenses.map(e => e.date));
    while(loggedDates.has(checkDate.toISOString().split('T')[0])) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
    return currentStreak;
  }, [expenses]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24 md:pb-0">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-xl rotate-3 shadow-lg shadow-indigo-200">
              S
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none">StudentAI</h1>
              <p className="text-[10px] text-indigo-500 font-black uppercase tracking-[0.2em]">Fin-Buddy</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
               <span className="text-lg">🔥</span>
               <span className="text-xs font-black text-amber-700">{streak} Day Streak</span>
            </div>
            <button 
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
               </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal (Simplified) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800 mb-4">Budget Settings</h3>
            <div className="space-y-4">
               <div>
                 <label className="block text-sm font-bold text-slate-500 mb-1">Monthly Budget Target ($)</label>
                 <input 
                  type="number" 
                  value={budget.monthlyLimit}
                  onChange={(e) => setBudget({...budget, monthlyLimit: parseFloat(e.target.value)})}
                  className="w-full px-4 py-3 bg-slate-50 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                 />
               </div>
               <button 
                onClick={() => setIsSettingsOpen(false)}
                className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black hover:bg-slate-900 transition-all"
               >
                Update Budget
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar (Desktop Only) */}
      <div className="flex-1 flex max-w-6xl mx-auto w-full">
        <aside className="hidden md:flex flex-col gap-2 p-6 w-64 border-r border-slate-200">
           {[
             { id: 'home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Overview' },
             { id: 'history', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01', label: 'History' },
             { id: 'analysis', icon: 'M13 10V3L4 14h7v7l9-11h-7z', label: 'AI Analysis' },
             { id: 'chat', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z', label: 'AI Coach' }
           ].map(nav => (
             <button
              key={nav.id}
              onClick={() => setActiveTab(nav.id as any)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTab === nav.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-100'}`}
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
               </svg>
               {nav.label}
             </button>
           ))}
        </aside>

        {/* Content Area */}
        <main className="flex-1 px-4 py-8 md:px-8">
           <div className="max-w-4xl mx-auto">
              {activeTab === 'home' && (
                <div className="space-y-8 animate-fadeIn">
                   <div className="flex justify-between items-end">
                      <div>
                        <h2 className="text-3xl font-black text-slate-800">Hi, Student 👋</h2>
                        <p className="text-slate-500 font-medium">Here's your finance breakdown.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('add')}
                        className="bg-indigo-600 text-white p-3 rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all md:hidden"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                         </svg>
                      </button>
                      <button 
                        onClick={() => setActiveTab('add')}
                        className="hidden md:flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                         </svg>
                         Add Expense
                      </button>
                   </div>
                   <Dashboard expenses={expenses} budget={budget} />
                </div>
              )}

              {activeTab === 'history' && <History expenses={expenses} onDelete={deleteExpense} />}
              {activeTab === 'add' && <ExpenseForm onAdd={addExpense} />}
              {activeTab === 'analysis' && <AnalysisPanel expenses={expenses} budget={budget} />}
              {activeTab === 'chat' && <ChatAdvisor />}
           </div>
        </main>
      </div>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-100 p-2 flex justify-around items-center z-30 pb-safe">
          {[
             { id: 'home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Home' },
             { id: 'history', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01', label: 'History' },
             { id: 'analysis', icon: 'M13 10V3L4 14h7v7l9-11h-7z', label: 'AI Scan' },
             { id: 'chat', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z', label: 'Coach' }
          ].map(nav => (
            <button 
              key={nav.id} 
              onClick={() => setActiveTab(nav.id as any)}
              className={`flex flex-col items-center p-2 rounded-xl transition-all ${activeTab === nav.id ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
              </svg>
              <span className="text-[10px] font-black uppercase tracking-tight mt-1">{nav.label}</span>
            </button>
          ))}
      </nav>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
      `}</style>
    </div>
  );
};

export default App;
