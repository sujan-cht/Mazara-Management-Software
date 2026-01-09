import { Expense, Transaction } from './types';

export const INITIAL_EXPENSES: Expense[] = [
  { id: 1, date: '2025-12-06', details: 'বুকশেল্ফ', amount: 15000, category: 'আসবাবপত্র', source: 'সুজন', spentBy: 'সুজন' },
  { id: 2, date: '2025-12-06', details: 'কম্পিউটার ডেস্ক', amount: 3500, category: 'আসবাবপত্র', source: 'সুজন', spentBy: 'সুজন' },
  { id: 3, date: '2025-12-06', details: 'স্ট্যান্ড বুকশেলফ', amount: 2500, category: 'আসবাবপত্র', source: 'সুজন', spentBy: 'সুজন' },
  { id: 4, date: '2025-12-06', details: 'গাড়ি ভাড়া', amount: 250, category: 'যাতায়াত', source: 'সুজন', spentBy: 'সুজন' },
  { id: 5, date: '2025-12-08', details: 'কার্পেট', amount: 1500, category: 'অফিস সজ্জা', source: 'সুকেশ', spentBy: 'সুকেশ' },
  { id: 6, date: '2025-12-20', details: 'ল্যাম্প শেড', amount: 900, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 7, date: '2025-12-20', details: 'লাইট', amount: 950, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 8, date: '2025-12-20', details: 'ইস্টিকার', amount: 400, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 9, date: '2025-12-20', details: 'লাইটিং বক্স', amount: 5700, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 10, date: '2025-12-20', details: 'নাস্তা ও গাড়ি ভাড়া', amount: 240, category: 'বিবিধ', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 11, date: '2025-12-22', details: 'পর্দা কাপড়', amount: 1100, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 12, date: '2025-12-22', details: 'পাপোশ', amount: 120, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 13, date: '2025-12-22', details: 'নাস্তা', amount: 240, category: 'খাবার', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 14, date: '2025-12-22', details: 'বাজার', amount: 60, category: 'খাবার', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 15, date: '2025-12-22', details: 'সিগারেট', amount: 50, category: 'বিবিধ', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 16, date: '2025-12-25', details: 'গাড়ি ভাড়া', amount: 180, category: 'যাতায়াত', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 17, date: '2025-12-25', details: 'এঙ্গেল লাগানো', amount: 150, category: 'মেইনটেইন্যান্স', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 18, date: '2025-12-25', details: 'নাস্তা', amount: 70, category: 'খাবার', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 19, date: '2025-12-25', details: 'টেকনিশিয়ান', amount: 800, category: 'মেইনটেইন্যান্স', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 20, date: '2025-12-25', details: 'ভাত', amount: 200, category: 'খাবার', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 21, date: '2025-12-25', details: 'সিগারেট', amount: 50, category: 'বিবিধ', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 22, date: '2025-12-27', details: 'লাইট ২টি', amount: 400, category: 'অফিস সজ্জা', source: 'শান্ত চাকমা', spentBy: 'শান্ত চাকমা' },
  { id: 23, date: '2025-12-29', details: 'ব্যানার', amount: 650, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 24, date: '2025-12-29', details: 'পিঠা', amount: 1700, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 25, date: '2025-12-29', details: 'মিষ্টি', amount: 1600, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 26, date: '2025-12-29', details: 'কেক', amount: 2300, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 27, date: '2025-12-29', details: 'প্যাকেট', amount: 200, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 28, date: '2025-12-29', details: 'গাড়ি ভাড়া', amount: 400, category: 'যাতায়াত', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 29, date: '2025-12-29', details: 'ফল ও ফুল', amount: 1800, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 30, date: '2025-12-29', details: 'ড্রিংকস', amount: 2400, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 31, date: '2025-12-30', details: 'হল ভাড়া', amount: 3500, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 32, date: '2025-12-30', details: 'চা', amount: 850, category: 'খাবার', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 33, date: '2025-12-30', details: 'প্লেট ও চামচ', amount: 200, category: 'ইভেন্ট', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
  { id: 34, date: '2025-12-30', details: 'গাড়ি ভাড়া', amount: 100, category: 'যাতায়াত', source: 'রিপেন চাকমা', spentBy: 'রিপেন চাকমা' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 101, date: '2025-12-05', type: 'in', source: 'সুজন', amount: 25000, note: 'প্রাথমিক মূলধন' },
  { id: 102, date: '2025-12-05', type: 'in', source: 'সুকেশ', amount: 5000, note: 'প্রাথমিক মূলধন' },
  { id: 103, date: '2025-12-15', type: 'in', source: 'শান্ত চাকমা', amount: 20000, note: 'ধার নেওয়া হলো' },
  { id: 104, date: '2025-12-28', type: 'in', source: 'রিপেন চাকমা', amount: 20000, note: 'ধার নেওয়া হলো' },
];

export const INITIAL_CATEGORIES: string[] = ['আসবাবপত্র', 'অফিস সজ্জা', 'ইভেন্ট', 'যাতায়াত', 'খাবার', 'মেইনটেইন্যান্স', 'বিবিধ'];
export const COLORS: string[] = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ef4444'];