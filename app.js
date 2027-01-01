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
 const hours=openingInfo[i]||[];
 const hoursHtml=mode==='food'?'':`<section class=\"detail opening-hours\"><b>當日景點官方開放時間</b>${hours.length?hours.map(h=>`<p><strong>${h.name}</strong><br>${h.hours}<br><a href=\"${h.url}\" target=\"_blank\" rel=\"noopener\">官方開放時間／票務公告</a></p>`).join(''):'<p>本日行程以戶外街區、廣場或自然景觀為主，沒有需要依固定入場時段安排的付費景點。</p>'}<p class=\"hours-note\">以上為截至 2027/1/1 官方網站目前公布的常態時段或最新可查資訊；2027 年 9 月個別日期的特別開放、活動封閉及預約時段仍可能調整，請以官方日曆為準。</p></section>`;
 $('#modal-content').innerHTML=`<p class=\"eyebrow\">${d.date} · ${d.weekday} · DAY ${String(i+1).padStart(2,'0')}</p><h2>${d.city} ${d.city_en}</h2><p class=\"topic-label\">${title}</p>${body}${hoursHtml}`;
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


// 官方景點開放時間：依行程每日景點整理。時段以官方目前公布常態資訊為準，出發日期的特別公告以連結日曆為準。\nconst openingInfo={\n0:[{name:'都靈王宮／Musei Reali（9/1 抵達日若有時間）',hours:'週四至週二 09:00–19:00；週三休館。最後入場時間依各展區規定。',url:'https://museireali.cultura.gov.it/en/' }],\n1:[{name:'埃及博物館 Museo Egizio',hours:'週一 09:00–14:00；週二至週五、週日 09:00–18:30；週六 09:00–20:00。最後入場為閉館前 1 小時。',url:'https://www.museoegizio.it/en/visit/plan-your-visit/'},{name:'都靈王宮／Musei Reali',hours:'週四至週二 09:00–19:00；週三休館。',url:'https://museireali.cultura.gov.it/en/'}],\n2:[{name:'熱那亞 Strada Nuova 博物館（Palazzo Rosso／Bianco 等）',hours:'目前官方公布冬季時段為每日 10:00–18:30；週一僅 Palazzo Rosso 開放。最後入場提前 1 小時。2027/9 夏季時段尚待官方更新。',url:'https://www.museidigenova.it/en/strada-nuova-museums?tickets=1'}],\n3:[{name:'熱那亞 Strada Nuova 博物館',hours:'目前官方公布冬季時段為每日 10:00–18:30；週一僅 Palazzo Rosso 開放。最後入場提前 1 小時。2027/9 時段待官方更新。',url:'https://www.museidigenova.it/en/strada-nuova-museums?tickets=1'},{name:'熱那亞大教堂 San Lorenzo',hours:'教堂參觀時段依宗教儀式安排；官方當日參觀時段需另行確認。',url:'https://www.chiesadigenova.it/cattedrale/'}],\n4:[{name:'卡莫利 Santa Maria Assunta 教堂及 Dragonara 城堡',hours:'教堂屬宗教場所，開放會受禮拜安排影響；Dragonara 城堡以外部及港口周邊參觀為主。目前未查得官方公布固定室內參觀時段。'}],\n5:[{name:'帕爾馬 Pilotta 博物館群（法爾內塞劇院、國家美術館等）',hours:'週二至週日 09:00–19:00；最後入場 18:00；週一休館。',url:'https://complessopilotta.it/en/opening-times/'}],\n6:[{name:'波隆那 Archiginnasio',hours:'市立建築開放時間及解剖劇場入場安排可能分開；請依官方訪客資訊及當日預約時段。',url:'https://www.archiginnasio.it/en'},{name:'San Petronio 大教堂',hours:'教堂開放與宗教活動時段分開，當日參觀安排依官方公告。',url:'https://www.basilicadisanpetronio.org/'}],\n7:[{name:'San Luca 聖母朝聖地',hours:'教堂開放時間及觀光小火車營運時間分別公告；目前未取得可確認的 2027/9/8 特定時段。'}],\n8:[{name:'摩德納主教座堂',hours:'教堂一般開放：週二至週日 07:00–19:00；週一 07:00–12:30、15:30–19:00。遊客參觀時段另受禮拜影響；付費參觀區週二至週六 10:00–17:00、週日 13:00–17:00。',url:'https://www.visitmodena.it/en/discover-modena/art-and-culture/churches-and-religious-buildings/modena/the-cathedral'},{name:'Ghirlandina 鐘樓',hours:'4–9 月每日 09:30–19:00；採指定梯次入場，必須預約。',url:'https://www.visitmodena.it/en/discover-modena/art-and-culture/modena-unesco-site/ghirlandina-belltower'}],\n9:[{name:'Sant’Apollinare Nuovo',hours:'拉文納宗教古蹟依聯票、禮拜及保護性管理時段開放；請以官方售票系統選定日期及時段。',url:'https://ticketoffice.ravennamosaici.it/METOperaRavennaWeb/home.jsp?L=it'}],\n10:[{name:'San Vitale、Galla Placidia、Neonian Baptistery、Archiepiscopal Museum',hours:'各古蹟採聯票／指定時段管理；官方線上售票系統顯示可售日期與入場時段，2027/9 時段需待開放預訂。',url:'https://ticketoffice.ravennamosaici.it/METOperaRavennaWeb/home.jsp?L=it'}],\n11:[{name:'威尼斯 Cannaregio、猶太區及大運河',hours:'戶外街區與公共步道可自由步行；本日未指定需購票入場的室內景點。',url:'https://www.veneziaunica.it/'}],\n12:[{name:'Torcello Museum',hours:'4/1–10/31 週二至週日 11:00–17:30；最後入場 16:30；週一休館。9/13 是星期一，Torcello Museum 當日休館。Basilica di Santa Maria Assunta 另有教堂開放時段，請勿以博物館時間代替。',url:'https://torcello.visitmuve.it/en/visitor-information/'},{name:'Basilica di Santa Maria Assunta（Torcello）',hours:'教堂時段與博物館分開，請查官方教堂資訊及當日售票。',url:'https://www.basilicaditorcello.it/'}],\n13:[{name:'聖馬可大教堂',hours:'觀光參觀時段需依官方售票日曆及禮拜安排；宗教祈禱每日 07:30–19:30，並非等同於觀光參觀時段。',url:'https://tickets.basilicasanmarco.it/en/'},{name:'總督宮 Doge’s Palace',hours:'4/1–10/31 09:00–19:00；最後入場 18:00。',url:'https://palazzoducale.visitmuve.it/en/visitor-information/'}],\n14:[{name:'Gallerie dell’Accademia',hours:'週二至週日 09:00–19:00；售票至 18:00；週一休館。',url:'https://www.gallerieaccademia.it/en/visit/opening-hours-and-tickets/'},{name:'Murano 玻璃博物館',hours:'屬威尼斯市立博物館系統，請依官方開放日曆查詢當日時間。',url:'https://museovetro.visitmuve.it/en/visitor-information/'}],\n15:[{name:'維洛納 Arena',hours:'開放時間會依歌劇節、演出及活動調整，官方未提供全年固定時段；需查當日訪客日曆。',url:'https://www.arena.it/arena-opera-festival/preparati-allopera/visitare-l-arena-di-verona/'}],\n16:[{name:'Castelvecchio Museum',hours:'維洛納市立博物館通常週一休館；目前未核實到 2027/9/17 的官方特別開放時段，請查當日市立博物館公告。'}],\n17:[{name:'Scaliger Castle（Sirmione）',hours:'城堡開放依國家博物館季節日曆及維護安排；目前未核實到 2027/9/18 的官方日期時段，請查當日售票日曆。'}],\n18:[{name:'Palazzo Te',hours:'週一及週三至週日 09:00–19:00；週二 13:00–19:00；最後入場 18:00。',url:'https://www.centropalazzote.it/en/visit/'},{name:'Palazzo Ducale',hours:'宮殿群分區及參觀路線可能有差異；目前未核實到 2027/9/19 的官方日期時段，請依官方售票日曆確認。'}],\n20:[{name:'Basilica di Santa Maria Maggiore（Bergamo）',hours:'官方旅遊局目前公布：週一至週六 09:00–18:00；週日及國定假日 09:00–10:30、13:30–18:00。宗教活動可能影響參觀。',url:'https://www.visitbergamo.net/en/oggetto/orari-dei-musei-e-dei-siti/'},{name:'Cappella Colleoni',hours:'週二至週日 09:00–12:30、14:00–16:30；週一休館（官方旅遊局公布時段）。',url:'https://www.visitbergamo.net/en/oggetto/orari-dei-musei-e-dei-siti/'}],\n21:[{name:'Brescia Santa Giulia Museum／羅馬考古區',hours:'博物館及考古區依官方當日開放日曆；目前未核實到 2027/9/22 的官方日期時段，請確認預約及最後入場時間。'}],\n22:[{name:'Monte Isola、Sulzano 湖岸及渡船',hours:'島嶼村落及湖岸戶外空間可自由步行；渡船依當季時刻表營運，2027/9 班表尚待公布。'}],\n23:[{name:'米蘭大教堂 Duomo',hours:'大教堂、考古區、屋頂及博物館各有不同開放時段；需依官方票種及日期日曆安排。目前未核實到 2027/9/24 的官方日期時段。'},{name:'Galleria Vittorio Emanuele II',hours:'公共商業拱廊，非定時售票景點；商店各自營業。'}],\n24:[{name:'《最後的晚餐》Cenacolo Vinciano',hours:'週二至週日 08:15–19:00；最後入場 18:45；週一休館。每場 15 分鐘、每場最多 40 人，必須預約，需提前 30 分鐘抵達。',url:'https://cenacolovinciano.org/en/info/'},{name:'Castello Sforzesco',hours:'城堡庭院通常可自由進入；博物館依市立博物館開放日曆，週一休館。',url:'https://www.milanocastello.it/en'}],\n25:[{name:'MXP 馬爾彭薩機場',hours:'機場公共區域全天運作；航空公司報到櫃檯開放時間依阿聯酋航空航班資訊及機場公告，請以當日航班資訊為準。'}]\n};\n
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
