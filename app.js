let data;const $=s=>document.querySelector(s);fetch('data.json').then(r=>r.json()).then(d=>{data=d;$('#route').textContent=d.route;renderDays();renderCulture();renderFood();renderMap()});let filter='all';function renderDays(){const q=$('#search').value.toLowerCase();$('#days').innerHTML=data.days.filter(d=>{let txt=JSON.stringify(d).toLowerCase();let match=txt.includes(q);let train=d.sections.some(s=>/交通|移動/.test(s.label));let culture=d.sections.some(s=>/歷史背景|體驗重點/.test(s.label));let food=d.sections.some(s=>/飲食文化|值得嘗試/.test(s.label));return match&&(filter==='all'||filter==='train'&&train||filter==='culture'&&culture||filter==='food'&&food)}).map((d,i)=>`<button class="day-card" data-day="${data.days.indexOf(d)}"><div class="day-top"><span>DAY ${String(data.days.indexOf(d)+1).padStart(2,'0')}</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.city} ${d.city_en}</h3><p>${d.theme||d.heading}</p><span class="tag">查看當日內容</span></button>`).join('')||'<p>找不到符合的行程。</p>';document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>openDay(+b.dataset.day))}$('#search').addEventListener('input',renderDays);document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;renderDays()});function openDay(i){let d=data.days[i];$('#modal-content').innerHTML=`<p class="eyebrow">${d.date} · ${d.weekday} · DAY ${String(i+1).padStart(2,'0')}</p><h2>${d.city} ${d.city_en}</h2><p>${d.theme}</p>${d.sections.map(s=>`<div class="detail"><b>${s.label}</b><p>${s.text}</p></div>`).join('')}<div class="detail"><b>提醒</b><p>景點開放時間、交通班次及票價以 2027 年官方公告為準。請於出發前再次確認。</p></div>`;$('#modal').classList.add('open');$('#modal').setAttribute('aria-hidden','false')}$('#close').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};function closeModal(){$('#modal').classList.remove('open');$('#modal').setAttribute('aria-hidden','true')}function renderCulture(){let seen=new Map();data.days.forEach(d=>{if(!seen.has(d.city)){let s=d.sections.find(x=>x.label.includes('歷史背景'))||d.sections.find(x=>x.label==='體驗重點');seen.set(d.city,{en:d.city_en,desc:s?.text||d.theme,day:data.days.indexOf(d)})}});$('#culture-list').innerHTML=[...seen].map(([city,v])=>`<article class="city-card" data-day="${v.day}"><h3>${city}</h3><p>${v.en}</p><p>${(v.desc||'').slice(0,78)}…</p></article>`).join('');document.querySelectorAll('#culture-list [data-day]').forEach(b=>b.onclick=()=>openDay(+b.dataset.day))}function renderFood(){let seen=new Map();data.days.forEach((d,i)=>{let foods=d.sections.find(s=>s.label==='值得嘗試'),history=d.sections.find(s=>s.label==='飲食文化');if(foods||history)seen.set(d.city,{en:d.city_en,foods:foods?.text||'本日未另列代表料理。',history:history?.text||'',day:i})});$('#food-list').innerHTML=[...seen].map(([city,v])=>`<article class="food-card"><h3>${city} <small>${v.en}</small></h3><p><b>代表料理</b><br>${v.foods}</p><p><b>飲食文化</b><br>${v.history}</p><a href="#itinerary" data-day="${v.day}">查看對應行程 ↗</a></article>`).join('');document.querySelectorAll('#food-list [data-day]').forEach(b=>b.onclick=()=>openDay(+b.dataset.day))}


function renderMap(){
 const el=$('#trip-map'); if(!el||!window.L)return;
 const places=[
  {name:'Turin 都靈',lat:45.0703,lng:7.6869,kind:'住宿城市',desc:'9/1–9/3，旅程起點。'},
  {name:'Genoa 熱那亞',lat:44.4056,lng:8.9463,kind:'住宿城市',desc:'9/3–9/5，利古里亞海港城市。'},
  {name:'Camogli 卡莫利',lat:44.3493,lng:9.1548,kind:'住宿城市',desc:'9/5–9/6，利古里亞海岸小鎮。'},
  {name:'Parma 帕爾馬',lat:44.8015,lng:10.3279,kind:'住宿城市',desc:'9/6–9/7，艾米利亞美食城市。'},
  {name:'Bologna 波隆那',lat:44.4949,lng:11.3426,kind:'住宿城市',desc:'9/7–9/10，安排摩德納一日遊。'},
  {name:'Modena 摩德納',lat:44.6471,lng:10.9252,kind:'一日遊',desc:'9/9，波隆那出發的一日遊目的地。'},
  {name:'Ravenna 拉溫納',lat:44.4184,lng:12.2035,kind:'住宿城市',desc:'9/10–9/12，以拜占庭馬賽克藝術聞名。'},
  {name:'Venice 威尼斯',lat:45.4408,lng:12.3155,kind:'住宿城市',desc:'9/12–9/16，潟湖城市。'},
  {name:'Verona 維洛納',lat:45.4384,lng:10.9916,kind:'住宿城市',desc:'9/16–9/19，安排加爾達湖一日遊。'},
  {name:'Sirmione 西爾米奧內',lat:45.4926,lng:10.6094,kind:'一日遊',desc:'9/18，加爾達湖南岸；需留意巴士及渡船銜接。'},
  {name:'Mantova 曼托瓦',lat:45.1564,lng:10.7914,kind:'住宿城市',desc:'9/19–9/20，文藝復興宮廷城市。'},
  {name:'Bergamo 貝加莫',lat:45.6983,lng:9.6773,kind:'住宿城市',desc:'9/20–9/24，安排布雷西亞及伊塞奧湖一日遊。'},
  {name:'Brescia 布雷西亞',lat:45.5416,lng:10.2118,kind:'一日遊',desc:'9/22，從貝加莫出發。'},
  {name:'Sulzano 蘇爾扎諾',lat:45.6895,lng:10.0985,kind:'一日遊',desc:'9/23，伊塞奧湖渡船碼頭之一，前往 Monte Isola。'},
  {name:'Monte Isola 蒙特伊索拉',lat:45.7224,lng:10.0807,kind:'一日遊',desc:'9/23，伊塞奧湖島嶼行程。'},
  {name:'Milan 米蘭',lat:45.4642,lng:9.1900,kind:'住宿城市',desc:'9/24–9/26，旅程終點城市。'},
  {name:'Malpensa Airport MXP',lat:45.6301,lng:8.7231,kind:'返程機場',desc:'9/26，阿聯酋航空 22:15 起飛，航廈 T1。'}
 ];
 const map=L.map(el,{scrollWheelZoom:false}).setView([45.15,10.65],7);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 const coords=[];
 places.forEach((p,i)=>{const m=L.marker([p.lat,p.lng]).addTo(map);m.bindPopup(`<b>${p.name}</b><br>${p.kind}<br>${p.desc}`);coords.push([p.lat,p.lng]);});
 L.polyline(coords,{color:'#526a58',weight:3,opacity:.65,dashArray:'7 8'}).addTo(map);
 L.control.scale({metric:true,imperial:false}).addTo(map);
 setTimeout(()=>map.invalidateSize(),250);
}
