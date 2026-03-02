import React, { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';
import { getDailyHadith } from '../services/hadithService';
import { Hadith } from '../types';

export const DailyHadith: React.FC = () => {
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDailyHadith().then((data) => {
      setHadith(data);
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  return (
    <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 relative overflow-hidden">
      <Quote className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-200/50 -rotate-12" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <span className="px-2 py-1 bg-emerald-600 text-[10px] font-bold text-white rounded uppercase tracking-widest">Daily Hadith</span>
        </div>
        <p className="urdu-text text-2xl text-right mb-4 text-emerald-900" dir="rtl">
          {hadith?.text}
        </p>
        <p className="urdu-text text-lg text-emerald-800 mb-4" dir="rtl">
          {hadith?.translation}
        </p>
        <p className="text-xs font-bold text-emerald-600/60 uppercase tracking-widest">
          — {hadith?.source}
        </p>
      </div>
    </div>
  );
};
