import React from 'react';
import { Trash2, RotateCcw, X, AlertTriangle } from 'lucide-react';
import { TrashItem } from '../types';
import { Badge } from './Badge';

interface TrashViewProps {
  trash: TrashItem[];
  handleRestore: (id: number) => void;
  handlePermanentDelete: (id: number) => void;
}

export const TrashView: React.FC<TrashViewProps> = ({ trash, handleRestore, handlePermanentDelete }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in flex flex-col h-[calc(100vh-120px)] md:h-full relative">
    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-rose-50">
      <h3 className="font-bold text-rose-700 flex items-center gap-2"><Trash2 className="w-5 h-5" /> রিসাইকেল বিন (Trash)</h3>
      <span className="text-xs text-rose-500 bg-rose-100 px-2 py-1 rounded-full">{trash.length} items</span>
    </div>

    <div className="overflow-y-auto flex-grow pb-24">
      <table className="w-full text-left text-sm relative">
        <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10 shadow-sm">
          <tr>
            <th className="p-4">ধরন</th>
            <th className="p-4">তারিখ</th>
            <th className="p-4">বিবরণ / উৎস</th>
            <th className="p-4 text-right">পরিমাণ</th>
            <th className="p-4 text-center">অ্যাকশন</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {trash.length === 0 ? (
            <tr><td colSpan={5} className="p-8 text-center text-slate-400">ট্র্যাশ খালি আছে</td></tr>
          ) : (
            trash.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 group">
                <td className="p-4"><Badge type={item.deletedType} /></td>
                <td className="p-4 text-slate-600">{item.date}</td>
                <td className="p-4 font-medium text-slate-800">
                  {item.deletedType === 'expense' ? item.details : item.source}
                  {item.deletedType === 'transaction' && <span className="block text-xs text-slate-400">{item.note}</span>}
                </td>
                <td className="p-4 text-right font-bold text-slate-700">৳ {item.amount.toLocaleString()}</td>
                <td className="p-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => handleRestore(item.id)} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded bg-white border border-slate-200 shadow-sm" title="Restore">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button onClick={() => handlePermanentDelete(item.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded bg-white border border-slate-200 shadow-sm" title="Delete Forever">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    {trash.length > 0 && (
      <div className="absolute bottom-[80px] md:bottom-0 left-0 right-0 p-4 bg-rose-50 text-rose-700 text-xs text-center border-t border-rose-100 flex items-center justify-center gap-2 z-20">
        <AlertTriangle className="w-4 h-4" /> ট্র্যাশ থেকে ডিলিট করলে তা আর ফেরত পাওয়া যাবে না।
      </div>
    )}
  </div>
);
