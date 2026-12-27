export const CONDITIONS = { sun: { label: 'Cerah', color: '#FFEB3B' }, rain: { label: 'Hujan', color: '#2196F3' }, fog: { label: 'Kabut', color: '#4CAF50' }, drizzle: { label: 'Gerimis', color: '#FF9800' }, snow: { label: 'Salju', color: '#FF5252' } };
export const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
export function parseCSV(text) {
  const lines = text.trim().replace(/^\uFEFF/, '').split(/\r?\n/);
  if (lines.shift() !== 'date,precipitation,temp_max,temp_min,wind,weather') throw new Error('Kolom CSV tidak sesuai.');
  const seen = new Set();
  return lines.map(line => {
    const [date, precipitation, temp_max, temp_min, wind, weather] = line.split(',');
    const row = { date, precipitation: Number(precipitation), temp_max: Number(temp_max), temp_min: Number(temp_min), wind: Number(wind), weather, year: date.slice(0,4), month: Number(date.slice(5,7))-1 };
    if (!/^201[2-5]-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0,10) !== date || !CONDITIONS[weather] || seen.has(date) || [precipitation,temp_max,temp_min,wind].some(v=>v === undefined || v.trim() === '' || !Number.isFinite(Number(v))) || row.precipitation < 0 || row.temp_min > row.temp_max) throw new Error('Observasi CSV tidak valid.');
    seen.add(date); return row;
  });
}
export function selectRows(rows, year, weather) { return rows.filter(r => (year === 'all' || r.year === year) && (weather === 'all' || r.weather === weather)); }
export function summarize(rows) {
  const totalRain = rows.reduce((s,r) => s+r.precipitation,0);
  const maxMean = rows.length ? rows.reduce((s,r) => s+r.temp_max,0)/rows.length : null;
  const conditions = Object.keys(CONDITIONS).map(key => ({ key, ...CONDITIONS[key], count: rows.filter(r=>r.weather===key).length }));
  const monthly = MONTHS.map((label,month)=>{ const group=rows.filter(r=>r.month===month); return {label, days:group.length, rain:group.reduce((s,r)=>s+r.precipitation,0), max:group.length?group.reduce((s,r)=>s+r.temp_max,0)/group.length:null, min:group.length?group.reduce((s,r)=>s+r.temp_min,0)/group.length:null}; });
  return {days:rows.length,totalRain,maxMean,conditions,monthly,dominant:[...conditions].sort((a,b)=>b.count-a.count)[0]};
}
export function toCSV(rows) { return 'date,precipitation,temp_max,temp_min,wind,weather\n'+rows.map(r=>[r.date,r.precipitation,r.temp_max,r.temp_min,r.wind,r.weather].join(',')).join('\n')+'\n'; }
