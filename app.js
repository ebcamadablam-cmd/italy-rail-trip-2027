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
 const hoursHtml=mode==='food'||mode==='train'?'':`<section class="detail opening-hours"><b>當日景點官方開放時間</b>${hours.length?hours.map(h=>`<p><strong>${h.name}</strong><br>${h.hours}<br>${h.url?`<a href="${h.url}" target="_blank" rel="noopener">官方開放時間／票務公告</a>`:''}</p>`).join(''):'<p>本日行程以戶外街區、廣場或自然景觀為主，沒有需要依固定入場時段安排的付費景點。</p>'}<p class="hours-note">以上為截至 2027/1/1 官方網站目前公布的常態時段或最新可查資訊；2027 年 9 月個別日期的特別開放、活動封閉及預約時段仍可能調整，請以官方日曆為準。</p></section>`;
 const movementPlans={
  2:{mode:'火車（首選）',why:'都靈至熱那亞有多班直達或少轉乘列車；不建議搭長途巴士，火車較適合市中心到市中心。',from:'Torino Porta Nuova 或 Torino Porta Susa',to:'Genova Piazza Principe（較方便舊港與老城）或 Genova Brignole（較方便東側市區）',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['Italo 官方查詢／訂票','https://www.italotreno.com/en']]},
  4:{mode:'區域火車（首選）',why:'熱那亞至卡莫利距離短，搭區域列車最直接；選擇與住宿位置相符的熱那亞出發站。',from:'Genova Brignole 或 Genova Piazza Principe',to:'Camogli-San Fruttuoso',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html']]},
  5:{mode:'火車（首選；先查整段，再比較轉乘）',why:'Camogli-San Fruttuoso 至 Parma 以火車最合理。部分班次可在 Genova Brignole 接上往 Parma 方向列車，其他班次可能需在 Genova Piazza Principe、Milano 或其他站轉乘；不要預設固定轉乘站。建議在 Trenitalia 以整段起訖站搜尋，優先選 0–1 次轉乘、同站換車且至少留 15–20 分鐘緩衝的班次。',from:'Camogli-San Fruttuoso 車站',to:'Parma 車站（位於歷史中心西北側）',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['RFI Camogli-San Fruttuoso 車站資訊','https://www.rfi.it/it/stazioni/camogli-s-fruttuoso.html']],steps:'在 Trenitalia 查 Camogli-San Fruttuoso → Parma 完整行程；若於 Genova Brignole 或 Piazza Principe 轉乘，確認兩段都在同一車站。抵達 Parma 後可步行或搭市區公車前往住宿。',caution:'不要只選總車程最短的班次；若轉乘時間過短、需跨站或分開購票，改選較寬裕方案。'},
  6:{mode:'火車（首選）',why:'帕爾馬至波隆那有直達區域列車，班次多且市中心到市中心，無需改搭巴士。',from:'Parma',to:'Bologna Centrale',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html']]},
  8:{mode:'區域火車（首選）',why:'波隆那與摩德納之間搭直達區域列車最簡單；抵達後由 Modena 車站步行前往歷史中心。',from:'Bologna Centrale',to:'Modena',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['SETA／摩德納市區巴士','https://www.setaweb.it/']]},
  9:{mode:'區域火車（首選）',why:'波隆那至拉文納以直達區域列車最方便；抵達 Ravenna 後步行即可串聯市中心主要景點。',from:'Bologna Centrale',to:'Ravenna',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html']]},
  10:{mode:'步行為主；郊區景點搭公車或區域交通',why:'拉文納市中心古蹟集中，建議步行。若前往 Sant’Apollinare in Classe，先查當日區域火車或公車班次，避免把郊區往返留到閉館前。',from:'Ravenna 市中心',to:'Sant’Apollinare in Classe（如安排）',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['Start Romagna 公車','https://www.startromagna.it/']]},
  11:{mode:'火車（首選；通常在 Bologna Centrale 轉乘）',why:'Ravenna 至 Venezia Santa Lucia 建議全程搭火車。常見走法是 Ravenna → Bologna Centrale → Venezia Santa Lucia；在 Bologna 同站轉乘，不必換車站。建議選擇至少 20 分鐘的轉乘緩衝。',from:'Ravenna 車站',to:'Venezia Santa Lucia（威尼斯本島車站；出站後依住宿位置搭 vaporetto 或步行）',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html']],steps:'在 Trenitalia 輸入 Ravenna → Venezia Santa Lucia，確認是否於 Bologna Centrale 同站轉乘。抵達時選 Venezia Santa Lucia，不要誤選 Venezia Mestre，除非住宿在梅斯特雷。',caution:'若分段購票，前段延誤不一定保障後段車票；優先選同一筆訂單或留足轉乘時間。'},
  12:{mode:'ACTV 水上巴士（首選）',why:'前往布拉諾與托爾切洛，從 Fondamente Nove 搭乘 ACTV 水上巴士最合適；依當日航線先到 Burano，再轉船前往 Torcello，回程預留候船時間。',from:'Venezia Fondamente Nove',to:'Burano（再轉乘至 Torcello）',links:[['ACTV 官方路線、時刻與票券','https://actv.avmspa.it/en'],['Venezia Unica 官方票券','https://www.veneziaunica.it/en']]},
  15:{mode:'高速列車（首選）',why:'威尼斯至維洛納建議優先比較 Frecciarossa 與 Italo；兩者皆以市中心車站對市中心車站，通常比巴士省時。若價差大再考慮區域列車。',from:'Venezia Santa Lucia',to:'Verona Porta Nuova',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['Italo 官方查詢／訂票','https://www.italotreno.com/en']]},
  17:{mode:'區域火車＋Arriva 巴士（首選）',why:'由 Verona Porta Nuova 搭區域火車至 Peschiera del Garda，再轉 Arriva LN026（部分最新資料亦標示 L226）往 Sirmione。巴士是到達西爾米奧內最直接的公共交通。',from:'Verona Porta Nuova → Peschiera del Garda 車站；依當日站牌可在車站周邊或 Peschiera Porto 上車',to:'Sirmione；夏季部分巴士可能停在 Colombare，需再搭市區 ShuttleBus 或步行進入半島老城',links:[['Trenitalia 區域列車查詢／訂票','https://www.trenitalia.com/en.html'],['Arriva Brescia：加爾達湖及 Sirmione 巴士資訊','https://brescia.arriva.it/en/garda-lake/'],['Peschiera 公共交通與站點說明','https://www.tourismpeschiera.it/en/public-transport-peschiera-del-garda/']],steps:'先查 Verona Porta Nuova → Peschiera del Garda 火車，再查 Arriva LN026/L226 的 Peschiera → Sirmione 班次。若下車站在 Colombare，接續搭 Sirmione ShuttleBus 進入歷史中心；回程反向安排。',caution:'湖區巴士可能因交通壅塞延誤，且部分班次不駛入歷史中心。回程先確認 Sirmione 回 Peschiera 的末班巴士，不要只看火車末班。'},
  18:{mode:'區域火車（首選）',why:'維洛納至曼托瓦搭區域火車最直接；部分班次可能需轉乘，訂票時以直達班次優先。',from:'Verona Porta Nuova',to:'Mantova',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html']]},
  19:{mode:'火車（首選；依當日班次選轉乘組合）',why:'Mantova 至 Bergamo 不應預設固定直達或固定轉乘站。建議以 Trenitalia／Trenord 查整段行程，優先選擇同一車站轉乘、轉乘時間充足的方案；搜尋結果可能出現經 Brescia、Cremona 或其他樞紐的組合，依 2027/9/20 當日結果決定。',from:'Mantova 車站',to:'Bergamo 車站（抵達後依住宿位置轉市區公車或步行／纜車前往 Città Alta）',links:[['Trenitalia 官方查詢／訂票','https://www.trenitalia.com/en.html'],['Trenord 官方路線與訂票','https://www.trenord.it/en/tickets/'],['Trenord Bergamo–Brescia 區域線','https://www.trenord.it/en/routes-and-timetables/journey/our-lines/bergamo-brescia-regional-line/']],steps:'先在 Trenitalia 搜尋 Mantova → Bergamo，再用 Trenord 核對區域線路及公告。選同站轉乘且至少留 15–20 分鐘的組合；若搜尋結果出現替代巴士或工程公告，改選其他方案。',caution:'2027/9 班表尚未公布。不要把目前施工期間的替代巴士安排套用到 2027 年 9 月。'},
  21:{mode:'火車（首選）',why:'貝加莫至布雷西亞可搭區域火車；抵達後古羅馬遺址與歷史中心可步行串聯。',from:'Bergamo',to:'Brescia',links:[['Trenord 官方查詢／訂票','https://www.trenord.it/en/tickets/']]},
  22:{mode:'火車＋渡船（首選：Bergamo → Brescia → Sulzano → Monte Isola）',why:'先搭火車由 Bergamo 到 Brescia，再轉 Brescia–Iseo–Edolo 區域線到 Sulzano。Sulzano 車站距港口約 3 分鐘步行；再搭渡船到 Monte Isola 的 Peschiera Maraglio，航程約 5 分鐘，主線目前約每 15–20 分鐘一班。',from:'Bergamo 車站 → Brescia 車站轉乘 → Sulzano 車站',to:'Sulzano 港口 → Peschiera Maraglio 碼頭（Monte Isola）',links:[['Trenord Bergamo–Brescia 區域線','https://www.trenord.it/en/routes-and-timetables/journey/our-lines/bergamo-brescia-regional-line/'],['Visit Lake Iseo：Sulzano 車站至碼頭','https://visitlakeiseo.info/en/places/sulzano/'],['Navigazione Lago d’Iseo：船班查詢與購票','https://www.navigazionelagoiseo.it/en/search-times/'],['Navigazione Lago d’Iseo：Monte Isola 航線','https://www.navigazionelagoiseo.it/en/monte-isola/']],steps:'在 Trenord 查 Bergamo → Sulzano，通常需在 Brescia 轉乘 Brescia–Iseo–Edolo 線。Sulzano 車站出站步行約 3 分鐘到港口；搭船至 Peschiera Maraglio。回程由同一碼頭搭船回 Sulzano，再依火車班次返回 Bergamo。',caution:'每 15–20 分鐘一班、航程約 5 分鐘是目前官方常態資訊，不是 2027/9 已確認班表。請在官方查詢器選 2027/9/23，並預留回程候船及火車轉乘時間。'},
  23:{mode:'區域火車（首選）',why:'貝加莫至米蘭中央車站有頻繁區域列車，直達且不必預約指定座位；抵達 Milano Centrale 後再依住宿位置轉乘地鐵。',from:'Bergamo',to:'Milano Centrale',links:[['Trenord 官方查詢／訂票','https://www.trenord.it/en/tickets/']]},
  25:{mode:'Malpensa Express（首選）',why:'返程航班從 MXP T1 起飛，建議由 Milano Centrale 搭 Malpensa Express 直達 T1，避免公路交通不確定性。以航班起飛前約 3 小時抵達機場為目標，另留市區到車站的緩衝。',from:'Milano Centrale',to:'Milano Malpensa Airport Terminal 1',links:[['Malpensa Express 官方時刻與購票','https://www.malpensaexpress.it/en/'],['Trenord 官方查詢／訂票','https://www.trenord.it/en/tickets/']]}
 };
 const plan=mode==='train'?movementPlans[i]:null;
 const trainHtml=plan?`<section class="detail movement-plan"><b>建議移動方式：${plan.mode}</b><p>${plan.why}</p><p><strong>上車地點：</strong>${plan.from}</p><p><strong>下車地點：</strong>${plan.to}</p><p><strong>建議搭乘流程：</strong>${plan.steps||'依官方查詢結果選擇直達或轉乘較少的班次。'}</p><p><strong>官方查詢／訂票：</strong></p><ul>${plan.links.map(x=>`<li><a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a></li>`).join('')}</ul>${plan.caution?`<p><strong>特別注意：</strong>${plan.caution}</p>`:''}<p class="hours-note">目前提供的是路線規劃與官方訂票入口，不代表 2027/9 班次已開放預訂。實際車次、月台、轉乘站及公車／船班停靠站，請以出發日官方查詢結果為準。</p></section>`:mode==='train'?`<section class="detail movement-plan"><b>本日不是跨城移動日</b><p>此日原行程沒有安排跨城交通。請以市內步行或當地大眾運輸為主，不需要查看景點開放時間。</p></section>`:'';
 $('#modal-content').innerHTML=`<p class=\"eyebrow\">${d.date} · ${d.weekday} · DAY ${String(i+1).padStart(2,'0')}</p><h2>${d.city} ${d.city_en}</h2><p class=\"topic-label\">${title}</p>${body}${mode==='train'?trainHtml:hoursHtml}`;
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


// 官方景點開放時間：依行程每日景點整理。時段以官方目前公布常態資訊為準，出發日期的特別公告以連結日曆為準。
const openingInfo={
0:[{name:'都靈王宮／Musei Reali（9/1 抵達日若有時間）',hours:'週四至週二 09:00–19:00；週三休館。最後入場時間依各展區規定。',url:'https://museireali.cultura.gov.it/en/' }],
1:[{name:'埃及博物館 Museo Egizio',hours:'週一 09:00–14:00；週二至週五、週日 09:00–18:30；週六 09:00–20:00。最後入場為閉館前 1 小時。',url:'https://www.museoegizio.it/en/visit/plan-your-visit/'},{name:'都靈王宮／Musei Reali',hours:'週四至週二 09:00–19:00；週三休館。',url:'https://museireali.cultura.gov.it/en/'}],
2:[{name:'熱那亞 Strada Nuova 博物館（Palazzo Rosso／Bianco 等）',hours:'目前官方公布冬季時段為每日 10:00–18:30；週一僅 Palazzo Rosso 開放。最後入場提前 1 小時。2027/9 夏季時段尚待官方更新。',url:'https://www.museidigenova.it/en/strada-nuova-museums?tickets=1'}],
3:[{name:'熱那亞 Strada Nuova 博物館',hours:'目前官方公布冬季時段為每日 10:00–18:30；週一僅 Palazzo Rosso 開放。最後入場提前 1 小時。2027/9 時段待官方更新。',url:'https://www.museidigenova.it/en/strada-nuova-museums?tickets=1'},{name:'熱那亞大教堂 San Lorenzo',hours:'教堂參觀時段依宗教儀式安排；官方當日參觀時段需另行確認。',url:'https://www.chiesadigenova.it/cattedrale/'}],
4:[{name:'卡莫利 Santa Maria Assunta 教堂及 Dragonara 城堡',hours:'教堂屬宗教場所，開放會受禮拜安排影響；Dragonara 城堡以外部及港口周邊參觀為主。目前未查得官方公布固定室內參觀時段。'}],
5:[{name:'帕爾馬 Pilotta 博物館群（法爾內塞劇院、國家美術館等）',hours:'週二至週日 09:00–19:00；最後入場 18:00；週一休館。',url:'https://complessopilotta.it/en/opening-times/'}],
6:[{name:'波隆那 Archiginnasio',hours:'市立建築開放時間及解剖劇場入場安排可能分開；請依官方訪客資訊及當日預約時段。',url:'https://www.archiginnasio.it/en'},{name:'San Petronio 大教堂',hours:'教堂開放與宗教活動時段分開，當日參觀安排依官方公告。',url:'https://www.basilicadisanpetronio.org/'}],
7:[{name:'San Luca 聖母朝聖地',hours:'教堂開放時間及觀光小火車營運時間分別公告；目前未取得可確認的 2027/9/8 特定時段。'}],
8:[{name:'摩德納主教座堂',hours:'教堂一般開放：週二至週日 07:00–19:00；週一 07:00–12:30、15:30–19:00。遊客參觀時段另受禮拜影響；付費參觀區週二至週六 10:00–17:00、週日 13:00–17:00。',url:'https://www.visitmodena.it/en/discover-modena/art-and-culture/churches-and-religious-buildings/modena/the-cathedral'},{name:'Ghirlandina 鐘樓',hours:'4–9 月每日 09:30–19:00；採指定梯次入場，必須預約。',url:'https://www.visitmodena.it/en/discover-modena/art-and-culture/modena-unesco-site/ghirlandina-belltower'}],
9:[{name:'Sant’Apollinare Nuovo',hours:'拉文納宗教古蹟依聯票、禮拜及保護性管理時段開放；請以官方售票系統選定日期及時段。',url:'https://ticketoffice.ravennamosaici.it/METOperaRavennaWeb/home.jsp?L=it'}],
10:[{name:'San Vitale、Galla Placidia、Neonian Baptistery、Archiepiscopal Museum',hours:'各古蹟採聯票／指定時段管理；官方線上售票系統顯示可售日期與入場時段，2027/9 時段需待開放預訂。',url:'https://ticketoffice.ravennamosaici.it/METOperaRavennaWeb/home.jsp?L=it'}],
11:[{name:'威尼斯 Cannaregio、猶太區及大運河',hours:'戶外街區與公共步道可自由步行；本日未指定需購票入場的室內景點。',url:'https://www.veneziaunica.it/'}],
12:[{name:'Torcello Museum',hours:'4/1–10/31 週二至週日 11:00–17:30；最後入場 16:30；週一休館。9/13 是星期一，Torcello Museum 當日休館。Basilica di Santa Maria Assunta 另有教堂開放時段，請勿以博物館時間代替。',url:'https://torcello.visitmuve.it/en/visitor-information/'},{name:'Basilica di Santa Maria Assunta（Torcello）',hours:'教堂時段與博物館分開，請查官方教堂資訊及當日售票。',url:'https://www.basilicaditorcello.it/'}],
13:[{name:'聖馬可大教堂',hours:'觀光參觀時段需依官方售票日曆及禮拜安排；宗教祈禱每日 07:30–19:30，並非等同於觀光參觀時段。',url:'https://tickets.basilicasanmarco.it/en/'},{name:'總督宮 Doge’s Palace',hours:'4/1–10/31 09:00–19:00；最後入場 18:00。',url:'https://palazzoducale.visitmuve.it/en/visitor-information/'}],
14:[{name:'Gallerie dell’Accademia',hours:'週二至週日 09:00–19:00；售票至 18:00；週一休館。',url:'https://www.gallerieaccademia.it/en/visit/opening-hours-and-tickets/'},{name:'Murano 玻璃博物館',hours:'屬威尼斯市立博物館系統，請依官方開放日曆查詢當日時間。',url:'https://museovetro.visitmuve.it/en/visitor-information/'}],
15:[{name:'維洛納 Arena',hours:'開放時間會依歌劇節、演出及活動調整，官方未提供全年固定時段；需查當日訪客日曆。',url:'https://www.arena.it/arena-opera-festival/preparati-allopera/visitare-l-arena-di-verona/'}],
16:[{name:'Castelvecchio Museum',hours:'維洛納市立博物館通常週一休館；目前未核實到 2027/9/17 的官方特別開放時段，請查當日市立博物館公告。'}],
17:[{name:'Scaliger Castle（Sirmione）',hours:'城堡開放依國家博物館季節日曆及維護安排；目前未核實到 2027/9/18 的官方日期時段，請查當日售票日曆。'}],
18:[{name:'Palazzo Te',hours:'週一及週三至週日 09:00–19:00；週二 13:00–19:00；最後入場 18:00。',url:'https://www.centropalazzote.it/en/visit/'},{name:'Palazzo Ducale',hours:'宮殿群分區及參觀路線可能有差異；目前未核實到 2027/9/19 的官方日期時段，請依官方售票日曆確認。'}],
20:[{name:'Basilica di Santa Maria Maggiore（Bergamo）',hours:'官方旅遊局目前公布：週一至週六 09:00–18:00；週日及國定假日 09:00–10:30、13:30–18:00。宗教活動可能影響參觀。',url:'https://www.visitbergamo.net/en/oggetto/orari-dei-musei-e-dei-siti/'},{name:'Cappella Colleoni',hours:'週二至週日 09:00–12:30、14:00–16:30；週一休館（官方旅遊局公布時段）。',url:'https://www.visitbergamo.net/en/oggetto/orari-dei-musei-e-dei-siti/'}],
21:[{name:'Brescia Santa Giulia Museum／羅馬考古區',hours:'博物館及考古區依官方當日開放日曆；目前未核實到 2027/9/22 的官方日期時段，請確認預約及最後入場時間。'}],
22:[{name:'Monte Isola、Sulzano 湖岸及渡船',hours:'島嶼村落及湖岸戶外空間可自由步行；渡船依當季時刻表營運，2027/9 班表尚待公布。'}],
23:[{name:'米蘭大教堂 Duomo',hours:'大教堂、考古區、屋頂及博物館各有不同開放時段；需依官方票種及日期日曆安排。目前未核實到 2027/9/24 的官方日期時段。'},{name:'Galleria Vittorio Emanuele II',hours:'公共商業拱廊，非定時售票景點；商店各自營業。'}],
24:[{name:'《最後的晚餐》Cenacolo Vinciano',hours:'週二至週日 08:15–19:00；最後入場 18:45；週一休館。每場 15 分鐘、每場最多 40 人，必須預約，需提前 30 分鐘抵達。',url:'https://cenacolovinciano.org/en/info/'},{name:'Castello Sforzesco',hours:'城堡庭院通常可自由進入；博物館依市立博物館開放日曆，週一休館。',url:'https://www.milanocastello.it/en'}],
25:[{name:'MXP 馬爾彭薩機場',hours:'機場公共區域全天運作；航空公司報到櫃檯開放時間依阿聯酋航空航班資訊及機場公告，請以當日航班資訊為準。'}]
};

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


// City restaurant collection: data is kept separately in restaurants.json.
let restaurantData=[];
fetch('restaurants.json').then(r=>{if(!r.ok)throw new Error('restaurants.json unavailable');return r.json()}).then(items=>{restaurantData=items;renderRestaurants()}).catch(()=>{$('#restaurant-list').innerHTML='<p>餐廳資料暫時無法載入，請重新整理頁面。</p>'});
function renderRestaurants(){
 const chosen=$('#restaurant-filter')?.value||'all';
 const city=$('#restaurant-city')?.value||'all';
 const items=restaurantData.filter(r=>(chosen==='all'||r.category===chosen)&&(city==='all'||r.city===city));
 $('#restaurant-count').textContent=`顯示 ${items.length} / ${restaurantData.length} 家餐廳`;
 $('#restaurant-list').innerHTML=items.map(r=>`<article class="restaurant-card"><div class="restaurant-card-top"><span>${r.type}</span><span>${r.price}</span></div><h3>${r.name}</h3><p class="restaurant-rating">Google Maps ${r.rating} / 5（${r.reviews} 則評論）</p><p>${r.note}</p><p class="restaurant-address">${r.address}</p><a href="${r.url}" target="_blank" rel="noopener">在 Google Maps 開啟</a></article>`).join('');
}
$('#restaurant-filter')?.addEventListener('change',renderRestaurants);
$('#restaurant-city')?.addEventListener('change',renderRestaurants);
