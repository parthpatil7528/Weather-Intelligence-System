import { useState, useEffect } from 'react';
import { ShieldAlert, Search, ShieldCheck } from 'lucide-react';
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

  const getRiskBadgeStyle = (riskLevel) => {
    const lvl = String(riskLevel || '').toLowerCase();
    if (lvl.includes('high') || lvl.includes('poor') || lvl.includes('severe')) {
      return 'bg-rose-500/20 text-rose-300 border border-rose-500/50';
    } else if (lvl.includes('moderate') || lvl.includes('fair')) {
      return 'bg-amber-500/20 text-amber-300 border border-amber-500/50';
    } else {
      return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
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
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              className="input w-full"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city (e.g. New York)..."
            />
            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-50 flex flex-col bg-[#0B1120]/95 backdrop-blur-xl border border-white/15 rounded-xl overflow-hidden shadow-2xl">
                {suggestions.map((item) => (
                  <button
                    key={`${item.id}-${item.latitude}`}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); handleSelectLocation(item); }}
                    style={{ display: 'flex', background: 'transparent' }}
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-200 hover:bg-cyan-500/20 border-b border-white/5 items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-white">{item.name}</span>
                    <span className="text-slate-400 text-xs">{item.admin1 ? `${item.admin1}, ` : ''}{item.country || ''}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full">
            {SUPPORTED_ACTIVITIES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActivity(a.id)}
                style={{ display: 'flex', background: activity === a.id ? 'rgba(6, 182, 212, 0.2)' : 'rgba(11, 16, 32, 0.75)' }}
                className={`rounded-xl px-3 py-2 text-xs font-medium border transition-all cursor-pointer items-center justify-center text-center ${activity === a.id ? 'text-cyan-300 border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'text-slate-300 border-white/10 hover:bg-white/[0.08]'}`}
                title={a.name}
              >
                {a.name}
              </button>
            ))}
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

        <div className="glass-card bg-[#0B1120]/75 border border-white/10" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{SUPPORTED_ACTIVITIES.find(a => a.id === activity)?.name}</span>
              <h2>{loc.name}</h2>
            </div>
            <div className={`px-4 py-2 rounded-xl font-bold text-sm ${getRiskBadgeStyle(evalResult.riskLevel)}`}>
              Risk: {evalResult.riskLevel} ({evalResult.suitability})
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '10px' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Temp</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{current.temp}°C</div>
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '10px' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Rain Prob</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{current.rainProb}%</div>
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '10px' }}>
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

