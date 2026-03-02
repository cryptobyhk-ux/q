import { Surah, SurahDetail } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';

export const getSurahs = async (): Promise<Surah[]> => {
  const response = await fetch(`${BASE_URL}/surah`);
  const data = await response.json();
  return data.data;
};

export const getSurahDetail = async (surahNumber: number, edition: string = 'quran-uthmani'): Promise<SurahDetail> => {
  // Fetch original Arabic
  const arabicRes = await fetch(`${BASE_URL}/surah/${surahNumber}/${edition}`);
  const arabicData = await arabicRes.json();

  // Fetch Urdu translation (Urdu - Fateh Muhammad Jalandhari)
  const urduRes = await fetch(`${BASE_URL}/surah/${surahNumber}/ur.jalandhry`);
  const urduData = await urduRes.json();

  // Fetch Audio (Alafasy)
  const audioRes = await fetch(`${BASE_URL}/surah/${surahNumber}/ar.alafasy`);
  const audioData = await audioRes.json();

  const surah = arabicData.data;
  const urduAyahs = urduData.data.ayahs;
  const audioAyahs = audioData.data.ayahs;

  surah.ayahs = surah.ayahs.map((ayah: any, index: number) => ({
    ...ayah,
    translation: urduAyahs[index].text,
    audio: audioAyahs[index].audio
  }));

  return surah;
};
