export function getWeatherDescription(code) {
  const map = {
    0: { label: 'Clear sky', icon: 'Sun' },
    1: { label: 'Mainly clear', icon: 'CloudSun' },
    2: { label: 'Partly cloudy', icon: 'CloudSun' },
    3: { label: 'Overcast', icon: 'Cloud' },
    45: { label: 'Foggy', icon: 'CloudFog' },
    48: { label: 'Rime fog', icon: 'CloudFog' },
    51: { label: 'Light drizzle', icon: 'CloudDrizzle' },
    53: { label: 'Moderate drizzle', icon: 'CloudDrizzle' },
    55: { label: 'Dense drizzle', icon: 'CloudDrizzle' },
    61: { label: 'Slight rain', icon: 'CloudRain' },
    63: { label: 'Moderate rain', icon: 'CloudRain' },
    65: { label: 'Heavy rain', icon: 'CloudRain' },
    71: { label: 'Slight snow', icon: 'CloudSnow' },
    73: { label: 'Moderate snow', icon: 'CloudSnow' },
    75: { label: 'Heavy snow', icon: 'CloudSnow' },
    95: { label: 'Thunderstorm', icon: 'Zap' }
  };
  return map[code] || { label: 'Fair', icon: 'CloudSun' };
}

export function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}
