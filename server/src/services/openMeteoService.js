import { cacheGet, cacheSet } from './cacheService.js';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const cacheKey = `geo:${query.trim().toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const url = `${GEO_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch location geocoding data.');
  
  const data = await res.json();
  const results = data.results || [];
  cacheSet(cacheKey, results, 1000 * 60 * 60 * 24); // 24 hours cache for locations
  return results;
}

export async function getWeatherData(lat, lon, timezone = 'auto') {
  const cacheKey = `weather:${lat}:${lon}:${timezone}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'surface_pressure'
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'uv_index'
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max'
    ].join(','),
    timezone
  });

  const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch forecast data from Open-Meteo.');

  const data = await res.json();
  cacheSet(cacheKey, data, 1000 * 60 * 12); // 12 minutes TTL cache
  return data;
}
