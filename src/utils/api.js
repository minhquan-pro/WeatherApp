const FORECAST  = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';

export async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m','relative_humidity_2m','apparent_temperature',
      'is_day','precipitation','weather_code','cloud_cover',
      'pressure_msl','wind_speed_10m','wind_direction_10m',
      'wind_gusts_10m','uv_index','visibility',
    ].join(','),
    hourly: [
      'temperature_2m','precipitation_probability',
      'weather_code','wind_speed_10m','relative_humidity_2m',
    ].join(','),
    daily: [
      'weather_code','temperature_2m_max','temperature_2m_min',
      'sunrise','sunset','uv_index_max','precipitation_sum',
      'precipitation_probability_max','wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: 7,
    forecast_hours: 24,
    wind_speed_unit: 'kmh',
    temperature_unit: 'celsius',
  });

  const res = await fetch(`${FORECAST}?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return normalise(await res.json());
}

export async function searchCities(query) {
  const params = new URLSearchParams({ name: query, count: 6, language: 'en', format: 'json' });
  const res = await fetch(`${GEOCODING}?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = await res.json();
  if (!raw.results?.length) return [];
  return raw.results.map(r => ({
    id: r.id,
    name: r.name,
    country: r.country || '',
    countryCode: r.country_code || '',
    admin1: r.admin1 || '',
    lat: r.latitude,
    lon: r.longitude,
    displayName: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
  }));
}

function normalise(raw) {
  const c = raw.current;
  const h = raw.hourly;
  const d = raw.daily;

  return {
    location: {
      lat: raw.latitude,
      lon: raw.longitude,
      timezone: raw.timezone,
      tzAbbr: raw.timezone_abbreviation,
    },
    current: {
      time: c.time,
      temp: Math.round(c.temperature_2m),
      feelsLike: Math.round(c.apparent_temperature),
      humidity: c.relative_humidity_2m,
      windSpeed: Math.round(c.wind_speed_10m),
      windDirection: c.wind_direction_10m,
      windGusts: Math.round(c.wind_gusts_10m),
      pressure: Math.round(c.pressure_msl),
      visibility: Math.round((c.visibility || 0) / 1000),
      uvIndex: c.uv_index ?? 0,
      cloudCover: c.cloud_cover,
      precipitation: c.precipitation,
      weatherCode: c.weather_code,
      isDay: c.is_day === 1,
    },
    hourly: h.time.map((t, i) => ({
      time: t,
      hour: t.split('T')[1].slice(0, 5),
      temp: Math.round(h.temperature_2m[i]),
      precipProb: h.precipitation_probability[i] ?? 0,
      weatherCode: h.weather_code[i],
      windSpeed: Math.round(h.wind_speed_10m[i]),
      humidity: h.relative_humidity_2m[i],
    })),
    daily: d.time.map((t, i) => {
      const date = new Date(t + 'T12:00:00');
      const isToday = date.toDateString() === new Date().toDateString();
      return {
        date: t,
        dayName: isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' }),
        weatherCode: d.weather_code[i],
        tempMax: Math.round(d.temperature_2m_max[i]),
        tempMin: Math.round(d.temperature_2m_min[i]),
        sunrise: (d.sunrise[i] || '').split('T')[1]?.slice(0, 5) || '--:--',
        sunset: (d.sunset[i] || '').split('T')[1]?.slice(0, 5) || '--:--',
        uvIndexMax: d.uv_index_max[i] ?? 0,
        precipSum: d.precipitation_sum[i] ?? 0,
        precipProbMax: d.precipitation_probability_max[i] ?? 0,
        windSpeedMax: Math.round(d.wind_speed_10m_max[i]),
      };
    }),
  };
}
