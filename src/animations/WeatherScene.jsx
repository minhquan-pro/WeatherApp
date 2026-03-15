import { useMemo } from 'react';
import './WeatherScene.css';

/* ─── helpers ──────────────────────────────────────────────────────────────── */
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

/* ─── sub-renderers ─────────────────────────────────────────────────────────── */

function SunnyScene({ isDay }) {
  return (
    <div className="scene scene-sunny">
      {isDay ? (
        <>
          <div className="sun">
            <div className="sun-core" />
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="sun-ray" style={{ '--i': i }} />
            ))}
            <div className="sun-glow" />
          </div>
          {/* lens flare */}
          <div className="flare flare-1" />
          <div className="flare flare-2" />
        </>
      ) : (
        <NightScene />
      )}
    </div>
  );
}

function NightScene() {
  const stars = useMemo(() =>
    Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: rand(0, 100),
      y: rand(0, 70),
      size: rand(1, 3),
      delay: rand(0, 5),
      dur: rand(2, 5),
    })), []);

  return (
    <div className="scene scene-night">
      <div className="moon" />
      {stars.map(s => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

function CloudyScene({ isDay }) {
  return (
    <div className={`scene scene-cloudy ${isDay ? '' : 'night'}`}>
      {!isDay && <NightScene />}
      <div className="cloud cloud-1" />
      <div className="cloud cloud-2" />
      <div className="cloud cloud-3" />
      <div className="cloud cloud-4" />
    </div>
  );
}

function RainScene({ heavy = false, isDay }) {
  const drops = useMemo(() =>
    Array.from({ length: heavy ? 120 : 60 }, (_, i) => ({
      id: i,
      x: rand(0, 100),
      delay: rand(0, 2),
      dur: rand(0.5, 1),
      opacity: rand(0.4, 0.9),
    })), [heavy]);

  return (
    <div className={`scene scene-rain ${isDay ? '' : 'night'}`}>
      <div className="cloud cloud-dark cloud-1" />
      <div className="cloud cloud-dark cloud-2" />
      <div className="cloud cloud-dark cloud-3" />
      {drops.map(d => (
        <div
          key={d.id}
          className="raindrop"
          style={{
            left: `${d.x}%`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
            opacity: d.opacity,
          }}
        />
      ))}
    </div>
  );
}

function DrizzleScene({ isDay }) {
  const drops = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: rand(0, 100),
      delay: rand(0, 3),
      dur: rand(1.2, 2),
      opacity: rand(0.3, 0.6),
    })), []);

  return (
    <div className={`scene scene-drizzle ${isDay ? '' : 'night'}`}>
      <div className="cloud cloud-2" />
      <div className="cloud cloud-3" />
      {drops.map(d => (
        <div
          key={d.id}
          className="raindrop drizzle-drop"
          style={{
            left: `${d.x}%`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
            opacity: d.opacity,
          }}
        />
      ))}
    </div>
  );
}

function SnowyScene({ isDay }) {
  const flakes = useMemo(() =>
    Array.from({ length: 70 }, (_, i) => ({
      id: i,
      x: rand(0, 100),
      size: rand(4, 10),
      delay: rand(0, 6),
      dur: rand(4, 9),
      sway: rand(20, 60),
    })), []);

  return (
    <div className={`scene scene-snow ${isDay ? '' : 'night'}`}>
      <div className="cloud cloud-1" />
      <div className="cloud cloud-2" />
      {flakes.map(f => (
        <div
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.x}%`,
            width: f.size,
            height: f.size,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.dur}s`,
            '--sway': `${f.sway}px`,
          }}
        />
      ))}
    </div>
  );
}

function ThunderScene({ isDay }) {
  const drops = useMemo(() =>
    Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: rand(0, 100),
      delay: rand(0, 1.5),
      dur: rand(0.4, 0.8),
      opacity: rand(0.5, 1),
    })), []);

  return (
    <div className={`scene scene-thunder ${isDay ? '' : 'night'}`}>
      <div className="lightning" />
      <div className="lightning lightning-2" />
      <div className="cloud cloud-dark cloud-1" />
      <div className="cloud cloud-dark cloud-2" />
      <div className="cloud cloud-dark cloud-3" />
      {drops.map(d => (
        <div
          key={d.id}
          className="raindrop"
          style={{
            left: `${d.x}%`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
            opacity: d.opacity,
          }}
        />
      ))}
    </div>
  );
}

function FoggyScene({ isDay }) {
  return (
    <div className={`scene scene-fog ${isDay ? '' : 'night'}`}>
      <div className="fog-layer fog-1" />
      <div className="fog-layer fog-2" />
      <div className="fog-layer fog-3" />
    </div>
  );
}

/* ─── main component ─────────────────────────────────────────────────────────── */

const SCENE_MAP = {
  sunny:   SunnyScene,
  cloudy:  CloudyScene,
  rainy:   RainScene,
  drizzle: DrizzleScene,
  snowy:   SnowyScene,
  thunder: ThunderScene,
  foggy:   FoggyScene,
};

export default function WeatherScene({ animation = 'sunny', isDay = true }) {
  const Scene = SCENE_MAP[animation] ?? CloudyScene;
  return (
    <div className="weather-scene-root">
      <Scene isDay={isDay} heavy={animation === 'rainy'} />
    </div>
  );
}
