import { useState, useEffect } from 'react';
import { apiRequest } from '../services/apiClient.js';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, ArrowRightLeft, Thermometer, Droplets, Wind, ShieldCheck } from 'lucide-react';

// Fix Leaflet marker icon in Vite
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

export default function HyperlocalPage() {
  const [locations, setLocations] = useState([
    { name: 'Pune', country: 'India', latitude: 18.5204, longitude: 73.8567, lat: 18.5204, lon: 73.8567 },
    { name: 'Mumbai', country: 'India', latitude: 19.0760, longitude: 72.8777, lat: 19.0760, lon: 72.8777 }
  ]);
  const [comparisonData, setComparisonData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newCityQuery, setNewCityQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const fetchComparison = async (locs) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/weather/compare', {
        method: 'POST',
        body: JSON.stringify({ locations: locs })
      });
      setComparisonData(res.comparisons || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch hyperlocal comparison data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparison(locations);
  }, []);

  useEffect(() => {
    if (newCityQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest(`/weather/search?q=${encodeURIComponent(newCityQuery)}`);
        setSuggestions(res.results || []);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [newCityQuery]);

  const addLocation = (loc) => {
    if (locations.length >= 5) {
      alert('Maximum 5 locations allowed for simultaneous comparison.');
      return;
    }
    const exists = locations.some((l) => l.latitude === loc.latitude && l.longitude === loc.longitude);
    if (exists) return;

    const formattedLoc = {
      name: loc.name,
      country: loc.country || '',
      admin1: loc.admin1 || '',
      latitude: loc.latitude,
      longitude: loc.longitude,
      lat: loc.latitude,
      lon: loc.longitude
    };

    const updated = [...locations, formattedLoc];
    setLocations(updated);
    setNewCityQuery('');
    setSuggestions([]);
    fetchComparison(updated);
  };

  const removeLocation = (index) => {
    if (locations.length <= 1) {
      alert('At least one location is required for comparison.');
      return;
    }
    const updated = locations.filter((_, i) => i !== index);
    setLocations(updated);
    fetchComparison(updated);
  };

  // Compute weather difference summary if we have comparison data
  let tempDiffSummary = null;
  if (comparisonData.length >= 2) {
    const temps = comparisonData.map((d) => d.current.temperature_2m);
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const hottest = comparisonData.find((d) => d.current.temperature_2m === maxTemp);
    const coldest = comparisonData.find((d) => d.current.temperature_2m === minTemp);
    tempDiffSummary = {
      hottest: hottest?.location.name,
      hottestTemp: Math.round(maxTemp),
      coldest: coldest?.location.name,
      coldestTemp: Math.round(minTemp),
      diff: Math.round(maxTemp - minTemp)
    };
  }

  const centerLat = locations[0]?.latitude || 18.5204;
  const centerLon = locations[0]?.longitude || 73.8567;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header Banner */}
      <div className="glass-card-3d" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(129, 140, 248, 0.12))' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <ArrowRightLeft size={28} style={{ color: 'var(--accent-primary)' }} />
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Hyperlocal Weather Intelligence &amp; Comparison</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Compare real-time temperature, rainfall probability, humidity, wind vectors, and UV telemetry side-by-side across multiple regions.
        </p>
      </div>

      {/* Add Location Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '300px', maxWidth: '450px' }}>
          <input
            className="input"
            type="text"
            placeholder="Add city to compare (e.g. London, Tokyo, Delhi)..."
            value={newCityQuery}
            onChange={(e) => setNewCityQuery(e.target.value)}
            style={{ padding: '0.8rem 1.1rem', fontSize: '1rem', borderRadius: '14px', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}
          />
          {suggestions.length > 0 && (
            <div className="glass-card-3d" style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, zIndex: 40, maxHeight: '240px', overflowY: 'auto', padding: '0.5rem' }}>
              {suggestions.map((loc) => (
                <div
                  key={`${loc.id}-${loc.latitude}`}
                  onClick={() => addLocation(loc)}
                  style={{ padding: '0.65rem 0.85rem', cursor: 'pointer', borderRadius: '10px', transition: 'background 0.2s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontWeight: 700 }}>{loc.name}</span>, <span style={{ color: 'var(--text-secondary)' }}>{loc.country || ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Comparing {locations.length} of 5 locations
        </div>
      </div>

      {error && <div className="glass-card" style={{ padding: '1rem', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>{error}</div>}
      {loading && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-primary)', fontWeight: 600 }}>Analyzing hyperlocal telemetry across compared regions...</div>}

      {/* Weather Difference Summary Card */}
      {tempDiffSummary && (
        <div className="glass-card-3d" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.08), rgba(56, 189, 248, 0.08))', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ padding: '0.7rem', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.2)' }}>
            <Thermometer size={26} style={{ color: 'var(--success)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Atmospheric Difference Summary</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              <strong>{tempDiffSummary.hottest}</strong> is currently the warmest at <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{tempDiffSummary.hottestTemp}°C</span>, while <strong>{tempDiffSummary.coldest}</strong> is the coolest at <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{tempDiffSummary.coldestTemp}°C</span> (delta of <span style={{ fontWeight: 700 }}>{tempDiffSummary.diff}°C</span>).
            </p>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
        {comparisonData.map((item, idx) => (
          <div key={`${item.location.name}-${idx}`} className="glass-card-3d" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{item.location.name}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.location.country || item.location.admin1 || 'Global Location'}</div>
              </div>
              <button
                className="btn"
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                onClick={() => removeLocation(idx)}
              >
                Remove
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--accent-primary)', letterSpacing: '-0.03em' }}>
                {Math.round(item.current.temperature_2m)}°C
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Feels like {Math.round(item.current.apparent_temperature || item.current.temperature_2m)}°C
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div className="glass-card" style={{ padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>HUMIDITY</span>
                <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>{item.current.relative_humidity_2m}%</span>
              </div>
              <div className="glass-card" style={{ padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>WIND SPEED</span>
                <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>{item.current.wind_speed_10m} <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>km/h</span></span>
              </div>
              <div className="glass-card" style={{ padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>RAIN PROB</span>
                <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>{item.daily?.rainProbMax ?? 0}%</span>
              </div>
              <div className="glass-card" style={{ padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>PEAK UV</span>
                <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>{item.daily?.uvMax ?? 'N/A'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Leaflet Map showing compared locations */}
      <div className="glass-card-3d" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={20} style={{ color: 'var(--accent-primary)' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Interactive Geospatial Comparison Map</h3>
        </div>
        <div style={{ height: '400px', width: '100%', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
          <MapContainer
            key={`${centerLat}-${centerLon}`}
            center={[centerLat, centerLon]}
            zoom={5}
            style={{ height: '100%', width: '100%', background: 'var(--bg-primary)' }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {comparisonData.map((item, idx) => {
              const lat = item.location.lat;
              const lon = item.location.lon;
              if (lat === undefined || lon === undefined) return null;
              return (
                <Marker key={`marker-${idx}`} position={[lat, lon]}>
                  <Popup>
                    <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.3rem' }}>{item.location.name}</div>
                    <div>Temperature: <strong>{Math.round(item.current.temperature_2m)}°C</strong></div>
                    <div>Humidity: <strong>{item.current.relative_humidity_2m}%</strong></div>
                    <div>Wind: <strong>{item.current.wind_speed_10m} km/h</strong></div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
