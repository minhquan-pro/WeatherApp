import { useState, useRef, useEffect } from 'react';
import { useWeather } from './hooks/useWeather';
import { useDebounce } from './hooks/useDebounce';
import { searchCities } from './utils/api';
import { getWmo, uvLabel, windDir } from './utils/wmo';
import WeatherScene from './animations/WeatherScene';
import './App.css';

/* ─── helpers ────────────────────────────────────────────────────────────── */

function getFlagEmoji(countryCode) {
  if (!countryCode) return '🌍';
  return countryCode
    .toUpperCase()
    .replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt()));
}

function humidityDesc(h) {
  if (h < 30) return 'Dry';
  if (h < 60) return 'Comfortable';
  if (h < 80) return 'Humid';
  return 'Very humid';
}

function pressureDesc(p) {
  if (p < 1000) return 'Low';
  if (p < 1015) return 'Normal';
  return 'High';
}

function visibilityDesc(v) {
  if (v < 1)  return 'Very poor';
  if (v < 4)  return 'Poor';
  if (v < 10) return 'Moderate';
  return 'Good';
}

function cloudDesc(c) {
  if (c < 20) return 'Clear';
  if (c < 50) return 'Partly cloudy';
  if (c < 80) return 'Mostly cloudy';
  return 'Overcast';
}

/* ─── SearchBar ──────────────────────────────────────────────────────────── */

function SearchBar({ onSelect }) {
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef   = useRef(null);
  const wrapperRef = useRef(null);
  const debouncedQuery = useDebounce(query, 350);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    searchCities(debouncedQuery)
      .then(r => { setResults(r); setOpen(r.length > 0); })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  // close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSelect(city) {
    setQuery(city.displayName);
    setOpen(false);
    onSelect(city);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
  }

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          ref={inputRef}
          type="text"
          placeholder="Search city..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={handleKeyDown}
          className="search-input"
          autoComplete="off"
        />
        {loading && <span className="search-spinner" />}
        {query && (
          <button
            className="search-clear"
            onClick={() => { setQuery(''); setResults([]); setOpen(false); }}
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <ul className="search-dropdown">
          {results.map(city => (
            <li key={city.id} className="search-option" onClick={() => handleSelect(city)}>
              <span className="option-flag">{getFlagEmoji(city.countryCode)}</span>
              <span className="option-text">
                <strong>{city.name}</strong>
                {city.admin1 && <span className="option-sub">, {city.admin1}</span>}
                <span className="option-sub"> · {city.country}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ─── CurrentWeather ─────────────────────────────────────────────────────── */

function CurrentWeather({ data, city }) {
  const wmo = getWmo(data.current.weatherCode);
  const wd  = windDir(data.current.windDirection);

  return (
    <div className="current-weather">
      <div className="current-scene">
        <WeatherScene animation={wmo.animation} isDay={data.current.isDay} />
      </div>

      <div className="current-info">
        <div className="current-location">
          <span className="location-icon">📍</span>
          <span className="location-name">{city.name}</span>
          {city.admin1 && <span className="location-sub">{city.admin1},</span>}
          <span className="location-sub">{city.country}</span>
        </div>

        <div className="current-temp-row">
          <span className="current-temp">{data.current.temp}°</span>
          <span className="current-unit">C</span>
        </div>

        <div className="current-condition">
          <span className="condition-icon">{wmo.icon}</span>
          <span className="condition-label">{wmo.label}</span>
        </div>

        <div className="current-meta">
          <span>Feels like {data.current.feelsLike}°C</span>
          <span className="meta-dot">·</span>
          <span>{data.current.humidity}% humidity</span>
        </div>

        <div className="current-meta">
          <span>Wind {data.current.windSpeed} km/h {wd}</span>
          <span className="meta-dot">·</span>
          <span>Gusts {data.current.windGusts} km/h</span>
        </div>
      </div>
    </div>
  );
}

/* ─── HourlyForecast ─────────────────────────────────────────────────────── */

function HourlyForecast({ hourly }) {
  return (
    <div className="card hourly-section">
      <h3 className="section-title">Hourly Forecast</h3>
      <div className="hourly-strip">
        {hourly.map((h, i) => {
          const wmo = getWmo(h.weatherCode);
          return (
            <div key={i} className="hourly-item">
              <span className="hourly-hour">{h.hour}</span>
              <span className="hourly-icon">{wmo.icon}</span>
              <span className="hourly-temp">{h.temp}°</span>
              {h.precipProb > 0 && (
                <span className="hourly-precip">💧{h.precipProb}%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── DailyForecast ──────────────────────────────────────────────────────── */

function DailyForecast({ daily }) {
  // compute global min/max for the bar scale
  const allMins = daily.map(d => d.tempMin);
  const allMaxs = daily.map(d => d.tempMax);
  const globalMin = Math.min(...allMins);
  const globalMax = Math.max(...allMaxs);
  const range = globalMax - globalMin || 1;

  return (
    <div className="card daily-section">
      <h3 className="section-title">7-Day Forecast</h3>
      <div className="daily-list">
        {daily.map((d, i) => {
          const wmo = getWmo(d.weatherCode);
          const barLeft  = ((d.tempMin - globalMin) / range) * 100;
          const barWidth = ((d.tempMax - d.tempMin) / range) * 100;
          return (
            <div key={i} className="daily-row">
              <span className="daily-day">{d.dayName}</span>
              <span className="daily-icon">{wmo.icon}</span>
              <span className="daily-condition">{wmo.label}</span>
              {d.precipProbMax > 0 && (
                <span className="daily-precip">💧{d.precipProbMax}%</span>
              )}
              <div className="daily-temps">
                <span className="daily-min">{d.tempMin}°</span>
                <div className="daily-bar-bg">
                  <div
                    className="daily-bar"
                    style={{ left: `${barLeft}%`, width: `${barWidth}%` }}
                  />
                </div>
                <span className="daily-max">{d.tempMax}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── StatGrid ───────────────────────────────────────────────────────────── */

function StatGrid({ current }) {
  const uv = uvLabel(current.uvIndex);
  const wd = windDir(current.windDirection);

  const stats = [
    { icon: '💨', label: 'Wind',        value: `${current.windSpeed} km/h`, sub: wd },
    { icon: '💧', label: 'Humidity',    value: `${current.humidity}%`,       sub: humidityDesc(current.humidity) },
    { icon: '🌡️', label: 'Pressure',   value: `${current.pressure} hPa`,    sub: pressureDesc(current.pressure) },
    { icon: '🌞', label: 'UV Index',    value: uv.text,                       sub: uv.level, color: uv.color },
    { icon: '👁️', label: 'Visibility', value: `${current.visibility} km`,   sub: visibilityDesc(current.visibility) },
    { icon: '☁️', label: 'Cloud Cover', value: `${current.cloudCover}%`,     sub: cloudDesc(current.cloudCover) },
  ];

  return (
    <div className="stat-grid">
      {stats.map((s, i) => (
        <div key={i} className="stat-card">
          <span className="stat-icon">{s.icon}</span>
          <span className="stat-label">{s.label}</span>
          <span className="stat-value" style={s.color ? { color: s.color } : {}}>
            {s.value}
          </span>
          <span className="stat-sub">{s.sub}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── SunriseSunset ──────────────────────────────────────────────────────── */

function SunriseSunset({ today }) {
  return (
    <div className="card sun-times">
      <div className="sun-time-item">
        <span className="sun-time-icon">🌅</span>
        <span className="sun-time-label">Sunrise</span>
        <span className="sun-time-val">{today.sunrise}</span>
      </div>
      <div className="sun-arc" />
      <div className="sun-time-item">
        <span className="sun-time-icon">🌇</span>
        <span className="sun-time-label">Sunset</span>
        <span className="sun-time-val">{today.sunset}</span>
      </div>
    </div>
  );
}

/* ─── background map ─────────────────────────────────────────────────────── */

const BG_MAP = {
  sunny:   'bg-sunny',
  cloudy:  'bg-cloudy',
  rainy:   'bg-rainy',
  drizzle: 'bg-drizzle',
  snowy:   'bg-snowy',
  thunder: 'bg-thunder',
  foggy:   'bg-foggy',
};

/* ─── App ────────────────────────────────────────────────────────────────── */

export default function App() {
  const { status, data, city, error, load, retry } = useWeather();

  // auto-load on mount using browser geolocation
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lon } = coords;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          const geo = await res.json();
          load({
            lat, lon,
            name: geo.city || geo.locality || 'My Location',
            country: geo.countryName || '',
            admin1: geo.principalSubdivision || '',
            countryCode: geo.countryCode || '',
            displayName: geo.city || geo.locality || 'My Location',
          });
        } catch {
          load({ lat, lon, name: 'My Location', country: '', admin1: '', countryCode: '', displayName: 'My Location' });
        }
      },
      () => {} // permission denied → user searches manually
    );
  }, []);

  const animation = data ? getWmo(data.current.weatherCode).animation : null;
  const isNight   = data ? !data.current.isDay : false;
  const bgClass   = animation
    ? `${BG_MAP[animation] ?? 'bg-cloudy'}${isNight ? ' night' : ''}`
    : 'bg-default';

  return (
    <div className={`app ${bgClass}`}>
      <div className="app-inner">

        <header className="app-header">
          <h1 className="app-title">WeatherNow</h1>
          <SearchBar onSelect={load} />
        </header>

        {status === 'idle' && (
          <div className="empty-state">
            <div className="empty-icon">📍</div>
            <p className="empty-text">Allow location access or search for a city</p>
          </div>
        )}

        {status === 'loading' && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading weather…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="error-state">
            <p>⚠️ {error}</p>
            <button onClick={retry} className="retry-btn">Retry</button>
          </div>
        )}

        {status === 'success' && data && (
          <main className="weather-main">
            <CurrentWeather data={data} city={city} />

            <HourlyForecast hourly={data.hourly} />

            <div className="bottom-grid">
              <div className="bottom-col">
                <DailyForecast daily={data.daily} />
              </div>
              <div className="bottom-col">
                <StatGrid current={data.current} />
                <SunriseSunset today={data.daily[0]} />
              </div>
            </div>
          </main>
        )}

      </div>
    </div>
  );
}
