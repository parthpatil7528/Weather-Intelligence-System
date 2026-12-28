import { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { searchLocations } from '../services/weatherApi.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';
import { evaluateForecastReliability } from '../utils/forecastReliabilityEngine.js';

export default function RiskAssistantPage() {
  const [query, setQuery] = useState('London');
  const [suggestions, setSuggestions] = useState([]);
  const [loc, setLoc] = useState({ name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 });
  const [activity, setActivity] = useState('cricket');
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    apiRequest(`/weather/forecast?lat=${loc.lat}&lon=${loc.lon}`).then(setWeather).catch(console.error);
  }, [loc]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await searchLocations(query);
        setSuggestions(res.results || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectLocation = (t) => {
    setLoc({ name: t.name, country: t.country, lat: t.latitude, lon: t.longitude });
    setQuery(t.name);
    setSuggestions([]);
  };

  const current = weather?.current ? {
    temp: weather.current.temperature_2m,
    rainProb: weather.hourly?.precipitation_probability?.[0] || 0,
    windSpeed: weather.current.wind_speed_10m || 0
  } : { temp: 20, rainProb: 15, windSpeed: 12 };

  const evalResult = evaluateActivityRisk(current, activity);
  const reliability = evaluateForecastReliability(weather);

  const getRiskPillStyle = (riskLevel) => {
    const lvl = String(riskLevel || '').toLowerCase();
    if (lvl.includes('high') || lvl.includes('poor') || lvl.includes('severe')) {
      return { background: 'rgba(244, 63, 94, 0.22)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.55)', padding: '6px 14px', borderRadius: '9999px', fontWeight: 600 };
    } else if (lvl.includes('moderate') || lvl.includes('fair')) {
      return { background: 'rgba(245, 158, 11, 0.22)', color: '#fcd34d', border: '1px solid rgba(245, 158, 11, 0.55)', padding: '6px 14px', borderRadius: '9999px', fontWeight: 600 };
    } else {
      return { background: 'rgba(16, 185, 129, 0.22)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.55)', padding: '6px 14px', borderRadius: '9999px', fontWeight: 600 };
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden px-3 sm:px-6" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flexWrap: 'wrap' }}>
      <div className="glass-card w-full max-w-full min-w-0 overflow-x-hidden" style={{ padding: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <ShieldAlert size={26} style={{ color: 'var(--accent-primary)' }} />
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)' }}>Personalised Weather Risk Assistant</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Evaluate activity safety and suitability using deterministic risk rules.</p>
      </div>

      <div className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div className="glass-card w-full max-w-full min-w-0 overflow-x-hidden" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', flexWrap: 'wrap' }}>
          <h3>Configuration</h3>
          <div style={{ position: 'relative', flex: 1, minWidth: '100%', maxWidth: '100%' }}>
            <input
              className="input"
              type="text"
              placeholder="Search global city (e.g. Tokyo, Paris, New York)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ padding: '0.8rem 1.1rem', fontSize: '1rem', borderRadius: '14px', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}
            />
            {suggestions.length > 0 && (
              <div className="z-50 bg-[#0B1120]/95 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto p-1">
                {suggestions.map((item) => (
                  <button
                    key={`${item.id}-${item.latitude}`}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); handleSelectLocation(item); }}
                    className="w-full text-left px-4 py-2.5 hover:bg-cyan-500/15 text-slate-200 border-b border-white/5 last:border-none flex items-center justify-between transition-colors"
                  >
                    <span className="font-bold text-white">{item.name}</span>
                    {item.admin1 && <span className="text-slate-400">, {item.admin1}</span>}
                    {item.country && <span className="text-slate-400">, {item.country}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {SUPPORTED_ACTIVITIES.map((a) => {
              const isActive = activity === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActivity(a.id)}
                  style={{
                    background: isActive ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 23, 42, 0.65)',
                    color: isActive ? '#38bdf8' : '#f1f5f9',
                    border: '1px solid rgba(148, 163, 184, 0.25)',
                    borderRadius: '9999px',
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: isActive ? 700 : 500
                  }}
                  title={a.name}
                >
                  {a.name}
                </button>
              );
            })}
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <strong>Location:</strong> {loc.name}<br />
            <strong>Coords:</strong> {loc.lat}°, {loc.lon}°
          </div>

          <div style={{ padding: '1rem', background: 'rgba(56, 189, 248, 0.08)', borderRadius: '12px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '0.3rem' }}>
              <ShieldCheck size={16} /> Reliability: {reliability.confidenceCategory}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{reliability.freshnessStatus} | {reliability.completenessStatus}</div>
          </div>
        </div>

        <div className="glass-card-3d" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{SUPPORTED_ACTIVITIES.find(a => a.id === activity)?.name}</span>
              <h2>{loc.name}</h2>
            </div>
            <div style={getRiskPillStyle(evalResult.riskLevel)}>
              Risk: {evalResult.riskLevel} ({evalResult.suitability})
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div className="glass-card-3d" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Temp</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{current.temp}°C</div>
            </div>
            <div className="glass-card-3d" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Rain Prob</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{current.rainProb}%</div>
            </div>
            <div className="glass-card-3d" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Wind</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{current.windSpeed} km/h</div>
            </div>
          </div>

          <div>
            <h4>Explanation &amp; Precautions</h4>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{evalResult.explanation}</p>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
              {evalResult.precautions.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

