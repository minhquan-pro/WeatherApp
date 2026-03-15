import { useState, useCallback } from 'react';
import { fetchWeather } from '../utils/api';

export function useWeather() {
  const [status, setStatus]   = useState('idle'); // idle | loading | success | error
  const [data, setData]       = useState(null);
  const [city, setCity]       = useState(null);
  const [error, setError]     = useState(null);

  const load = useCallback(async (cityInfo) => {
    setStatus('loading');
    setError(null);
    setCity(cityInfo);
    try {
      const weather = await fetchWeather(cityInfo.lat, cityInfo.lon);
      setData(weather);
      setStatus('success');
    } catch (err) {
      setError(err.message || 'Failed to load weather data.');
      setStatus('error');
    }
  }, []);

  const retry = useCallback(() => {
    if (city) load(city);
  }, [city, load]);

  return { status, data, city, error, load, retry };
}
