import React, { useState } from 'react';
import { Book, Clock, Compass, Heart, Menu, X, BookOpen, Calendar } from 'lucide-react';
import { QuranReader } from './components/QuranReader';
import { PrayerTimesCard } from './components/PrayerTimesCard';
import { QiblaFinder } from './components/QiblaFinder';
import { DailyHadith } from './components/DailyHadith';
import { InstallPrompt } from './components/InstallPrompt';
import { RamadanCalendar } from './components/RamadanCalendar';
import { useLocation } from './hooks/useLocation';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'quran' | 'mushaf' | 'ramadan' | 'tools' | 'hadith';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('quran');
  const { location, error: locationError } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      <InstallPrompt />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Book className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight text-stone-800">Al-Quran</h1>
          </div>
          
          <div className="hidden sm:flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            <TabButton active={activeTab === 'quran'} onClick={() => setActiveTab('quran')} icon={Book} label="Quran" />
            <TabButton active={activeTab === 'mushaf'} onClick={() => setActiveTab('mushaf')} icon={BookOpen} label="Mushaf" />
            <TabButton active={activeTab === 'ramadan'} onClick={() => setActiveTab('ramadan')} icon={Calendar} label="Ramadan" />
            <TabButton active={activeTab === 'tools'} onClick={() => setActiveTab('tools')} icon={Clock} label="Tools" />
            <TabButton active={activeTab === 'hadith'} onClick={() => setActiveTab('hadith')} icon={Heart} label="Hadith" />
          </div>

          <button 
            className="sm:hidden p-2 text-stone-500"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="sm:hidden bg-white border-b border-stone-100 overflow-hidden"
          >
            <div className="p-4 space-y-2">
              <MobileTabButton active={activeTab === 'quran'} onClick={() => { setActiveTab('quran'); setIsMenuOpen(false); }} icon={Book} label="Quran" />
              <MobileTabButton active={activeTab === 'mushaf'} onClick={() => { setActiveTab('mushaf'); setIsMenuOpen(false); }} icon={BookOpen} label="Mushaf" />
              <MobileTabButton active={activeTab === 'ramadan'} onClick={() => { setActiveTab('ramadan'); setIsMenuOpen(false); }} icon={Calendar} label="Ramadan" />
              <MobileTabButton active={activeTab === 'tools'} onClick={() => { setActiveTab('tools'); setIsMenuOpen(false); }} icon={Clock} label="Prayer & Qibla" />
              <MobileTabButton active={activeTab === 'hadith'} onClick={() => { setActiveTab('hadith'); setIsMenuOpen(false); }} icon={Heart} label="Hadith" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {(activeTab === 'quran' || activeTab === 'mushaf') && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <QuranReader initialViewMode={activeTab === 'mushaf' ? 'mushaf' : 'translation'} />
            </motion.div>
          )}

          {activeTab === 'ramadan' && (
            <motion.div
              key="ramadan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <RamadanCalendar />
            </motion.div>
          )}

          {activeTab === 'tools' && (
            <motion.div
              key="tools"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {location ? (
                <>
                  <PrayerTimesCard location={location} />
                  <QiblaFinder location={location} />
                </>
              ) : (
                <div className="bg-white rounded-2xl p-12 text-center border border-stone-100">
                  <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Compass className="w-8 h-8 text-stone-300" />
                  </div>
                  <h3 className="text-lg font-bold text-stone-800 mb-2">Location Required</h3>
                  <p className="text-stone-500 max-w-xs mx-auto">
                    Please enable location access to see prayer times and Qibla direction for your area.
                  </p>
                  {locationError && (
                    <p className="mt-4 text-xs text-red-500 font-medium">Error: {locationError}</p>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'hadith' && (
            <motion.div
              key="hadith"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <DailyHadith />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 px-6 py-3 flex justify-between items-center z-50">
        <NavButton active={activeTab === 'quran'} onClick={() => setActiveTab('quran')} icon={Book} label="Quran" />
        <NavButton active={activeTab === 'mushaf'} onClick={() => setActiveTab('mushaf')} icon={BookOpen} label="Mushaf" />
        <NavButton active={activeTab === 'ramadan'} onClick={() => setActiveTab('ramadan')} icon={Calendar} label="Ramadan" />
        <NavButton active={activeTab === 'tools'} onClick={() => setActiveTab('tools')} icon={Clock} label="Tools" />
        <NavButton active={activeTab === 'hadith'} onClick={() => setActiveTab('hadith')} icon={Heart} label="Hadith" />
      </nav>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        active ? 'bg-white text-emerald-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

function MobileTabButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        active ? 'bg-emerald-50 text-emerald-600' : 'text-stone-600'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}

function NavButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${
        active ? 'text-emerald-600' : 'text-stone-400'
      }`}
    >
      <Icon className="w-6 h-6" />
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
