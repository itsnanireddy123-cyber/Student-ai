
import React, { useState } from 'react';
import { AIAnalysis, Expense, Budget } from '../types';
import { analyzeExpenses } from '../services/gemini';

interface AnalysisPanelProps {
  expenses: Expense[];
  budget?: Budget;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ expenses, budget }) => {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (expenses.length === 0) return;
    setLoading(true);
    try {
      const result = await analyzeExpenses(expenses, budget);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 min-h-[500px]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI Insight Engine
        </h2>
        <button
          onClick={handleAnalyze}
          disabled={loading || expenses.length === 0}
          className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:bg-slate-300 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
        >
          {loading ? 'Crunching...' : 'Get Deep Insights'}
        </button>
      </div>

      {!analysis && !loading && (
        <div className="flex flex-col items-center justify-center h-80 text-slate-400 text-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
             </svg>
          </div>
          <p className="max-w-xs font-medium">Gemini will scan your patterns and predict your end-of-month status.</p>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center h-80 space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-100 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="text-slate-500 font-medium animate-pulse">Scanning student spending patterns...</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="space-y-6 animate-fadeIn pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase text-slate-400">Health Score</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${analysis.healthScore > 70 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {analysis.healthScore > 70 ? 'STABLE' : 'ACTION REQ.'}
                    </span>
                </div>
                <div className="text-4xl font-black text-slate-800">{analysis.healthScore}%</div>
            </div>
            <div className="bg-indigo-600 p-5 rounded-2xl text-white shadow-lg shadow-indigo-100">
                <div className="text-xs font-bold uppercase text-indigo-200 mb-2">Month Forecast</div>
                <p className="text-sm font-medium leading-tight">{analysis.prediction}</p>
            </div>
          </div>

          <section className="bg-white border border-slate-100 p-5 rounded-2xl">
            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                Executive Summary
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed italic">"{analysis.summary}"</p>
          </section>

          <section>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Student Savings Hacks
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {analysis.suggestions.map((tip, idx) => (
                <div key={idx} className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-sm text-emerald-800 font-medium">
                  {tip}
                </div>
              ))}
            </div>
          </section>

          <section className="p-4 border-l-4 border-rose-500 bg-rose-50 rounded-r-2xl shadow-sm">
            <h3 className="font-bold text-rose-700 mb-1 text-sm uppercase tracking-wider">Money Leaks Spotted</h3>
            <p className="text-slate-700 text-sm leading-snug">{analysis.unnecessarySpending}</p>
          </section>
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;
