import React, { useEffect, useState, useRef } from 'react';
import { BookOpen, ChevronRight, Play, Pause, Search, Volume2, CheckCircle2, Layout, Book as BookIcon, SkipForward } from 'lucide-react';
import { getSurahs, getSurahDetail } from '../services/quranApi';
import { Surah, SurahDetail, Ayah } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface QuranReaderProps {
  initialViewMode?: 'translation' | 'mushaf';
}

export const QuranReader: React.FC<QuranReaderProps> = ({ initialViewMode = 'translation' }) => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [isFullPlay, setIsFullPlay] = useState(false);
  const [audio] = useState(new Audio());
  const [progress, setProgress] = useState<Record<number, number>>({});
  const [viewMode, setViewMode] = useState<'translation' | 'mushaf'>(initialViewMode);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  useEffect(() => {
    getSurahs().then((data) => {
      setSurahs(data);
      setLoading(false);
    });

    const savedProgress = localStorage.getItem('quran_progress');
    if (savedProgress) {
      setProgress(JSON.parse(savedProgress));
    }

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  useEffect(() => {
    if (selectedSurah) {
      observer.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const ayahNumber = parseInt(entry.target.getAttribute('data-ayah-index') || '0');
              if (ayahNumber > 0) {
                updateProgress(selectedSurah.number, ayahNumber);
              }
            }
          });
        },
        { threshold: 0.5 }
      );

      const ayahElements = document.querySelectorAll('.ayah-card');
      ayahElements.forEach((el) => observer.current?.observe(el));
    }

    return () => {
      observer.current?.disconnect();
    };
  }, [selectedSurah]);

  const updateProgress = (surahNumber: number, ayahNumberInSurah: number) => {
    setProgress((prev) => {
      const currentProgress = prev[surahNumber] || 0;
      if (ayahNumberInSurah > currentProgress) {
        const newProgress = { ...prev, [surahNumber]: ayahNumberInSurah };
        localStorage.setItem('quran_progress', JSON.stringify(newProgress));
        return newProgress;
      }
      return prev;
    });
  };

  const handleSurahClick = async (surahNumber: number) => {
    setLoading(true);
    const detail = await getSurahDetail(surahNumber);
    setSelectedSurah(detail);
    setLoading(false);
  };

  const playAudio = (ayah: Ayah, isSequential = false) => {
    if (playingAyah === ayah.number && !isSequential) {
      audio.pause();
      setPlayingAyah(null);
      setIsFullPlay(false);
    } else {
      audio.src = ayah.audio || '';
      audio.play();
      setPlayingAyah(ayah.number);
      
      audio.onended = () => {
        setPlayingAyah(null);
        if (isFullPlay || isSequential) {
          playNextAyah(ayah.numberInSurah);
        }
      };

      if (selectedSurah) {
        updateProgress(selectedSurah.number, ayah.numberInSurah);
      }
    }
  };

  const playNextAyah = (currentNumberInSurah: number) => {
    if (selectedSurah && currentNumberInSurah < selectedSurah.numberOfAyahs) {
      const nextAyah = selectedSurah.ayahs[currentNumberInSurah];
      playAudio(nextAyah, true);
      // Scroll into view
      const el = document.querySelector(`[data-ayah-index="${nextAyah.numberInSurah}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setIsFullPlay(false);
    }
  };

  const startFullPlay = () => {
    if (selectedSurah) {
      setIsFullPlay(true);
      playAudio(selectedSurah.ayahs[0], true);
    }
  };

  const filteredSurahs = surahs.filter(s => 
    s.englishName.toLowerCase().includes(search.toLowerCase()) || 
    s.name.includes(search)
  );

  if (loading && !surahs.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {!selectedSurah ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                placeholder="Search Surah..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredSurahs.map((surah) => {
                const completedAyahs = progress[surah.number] || 0;
                const progressPercent = (completedAyahs / surah.numberOfAyahs) * 100;
                
                return (
                  <button
                    key={surah.number}
                    onClick={() => handleSurahClick(surah.number)}
                    className="flex flex-col p-4 bg-white border border-stone-100 rounded-2xl hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group text-left relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between w-full mb-3">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold text-sm">
                          {surah.number}
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-800">{surah.englishName}</h3>
                          <p className="text-xs text-stone-500">{surah.englishNameTranslation}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="urdu-text text-xl text-emerald-900 leading-none mb-1">{surah.name}</p>
                        <div className="flex items-center gap-1 justify-end">
                          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter">
                            {completedAyahs}/{surah.numberOfAyahs}
                          </span>
                          {progressPercent === 100 && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        </div>
                      </div>
                    </div>
                    
                    <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        className="bg-emerald-500 h-full"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                onClick={() => {
                  setSelectedSurah(null);
                  audio.pause();
                  setIsFullPlay(false);
                  setPlayingAyah(null);
                }}
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                ← Back to Surah List
              </button>
              
              <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl self-start sm:self-auto">
                <button 
                  onClick={() => setViewMode('translation')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'translation' ? 'bg-white text-emerald-600 shadow-sm' : 'text-stone-500'}`}
                >
                  <Layout className="w-3.5 h-3.5" />
                  Translation
                </button>
                <button 
                  onClick={() => setViewMode('mushaf')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'mushaf' ? 'bg-white text-emerald-600 shadow-sm' : 'text-stone-500'}`}
                >
                  <BookIcon className="w-3.5 h-3.5" />
                  Mushaf
                </button>
              </div>
            </div>

            <div className="bg-emerald-900 text-white rounded-3xl p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl" />
              <h2 className="text-3xl font-bold mb-2">{selectedSurah.englishName}</h2>
              <p className="text-emerald-200 mb-6">{selectedSurah.englishNameTranslation}</p>
              
              <button 
                onClick={isFullPlay ? () => { audio.pause(); setIsFullPlay(false); setPlayingAyah(null); } : startFullPlay}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-900 rounded-2xl font-bold text-sm hover:bg-emerald-50 transition-all shadow-lg shadow-emerald-950/20"
              >
                {isFullPlay ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                {isFullPlay ? 'Pause Full Surah' : 'Play Full Surah'}
              </button>

              <div className="h-px bg-white/10 w-24 mx-auto my-6" />
              <p className="urdu-text text-4xl">{selectedSurah.name}</p>
            </div>

            <div className={viewMode === 'mushaf' ? 'bg-white rounded-3xl p-8 shadow-sm border border-stone-100 text-right space-y-8' : 'space-y-4'}>
              {viewMode === 'mushaf' ? (
                <div className="urdu-text text-4xl leading-[3.5] text-stone-800" dir="rtl">
                  {selectedSurah.ayahs.map((ayah) => (
                    <span 
                      key={ayah.number} 
                      data-ayah-index={ayah.numberInSurah}
                      className={`ayah-card cursor-pointer transition-colors rounded px-1 ${playingAyah === ayah.number ? 'bg-emerald-100 text-emerald-900' : 'hover:bg-stone-50'}`}
                      onClick={() => playAudio(ayah)}
                    >
                      {ayah.text}
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-stone-200 text-xs font-bold mx-2 text-stone-400 align-middle">
                        {ayah.numberInSurah}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                selectedSurah.ayahs.map((ayah) => (
                  <div 
                    key={ayah.number} 
                    data-ayah-index={ayah.numberInSurah}
                    className={`ayah-card bg-white border rounded-2xl p-6 space-y-4 transition-all duration-500 ${
                      playingAyah === ayah.number 
                        ? 'border-emerald-500 ring-2 ring-emerald-500/10' 
                        : (progress[selectedSurah.number] || 0) >= ayah.numberInSurah 
                          ? 'border-emerald-100 bg-emerald-50/10' 
                          : 'border-stone-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-colors ${
                          (progress[selectedSurah.number] || 0) >= ayah.numberInSurah
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-stone-50 text-stone-400 border-stone-100'
                        }`}>
                          {ayah.numberInSurah}
                        </span>
                        {(progress[selectedSurah.number] || 0) >= ayah.numberInSurah && (
                          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Read</span>
                        )}
                      </div>
                      <button 
                        onClick={() => playAudio(ayah)}
                        className="p-2 rounded-full hover:bg-emerald-50 text-emerald-600 transition-colors"
                      >
                        {playingAyah === ayah.number ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                    </div>
                    <p className="urdu-text text-3xl text-right leading-relaxed text-stone-800" dir="rtl">
                      {ayah.text}
                    </p>
                    <div className="h-px bg-stone-50" />
                    <p className="urdu-text text-xl text-stone-600 leading-relaxed" dir="rtl">
                      {ayah.translation}
                    </p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
