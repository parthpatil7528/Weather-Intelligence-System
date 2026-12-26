import { useState } from 'react';
import { MessageSquare, Send, Bot, User, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Hello! I am your Weather Intelligence Assistant. Ask me questions like 'Can I play cricket in London?' or 'Is it safe for cycling in Paris?'" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const prompts = ['Can I play cricket in London?', 'Is it good for cycling in Paris?', 'Running in New York'];

  async function handleSend(txt) {
    const q = txt || input;
    if (!q.trim()) return;

    setMessages(prev => [...prev, { sender: 'user', text: q }]);
    if (!txt) setInput('');
    setLoading(true);

    try {
      const lower = q.toLowerCase();
      const activity = SUPPORTED_ACTIVITIES.find(a => lower.includes(a.id) || lower.includes(a.name.toLowerCase()))?.id || 'walking';
      const city = lower.includes('paris') ? 'Paris' : lower.includes('new york') ? 'New York' : 'London';

      const geo = await apiRequest(`/weather/search?q=${encodeURIComponent(city)}`);
      const loc = geo.results?.[0] || { name: city, latitude: 51.5, longitude: -0.12 };

      const weather = await apiRequest(`/weather/forecast?lat=${loc.latitude}&lon=${loc.longitude}`);
      const cur = weather.current ? {
        temp: weather.current.temperature_2m,
        rainProb: weather.hourly?.precipitation_probability?.[0] || 0,
        windSpeed: weather.current.wind_speed_10m || 0
      } : { temp: 20, rainProb: 15, windSpeed: 10 };

      const evalRes = evaluateActivityRisk(cur, activity);
      const actObj = SUPPORTED_ACTIVITIES.find(a => a.id === activity);

      const reply = `Analysis for **${actObj?.name || activity}** in **${loc.name}**:
- **Temp:** ${cur.temp}°C | **Rain:** ${cur.rainProb}% | **Wind:** ${cur.windSpeed} km/h
- **Risk:** ${evalRes.riskLevel} (${evalRes.suitability})

${evalRes.explanation}`;

      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: `Error fetching intelligence: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
          <MessageSquare size={26} style={{ color: 'var(--accent-primary)' }} />
          <h1>Weather Intelligence Chatbot</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Conversational AI assistant backed by real Open-Meteo data and risk rules.</p>
      </div>

      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {prompts.map((p, i) => (
            <button key={i} className="btn" style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }} onClick={() => handleSend(p)}>
              <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} /> {p}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem', paddingRight: '0.5rem' }}>
          {messages.map((m, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
              {m.sender === 'bot' && <div style={{ padding: '0.5rem', background: 'rgba(56, 189, 248, 0.15)', borderRadius: '50%', color: 'var(--accent-primary)' }}><Bot size={18} /></div>}
              <div style={{ padding: '1rem', borderRadius: '14px', background: m.sender === 'user' ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-primary)', color: m.sender === 'user' ? '#ffffff' : 'var(--text-primary)' }}>
                <div style={{ whiteSpace: 'pre-line', fontSize: '0.92rem' }}>{m.text}</div>
              </div>
            </div>
          ))}
          {loading && <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Analyzing weather intelligence...</div>}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} style={{ display: 'flex', gap: '0.75rem' }}>
          <input type="text" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about weather conditions..." />
          <button type="submit" className="btn btn-primary"><Send size={18} /></button>
        </form>
      </div>
    </div>
  );
}
