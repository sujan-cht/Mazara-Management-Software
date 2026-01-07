import React from 'react';
import { Banknote, Plus, Edit, Trash2 } from 'lucide-react';
import { PersonCard } from './PersonCard';
import { Badge } from './Badge';
import { SummaryData, Transaction, ViewType } from '../types';

interface FundsViewProps {
  summary: SummaryData;
  transactions: Transaction[];
  currentCash: number;
  totalReceived: number;
  handleEditTransaction: (item: Transaction) => void;
  handleDeleteTransaction: (id: number) => void;
  setView: (view: ViewType) => void;
  resetTransactionForm: () => void;
}

export const FundsView: React.FC<FundsViewProps> = ({
  summary,
  transactions,
  currentCash,
  totalReceived,
  handleEditTransaction,
  handleDeleteTransaction,
  setView,
  resetTransactionForm,
}) => (
  <div className="space-y-6 animate-fade-in flex flex-col h-[calc(100vh-100px)] md:h-[calc(100vh-60px)]">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4 mb-4">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><Banknote className="w-6 h-6" /> তহবিল ও ঋণ ব্যবস্থাপনা</h2>
        <p className="text-slate-500">ফিক্সড ডিপোজিট, খরচ এবং পরিশোধের বিস্তারিত হিসাব</p>
      </div>
    </div>

    <div className="flex-grow overflow-y-auto space-y-6 pb-28">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {summary.personLedger.map((person, idx) => (
          <PersonCard key={idx} person={person} />
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700">লেনদেনের ইতিহাস (Transaction History)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">তারিখ</th>
                <th className="p-4">ধরন</th>
                <th className="p-4">নাম</th>
                <th className="p-4">নোট</th>
                <th className="p-4 text-right">টাকা</th>
                <th className="p-4 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-600">{t.date}</td>
                  <td className="p-4"><Badge type={t.type} /></td>
                  <td className="p-4 font-bold text-slate-700">{t.source}</td>
                  <td className="p-4 text-slate-500">{t.note}</td>
                  <td className={`p-4 text-right font-bold ${t.type === 'in' ? 'text-blue-600' : 'text-rose-600'}`}>৳ {t.amount.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEditTransaction(t)} className="p-2 text-slate-400 hover:text-blue-500"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div className="absolute bottom-[80px] md:bottom-0 left-0 right-0 p-4 bg-slate-800 text-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-30 flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-lg md:rounded-none">
      <div className="flex flex-wrap gap-x-8 gap-y-2 w-full md:w-auto items-center">
        <div>
          <p className="text-xs text-slate-400 uppercase">হাতে জমা (Cash)</p>
          <p className="text-lg font-bold text-purple-400">৳ {currentCash.toLocaleString()}</p>
        </div>
        <div className="hidden sm:block h-8 w-px bg-slate-600"></div>
        <div>
          <p className="text-xs text-slate-400 uppercase">মোট গ্রহণ</p>
          <p className="text-lg font-bold text-emerald-400">৳ {totalReceived.toLocaleString()}</p>
        </div>
        <div className="flex gap-6 border-l border-slate-600 pl-6 text-sm">
          <div>
            <p className="text-[10px] text-slate-400 uppercase">মোট ঋণ</p>
            <p className="font-bold text-rose-300">৳ {summary.totalLoanReceived.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase">মোট বিনিয়োগ</p>
            <p className="font-bold text-blue-300">৳ {summary.totalInvestmentReceived.toLocaleString()}</p>
          </div>
        </div>
      </div>
      <button onClick={() => { resetTransactionForm(); setView('add_fund'); }} className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-full font-bold shadow-md transition-all flex justify-center items-center gap-2">
        <Plus className="w-5 h-5" /> নতুন লেনদেন
      </button>
    </div>
  </div>
);
