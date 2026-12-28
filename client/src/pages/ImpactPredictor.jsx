import { useState, useEffect } from 'react';
import { apiRequest } from '../services/apiClient.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Target, ShieldAlert, ShieldCheck, Thermometer, Droplets, Wind } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LOCS = [
  { name: 'Nigdi', lat: 18.6517, lon: 73.7656 },
  { name: 'Pimpri', lat: 18.6298, lon: 73.7997 },
  { name: 'Hinjewadi', lat: 18.5912, lon: 73.7389 },
  { name: 'Kothrud', lat: 18.5074, lon: 73.8077 },
  { name: 'Viman Nagar', lat: 18.5679, lon: 73.9143 },
  { name: 'Hadapsar', lat: 18.5089, lon: 73.9260 }
];

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 500);
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [map]);
  return null;
}

export default function ImpactPredictorPage() {
  const [d, setD] = useState([]);
  const [act, setAct] = useState('cricket');
  const [load, setLoad] = useState(false);

  useEffect(() => {
    setLoad(true);
    Promise.all(
      LOCS.map(l =>
        apiRequest(`/weather/forecast?lat=${l.lat}&lon=${l.lon}`)
          .then(res => {
            const cur = {
              temp: res.current.temperature_2m,
              rainProb: res.daily?.precipitation_probability_max?.[0] || 10,
              windSpeed: res.current.wind_speed_10m
            };
            return { ...l, current: cur, risk: evaluateActivityRisk(cur, act) };
          })
          .catch(() => ({
            ...l,
            current: { temp: 25, rainProb: 15, windSpeed: 10 },
            risk: evaluateActivityRisk({ temp: 25, rainProb: 15, windSpeed: 10 }, act)
          }))
      )
    )
      .then(setD)
      .finally(() => setLoad(false));
  }, [act]);

  let t = 25, r = 15, w = 12, top = { level: 'Low', name: 'None' }, hot = null, best = null;
  if (d.length > 0) {
    t = Math.round(d.reduce((a, b) => a + b.current.temp, 0) / d.length);
    r = Math.round(d.reduce((a, b) => a + b.current.rainProb, 0) / d.length);
    w = Math.round(Math.max(...d.map(b => b.current.windSpeed)));
    const h = d.reduce((p, c) => c.risk.riskScore > p.risk.riskScore ? c : p, d[0]);
    top = { level: h.risk.riskLevel, name: h.name };
    hot = h;
    best = d.reduce((p, c) => c.risk.riskScore < p.risk.riskScore ? c : p, d[0]);
  }

  const chart = {
    labels: d.map(x => x.name),
    datasets: [
      { label: 'Risk', data: d.map(x => x.risk.riskScore), backgroundColor: d.map(x => ['Severe', 'High'].includes(x.risk.riskLevel) ? '#ef4444' : x.risk.riskLevel === 'Moderate' ? '#f59e0b' : '#22c55e'), borderRadius: 6 },
      { label: 'Temp', data: d.map(x => x.current.temp), backgroundColor: '#38bdf8', borderRadius: 6 }
    ]
  };

  const col = l => ['Severe', 'High'].includes(l) ? '#ef4444' : l === 'Moderate' ? '#f59e0b' : '#22c55e';

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card-3d" style={{ padding: '1.75rem', background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(129, 140, 248, 0.12))' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.4rem' }}>Impact Predictor &amp; Geospatial Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Monitor hyperlocal weather risk zones and activity suitability across surrounding areas.</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
        <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Activity:</label>
        <select className="input" value={act} onChange={e => setAct(e.target.value)} style={{ padding: '0.5rem 0.8rem', borderRadius: '10px' }}>
          {SUPPORTED_ACTIVITIES.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>
      {load && <div style={{ textAlign: 'center', color: 'var(--accent-primary)', fontWeight: 600 }}>Loading telemetry...</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <div className="glass-card-3d" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Thermometer size={24} style={{ color: 'var(--accent-primary)' }} />
          <div><div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>AVG TEMP</div><div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{t}°C</div></div>
        </div>
        <div className="glass-card-3d" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Droplets size={24} style={{ color: 'var(--accent-secondary)' }} />
          <div><div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>RAINFALL</div><div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{r}%</div></div>
        </div>
        <div className="glass-card-3d" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Wind size={24} style={{ color: 'var(--success)' }} />
          <div><div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>PEAK WIND</div><div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{w} km/h</div></div>
        </div>
        <div className="glass-card-3d" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ShieldAlert size={24} style={{ color: col(top.level) }} />
          <div><div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}>MAX RISK</div><div style={{ fontSize: '1.2rem', fontWeight: 800, color: col(top.level) }}>{top.level}</div></div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <div className="w-full h-[340px] md:h-[460px] rounded-2xl overflow-hidden relative z-0 border border-white/10 glass-card-3d" style={{ height: '340px', width: '100%', padding: 0 }}>
          <MapContainer center={[18.5204, 73.8567]} zoom={11} style={{ height: '340px', width: '100%' }} scrollWheelZoom={false}>
            <MapResizer />
            <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {d.map((x, i) => (
              <div key={i} style={{ display: 'contents' }}>
                <Circle center={[x.lat, x.lon]} radius={2000} pathOptions={{ color: col(x.risk.riskLevel), fillColor: col(x.risk.riskLevel), fillOpacity: 0.3 }} />
                <Marker position={[x.lat, x.lon]}>
                  <Popup><strong>{x.name}</strong><br />Temp: {Math.round(x.current.temp)}°C | Rain: {x.current.rainProb}%<br />Risk: {x.risk.riskLevel}</Popup>
                </Marker>
              </div>
            ))}
          </MapContainer>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card-3d" style={{ padding: '1.25rem', background: 'rgba(239, 68, 68, 0.08)' }}>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--danger)', marginBottom: '0.3rem' }}>High-Risk Hotspot</h3>
            {hot && <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><strong>{hot.name}</strong>: {hot.risk.riskLevel} Risk</div>}
          </div>
          <div className="glass-card-3d" style={{ padding: '1.25rem', background: 'rgba(34, 197, 94, 0.08)' }}>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--success)', marginBottom: '0.3rem' }}>Most Suitable Location</h3>
            {best && <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><strong>{best.name}</strong>: {best.risk.suitability}</div>}
          </div>
          <div className="glass-card-3d w-full max-w-full h-[200px] sm:h-[260px] overflow-hidden" style={{ padding: '1.25rem' }}>
            <Bar data={chart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>
    </div>
  );
}
