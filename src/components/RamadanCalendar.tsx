import React, { useState, useRef } from 'react';
import { Search, Download, Calendar, MapPin, User, Moon, Sun } from 'lucide-react';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { format, addDays } from 'date-fns';
import { toPng } from 'html-to-image';
import { motion } from 'motion/react';

interface CityData {
  display_name: string;
  lat: string;
  lon: string;
}

export const RamadanCalendar: React.FC = () => {
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const searchCity = async () => {
    if (!city) return;
    setLoading(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`);
      const data: CityData[] = await response.json();
      
      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        generateCalendar(parseFloat(lat), parseFloat(lon), display_name);
      } else {
        alert('City not found. Please try another name.');
      }
    } catch (error) {
      console.error('Error searching city:', error);
      alert('Error searching city. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateCalendar = (lat: number, lon: number, cityName: string) => {
    const coordinates = new Coordinates(lat, lon);
    const params = CalculationMethod.Karachi();
    
    // Ramadan 2026 is expected to start around March 10
    const startDate = new Date(2026, 2, 10); // March 10, 2026
    const days: any[] = [];

    for (let i = 0; i < 30; i++) {
      const date = addDays(startDate, i);
      const prayerTimes = new PrayerTimes(coordinates, date, params);
      
      days.push({
        day: i + 1,
        date: format(date, 'EEE, MMM dd'),
        sehri: format(prayerTimes.fajr, 'hh:mm a'),
        iftar: format(prayerTimes.maghrib, 'hh:mm a'),
      });
    }

    setCalendarData(days);
    setSelectedCity(cityName);
  };

  const downloadPng = async () => {
    if (calendarRef.current === null) return;
    
    try {
      const dataUrl = await toPng(calendarRef.current, { cacheBust: true });
      const link = document.createElement('a');
      link.download = `Ramadan-Calendar-${city || 'City'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-semibold">Ramadan Calendar 2026</h2>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="text"
              placeholder="Enter your city (e.g. London, Karachi, New York)..."
              className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchCity()}
            />
          </div>
          <button
            onClick={searchCity}
            disabled={loading}
            className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50"
          >
            {loading ? '...' : 'Search'}
          </button>
        </div>
      </div>

      {calendarData.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={downloadPng}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/20"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
          </div>

          <div className="overflow-x-auto">
            <div 
              ref={calendarRef}
              className="min-w-[600px] bg-white p-8 border border-stone-100 rounded-3xl shadow-xl"
              style={{ background: 'linear-gradient(to bottom right, #ffffff, #f9fafb)' }}
            >
              {/* Branding Header */}
              <div className="flex justify-between items-start mb-8 border-b-2 border-emerald-600 pb-6">
                <div>
                  <h1 className="text-3xl font-black text-emerald-900 tracking-tight">Al-Quran Al-Kareem</h1>
                  <p className="text-emerald-600 font-bold uppercase tracking-widest text-xs mt-1">Ramadan Calendar 2026</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end text-stone-800 font-bold">
                    <User className="w-4 h-4 text-emerald-600" />
                    <span>Muhammad Numan</span>
                  </div>
                  <p className="text-stone-400 text-[10px] uppercase tracking-tighter mt-1">Application Owner</p>
                </div>
              </div>

              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-stone-700">{selectedCity}</span>
                </div>
                <div className="text-xs text-stone-400 font-medium">
                  Calculation Method: Karachi (University of Islamic Sciences)
                </div>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emerald-900 text-white">
                    <th className="p-3 rounded-tl-xl text-xs font-bold uppercase tracking-wider">Ramadan</th>
                    <th className="p-3 text-xs font-bold uppercase tracking-wider">Date</th>
                    <th className="p-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Moon className="w-3 h-3" /> Sehri
                    </th>
                    <th className="p-3 rounded-tr-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Sun className="w-3 h-3" /> Iftar
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {calendarData.map((day, idx) => (
                    <tr key={day.day} className={idx % 2 === 0 ? 'bg-white' : 'bg-emerald-50/30'}>
                      <td className="p-3 border-b border-stone-100 font-bold text-emerald-700">Day {day.day}</td>
                      <td className="p-3 border-b border-stone-100 text-stone-600 text-sm">{day.date}</td>
                      <td className="p-3 border-b border-stone-100 font-black text-stone-800">{day.sehri}</td>
                      <td className="p-3 border-b border-stone-100 font-black text-emerald-600">{day.iftar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-8 pt-6 border-t border-stone-100 flex justify-between items-center">
                <p className="text-[10px] text-stone-400 font-medium italic">
                  * Please allow 1-2 minutes difference for safety.
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center">
                    <Moon className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-bold text-emerald-900">Ramadan Mubarak</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
