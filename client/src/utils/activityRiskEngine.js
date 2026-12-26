/**
 * Activity Risk Rules Engine for Weather Intelligence System (Phase 3)
 */
export const SUPPORTED_ACTIVITIES = [
  { id: 'cricket', name: 'Cricket', description: 'Outdoor bat-and-ball game sensitive to rain and wet pitches.' },
  { id: 'football', name: 'Football', description: 'Field sport playable in light rain, sensitive to waterlogging.' },
  { id: 'walking', name: 'Walking', description: 'Low impact outdoor mobility sensitive to downpours and extremes.' },
  { id: 'cycling', name: 'Cycling', description: 'Wheeled transit sensitive to crosswinds and slippery wet roads.' },
  { id: 'running', name: 'Running', description: 'Cardio exercise sensitive to heat/humidity index and heavy rain.' },
  { id: 'travelling', name: 'Travelling', description: 'Journey planning affected by severe weather hazards.' },
  { id: 'outdoor', name: 'Outdoor Events', description: 'Festivals vulnerable to rain, lightning, and high wind.' },
  { id: 'picnics', name: 'Picnics', description: 'Leisure dining requiring dry ground and moderate weather.' },
  { id: 'photography', name: 'Photography', description: 'Visual arts sensitive to lighting and rain protection.' }
];

export function evaluateActivityRisk(weather, activityId) {
  const temp = weather.temp ?? weather.temperature_2m ?? 20;
  const rainProb = weather.rainProb ?? weather.precipitation_probability ?? 10;
  const precip = weather.precipitation ?? 0;
  const wind = weather.windSpeed ?? weather.wind_speed_10m ?? 10;
  const humidity = weather.humidity ?? weather.relative_humidity_2m ?? 50;

  let riskScore = 0;
  const riskFactors = [];

  if (rainProb > 70 || precip > 2.0) {
    riskScore += 45;
    riskFactors.push(`High rain probability (${rainProb}%, ${precip}mm)`);
  } else if (rainProb > 40 || precip > 0.5) {
    riskScore += 25;
    riskFactors.push(`Moderate chance of rain (${rainProb}%)`);
  }

  if (wind > 35) {
    riskScore += 40;
    riskFactors.push(`Strong gale winds (${wind} km/h)`);
  } else if (wind > 20) {
    riskScore += 20;
    riskFactors.push(`Breezy conditions (${wind} km/h)`);
  }

  if (temp > 35) {
    riskScore += 35;
    riskFactors.push(`Extreme heat (${temp}°C)`);
  } else if (temp < 0) {
    riskScore += 35;
    riskFactors.push(`Freezing cold (${temp}°C)`);
  }

  if (activityId === 'cycling' && wind > 28) {
    riskScore += 25;
    riskFactors.push('Dangerous crosswinds for cycling');
  }
  if (activityId === 'running' && (temp > 32 || (temp > 28 && humidity > 75))) {
    riskScore += 25;
    riskFactors.push('Heat stress risk');
  }

  let riskLevel = 'Low';
  let suitability = 'Excellent';
  if (riskScore >= 65) { riskLevel = 'Severe'; suitability = 'Unsuitable'; }
  else if (riskScore >= 45) { riskLevel = 'High'; suitability = 'Poor'; }
  else if (riskScore >= 25) { riskLevel = 'Moderate'; suitability = 'Fair'; }
  else if (riskScore >= 10) { riskLevel = 'Low'; suitability = 'Good'; }

  const actObj = SUPPORTED_ACTIVITIES.find(a => a.id === activityId);
  const actName = actObj ? actObj.name : 'Activity';

  const explanation = riskLevel === 'Severe' || riskLevel === 'High'
    ? `Conditions for ${actName} are ${riskLevel} risk due to ${riskFactors.join(', ')}.`
    : riskLevel === 'Moderate'
    ? `${actName} is feasible with caution due to ${riskFactors.join(', ')}.`
    : `Conditions are favorable for ${actName} (${temp}°C, ${rainProb}% rain, ${wind} km/h wind).`;

  const precautions = [];
  if (rainProb > 30) precautions.push('Carry waterproof gear or umbrella.');
  if (temp > 30) precautions.push('Stay hydrated and wear sun protection.');
  if (temp < 5) precautions.push('Wear thermal layers.');
  if (wind > 25) precautions.push('Secure loose equipment.');
  if (precautions.length === 0) precautions.push('Standard preparation is sufficient.');

  const alternatives = riskLevel === 'Severe' || riskLevel === 'High'
    ? ['Consider indoor facilities or rescheduling to a clearer time slot.']
    : ['No immediate alternative required.'];

  return {
    riskScore: Math.min(riskScore, 100),
    riskLevel,
    suitability,
    riskFactors: riskFactors.length > 0 ? riskFactors : ['Stable weather conditions favorable for activity'],
    explanation,
    precautions,
    alternatives
  };
}
