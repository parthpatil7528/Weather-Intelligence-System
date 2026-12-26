import { useState, useEffect } from 'react';
import { Bell, ShieldAlert, Check, Sliders } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../services/supabaseClient.js';

export default function AlertsPage() {
  const { user } = useAuth();
  const [thresholds, setThresholds] = useState({
    rainProb: 70,
    tempMax: 32,
    windSpeed: 30,
    uvIndex: 8
  });
  const [saved, setSaved] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Load from localStorage or Supabase
    const local = localStorage.getItem('weather_alert_thresholds');
    if (local) {
      try { setThresholds(JSON.parse(local)); } catch (e) {}
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setNotificationsEnabled(true);
        new Notification('WeatherIntel Alerts Enabled', { body: 'You will receive browser alerts when weather thresholds are exceeded.' });
      }
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('weather_alert_thresholds', JSON.stringify(thresholds));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px' }}>
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Bell size={28} style={{ color: 'var(--accent-primary)' }} />
          <h1>Smart Weather Alerts</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>
          Configure custom weather thresholds (heavy rain, high temp, wind speed, UV) for active browser notifications and alerts.
        </p>
      </div>

      <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3>Browser Notifications</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: {notificationsEnabled ? 'Active & Permitted' : 'Not Enabled'}</p>
          </div>
          {!notificationsEnabled && (
            <button className="btn btn-primary" onClick={requestNotificationPermission}>
              Enable Notifications
            </button>
          )}
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>Alert Threshold Settings</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Rain Probability Threshold (%)</label>
              <input
                type="number"
                className="input"
                value={thresholds.rainProb}
                onChange={(e) => setThresholds({ ...thresholds, rainProb: Number(e.target.value) })}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>High Temperature Threshold (°C)</label>
              <input
                type="number"
                className="input"
                value={thresholds.tempMax}
                onChange={(e) => setThresholds({ ...thresholds, tempMax: Number(e.target.value) })}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Wind Speed Threshold (km/h)</label>
              <input
                type="number"
                className="input"
                value={thresholds.windSpeed}
                onChange={(e) => setThresholds({ ...thresholds, windSpeed: Number(e.target.value) })}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>UV Index Threshold</label>
              <input
                type="number"
                className="input"
                value={thresholds.uvIndex}
                onChange={(e) => setThresholds({ ...thresholds, uvIndex: Number(e.target.value) })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Threshold Settings</button>
            {saved && <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 650 }}><Check size={16} /> Saved Successfully</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
