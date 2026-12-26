import { useState, useEffect } from 'react';
import { Sliders, Search, Clock, Award, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';
import { evaluateForecastReliability } from '../utils/forecastReliabilityEngine.js';

export default function DecisionSimulatorPage() {
  const [query, setQuery] = useState('London');
  const [loc, setLoc] = useState({ name: 'London', lat: 51.5, lon: -0.12 });
  const [activity, setActivity] = useState('cricket');
  const [weatherData, setWeatherData] = useState(null);

  useEffect(() => {
    apiRequest(`/weather/forecast?lat=${loc.lat}&lon=${loc.lon}`).then(setWeatherData).catch(console.error);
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

  const slots = [];
  if (weatherData?.hourly) {
    const times = weatherData.hourly.time || [];
    const temps = weatherData.hourly.temperature_2m || [];
    const rains = weatherData.hourly.precipitation_probability || [];
    const winds = weatherData.hourly.wind_speed_10m || [];

    for (let i = 0; i < Math.min(20, times.length); i++) {
      const timeStr = new Date(times[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const w = { temp: temps[i], rainProb: rains[i] || 0, windSpeed: winds[i] || 0 };
      const evalRes = evaluateActivityRisk(w, activity);
      slots.push({ time: timeStr, ...w, ...evalRes });
    }
  }

  const ranked = [...slots].sort((a, b) => a.riskScore - b.riskScore);
  const reliability = evaluateForecastReliability(weatherData);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Sliders size={28} style={{ color: 'var(--accent-primary)' }} />
          <h1>Weather Decision Simulator</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Compare hourly time slots for {loc.name} to find and rank the optimal window.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>Settings</h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City..." />
            <button type="submit" className="btn btn-primary"><Search size={16} /></button>
          </form>

          <select className="input" value={activity} onChange={(e) => setActivity(e.target.value)}>
            {SUPPORTED_ACTIVITIES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>

          <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <strong>Location:</strong> {loc.name}<br />
            <strong>Slots:</strong> {ranked.length} evaluated
          </div>

          <div style={{ padding: '0.8rem', background: 'rgba(56, 189, 248, 0.08)', borderRadius: '10px', fontSize: '0.83rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
              <ShieldCheck size={14} /> {reliability.confidenceCategory}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{reliability.freshnessStatus}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Ranked Slots for {SUPPORTED_ACTIVITIES.find(a => a.id === activity)?.name}</h3>
            {ranked[0] && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.8rem', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--success)', borderRadius: '8px', fontWeight: 600 }}>
                <Award size={16} /> Best: {ranked[0].time}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '500px', overflowY: 'auto' }}>
            {ranked.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '90px 110px 100px 1fr 100px', alignItems: 'center', padding: '0.85rem', background: i === 0 ? 'rgba(56, 189, 248, 0.08)' : 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border-subtle)', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
                  <Clock size={14} style={{ color: 'var(--accent-primary)' }} /> {s.time}
                </div>
                <div>{s.temp}°C, {s.windSpeed} km/h</div>
                <div>Rain: {s.rainProb}%</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.explanation}</div>
                <div style={{ textAlign: 'center', padding: '0.3rem', borderRadius: '6px', fontWeight: 700, fontSize: '0.80rem', background: 'rgba(34, 197, 94, 0.18)', color: 'var(--success)' }}>
                  {s.suitability}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

