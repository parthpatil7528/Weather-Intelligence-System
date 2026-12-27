const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return { results: [] };
  const url = `${GEO_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch location geocoding data: HTTP ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  return { results: data.results || [] };
}

export async function getWeatherData(lat, lon, timezone = 'auto') {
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
  const res = await fetch(url);
  if (!res.ok) {
    const errorText = await res.text().catch(() => '');
    throw new Error(`Failed to fetch forecast data from Open-Meteo: HTTP ${res.status} ${res.statusText} - ${errorText}`);
  }
  return await res.json();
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
