import { cacheGet, cacheSet } from './cacheService.js';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const cacheKey = `geo:${query.trim().toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const url = `${GEO_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  let res;
  let attempts = 0;
  const maxAttempts = 2; // 1 initial attempt + 1 retry

  while (attempts < maxAttempts) {
    attempts++;
    try {
      res = await fetch(url);
      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        const err = new Error(`Failed to fetch location geocoding data: HTTP ${res.status} ${res.statusText} - ${errorText}`);
        err.status = res.status;
        throw err;
      }
      break;
    } catch (err) {
      const status = res?.status || err.status || 'NETWORK_ERROR';
      console.error(`Upstream Open-Meteo Geocoding API error (attempt ${attempts}/${maxAttempts}): status=${status}, message=${err.message}`);

      const isRateLimit = status === 429;
      const isNetworkError = !res || err.name === 'TypeError' || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || !err.status;

      if (attempts < maxAttempts && (isRateLimit || isNetworkError)) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      throw err;
    }
  }

  const data = await res.json();
  const results = data.results || [];
  cacheSet(cacheKey, results, 1000 * 60 * 60 * 24); // 24 hours cache for locations
  return results;
}

export async function getWeatherData(lat, lon, timezone = 'auto') {
  const roundedLat = Number(lat).toFixed(2);
  const roundedLon = Number(lon).toFixed(2);
  const cacheKey = `weather:${roundedLat}:${roundedLon}:${timezone}`;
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

  const url = `${FORECAST_URL}?${params.toString()}`;
  let res;
  let attempts = 0;
  const maxAttempts = 2; // 1 initial attempt + 1 retry

  while (attempts < maxAttempts) {
    attempts++;
    try {
      res = await fetch(url);
      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        const err = new Error(`Failed to fetch forecast data from Open-Meteo: HTTP ${res.status} ${res.statusText} - ${errorText}`);
        err.status = res.status;
        throw err;
      }
      break;
    } catch (err) {
      const status = res?.status || err.status || 'NETWORK_ERROR';
      console.error(`Upstream Open-Meteo Forecast API error (attempt ${attempts}/${maxAttempts}): status=${status}, message=${err.message}`);

      const isRateLimit = status === 429;
      const isNetworkError = !res || err.name === 'TypeError' || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || !err.status;

      if (attempts < maxAttempts && (isRateLimit || isNetworkError)) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      throw err;
    }
  }

  const data = await res.json();
  cacheSet(cacheKey, data, 1000 * 60 * 5); // 5 minutes TTL cache keyed by rounded lat/lon
  return data;
}

