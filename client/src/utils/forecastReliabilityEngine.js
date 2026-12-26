/**
 * Forecast Reliability Engine (Section 6)
 * Evaluates forecast data freshness, missing weather parameters, forecast time horizon,
 * and data completeness.
 * Note: This metric evaluates data quality and confidence; it never claims to be an absolute meteorological accuracy probability.
 */

export function evaluateForecastReliability(weatherData, fetchTimestamp = Date.now(), horizonHours = 0) {
  if (!weatherData) {
    return {
      qualityStatus: 'Low',
      freshnessStatus: 'Unknown',
      completenessScore: 0,
      confidenceCategory: 'High Uncertainty',
      limitationNote: 'Reliability metric evaluates data freshness, completeness, and time horizon uncertainty. It does not represent absolute meteorological prediction accuracy.'
    };
  }

  // 1. Freshness evaluation (age in minutes)
  const ageMinutes = Math.floor((Date.now() - fetchTimestamp) / (1000 * 60));
  let freshnessStatus = 'Fresh (< 30m)';
  if (ageMinutes > 120) freshnessStatus = 'Stale (> 2h)';
  else if (ageMinutes > 30) freshnessStatus = 'Recent (< 2h)';

  // 2. Completeness parameter check
  const requiredParams = ['current', 'hourly', 'daily'];
  let presentCount = 0;
  if (weatherData.current) presentCount++;
  if (weatherData.hourly) presentCount++;
  if (weatherData.daily) presentCount++;
  const completenessScore = Math.round((presentCount / requiredParams.length) * 100);
  const completenessStatus = completenessScore === 100 ? 'Complete (100%)' : 'Partial';

  // 3. Time horizon uncertainty (near-term vs medium/long-term)
  let horizonCategory = 'Short-term (< 24h)';
  if (horizonHours > 72) horizonCategory = 'Long-term (> 3 days)';
  else if (horizonHours > 24) horizonCategory = 'Medium-term (1-3 days)';

  // 4. Quality & Confidence determination
  let qualityStatus = 'High';
  let confidenceCategory = 'High Confidence';

  if (ageMinutes > 120 || completenessScore < 70) {
    qualityStatus = 'Low';
    confidenceCategory = 'High Uncertainty';
  } else if (ageMinutes > 30 || horizonHours > 48) {
    qualityStatus = 'Moderate';
    confidenceCategory = 'Moderate Uncertainty';
  }

  return {
    qualityStatus,
    freshnessStatus,
    completenessStatus,
    completenessScore,
    horizonCategory,
    confidenceCategory,
    limitationNote: 'Reliability metric evaluates data freshness, completeness, and time horizon uncertainty. It does not represent absolute meteorological prediction accuracy.'
  };
}
