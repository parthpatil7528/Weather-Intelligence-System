import { useState, useEffect } from 'react';
import { ShieldAlert, Search, MapPin } from 'lucide-react';
import { searchLocations, getWeatherData } from '../services/weatherApi.js';
import { SUPPORTED_ACTIVITIES, evaluateActivityRisk } from '../utils/activityRiskEngine.js';

export default function RiskAssistant() {
  const [q, setQ] = useState('');
  const [sugs, setSugs] = useState([]);
  const [loc, setLoc] = useState({ name: 'London', country: 'UK', lat: 51.5, lon: -0.12 });
  const [act, setAct] = useState('cricket');
  const [wx, setWx] = useState(null);

  useEffect(() => { getWeatherData(loc.lat, loc.lon).then(setWx).catch(console.error); }, [loc]);
  useEffect(() => {
    if (!q || q.length < 2) { setSugs([]); return; }
    const t = setTimeout(() => searchLocations(q).then(r => setSugs(r.results || [])).catch(() => setSugs([])), 300);
    return () => clearTimeout(t);
  }, [q]);

  const cur = wx?.current ? { temp: wx.current.temperature_2m, rainProb: wx.hourly?.precipitation_probability?.[0] || 0, windSpeed: wx.current.wind_speed_10m || 0 } : { temp: 20, rainProb: 15, windSpeed: 12 };
  const res = evaluateActivityRisk(cur, act);
  const rc = (l, s) => (l||'').toLowerCase().includes('low') || (s||'').toLowerCase().includes('good') ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : (l||'').toLowerCase().includes('mod') ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : 'bg-rose-500/15 text-rose-300 border-rose-500/40';

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 sm:px-6 flex flex-col gap-6">
      <div className="glass-card w-full p-5 flex flex-col gap-2">
        <div className="flex items-center gap-3"><ShieldAlert size={28} className="text-cyan-400 shrink-0" /><h1 className="text-2xl font-extrabold text-slate-100">Weather Risk Assistant</h1></div>
        <p className="text-slate-400 text-sm">Evaluate activity safety using deterministic risk rules.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full min-w-0">
        <div className="glass-card p-5 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-slate-100">Configuration</h3>
          <div className="relative w-full">
            <div className="flex gap-2 w-full">
              <div className="relative flex-1">
                <input type="text" className="input w-full" value={q} onChange={e => setQ(e.target.value)} placeholder="Search city..." />
                {sugs.length > 0 && (
                  <div className="glass-card-3d absolute top-full left-0 right-0 z-50 max-h-56 overflow-y-auto p-2 mt-1">
                    {sugs.map(i => (
                      <div key={`${i.id}-${i.latitude}`} onClick={() => { setLoc({ name: i.name, country: i.country || '', lat: i.latitude, lon: i.longitude }); setQ(''); setSugs([]); }} className="p-2.5 cursor-pointer rounded-lg hover:bg-white/10 text-sm text-slate-200">
                        <span className="font-bold text-white">{i.name}</span>{i.country ? `, ${i.country}` : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button type="button" className="btn btn-primary shrink-0" onClick={() => { if (sugs.length > 0) { setLoc({ name: sugs[0].name, country: sugs[0].country || '', lat: sugs[0].latitude, lon: sugs[0].longitude }); setQ(''); setSugs([]); }}}><Search size={16} /></button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400">SELECT ACTIVITY</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 w-full min-w-0">
              {SUPPORTED_ACTIVITIES.map(a => (
                <button key={a.id} type="button" onClick={() => setAct(a.id)} className={`w-full min-w-0 text-left p-2.5 rounded-xl text-xs font-semibold truncate ${act === a.id ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'bg-slate-900/60 text-slate-300 border border-white/10'}`} title={a.name}>{a.name}</button>
              ))}
            </div>
          </div>
          <div className="p-4 bg-slate-900/60 rounded-xl text-sm text-slate-300">
            <div className="flex items-center gap-2 font-bold text-white"><MapPin size={16} className="text-cyan-400" /> {loc.name} {loc.country ? `(${loc.country})` : ''}</div>
          </div>
        </div>
        <div className="glass-card p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div className="min-w-0"><span className="text-xs text-slate-400">{act}</span><h2 className="text-xl font-extrabold text-white truncate">{loc.name}</h2></div>
            <div className={`px-4 py-2 rounded-xl font-bold border text-sm ${rc(res.riskLevel, res.suitability)}`}>Risk: {res.riskLevel} ({res.suitability})</div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="glass-card p-3 bg-slate-900/60 rounded-xl"><div className="text-xs text-slate-400">Temp</div><div className="text-lg font-bold text-white tabular-nums">{Math.round(cur.temp)}°C</div></div>
            <div className="glass-card p-3 bg-slate-900/60 rounded-xl"><div className="text-xs text-slate-400">Rain Prob</div><div className="text-lg font-bold text-white tabular-nums">{cur.rainProb}%</div></div>
            <div className="glass-card p-3 bg-slate-900/60 rounded-xl"><div className="text-xs text-slate-400">Wind</div><div className="text-lg font-bold text-white tabular-nums">{cur.windSpeed} km/h</div></div>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="text-base font-bold text-white">Explanation</h4>
            <p className="text-slate-300 text-sm leading-relaxed">{res.explanation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
