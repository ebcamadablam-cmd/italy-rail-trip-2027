let data;const $=s=>document.querySelector(s);fetch('data.json').then(r=>r.json()).then(d=>{data=d;$('#route').textContent=d.route;renderDays();renderCulture();renderFood();renderMap()});let filter='all';
function getSection(d,words){return d.sections.find(s=>words.some(w=>s.label.includes(w)))}
function dayCategory(d,i){
 const transport=getSection(d,['跨城移動與交通','機場交通','交通備選']);
 const t=transport?.text||'';
 const previous=i>0?data.days[i-1]:null;
 const lodgingChange=!!previous&&previous.city!==d.city;
 const excursion=/一日遊|前往\s*(Modena|Sirmione|Brescia|Sulzano|Iseo)|Burano|Torcello|Murano|Sant'Apollinare in Classe/i.test((d.theme||'')+' '+(getSection(d,['今日重點'])?.text||''));
 const intercity=!!transport&&!/無跨城移動/.test(t)&&!/市內步行|市內地鐵|市內交通/.test(t);
 return {train:lodgingChange||excursion||intercity,culture:d.sections.some(s=>s.label==='歷史背景、藝術與建築特色'),food:d.sections.some(s=>s.label==='值得嘗試'||s.label==='飲食文化')};
}
function renderDays(){const q=$('#search').value.toLowerCase();$('#days').innerHTML=data.days.map((d,i)=>({d,i})).filter(({d,i})=>{
 const txt=JSON.stringify(d).toLowerCase();const cat=dayCategory(d,i);
 return txt.includes(q)&&(filter==='all'||cat[filter]);
 }).map(({d,i})=>{
 let excerpt='';
 if(filter==='train')excerpt=getSection(d,['跨城移動與交通','機場交通','交通備選'])?.text||d.theme;
 else if(filter==='culture')excerpt=getSection(d,['歷史背景、藝術與建築特色'])?.text||'本日沒有獨立的文化介紹。';
 else if(filter==='food')excerpt=[getSection(d,['值得嘗試'])?.text,getSection(d,['飲食文化'])?.text].filter(Boolean).join(' ');
 else excerpt=d.theme||d.heading;
 return `<button class="day-card" data-day="${i}"><div class="day-top"><span>DAY ${String(i+1).padStart(2,'0')}</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.city} ${d.city_en}</h3><p>${excerpt}</p><span class="tag">${filter==='train'?'交通與移動':filter==='culture'?'文化參觀':filter==='food'?'地方飲食':'查看當日內容'}</span></button>`;
 }).join('')||'<p>找不到符合的行程。</p>';document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>openDay(+b.dataset.day,filter))}
$('#search').addEventListener('input',renderDays);document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;renderDays()});function openDay(i,mode=filter){
 let d=data.days[i];
 const allowed={
  all:null,
  train:['跨城移動與交通','機場交通','交通備選'],
  culture:['歷史背景、藝術與建築特色'],
  food:['值得嘗試','飲食文化']
 };
 const selected=allowed[mode]===null?d.sections:d.sections.filter(s=>allowed[mode]?.includes(s.label));
 const title={all:'當日完整行程',train:'交通與移動',culture:'歷史、藝術與建築',food:'地方飲食文化'}[mode]||'當日行程';
 const body=selected.length?selected.map(s=>`<div class=\"detail\"><b>${s.label}</b><p>${s.text}</p></div>`).join(''):`<p>原始行程資料沒有提供本日獨立的「${title}」內容。</p>`;
 $('#modal-content').innerHTML=`<p class=\"eyebrow\">${d.date} · ${d.weekday} · DAY ${String(i+1).padStart(2,'0')}</p><h2>${d.city} ${d.city_en}</h2><p class=\"topic-label\">${title}</p>${body}<div class=\"detail\"><b>提醒</b><p>景點開放時間、交通班次及票價以 2027 年官方公告為準。請於出發前再次確認。</p></div>`;
 $('#modal').classList.add('open');$('#modal').setAttribute('aria-hidden','false');
}$('#close').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};function closeModal(){$('#modal').classList.remove('open');$('#modal').setAttribute('aria-hidden','true')}function renderCulture(){
 // 文化頁只讀取明確標示「歷史背景、藝術與建築特色」的段落。
 // 不使用體驗重點、今日重點、飲食文化或交通段落作為備援內容。
 const cities=new Map();
 data.days.forEach((d,i)=>{
  const sections=d.sections.filter(s=>s.label==='歷史背景、藝術與建築特色');
  if(!sections.length)return;
  if(!cities.has(d.city))cities.set(d.city,{en:d.city_en,texts:[],days:[]});
  const city=cities.get(d.city);
  city.days.push(i);
  sections.forEach(s=>{
   const value=(s.text||'').trim();
   if(value&&!city.texts.some(x=>x.toLocaleLowerCase()===value.toLocaleLowerCase()))city.texts.push(value);
  });
 });
 $('#culture-list').innerHTML=[...cities].map(([name,v],i)=>{
  const preview=v.texts.join(' ').slice(0,112);
  return `<article class="city-card"><h3>${name}</h3><p>${v.en}</p><p>${preview}${preview.length>=112?'…':''}</p><button class="culture-more" type="button" data-culture-city="${i}">閱讀歷史、藝術與建築介紹</button></article>`;
 }).join('')||'<p>目前行程資料沒有明確標示的歷史、藝術與建築介紹。</p>';
 [...cities].forEach(([name,v],i)=>{
  const button=document.querySelector(`#culture-list [data-culture-city="${i}"]`);
  if(button)button.onclick=()=>openCultureCity(name,v);
 });
}
function openCultureCity(name,v){
 $('#modal-content').innerHTML=`<p class="eyebrow">城市文化</p><h2>${name} ${v.en}</h2>${v.texts.map(t=>`<div class="detail"><b>歷史背景、藝術與建築特色</b><p>${t}</p></div>`).join('')}`;
 $('#modal').classList.add('open');$('#modal').setAttribute('aria-hidden','false');
}
function renderFood(){
 // 僅彙整原始資料中明確標示為「值得嘗試」及「飲食文化」的段落，
 // 不再用整個城市最後一天的內容覆蓋前面資料，也不把交通／景點文字帶入飲食頁。
 const cities=new Map();
 data.days.forEach((d,i)=>{
  const foodSections=d.sections.filter(s=>s.label==='值得嘗試'||s.label==='飲食文化');
  if(!foodSections.length)return;
  if(!cities.has(d.city))cities.set(d.city,{en:d.city_en,foods:[],culture:[],days:[]});
  const city=cities.get(d.city);
  city.days.push(i);
  foodSections.forEach(s=>{
   const value=(s.text||'').trim();
   if(!value)return;
   const target=s.label==='值得嘗試'?city.foods:city.culture;
   if(!target.some(x=>x.toLocaleLowerCase()===value.toLocaleLowerCase()))target.push(value);
  });
 });
 $('#food-list').innerHTML=[...cities].map(([name,v])=>{
  const food=v.foods.length?v.foods.map(x=>`<p>${x}</p>`).join(''):'<p>原行程未提供代表料理資料。</p>';
  const culture=v.culture.length?v.culture.map(x=>`<p>${x}</p>`).join(''):'<p>原行程未提供飲食文化介紹。</p>';
  return `<article class="food-card"><h3>${name} <small>${v.en}</small></h3><section class="food-card-section"><b>代表料理</b>${food}</section><section class="food-card-section"><b>飲食文化</b>${culture}</section><a href="#itinerary" data-day="${v.days[0]}">查看對應行程</a></article>`;
 }).join('')||'<p>目前行程資料沒有可顯示的飲食文化內容。</p>';
 document.querySelectorAll('#food-list [data-day]').forEach(b=>b.onclick=e=>{e.preventDefault();openDay(+b.dataset.day,'food')});
}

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
