import { searchLocations, getWeatherData, compareLocations, getHistoricalData } from './weatherApi.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiRequest(path, options = {}) {
  const urlObj = new URL(path, 'http://localhost');
  const pathname = urlObj.pathname;
  const params = urlObj.searchParams;

  // Route weather requests directly to Open-Meteo public CORS endpoints from the user's browser
  if (pathname === '/weather/search') {
    const q = params.get('q');
    return await searchLocations(q);
  }
  if (pathname === '/weather/forecast') {
    const lat = params.get('lat');
    const lon = params.get('lon');
    const timezone = params.get('timezone') || 'auto';
    return await getWeatherData(lat, lon, timezone);
  }
  if (pathname === '/weather/compare') {
    let locations = [];
    if (options.body) {
      try {
        const bodyParsed = JSON.parse(options.body);
        locations = bodyParsed.locations || [];
      } catch {}
    }
    return await compareLocations(locations);
  }
  if (pathname === '/weather/historical') {
    const lat = params.get('lat');
    const lon = params.get('lon');
    const start_date = params.get('start_date');
    const end_date = params.get('end_date');
    return await getHistoricalData(lat, lon, start_date, end_date);
  }

  // Keep all Supabase auth, alerts, and /api/health calls routed to VITE_API_URL on Render
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

