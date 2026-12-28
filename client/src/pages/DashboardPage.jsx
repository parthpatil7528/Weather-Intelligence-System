import { useState, useEffect } from 'react';
import { apiRequest } from '../services/apiClient.js';
import { evaluateForecastReliability } from '../utils/forecastReliabilityEngine.js';
import WeatherAtmosphere3D from '../components/WeatherAtmosphere3D.jsx';
import TiltCard from '../components/TiltCard.jsx';
import { ShieldCheck, Info, Wind, Droplets, Compass, Thermometer, Sun, CloudRain, Snowflake, CloudLightning, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState({
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278
  });
  const [error, setError] = useState('');

  const fetchWeather = async (lat, lon, name) => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/weather/forecast?lat=${lat}&lon=${lon}`);
      setWeather(data);
      if (name) setLocation((prev) => ({ ...prev, name, latitude: lat, longitude: lon }));
    } catch (err) {
      setError(err.message || 'Failed to load weather.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(location.latitude, location.longitude, location.name);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest(`/weather/search?q=${encodeURIComponent(query)}`);
        setSuggestions(res.results || []);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (loc) => {
    setLocation(loc);
    setQuery('');
    setSuggestions([]);
    fetchWeather(loc.latitude, loc.longitude, loc.name);
  };


  const current = weather?.current;
  const daily = weather?.daily;

  const getWeatherAuroraStyle = (code) => {
    if (code === 0) {
      return 'linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(245, 158, 11, 0.15), rgba(129, 140, 248, 0.18))';
    } else if (code >= 51 && code <= 82) {
      return 'linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(99, 102, 241, 0.2), rgba(30, 58, 138, 0.25))';
    } else if (code >= 71 && code <= 86) {
      return 'linear-gradient(135deg, rgba(186, 230, 253, 0.22), rgba(147, 197, 253, 0.18), rgba(224, 242, 254, 0.22))';
    } else if (code >= 95) {
      return 'linear-gradient(135deg, rgba(168, 85, 247, 0.22), rgba(99, 102, 241, 0.2), rgba(15, 23, 42, 0.3))';
    } else {
      return 'linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(148, 163, 184, 0.15), rgba(71, 85, 105, 0.2))';
    }
  };

  const getWeatherIcon = (code) => {
    if (code === 0) return <Sun size={32} style={{ color: 'var(--warning)' }} />;
    if (code >= 51 && code <= 82) return <CloudRain size={32} style={{ color: 'var(--accent-primary)' }} />;
    if (code >= 71 && code <= 86) return <Snowflake size={32} style={{ color: '#38bdf8' }} />;
    if (code >= 95) return <CloudLightning size={32} style={{ color: '#c084fc' }} />;
    return <Sun size={32} style={{ color: 'var(--accent-primary)' }} />;
  };

  const auroraGradient = current ? getWeatherAuroraStyle(current.weather_code) : 'linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(129, 140, 248, 0.15), rgba(15, 23, 42, 0.2))';

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '300px', maxWidth: '450px' }}>
          <input
            className="input"
            type="text"
            placeholder="Search global city (e.g. Tokyo, Paris, New York)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ padding: '0.8rem 1.1rem', fontSize: '1rem', borderRadius: '14px', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}
          />
          {suggestions.length > 0 && (
            <div className="glass-card-3d" style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, zIndex: 40, maxHeight: '240px', overflowY: 'auto', padding: '0.5rem' }}>
              {suggestions.map((loc) => (
                <div
                  key={`${loc.id}-${loc.latitude}`}
                  onClick={() => handleSelect(loc)}
                  style={{ padding: '0.65rem 0.85rem', cursor: 'pointer', borderRadius: '10px', transition: 'background 0.2s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontWeight: 700 }}>{loc.name}</span>, <span style={{ color: 'var(--text-secondary)' }}>{loc.country}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          <Activity size={18} style={{ color: 'var(--accent-primary)' }} /> Live Atmospheric Engine
        </div>
      </div>

      {/* Quick City Chips Bar */}
      <div className="w-full flex items-center gap-2 overflow-x-auto py-1 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
        <span className="text-xs font-bold text-slate-400 shrink-0">Quick Cities:</span>
        {quickCities.map((city) => (
          <button
            key={city.name}
            type="button"
            onClick={() => handleSelect(city)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B101D]/65 backdrop-blur-2xl text-slate-200 border border-white/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all shrink-0 cursor-pointer"
      {/* Quick City Chips Bar */}
      <div className="w-full flex items-center gap-2 overflow-x-auto py-1 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
        <span className="text-xs font-bold text-slate-400 shrink-0">Quick Cities:</span>
        {quickCities.map((city) => (
          <button
            key={city.name}
            type="button"
            onClick={() => handleSelect(city)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B101D]/65 backdrop-blur-2xl text-slate-200 border border-white/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all shrink-0 cursor-pointer"
          >
            {city.name}
          </button>
        ))}
      </div>
          >
            {city.name}
          </button>
        ))}
      </div>


      {error && <div className="glass-card" style={{ padding: '1rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>{error}</div>}
      {loading && !weather && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-primary)', fontWeight: 600 }}>Calibrating weather intelligence &amp; live telemetry...</div>}

      {current && (
        <div
          className="glass-card-3d aurora-hero"
          style={{
            padding: '2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '2rem',
            background: auroraGradient,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '220px', height: '220px', background: 'radial-gradient(circle, rgba(56,189,248,0.25) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', zIndex: 1 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--accent-primary)' }}>CURRENT WEATHER CONDITIONS</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1 }}>{location.name}</h1>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{location.country} • Latitude {location.latitude.toFixed(2)}°, Longitude {location.longitude.toFixed(2)}°</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.2rem', marginTop: '0.5rem' }}>
              <div style={{ fontSize: '4rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
                {Math.round(current.temperature_2m)}°C
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Feels like {Math.round(current.apparent_temperature)}°C</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Updated live via Open-Meteo</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', zIndex: 1, flexWrap: 'wrap' }}>
            <div className="glass-card-3d" style={{ padding: '1.2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', minWidth: '160px' }}>
              <div style={{ padding: '0.7rem', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.15)' }}>
                {getWeatherIcon(current.weather_code)}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>HUMIDITY</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{current.relative_humidity_2m}%</div>
              </div>
            </div>

            <div className="glass-card-3d" style={{ padding: '1.2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', minWidth: '160px' }}>
              <div style={{ padding: '0.7rem', borderRadius: '12px', background: 'rgba(129, 140, 248, 0.15)' }}>
                <Wind size={28} style={{ color: 'var(--accent-secondary)' }} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>WIND SPEED</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{current.wind_speed_10m} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>km/h</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {current && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div className="glass-card-3d" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>WIND DIRECTION</span>
              <Compass size={20} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{current.wind_direction_10m}°</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Atmospheric vector telemetry</div>
          </div>

          <div className="glass-card-3d" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>APPARENT TEMP</span>
              <Thermometer size={20} style={{ color: 'var(--warning)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{Math.round(current.apparent_temperature)}°C</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Thermal perception index</div>
          </div>

          <div className="glass-card-3d" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>RELATIVE HUMIDITY</span>
              <Droplets size={20} style={{ color: '#38bdf8' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{current.relative_humidity_2m}%</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Moisture saturation level</div>
          </div>

          <div className="glass-card-3d" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>WEATHER CODE</span>
              <Sun size={20} style={{ color: 'var(--success)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>Code {current.weather_code}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>WMO atmospheric classification</div>
          </div>
        </div>
      )}

      {weather && (() => {
        const reliability = evaluateForecastReliability(weather);
        return (
          <div className="glass-card-3d" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08), rgba(15, 23, 42, 0.75))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '10px', background: 'rgba(34, 197, 94, 0.15)' }}>
                  <ShieldCheck size={24} style={{ color: 'var(--success)' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Forecast Reliability &amp; Data Quality Intelligence</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Automated telemetry confidence assessment engine</div>
                </div>
              </div>
              <div style={{ padding: '0.4rem 1rem', borderRadius: '12px', fontWeight: 800, fontSize: '0.9rem', background: 'rgba(34, 197, 94, 0.2)', color: 'var(--success)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                {reliability.confidenceCategory}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div className="glass-card" style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>DATA QUALITY</div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '0.2rem' }}>{reliability.qualityStatus}</div>
              </div>
              <div className="glass-card" style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>FRESHNESS STATUS</div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '0.2rem' }}>{reliability.freshnessStatus}</div>
              </div>
              <div className="glass-card" style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>COMPLETENESS</div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '0.2rem' }}>{reliability.completenessStatus}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.4)', padding: '0.8rem 1rem', borderRadius: '10px' }}>
              <Info size={16} style={{ marginTop: '0.1rem', flexShrink: 0, color: 'var(--accent-primary)' }} />
              <span>{reliability.limitationNote}</span>
            </div>
          </div>
        );
      })()}

      {daily && (
        <div className="glass-card-3d" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>7-Day Meteorological Outlook</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Advanced Ensemble Projections</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
            {daily.time.map((d, i) => (
              <div key={d} className="glass-card-3d" style={{ padding: '1rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                  {i === 0 ? 'Today' : new Date(d).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.2rem 0' }}>
                  {Math.round(daily.temperature_2m_max[i])}° <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>/ {Math.round(daily.temperature_2m_min[i])}°</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                  Rain: {daily.precipitation_probability_max?.[i] ?? 0}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
