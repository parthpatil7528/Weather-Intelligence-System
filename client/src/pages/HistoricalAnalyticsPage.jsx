import { useState, useEffect } from 'react';
import { BarChart3, Search, Info } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { apiRequest } from '../services/apiClient.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function HistoricalAnalyticsPage() {
  const [query, setQuery] = useState('London');
  const [loc, setLoc] = useState({ name: 'London', lat: 51.5, lon: -0.12 });
  const [year, setYear] = useState('2024');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/weather/historical?lat=${loc.lat}&lon=${loc.lon}&start_date=${year}-01-01&end_date=${year}-12-31`)
      .then(setData).catch(console.error).finally(() => setLoading(false));
  }, [loc, year]);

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

  const daily = data?.daily || {};
  const labels = (daily.time || []).filter((_, i) => i % 20 === 0);
  const maxTemps = (daily.temperature_2m_max || []).filter((_, i) => i % 20 === 0);
  const minTemps = (daily.temperature_2m_min || []).filter((_, i) => i % 20 === 0);

  const chartData = {
    labels: labels.map(d => new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' })),
    datasets: [
      { label: 'Max Temp (°C)', data: maxTemps, borderColor: '#38bdf8', backgroundColor: 'rgba(56, 189, 248, 0.1)', fill: true, tension: 0.3 },
      { label: 'Min Temp (°C)', data: minTemps, borderColor: '#818cf8', backgroundColor: 'rgba(129, 140, 248, 0.1)', fill: true, tension: 0.3 }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <BarChart3 size={28} style={{ color: 'var(--accent-primary)' }} />
          <h1>Historical Weather Analytics</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Analyze historical reanalysis climate trends for {loc.name} using Open-Meteo Archive API.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>Settings</h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City..." />
            <button type="submit" className="btn btn-primary"><Search size={16} /></button>
          </form>

          <select className="input" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
          </select>

          <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontWeight: 600, marginBottom: '0.3rem' }}>
              <Info size={14} style={{ color: 'var(--accent-primary)' }} /> Source &amp; Limitations
            </div>
            Open-Meteo Climate Archive (ERA5 reanalysis model). Modeled grid cell estimates rather than direct station observations.
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Temperature Trends ({year}) - {loc.name}</h3>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)', padding: '2rem', textAlign: 'center' }}>Loading historical dataset...</p>
          ) : (
            <div style={{ height: '350px' }}>
              <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
