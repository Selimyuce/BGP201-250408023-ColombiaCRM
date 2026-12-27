export interface WeatherData {
  temp: number;
  description: string;
  city: string;
  icon: string;
  isMock?: boolean;
}

const DEFAULT_CITY = 'Golbasi,TR';

export async function fetchMoganWeather(): Promise<WeatherData> {
  const apiKey = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

  if (!apiKey || apiKey === 'buraya_openweather_key') {
    return {
      temp: 9,
      description: 'Hafif yağmurlu',
      city: 'Mogan / Gölbaşı',
      icon: 'rainy-outline',
      isMock: true,
    };
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${DEFAULT_CITY}&appid=${apiKey}&units=metric&lang=tr`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Hava durumu alınamadı');
    }
    const data = (await response.json()) as {
      main?: { temp?: number };
      weather?: Array<{ description?: string; main?: string }>;
    };

    const mainCondition = data.weather?.[0]?.main?.toLowerCase() ?? '';
    let icon = 'partly-sunny-outline';
    if (mainCondition.includes('rain')) icon = 'rainy-outline';
    else if (mainCondition.includes('cloud')) icon = 'cloudy-outline';
    else if (mainCondition.includes('snow')) icon = 'snow-outline';
    else if (mainCondition.includes('clear')) icon = 'sunny-outline';

    return {
      temp: Math.round(data.main?.temp ?? 0),
      description: data.weather?.[0]?.description ?? 'Açık',
      city: 'Mogan / Gölbaşı',
      icon,
      isMock: false,
    };
  } catch {
    return {
      temp: 9,
      description: 'Bağlantı yok (varsayılan)',
      city: 'Mogan / Gölbaşı',
      icon: 'cloud-offline-outline',
      isMock: true,
    };
  }
}