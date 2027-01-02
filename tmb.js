let days = [];
const list = document.getElementById('day-list');
const prepList = document.getElementById('prep-list');
const modal = document.getElementById('modal');
const content = document.getElementById('content');

const transportForDay = {
  1: {
    title: '起點接駁與 Bellevue 纜車',
    items: [
      'Chamonix 搭 Chamonix Mobilité 1 號巴士至 Les Houches，再步行到 Bellevue 纜車站。這是本日主要的交通安排。',
      'Bellevue 纜車可省去約 8 km 的上坡接近路段；你原始行程表記載票價約 €19，2026 官方頁面目前列成人單程 €18.90，2027 票價與營運日期仍須再確認。',
      '備選：由 Saint-Gervais 搭 Tramway du Mont-Blanc 至 Col de Voza，再接步道；這是替代起點，不是從 Chamonix 直接出發的同一班車。'
    ],
    links: [
      ['Chamonix 巴士資訊', 'https://en.chamonix.com/usual-information-services/transports'],
      ['Bellevue 纜車官方資訊', 'https://en.chamonix.com/activities/practical-information-about-the-lifts/bellevue-cablecar']
    ]
  },
  2: {
    title: 'Notre-Dame de la Gorge 接駁',
    items: [
      'Les Contamines 有季節性免費接駁車前往 Notre-Dame de la Gorge，可省去村落至步道入口的接近路段；2026 參考營運期為 6/27–8/30，2027 日期尚未公布。',
      '本日主要爬升仍須自行完成。Les Chapieux 往 La Ville des Glaciers／Les Mottets 的接駁，主要是隔日 Day 3 的縮短方案。'
    ],
    links: [['Les Contamines 官方網站', 'https://www.lescontamines.com/']]
  },
  3: {
    title: 'Les Chapieux／La Ville des Glaciers 接駁與 Val Veny 巴士',
    items: [
      '可評估搭乘 Les Chapieux 至 La Ville des Glaciers 或 Refuge des Mottets 的季節接駁，再開始越過 Col de la Seigne；原行程表記載約可少走 6 km，07:45 班次僅為待核實的舊資料，不可視為 2027 班表。',
      '抵達 La Visaille 後可搭 Courmayeur 當地巴士前往 Courmayeur；Val Veny 營地與市區間也要確認夏季接駁。'
    ],
    links: [['Courmayeur 公共交通官方資訊', 'https://www.courmayeurmontblanc.it/en/public-transport/']]
  },
  4: {
    title: 'Val Veny 與 Courmayeur 市區接駁',
    items: [
      'Val Veny 與 Courmayeur 之間可利用當地季節巴士，方便休息日進城補給。2026 夏季資料曾列 931 路線免費；2027 夏季路線、班次及收費尚待公布。',
      'Dolonne gondola 可上至 Plan Chécrouit，適合改走高處步道或安排山區活動；是否符合當日行程，須依實際起點及 2027 開放狀況判斷。'
    ],
    links: [['Courmayeur 公共交通官方資訊', 'https://www.courmayeurmontblanc.it/en/public-transport/']]
  },
  5: {
    title: 'Val Veny 至 Courmayeur，再前往 Bertone',
    items: [
      '從 Val Veny 營地搭巴士回 Courmayeur，再開始前往 Rifugio Giorgio Bertone 的上坡，可避免先從營地徒步返回市區。',
      '若考慮 Dolonne gondola／Plan Chécrouit，屬於路線變更選項，並非原定 Bertone 路線的直接替代；需另外核對接續步道。'
    ],
    links: [['Courmayeur 公共交通官方資訊', 'https://www.courmayeurmontblanc.it/en/public-transport/']]
  },
  6: {
    title: 'Val Ferret 山谷巴士',
    items: [
      'Val Ferret 夏季巴士可連接 Courmayeur、Lavachey、Arnouvaz 等地點。原行程規劃使用 924 路線，從 Bivio Rifugio Bonatti 返回營地；請在出發前核對 2027 停靠站及末班車。'
    ],
    links: [['Courmayeur 公共交通官方資訊', 'https://www.courmayeurmontblanc.it/en/public-transport/']]
  },
  7: {
    title: '前往 Rifugio Bonatti 起點的接駁',
    items: [
      '可先搭 Val Ferret 巴士至 Bivio Rifugio Bonatti，再開始前往 Grand Col Ferret，減少從營地走到路線起點的距離。',
      '抵達瑞士 La Fouly 後，可使用 TMR 12.272 前往 Orsières；此路線適合作為離開山區或銜接後續交通的備案。'
    ],
    links: [['Courmayeur 公共交通官方資訊', 'https://www.courmayeurmontblanc.it/en/public-transport/'], ['TMR 瑞士公共交通', 'https://www.tmrsa.ch/']]
  },
  8: {
    title: 'La Fouly／Orsières／Champex-Lac 巴士轉乘',
    items: [
      'La Fouly 搭 TMR 12.272 至 Orsières gare，再轉 12.271 前往 Champex-Lac。這是可替代徒步或作為天候不佳時的撤退方案；須預留轉乘時間。',
      'Champex-Lac 的 La Breya 吊椅纜車是當地支線交通，可用於山區活動，不是前往 Trient 的直接交通。'
    ],
    links: [['TMR 瑞士公共交通', 'https://www.tmrsa.ch/']]
  },
  9: {
    title: 'Col de la Forclaz／Trient 巴士備案',
    items: [
      '抵達 Trient 或 Col de la Forclaz 後，可查 TMR 12.230 經 Trient 前往 Le Châtelard 的巴士。2026 參考資料為 6/29–8/23 每日、6 月及 9 月週末行駛；你的行程日期在 8 月底，2027 班次需重新確認。',
      '此巴士較適合作為提早離開、天候不佳或接駁撤退的備案，不應預設可在任何時段搭乘。'
    ],
    links: [['TMR 瑞士公共交通', 'https://www.tmrsa.ch/']]
  },
  10: {
    title: 'Col de Balme、Le Tour 與 Montroc 交通',
    items: [
      'Le Tour 的 Charamillon gondola 與 Autannes chairlift 可抵達 Col de Balme 周邊高處，適合改由 Le Tour 一側進出或縮短部分爬升；若維持 Trient 至 Montroc 的原定徒步方向，不能直接視為完全替代路線。',
      '抵達 Montroc 後可搭 Mont-Blanc Express 火車，或視當日路線搭 Chamonix 山谷巴士；請確認住宿位置與末班車。'
    ],
    links: [['Chamonix 交通與火車資訊', 'https://en.chamonix.com/usual-information-services/transports']]
  },
  11: {
    title: 'Flégère 纜車與 Chamonix 山谷交通',
    items: [
      '由 Flégère 搭纜車下至 Les Praz，再搭巴士或 Mont-Blanc Express 回 Chamonix，可省去下行步道。',
      'Planpraz／Le Brévent 纜車是 Chamonix 另一組高山交通設施，適合另行安排觀景或調整路線；並非 Flégère 纜車的同一條線。'
    ],
    links: [['Chamonix 交通資訊', 'https://en.chamonix.com/usual-information-services/transports']]
  },
  12: {
    title: 'Chamonix 出發：Lac Blanc 單日健行與交通接駁',
    items: [
      '從 Chamonix 住宿地點搭 Mont-Blanc Express 至 Montroc，步行接往 Tré-le-Champ，依指定 AllTrails 路線走 TMB Stage 10：經鐵梯段、Tête aux Vents、Lacs des Chéserys 抵達 Lac Blanc，再續行至 Refuge de la Flégère。',
      '由 Flégère 搭纜車下至 Les Praz，再搭巴士或火車返回 Chamonix。健行段是 Tré-le-Champ 至 Flégère 的單向路線，靠山谷交通完成當日往返，不是從 Lac Blanc 原路折返。請確認 2027 火車、纜車及巴士班次，尤其 Flégère 末班纜車。'
    ],
    links: [['Chamonix 官方交通資訊', 'https://en.chamonix.com/usual-information-services/transports'], ['AllTrails：L’Index – Lac Blanc', 'https://www.alltrails.com/explore/trail/france/haute-savoie/l-index-lac-blanc-2?u=m&sh=0591xp']]
  },
  13: {
    title: '南針峰纜車',
    items: [
      '搭 Aiguille du Midi 纜車往返南針峰，需依官方公告預約時段，並留意風況、能見度及高海拔身體反應。'
    ],
    links: [['Aiguille du Midi 官方資訊', 'https://en.chamonix.com/activities/practical-information-about-the-lifts/aiguille-du-midi-cable-car']]
  }
};

const transportUseCases = {
  1: [
    { type: '節省步行距離', detail: 'Bellevue 纜車可略過前段接近路線，原行程估計約少走 8 km。這是本日最明確的距離縮短方式。' },
    { type: '節省爬升', detail: '搭 Bellevue 纜車直接抵達 Col de Voza 一帶，可避開纜車站以下的上坡接近路段；實際減少的爬升高度依起點及當日路線而定。' },
    { type: '天候不佳撤退', detail: '若天候惡化，優先在 Les Houches／Bellevue 一帶停止高山行程，利用山谷巴士或火車返回 Chamonix；不要把纜車當成惡劣天候下必定運行的撤退工具。' }
  ],
  2: [
    { type: '節省步行距離', detail: 'Les Contamines 季節接駁車至 Notre-Dame de la Gorge，可省去村落至步道入口的接近路段。' },
    { type: '節省爬升', detail: '接駁車只縮短入口接近路段，Col du Bonhomme 一帶的主要爬升仍須自行完成。' },
    { type: '天候不佳撤退', detail: '若不適合繼續往高處前進，應在 Les Contamines 或 Notre-Dame de la Gorge 一帶評估折返；Les Chapieux 的接駁不能視為越過高山路段的撤退交通。' }
  ],
  3: [
    { type: '節省步行距離', detail: 'Les Chapieux 至 La Ville des Glaciers／Refuge des Mottets 的季節接駁，原行程估計可少走約 6 km；07:45 舊班次不可當作 2027 已確認班次。' },
    { type: '節省爬升', detail: '若接駁終點設於較高的 Les Mottets 一帶，可縮短部分接近路段；但 Col de la Seigne 的主要爬升仍在，不能把整段爬升視為免除。' },
    { type: '天候不佳撤退', detail: '若 Col de la Seigne 天候不佳，不建議硬越山口。留在 Les Chapieux／Les Mottets 一側，查詢返回 Bourg-Saint-Maurice 的接駁或巴士；抵達義大利側後再利用 La Visaille／Val Veny 巴士離開山區。' }
  ],
  4: [
    { type: '節省步行距離', detail: 'Val Veny 與 Courmayeur 間的季節巴士可免去營地至市區的往返步行，適合休息及補給日。' },
    { type: '節省爬升', detail: 'Dolonne gondola 可上至 Plan Chécrouit，適合另行安排高處健行；它不是原定 Val Veny 休息日的必要交通，也不是 Bertone 路線的直接替代。' },
    { type: '天候不佳撤退', detail: 'Val Veny 山谷巴士可作為離開山谷、返回 Courmayeur 的備案；須確認當日是否營運及末班車。' }
  ],
  5: [
    { type: '節省步行距離', detail: '從 Val Veny 搭巴士至 Courmayeur 再開始前往 Bertone，可避免先從營地徒步返回市區。' },
    { type: '節省爬升', detail: '原定 Bertone 路線的主要上坡仍需步行。Dolonne gondola／Plan Chécrouit 是另一條路線選擇，不能直接當成 Bertone 上坡的等效替代。' },
    { type: '天候不佳撤退', detail: '若出發前天候不佳，可留在 Courmayeur；若已在山徑上，依位置折返至 Courmayeur 或可接駁的山谷道路，不要假設高處纜車會營運。' }
  ],
  6: [
    { type: '節省步行距離', detail: 'Bivio Rifugio Bonatti 可搭 Val Ferret 巴士返回營地，避免走回山谷住宿點。' },
    { type: '節省爬升', detail: '本日為 Val Ferret Balcony Trail 定點健行，巴士主要減少往返營地的步行，並不會消除步道本身約 530 m 的爬升。' },
    { type: '天候不佳撤退', detail: '若天候轉差，可由 Bivio Rifugio Bonatti 或其他有停靠的山谷站搭車下撤；務必事先確認停靠站與末班車。' }
  ],
  7: [
    { type: '節省步行距離', detail: '搭 924 巴士至 Bivio Rifugio Bonatti 起步，可省去營地至路線起點的接近步行。' },
    { type: '節省爬升', detail: '巴士可省去起點接近段的零碎高低起伏，但 Grand Col Ferret 的主要爬升仍須自行完成。' },
    { type: '天候不佳撤退', detail: '若尚未越過 Grand Col Ferret 且天候惡化，應留在義大利側並利用 Val Ferret 巴士返回 Courmayeur；越過山口後才是瑞士側 La Fouly，兩側交通不能互相替代。' }
  ],
  8: [
    { type: '節省步行距離', detail: 'La Fouly 搭 TMR 12.272 至 Orsières，再轉 12.271 至 Champex-Lac，可直接略過本日徒步路段。' },
    { type: '節省爬升', detail: '巴士轉乘可免除 La Fouly 至 Champex-Lac 的步道爬升；這是完整替代方案，不是只縮短一小段。' },
    { type: '天候不佳撤退', detail: '本日可由 La Fouly 搭巴士至 Orsières，視班次轉往 Martigny 等交通樞紐；若已在步道中段，先回到可安全接近的道路或聚落再搭車。' }
  ],
  9: [
    { type: '節省步行距離', detail: 'TMR 12.230 可連接 Col de la Forclaz／Trient 與 Le Châtelard 一帶，但並非本日 Champex-Lac 至 Trient 全程的常態替代交通。' },
    { type: '節省爬升', detail: '此巴士可協助離開山谷或改接交通，不應預期它能直接替代 Bovine 路線的爬升。' },
    { type: '天候不佳撤退', detail: '抵達 Trient／Col de la Forclaz 後，可查 TMR 12.230 前往 Le Châtelard；2026 參考班次在 8/23 後可能轉為週末服務，行程日 8/27 不可假設有車，必須查 2027 班表。' }
  ],
  10: [
    { type: '節省步行距離', detail: 'Le Tour 的 Charamillon gondola／Autannes chairlift 可由 Le Tour 一側進出 Col de Balme 周邊；若維持 Trient 至 Montroc 原定方向，並非直接接續的完整替代方案。' },
    { type: '節省爬升', detail: '由 Le Tour 搭纜車上行可減少前往 Col de Balme 周邊的爬升，但需重新安排路線及起終點。' },
    { type: '天候不佳撤退', detail: 'Montroc 有 Mont-Blanc Express 火車，可作為離開山區、返回 Chamonix 的交通選項；若在高處遇惡劣天候，先依安全路線下降至車站或道路，不要依賴纜車運行。' }
  ],
  11: [
    { type: '節省步行距離', detail: 'Flégère 纜車下行至 Les Praz，可省去下山步行；再搭巴士或火車返回 Chamonix。' },
    { type: '節省爬升', detail: 'Planpraz／Le Brévent 纜車可用於另行安排高處路線或觀景，並非原定 Flégère 下行的同一條纜車線。' },
    { type: '天候不佳撤退', detail: '若在 Flégère 一帶需提早下山，先確認纜車是否運行；纜車停駛時依步道安全狀況下行至 Les Praz，再接巴士或火車。' }
  ],
  12: [
    { type: '節省步行距離', detail: 'Mont-Blanc Express 接駁至 Montroc，避免從 Chamonix 徒步走到 Tré-le-Champ；Flégère 纜車下至 Les Praz，省去整段下山步行。' },
    { type: '節省爬升', detail: '火車只負責山谷接駁，不會減少 Tré-le-Champ 至 Tête aux Vents、Lac Blanc 的主要爬升；這段約 972 m 爬升仍須自行完成（以路線資料為參考）。' },
    { type: '天候不佳撤退', detail: '若出發前天候不佳，取消高山路線；若途中惡化，依現場步道與指標評估由最近安全路徑下降。不可假設 Flégère 纜車在強風或惡劣天候下仍運行，並須預先確認火車、巴士末班時間。' }
  ],
  13: [
    { type: '節省步行距離', detail: '南針峰纜車往返觀景設施，並非 TMB 徒步路段的縮短方案。' },
    { type: '節省爬升', detail: '纜車直接抵達高海拔觀景區，無須徒步爬升；但需留意高海拔身體反應。' },
    { type: '天候不佳撤退', detail: '南針峰纜車受風況及能見度影響，天候不佳可能停駛。若已上山，依現場工作人員指示安排，不應把它當作任何時候都可用的撤退工具。' }
  ]
};

function useCaseHtml(day, compact = false) {
  const items = transportUseCases[day] || [];
  if (!items.length) return '';
  if (compact) return `<div class="usecase-summary">${items.map(x => `<span>${x.type}</span>`).join('')}</div>`;
  return `<div class="transport-use-cases"><h4>依用途判斷交通備案</h4>${items.map(x => `<section class="usecase"><strong>${x.type}</strong><p>${x.detail}</p></section>`).join('')}</div>`;
}

function transportHtml(day) {
  const info = transportForDay[day];
  if (!info) return '';
  return `<div class="day-transport"><strong>交通備案：${info.title}</strong><p>${info.items[0]}</p>${useCaseHtml(day, true)}</div>`;
}

fetch('tmb.json').then(r => r.json()).then(data => {
  days = data.filter(x => x.type !== 'preparation');
  renderPrep(data.filter(x => x.type === 'preparation'));
  render(days);
});

function renderPrep(items) {
  prepList.innerHTML = items.map(d => {
    const a = d.arrivalOptions;
    const arrival = a ? `<div class="prep-arrival"><h4>日內瓦機場直達 Chamonix</h4><p>13:15 抵達 GVA 後，搭乘機場直達定期巴士前往 Chamonix。參考車程約 1 小時 20 分鐘起、票價約 €20 起；2027/8/17 班次、票價及行李規定以訂票時公告為準。</p><p>巴士經法國 A40／阿爾維山谷，不經白朗峰隧道，因此隧道封閉不影響這段交通。</p><p class="prep-links"><a href="https://www.flixbus.com/" target="_blank" rel="noopener">FlixBus 訂票</a>　<a href="https://en.chamonix.com/plan-my-stay/usual-information-services/how-to-get-here" target="_blank" rel="noopener">Chamonix 官方交通資訊</a></p><h4>住宿與隔日準備</h4><p>8/17、8/18 連住 Chamonix。8/18 在市區購買相容的高山瓦斯罐與行動糧，並檢查裝備；8/19 早上搭紅色 1 號巴士前往 Les Houches，開始 Day 1。</p></div>` : '';
    const ordinary = !a ? `<p>${d.details}</p><p>${d.transport}</p>` : '';
    return `<article class="day prep-day"><div class="day-top"><span>出發與行前準備</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.title}</h3>${ordinary}${arrival}</article>`;
  }).join('');
}

function render(items) {
  list.innerHTML = items.map(d => `<button class="day" data-day="${d.day}"><div class="day-top"><span>DAY ${d.day}</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.route}</h3><p>${d.transport}</p><div class="metrics"><div><small>距離</small><b>${d.distance}</b></div><div><small>D+ 爬升</small><b>${d.ascent}</b></div><div><small>D− 下降</small><b>${d.descent}</b></div></div>${transportHtml(d.day)}<div class="camp">住宿／露營：${d.camp}</div></button>`).join('');
  document.querySelectorAll('.day[data-day]').forEach(b => b.onclick = () => openDay(+b.dataset.day));
}

function openDay(n) {
  const d = days.find(x => x.day === n);
  const t = transportForDay[n];
  const transportDetails = t ? `<h3>沿線交通備案</h3><h4>${t.title}</h4><ul>${t.items.map(x => `<li>${x}</li>`).join('')}</ul><p>${t.links.map(x => `<a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a>`).join('　｜　')}</p>` : '';
  content.innerHTML = `<p class="eyebrow">DAY ${d.day} · ${d.date} ${d.weekday}</p><h2>${d.route}</h2><div class="metrics"><div><small>距離</small><b>${d.distance}</b></div><div><small>D+ 爬升</small><b>${d.ascent}</b></div><div><small>D− 下降</small><b>${d.descent}</b></div></div><h3>健行路線</h3><p>${d.route}</p>${d.trail ? `<p><a href="${d.trail}" target="_blank" rel="noopener">開啟 AllTrails 路線</a></p>` : ''}<h3>交通與替代方案</h3><p>${d.transport}</p><p>${d.saved}</p>${transportDetails}${useCaseHtml(n)}<h3>營地與住宿</h3><p>${d.camp}</p>${d.campLinks?.length ? `<div class="camp-map-links"><strong>營地 Google Maps 位置</strong><ul>${d.campLinks.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${x.label}</a></li>`).join('')}</ul></div>` : (d.campUrl ? `<p><a href="${d.campUrl}" target="_blank" rel="noopener">Google Maps 位置</a></p>` : '')}<h3>餐飲與補給</h3><p>${d.food}</p>${d.foodUrl ? `<p><a href="${d.foodUrl}" target="_blank" rel="noopener">營地官方訂位／資訊</a></p>` : ''}<h3>設施與注意事項</h3><p>${d.facilities}</p><p class="notice">資料註記：內容依你提供的行程表及交通備忘整理；2026 班次與票價僅作參考，2027 班次、價格、營業日期及露營規範仍須出發前核實。</p>`;
  modal.classList.add('open');
}

document.getElementById('close').onclick = () => modal.classList.remove('open');
modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };
document.getElementById('search').oninput = e => {
  const q = e.target.value.toLowerCase();
  render(days.filter(d => (d.route + d.camp + d.transport + d.date + (transportForDay[d.day]?.title || '') + (transportForDay[d.day]?.items.join(' ') || '') + (transportUseCases[d.day]?.map(x => x.type + x.detail).join(' ') || '')).toLowerCase().includes(q)));
};

const transportOptions = [
  ['Les Houches','Bellevue 纜車至 Col de Voza','2026/6/6–9/13；單程 €18.90','Day 1'],
  ['Saint-Gervais','Tramway du Mont-Blanc 至 Col de Voza','2026/6/13–9/27；Le Fayet 出發單程 €22.70（2026–27 冬季 €23.20）','Day 1'],
  ['Les Contamines','免費接駁車至 Notre-Dame de la Gorge','2026/6/27–8/30','Day 2'],
  ['Les Chapieux','接駁車至 La Ville des Glaciers；巴士至 Bourg-Saint-Maurice','2026/6/13–9/13；接駁車來回 €5，巴士單程 €8','Day 2、3'],
  ['Courmayeur','Arriva 免費巴士至 La Visaille（Val Veny）、Lavachey、Arnouvaz（Val Ferret）','2026/6/11–9/27；2026 夏季由市鎮支付','Day 3、4、5、6'],
  ['Courmayeur','Dolonne gondola 至 Plan Chécrouit','2026/6/27–8/30；2026 夏季只有 Dolonne 線運行','Day 4、5'],
  ['Courmayeur','經 Mont Blanc Tunnel 前往 Chamonix 的巴士','需預約；2026 參考單程 €15。隧道封閉期間無此服務','Day 4、5'],
  ['La Fouly','TMR 巴士 12.272 至 Orsières','全年服務','Day 7、8'],
  ['Champex-Lac','TMR 巴士 12.271 至 Orsières；La Breya 吊椅纜車','巴士全年；吊椅纜車 2026/6/13–9/21','Day 8、9'],
  ['Col de la Forclaz','TMR 巴士 12.230 經 Trient 至 Le Châtelard','2026/6/29–8/23 每日；6 月及 9 月週末行駛','Day 9、10'],
  ['Le Tour','Charamillon gondola 與 Autannes chairlift 至 Col de Balme 區域','2026/6/20–9/20','Day 10'],
  ['Tré-le-Champ','Montroc 火車；Le Tour 的 2 號巴士至 Chamonix','火車全年；巴士約每 30 分鐘','Day 10、11、12'],
  ['La Flégère','纜車下行至 Les Praz','2026/6/20–9/13','Day 11、12'],
  ['Le Brévent／Planpraz','山頂纜車至 Planpraz；Planpraz gondola 下行至 Chamonix','2026/6/13–9/13','Day 11、12'],
  ['Les Houches','1 號巴士及火車前往 Chamonix','全年服務','Day 11、12']
];
document.getElementById('transport-list').innerHTML = transportOptions.map(x => `<article class="transport-item"><div class="meta">${x[3]}</div><h3>${x[0]}</h3><p>${x[1]}</p><p>${x[2]}</p></article>`).join('');
