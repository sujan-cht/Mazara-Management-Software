import React, { useState } from 'react';
import { ChevronDown, ArrowDownLeft, Wallet, CheckCircle } from 'lucide-react';
import { PersonLedgerEntry } from '../types';

interface PersonCardProps {
  person: PersonLedgerEntry;
}

export const PersonCard: React.FC<PersonCardProps> = ({ person }) => {
    const [isOpen, setIsOpen] = useState(false);
  
    return (
      <div className={`bg-white rounded-xl shadow-sm border-t-4 ${person.type === 'investment' ? 'border-emerald-500' : 'border-rose-500'} overflow-hidden transition-all duration-300`}>
        <div 
          onClick={() => setIsOpen(!isOpen)} 
          className="p-5 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors select-none"
        >
          <div>
             <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${person.type === 'investment' ? 'text-emerald-600' : 'text-rose-600'}`}>
               {person.type === 'investment' ? 'নিজস্ব বিনিয়োগ' : 'ঋণদাতা'}
             </p>
             <h3 className="text-xl font-bold text-slate-800">{person.person}</h3>
          </div>
          <div className="flex items-center gap-3">
               {!isOpen && (
                   <div className="text-right mr-2 hidden sm:block">
                        {person.type === 'loan' ? (
                            <span className={`text-sm font-bold ${person.due > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {person.due > 0 ? 'বাকি: ' : 'পরিশোধিত: '} 
                                ৳ {person.due.toLocaleString()}
                            </span>
                        ) : (
                            <span className="text-sm font-bold text-emerald-600">হাতে আছে: ৳ {person.cashInHand.toLocaleString()}</span>
                        )}
                   </div>
               )}
               <div className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-5 h-5 text-slate-400" />
               </div>
          </div>
        </div>
  
        {isOpen && (
          <div className="px-5 pb-5 space-y-3 animate-fade-in border-t border-slate-100 pt-3">
             <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="text-sm text-slate-600 flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-blue-500"/> গ্রহণ (Received)</span>
                  <span className="font-bold text-slate-700">৳ {person.received.toLocaleString()}</span>
             </div>
             <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="text-sm text-slate-600 flex items-center gap-2"><Wallet className="w-4 h-4 text-orange-500"/> খরচ হয়েছে (Spent)</span>
                  <span className="font-bold text-slate-700">৳ {person.spent.toLocaleString()}</span>
             </div>
             <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-200">
                  <span className="text-sm text-slate-800 font-semibold">হাতে আছে (Cash)</span>
                  <span className="font-bold text-emerald-600">৳ {person.cashInHand.toLocaleString()}</span>
             </div>
             {person.type === 'loan' && (
                  <div className="flex justify-between items-center p-2 bg-purple-50 rounded mt-2">
                      <span className="text-sm text-purple-700 flex items-center gap-2"><CheckCircle className="w-4 h-4"/> পরিশোধিত (Repaid)</span>
                      <span className="font-bold text-purple-700">৳ {person.repaid.toLocaleString()}</span>
                  </div>
             )}
             {person.type === 'loan' && (
                <div className={`flex justify-between items-center p-2 rounded mt-2 border ${person.due > 0 ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
                    <span className={`text-sm font-bold ${person.due > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{person.due > 0 ? 'বাকি আছে (Due)' : 'সম্পূর্ণ পরিশোধিত'}</span>
                    <span className={`font-bold ${person.due > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>৳ {person.due.toLocaleString()}</span>
                </div>
               )}
          </div>
        )}
      </div>
    )
  }
