import { Router } from 'express';
import { searchLocations, getWeatherData } from '../services/openMeteoService.js';
import { weatherQuerySchema, searchQuerySchema } from '../validators/weatherValidator.js';

const router = Router();

router.get('/search', async (req, res, next) => {
  try {
    const validation = searchQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }
    const results = await searchLocations(validation.data.q);
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.get('/forecast', async (req, res, next) => {
  try {
    const validation = weatherQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }
    const { lat, lon, timezone } = validation.data;
    const forecast = await getWeatherData(lat, lon, timezone);
    res.json(forecast);
  } catch (err) {
    next(err);
  }
});

router.post('/compare', async (req, res, next) => {
  try {
    const { locations } = req.body;
    if (!Array.isArray(locations) || locations.length === 0) {
      return res.status(400).json({ error: 'Locations array is required for comparison.' });
    }
    if (locations.length > 5) {
      return res.status(400).json({ error: 'Maximum 5 locations can be compared simultaneously.' });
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

    res.json({ comparisons: comparisonResults });
  } catch (err) {
    next(err);
  }
});

router.get('/historical', async (req, res, next) => {
  try {
    const { lat, lon, start_date, end_date } = req.query;
    if (!lat || !lon || !start_date || !end_date) {
      return res.status(400).json({ error: 'lat, lon, start_date, and end_date are required for historical analytics.' });
    }
    const archiveUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${start_date}&end_date=${end_date}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean&timezone=auto`;
    const response = await fetch(archiveUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch historical data from Open-Meteo Archive API.');
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
