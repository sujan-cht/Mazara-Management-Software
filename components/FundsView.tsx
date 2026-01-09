import React from 'react';
import { Plus, Edit, Trash2, ArrowDownLeft, ArrowUpRight, Paperclip } from 'lucide-react';
import { PersonCard } from './PersonCard';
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
}) => {

  const sortedTransactions = transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="animate-fade-in flex flex-col h-full">
      <div className="flex-grow overflow-y-auto space-y-6 pb-40">
        <div>
          <h3 className="font-bold text-slate-700 text-base mb-3">সদস্যদের হিসাব</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {summary.personLedger.map((person, idx) => (
              <PersonCard key={idx} person={person} />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700">লেনদেনের ইতিহাস (Transaction History)</div>
          <div className="p-2 space-y-1">
            {sortedTransactions.map(t => (
              <div key={t.id} className="transition-colors duration-200 rounded-lg flex items-center gap-2 md:gap-3 hover:bg-slate-50 p-2">
                <div className={`p-2.5 md:p-3 self-stretch flex items-center justify-center rounded-lg ${t.type === 'in' ? 'bg-blue-100 text-blue-600' : 'bg-rose-100 text-rose-600'}`}>
                  {t.type === 'in' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div className="flex-grow">
                  <p className="font-bold text-slate-800 text-sm md:text-base">{t.source}</p>
                </div>
                <div className="text-right shrink-0 ml-auto pl-2">
                  <p className={`font-bold text-sm md:text-base ${t.type === 'in' ? 'text-blue-600' : 'text-rose-600'}`}>৳{t.amount.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">{t.date}</p>
                </div>
                <div className="flex items-center gap-0 md:gap-1 pl-1 md:pl-2">
                  {t.document && (
                    <a href={t.document} target="_blank" rel="noopener noreferrer" title="ডকুমেন্ট দেখুন" className="p-2 text-slate-500 hover:text-white hover:bg-emerald-500 rounded-full transition-colors">
                        <Paperclip className="w-4 h-4" />
                    </a>
                  )}
                  <button onClick={() => handleEditTransaction(t)} className="p-2 text-slate-500 hover:text-white hover:bg-blue-500 rounded-full transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-slate-500 hover:text-white hover:bg-rose-500 rounded-full transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 md:left-64 p-4 bg-slate-800 text-white shadow-top z-30 flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-lg md:rounded-none animate-slide-in-bottom">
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
}