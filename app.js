import { CONDITIONS, MONTHS, parseCSV, selectRows, summarize, toCSV } from './data.js';
const $ = id=>document.getElementById(id);
const number = (n,d=0)=>n===null?'—':new Intl.NumberFormat('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d}).format(n);
const state={data:[],selected:[],page:1,sort:'date',direction:1,charts:[]};
const params=new URLSearchParams(location.search);
if(['all','2012','2013','2014','2015'].includes(params.get('year'))) $('year').value=params.get('year');
if(params.get('weather')==='all'||CONDITIONS[params.get('weather')]) $('weather').value=params.get('weather');

function table(headers, rows) { return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
function chart(id,type,labels,datasets,axisTitle) {
  const plugins={legend:{display:false},tooltip:{backgroundColor:'#000',titleColor:'#fff',bodyColor:'#fff',cornerRadius:0,padding:12,callbacks:{label:context=>`${context.dataset.label || context.label}: ${number(context.parsed.y ?? context.parsed, type==='pie'?0:1)}${type==='pie'?' hari':''}`}}};
  const options={responsive:true,maintainAspectRatio:false,animation:false,plugins};
  if(type!=='pie') options.scales={x:{grid:{display:false},border:{color:'#000'},ticks:{color:'#000',maxRotation:0,font:{size:10}},title:{display:true,text:'Bulan',color:'#000',font:{size:10}}},y:{beginAtZero:true,ticks:{color:'#000',maxTicksLimit:5,font:{size:10}},grid:{color:'#e6e3d9'},border:{display:false},title:{display:true,text:axisTitle,color:'#000',font:{size:10}}}};
  else options.plugins.tooltip.callbacks.label=c=>`${c.label}: ${number(c.parsed)} hari (${number(c.parsed/state.selected.length*100,1)}%)`;
  state.charts.push(new Chart($(id),{type,data:{labels,datasets},options}));
}
function renderCharts(s) {
  state.charts.forEach(c=>c.destroy());state.charts=[];
  chart('trend','line',MONTHS,[{label:'Suhu maksimum (°C)',data:s.monthly.map(m=>m.max),borderColor:'#c02525',backgroundColor:'#FF5252',borderWidth:3,pointRadius:3,pointBorderColor:'#000',pointBorderWidth:1.5,tension:0,spanGaps:false},{label:'Suhu minimum (°C)',data:s.monthly.map(m=>m.min),borderColor:'#0867b2',backgroundColor:'#2196F3',borderWidth:3,pointRadius:3,pointStyle:'rectRot',pointBorderColor:'#000',pointBorderWidth:1.5,tension:0,spanGaps:false}],'Suhu (°C)');
  chart('rainfall','bar',MONTHS,[{label:'Curah hujan (mm)',data:s.monthly.map(m=>m.days?m.rain:null),backgroundColor:s.monthly.map(m=>m.rain===Math.max(...s.monthly.map(x=>x.rain))?'#FFEB3B':'#2196F3'),borderColor:'#000',borderWidth:2,borderSkipped:false,maxBarThickness:35}],'Curah hujan (mm)');
  const parts=s.conditions.filter(c=>c.count);
  chart('composition','pie',parts.map(c=>c.label),[{data:parts.map(c=>c.count),backgroundColor:parts.map(c=>c.color),borderColor:'#000',borderWidth:3,hoverOffset:5}]);
  $('pie-legend').innerHTML=s.conditions.map(c=>`<div class="legend-row"><i class="key" style="background:${c.color}"></i><span>${c.label}</span><strong>${number(s.days?c.count/s.days*100:0,1)}%</strong><span class="count">${number(c.count)} hari</span></div>`).join('');
  $('trend-table').innerHTML=table(['Bulan','Hari','Maks. (°C)','Min. (°C)'],s.monthly.map(m=>[m.label,m.days,number(m.max,1),number(m.min,1)]));
  $('rain-table').innerHTML=table(['Bulan','Hari','Hujan (mm)'],s.monthly.map(m=>[m.label,m.days,m.days?number(m.rain,1):'—']));
}
function renderTable() {
  const query=$('search').value.trim();
  const rows=state.selected.filter(r=>r.date.includes(query)).sort((a,b)=>{const av=state.sort==='weather'?CONDITIONS[a.weather].label:a[state.sort]; const bv=state.sort==='weather'?CONDITIONS[b.weather].label:b[state.sort];return (typeof av==='string'?av.localeCompare(bv):av-bv)*state.direction;});
  const pages=Math.max(1,Math.ceil(rows.length/8));state.page=Math.min(state.page,pages);
  $('rows').innerHTML=rows.length?rows.slice((state.page-1)*8,state.page*8).map(r=>`<tr><td>${r.date}</td><td><span class="weather-chip"><i class="key" style="background:${CONDITIONS[r.weather].color}"></i>${CONDITIONS[r.weather].label}</span></td><td>${number(r.precipitation,1)}</td><td>${number(r.temp_max,1)}</td><td>${number(r.temp_min,1)}</td></tr>`).join(''):'<tr><td colspan="5">Tidak ada pengamatan yang cocok. Ubah filter atau pencarian tanggal.</td></tr>';
  $('row-info').textContent=rows.length?`${(state.page-1)*8+1}–${Math.min(state.page*8,rows.length)} dari ${number(rows.length)} pengamatan`:'0 pengamatan';
  $('page-info').textContent=`${state.page} / ${pages}`;$('prev').disabled=state.page===1;$('next').disabled=state.page===pages;
  document.querySelectorAll('[data-sort]').forEach(b=>b.parentElement.setAttribute('aria-sort',b.dataset.sort===state.sort?(state.direction===1?'ascending':'descending'):'none'));
}
function render() {
  const year=$('year').value,weather=$('weather').value;
  state.selected=selectRows(state.data,year,weather);state.page=1;
  const s=summarize(state.selected);
  const period=year==='all'?'2012–2015':year,condition=weather==='all'?'Semua kondisi':CONDITIONS[weather].label;
  $('days').textContent=number(s.days);$('rain').textContent=number(s.totalRain,1);$('temperature').textContent=number(s.maxMean,1);$('dominant').textContent=s.days?s.dominant.label:'—';
  $('period').textContent=`${period} · ${condition}`;$('dominant-detail').textContent=s.days?`${number(s.dominant.count)} hari · ${number(s.dominant.count/s.days*100,1)}% dari pilihan`:'Tidak ada pengamatan';
  $('scope').textContent=`${year==='all'?'2012—2015':`TAHUN ${year}`} · ${condition.toUpperCase()}`;
  $('status').textContent=s.days?`${number(s.days)} pengamatan ditampilkan · Grafik dan ringkasan mengikuti filter tahun & kondisi.`:'Tidak ada data untuk kombinasi filter ini. Pilih kondisi lain atau tekan Reset.';
  const wettest=[...s.monthly].filter(m=>m.days).sort((a,b)=>b.rain-a.rain)[0];
  $('insight').textContent=s.days?`${wettest.label} mencatat akumulasi curah hujan tertinggi: ${number(wettest.rain,1)} mm pada cakupan ${period.toLowerCase()} (${condition.toLowerCase()}). ${year==='all'?'Nilai bulanan adalah akumulasi empat tahun.':'Total ini dihitung dari hari dalam filter.'}`:'Belum ada cerita pada pilihan ini. Ubah filter untuk melihat pola cuaca.';
  $('export').disabled=!s.days;
  renderCharts(s);renderTable();
  const url=new URL(location.href);url.searchParams.set('year',year);url.searchParams.set('weather',weather);history.replaceState(null,'',url);
}
async function load() {
  $('retry').hidden=true;$('status').classList.remove('error');$('status').textContent='Memuat data cuaca…';
  try {
    if(!window.Chart) throw new Error('Chart.js gagal dimuat.');
    const response=await fetch('data/seattle-weather.csv');if(!response.ok)throw new Error('Dataset gagal dimuat.');
    state.data=parseCSV(await response.text());if(!state.data.length)throw new Error('Dataset kosong.');
    Chart.defaults.font.family='"Space Grotesk", system-ui, sans-serif';Chart.defaults.color='#000';
    document.querySelectorAll('#filters button, #filters select, #search').forEach(c=>c.disabled=false);render();
  }catch(error){$('status').textContent=`${error.message} Pastikan halaman dibuka melalui server HTTP, lalu coba lagi.`;$('status').classList.add('error');$('retry').hidden=false;$('rows').innerHTML='<tr><td colspan="5">Data belum tersedia.</td></tr>';}
}
$('year').addEventListener('change',render);$('weather').addEventListener('change',render);
$('filters').addEventListener('submit',e=>e.preventDefault());
$('filters').addEventListener('reset',e=>{e.preventDefault();$('year').value='2015';$('weather').value='all';$('search').value='';state.sort='date';state.direction=1;render();});
$('search').addEventListener('input',()=>{state.page=1;renderTable();});
document.querySelectorAll('[data-sort]').forEach(b=>b.addEventListener('click',()=>{state.direction=state.sort===b.dataset.sort?-state.direction:1;state.sort=b.dataset.sort;state.page=1;renderTable();}));
$('prev').addEventListener('click',()=>{state.page--;renderTable();});$('next').addEventListener('click',()=>{state.page++;renderTable();});
$('export').addEventListener('click',()=>{const blob=new Blob([toCSV(state.selected)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`seattle-${$('year').value}-${$('weather').value}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('retry').addEventListener('click',()=>window.Chart?load():location.reload());
load();

