import React, { useEffect, useState } from 'react';
import { Qibla } from 'adhan';
import { Compass, Navigation } from 'lucide-react';
import { Location } from '../hooks/useLocation';
import { motion } from 'motion/react';

interface Props {
  location: Location;
}

export const QiblaFinder: React.FC<Props> = ({ location }) => {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [heading, setHeading] = useState<number>(0);

  useEffect(() => {
    const direction = Qibla({
      latitude: location.latitude,
      longitude: location.longitude,
    });
    setQiblaDirection(direction);

    const handleOrientation = (e: any) => {
      if (e.webkitCompassHeading) {
        setHeading(e.webkitCompassHeading);
      } else if (e.alpha) {
        setHeading(360 - e.alpha);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [location]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 flex flex-col items-center">
      <div className="flex items-center gap-2 mb-6 self-start w-full">
        <Compass className="w-5 h-5 text-emerald-600" />
        <h2 className="text-lg font-semibold">Qibla Direction</h2>
      </div>
      
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-stone-100 rounded-full" />
        <div className="absolute inset-2 border border-stone-200 border-dashed rounded-full" />
        
        <motion.div 
          className="relative w-full h-full flex items-center justify-center"
          animate={{ rotate: qiblaDirection - heading }}
          transition={{ type: 'spring', stiffness: 50 }}
        >
          <Navigation className="w-12 h-12 text-emerald-600 fill-emerald-600" />
          <div className="absolute top-0 text-xs font-bold text-emerald-700">KAABA</div>
        </motion.div>
      </div>
      
      <p className="mt-6 text-sm text-stone-500 text-center">
        Qibla is at <span className="font-bold text-stone-800">{qiblaDirection.toFixed(1)}°</span> from North.
        <br />
        <span className="text-[10px] opacity-60">Rotate your phone to align the arrow.</span>
      </p>
    </div>
  );
};
