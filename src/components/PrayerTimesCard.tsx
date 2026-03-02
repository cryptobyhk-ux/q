import React, { useEffect, useState } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes, SunnahTimes } from 'adhan';
import { format } from 'date-fns';
import { Clock, Sun, Moon, Sunrise, Sunset, CloudSun } from 'lucide-react';
import { Location } from '../hooks/useLocation';

interface Props {
  location: Location;
}

export const PrayerTimesCard: React.FC<Props> = ({ location }) => {
  const [times, setTimes] = useState<any[]>([]);

  useEffect(() => {
    const coordinates = new Coordinates(location.latitude, location.longitude);
    const params = CalculationMethod.Karachi();
    const date = new Date();
    const prayerTimes = new PrayerTimes(coordinates, date, params);

    const list = [
      { name: 'Fajr', time: prayerTimes.fajr, icon: Sunrise },
      { name: 'Sunrise', time: prayerTimes.sunrise, icon: Sun },
      { name: 'Dhuhr', time: prayerTimes.dhuhr, icon: CloudSun },
      { name: 'Asr', time: prayerTimes.asr, icon: CloudSun },
      { name: 'Maghrib', time: prayerTimes.maghrib, icon: Sunset },
      { name: 'Isha', time: prayerTimes.isha, icon: Moon },
    ];

    setTimes(list);
  }, [location]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-5 h-5 text-emerald-600" />
        <h2 className="text-lg font-semibold">Prayer Times</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {times.map((item) => (
          <div key={item.name} className="flex flex-col items-center p-3 rounded-xl bg-stone-50 border border-stone-100">
            <item.icon className="w-6 h-6 text-stone-400 mb-2" />
            <span className="text-xs text-stone-500 uppercase tracking-wider font-medium">{item.name}</span>
            <span className="text-lg font-bold text-stone-800">{format(item.time, 'hh:mm a')}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
