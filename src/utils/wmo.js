/**
 * WMO weather code → { icon, label, animation }
 * animation: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'thunder' | 'foggy' | 'drizzle'
 */
export const WMO_MAP = {
  0:  { icon: '☀️',  label: 'Clear sky',            animation: 'sunny'   },
  1:  { icon: '🌤️', label: 'Mainly clear',          animation: 'sunny'   },
  2:  { icon: '⛅',  label: 'Partly cloudy',         animation: 'cloudy'  },
  3:  { icon: '☁️',  label: 'Overcast',              animation: 'cloudy'  },
  45: { icon: '🌫️', label: 'Foggy',                 animation: 'foggy'   },
  48: { icon: '🌫️', label: 'Icy fog',               animation: 'foggy'   },
  51: { icon: '🌦️', label: 'Light drizzle',         animation: 'drizzle' },
  53: { icon: '🌦️', label: 'Drizzle',               animation: 'drizzle' },
  55: { icon: '🌧️', label: 'Heavy drizzle',         animation: 'rainy'   },
  61: { icon: '🌧️', label: 'Light rain',            animation: 'drizzle' },
  63: { icon: '🌧️', label: 'Rain',                  animation: 'rainy'   },
  65: { icon: '🌧️', label: 'Heavy rain',            animation: 'rainy'   },
  71: { icon: '🌨️', label: 'Light snow',            animation: 'snowy'   },
  73: { icon: '🌨️', label: 'Snow',                  animation: 'snowy'   },
  75: { icon: '❄️',  label: 'Heavy snow',            animation: 'snowy'   },
  77: { icon: '🌨️', label: 'Snow grains',           animation: 'snowy'   },
  80: { icon: '🌦️', label: 'Light showers',         animation: 'drizzle' },
  81: { icon: '🌧️', label: 'Rain showers',          animation: 'rainy'   },
  82: { icon: '⛈️',  label: 'Violent showers',      animation: 'thunder' },
  85: { icon: '🌨️', label: 'Snow showers',          animation: 'snowy'   },
  86: { icon: '🌨️', label: 'Heavy snow showers',    animation: 'snowy'   },
  95: { icon: '⛈️',  label: 'Thunderstorm',         animation: 'thunder' },
  96: { icon: '⛈️',  label: 'Thunderstorm + hail',  animation: 'thunder' },
  99: { icon: '⛈️',  label: 'Thunderstorm + hail',  animation: 'thunder' },
};

export function getWmo(code) {
  return WMO_MAP[code] ?? { icon: '🌡️', label: 'Unknown', animation: 'cloudy' };
}

export function uvLabel(uv) {
  if (uv <= 2)  return { text: `${uv}`, level: 'Low',      color: '#4caf50' };
  if (uv <= 5)  return { text: `${uv}`, level: 'Moderate', color: '#ffeb3b' };
  if (uv <= 7)  return { text: `${uv}`, level: 'High',     color: '#ff9800' };
  if (uv <= 10) return { text: `${uv}`, level: 'V.High',   color: '#f44336' };
  return               { text: `${uv}`, level: 'Extreme',  color: '#9c27b0' };
}

export function windDir(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}
