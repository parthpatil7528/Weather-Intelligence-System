import { useState, useEffect } from 'react';
import { ShieldAlert, Search, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';
import { evaluateForecastReliability } from '../utils/forecastReliabilityEngine.js';

export default function RiskAssistantPage() {
  const [query, setQuery] = useState('London');
  const [loc, setLoc] = useState({ name: 'London', lat: 51.5, lon: -0.12 });
  const [activity, setActivity] = useState('cricket');
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    apiRequest(`/weather/forecast?lat=${loc.lat}&lon=${loc.lon}`).then(setWeather).catch(console.error);
  }, [loc]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const res = await apiRequest(`/weather/search?q=${encodeURIComponent(query)}`);
      if (res.results?.[0]) {
        const t = res.results[0];
        setLoc({ name: t.name, lat: t.latitude, lon: t.longitude });
      }
    } catch (err) { console.error(err); }
  };

  const quickCities = [
    { name: 'Pune', lat: 18.5204, lon: 73.8567 },
    { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
    { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
    { name: 'London', lat: 51.5074, lon: -0.1278 }
  ];

  const current = weather?.current ? {
    temp: weather.current.temperature_2m,
    rainProb: weather.hourly?.precipitation_probability?.[0] || 0,
    windSpeed: weather.current.wind_speed_10m || 0
  } : { temp: 20, rainProb: 15, windSpeed: 12 };

  const evalResult = evaluateActivityRisk(current, activity);
  const reliability = evaluateForecastReliability(weather);

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flexWrap: 'wrap' }}>
      <div className="glass-card w-full max-w-full min-w-0 overflow-x-hidden" style={{ padding: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <ShieldAlert size={26} style={{ color: 'var(--accent-primary)' }} />
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)' }}>Personalised Weather Risk Assistant</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Evaluate activity safety and suitability using deterministic risk rules.</p>
      </div>

      {/* Quick City Chips Bar */}
      <div className="w-full flex items-center gap-2 overflow-x-auto py-1 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
        <span className="text-xs font-bold text-slate-400 shrink-0">Quick Cities:</span>
        {quickCities.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => { setLoc({ name: c.name, lat: c.lat, lon: c.lon }); setQuery(c.name); }}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B101D]/65 backdrop-blur-2xl text-slate-200 border border-white/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all shrink-0 cursor-pointer"
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div className="glass-card w-full max-w-full min-w-0 overflow-x-hidden" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', flexWrap: 'wrap' }}>
          <h3>Configuration</h3>
          <form onSubmit={handleSearch} className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input type="text" className="input flex-1 min-w-0" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City..." style={{ minWidth: '140px' }} />
            <button type="submit" className="btn btn-primary"><Search size={16} /></button>
          </form>

          <select className="input w-full max-w-full min-w-0 overflow-x-hidden" value={activity} onChange={(e) => setActivity(e.target.value)}>
            {SUPPORTED_ACTIVITIES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>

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

        <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{SUPPORTED_ACTIVITIES.find(a => a.id === activity)?.name}</span>
              <h2>{loc.name}</h2>
            </div>
            <div style={{ padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 700, background: 'rgba(34, 197, 94, 0.18)', color: 'var(--success)' }}>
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

