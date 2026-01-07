import React from 'react';

interface BadgeProps {
  type: string;
}

export const Badge: React.FC<BadgeProps> = ({ type }) => {
  const styles: { [key: string]: string } = {
    investment: "bg-emerald-100 text-emerald-800 border-emerald-200",
    loan: "bg-rose-100 text-rose-800 border-rose-200",
    in: "bg-blue-100 text-blue-800 border-blue-200",
    out: "bg-orange-100 text-orange-800 border-orange-200",
    expense: "bg-slate-100 text-slate-800 border-slate-200",
    transaction: "bg-indigo-100 text-indigo-800 border-indigo-200"
  };
  const labels: { [key: string]: string } = {
    investment: 'নিজস্ব',
    loan: 'ঋণ (Loan)',
    in: 'গ্রহন (In)',
    out: 'পরিশোধ (Out)',
    expense: 'খরচ',
    transaction: 'লেনদেন'
  }
  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold border ${styles[type] || 'bg-gray-100'}`}>
      {labels[type] || type}
    </span>
  );
};
