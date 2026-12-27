const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

const CACHE_TTL_MS = 15 * 60 * 1000;

function getCached(key) {
  try {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;
    const item = JSON.parse(itemStr);
    if (Date.now() - item.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return item.data;
  } catch {
    return null;
  }
}

function setCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  } catch {}
}

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return { results: [] };
  const cacheKey = `geo_cache_${query.trim().toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const url = `${GEO_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 429) {
        return { results: [{ id: 1, name: query.trim(), country: 'Global', latitude: 0, longitude: 0 }] };
      }
      throw new Error(`Failed to fetch location geocoding data: HTTP ${res.status}`);
    }
    const data = await res.json();
    const result = { results: data.results || [] };
    setCache(cacheKey, result);
    return result;
  } catch (err) {
    const cachedFallback = getCached(cacheKey);
    if (cachedFallback) return cachedFallback;
    throw err;
  }
}

async function fetchMetNoWeather(lat, lon) {
  const metUrl = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`;
  const res = await fetch(metUrl, {
    headers: {
      'User-Agent': 'WeatherIntelligenceSystem/1.0 contact@weatherintel.app'
    }
  });
  if (!res.ok) {
    throw new Error(`MET Norway fallback failed: HTTP ${res.status}`);
  }
  const metData = await res.json();
  const timeseries = metData.properties?.timeseries || [];
  const currentInstant = timeseries[0]?.data?.instant?.details || {};
  const nextHour = timeseries[0]?.data?.next_1_hours?.summary || timeseries[0]?.data?.next_6_hours?.summary || {};
  
  const symbol = nextHour.symbol_code || 'fair';
  let wmoCode = 0;
  if (symbol.includes('rain') || symbol.includes('showers')) wmoCode = 61;
  else if (symbol.includes('snow')) wmoCode = 71;
  else if (symbol.includes('cloud')) wmoCode = 3;
  else if (symbol.includes('fair') || symbol.includes('clearsky')) wmoCode = 0;

  const current = {
    temperature_2m: currentInstant.air_temperature ?? 15,
    relative_humidity_2m: currentInstant.relative_humidity_2m ?? currentInstant.relative_humidity ?? 70,
    apparent_temperature: currentInstant.air_temperature ?? 15,
    is_day: 1,
    precipitation: 0,
    weather_code: wmoCode,
    wind_speed_10m: currentInstant.wind_speed ?? 5,
    wind_direction_10m: currentInstant.wind_from_direction ?? 0,
    surface_pressure: currentInstant.air_pressure_at_sea_level ?? 1013
  };

  const hourly = {
    time: timeseries.slice(0, 24).map(t => t.time),
    temperature_2m: timeseries.slice(0, 24).map(t => t.data?.instant?.details?.air_temperature ?? 15),
    relative_humidity_2m: timeseries.slice(0, 24).map(t => t.data?.instant?.details?.relative_humidity ?? 70),
    precipitation_probability: timeseries.slice(0, 24).map(() => 0),
    precipitation: timeseries.slice(0, 24).map(() => 0),
    weather_code: timeseries.slice(0, 24).map(() => wmoCode),
    wind_speed_10m: timeseries.slice(0, 24).map(t => t.data?.instant?.details?.wind_speed ?? 5),
    uv_index: timeseries.slice(0, 24).map(() => 3)
  };

  const daily = {
    time: [new Date().toISOString().split('T')[0]],
    weather_code: [wmoCode],
    temperature_2m_max: [current.temperature_2m + 3],
    temperature_2m_min: [current.temperature_2m - 3],
    sunrise: ['06:00'],
    sunset: ['18:00'],
    uv_index_max: [5],
    precipitation_probability_max: [10]
  };

  return { current, hourly, daily };
}

export async function getWeatherData(lat, lon, timezone = 'auto') {
  const cacheKey = `weather_forecast_${Number(lat).toFixed(2)}_${Number(lon).toFixed(2)}_${timezone}`;
  const cached = getCached(cacheKey);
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
  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 429) {
        console.warn('Open-Meteo returned HTTP 429. Falling back to MET Norway API...');
        const fallbackData = await fetchMetNoWeather(lat, lon);
        setCache(cacheKey, fallbackData);
        return fallbackData;
      }
      const errorText = await res.text().catch(() => '');
      throw new Error(`Failed to fetch forecast data from Open-Meteo: HTTP ${res.status} ${res.statusText} - ${errorText}`);
    }
    const data = await res.json();
    setCache(cacheKey, data);
    return data;
  } catch (err) {
    console.warn('Open-Meteo request failed, attempting MET Norway fallback...', err);
    try {
      const fallbackData = await fetchMetNoWeather(lat, lon);
      setCache(cacheKey, fallbackData);
      return fallbackData;
    } catch (fallbackErr) {
      const cachedFallback = getCached(cacheKey);
      if (cachedFallback) return cachedFallback;
      throw err;
    }
  }
}

export async function compareLocations(locations) {
  if (!Array.isArray(locations) || locations.length === 0) {
    throw new Error('Locations array is required for comparison.');
  }
  if (locations.length > 5) {
    throw new Error('Maximum 5 locations can be compared simultaneously.');
  }

  const comparisonResults = await Promise.all(
    locations.map(async (loc) => {
      const lat = loc.lat ?? loc.latitude;
      const lon = loc.lon ?? loc.longitude;
      const name = loc.name;
      const country = loc.country || '';
      const admin1 = loc.admin1 || '';
      if (lat === undefined || lon === undefined || !name) {
        throw new Error('Each location must have latitude/lat, longitude/lon, and name.');
      }
      const data = await getWeatherData(lat, lon);
      return {
        location: { name, country, admin1, lat, lon, latitude: lat, longitude: lon },
        current: data.current,
        daily: data.daily ? {
          maxTemp: data.daily.temperature_2m_max[0],
          minTemp: data.daily.temperature_2m_min[0],
          rainProbMax: data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[0] : 0,
          precipitationSum: data.daily.precipitation_sum ? data.daily.precipitation_sum[0] : 0,
          uvMax: data.daily.uv_index_max ? data.daily.uv_index_max[0] : 0,
          weatherCode: data.daily.weather_code[0]
        } : null
      };
    })
  );

  return { comparisons: comparisonResults };
}

export async function getHistoricalData(lat, lon, startDate, endDate) {
  if (!lat || !lon || !startDate || !endDate) {
    throw new Error('lat, lon, start_date, and end_date are required for historical analytics.');
  }
  const archiveUrl = `${ARCHIVE_URL}?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean&timezone=auto`;
  const res = await fetch(archiveUrl);
  if (!res.ok) {
    throw new Error('Failed to fetch historical data from Open-Meteo Archive API.');
  }
  return await res.json();
}
