let days = [];
let siteConfig = {};
const list = document.getElementById('day-list');
const prepList = document.getElementById('prep-list');
const modal = document.getElementById('modal');
const content = document.getElementById('content');
const transportForDay = () => siteConfig.transportForDay || {};
const transportUseCases = () => siteConfig.transportUseCases || {};

function useCaseHtml(day, compact = false) {
  const items = transportUseCases()[day] || [];
  if (!items.length) return '';
  if (compact) return `<div class="usecase-summary">${items.map(x => `<span>${x.type}</span>`).join('')}</div>`;
  return `<div class="transport-use-cases"><h4>依用途判斷交通備案</h4>${items.map(x => `<section class="usecase"><strong>${x.type}</strong><p>${x.detail}</p></section>`).join('')}</div>`;
}

function transportHtml(day) {
  const info = transportForDay()[day];
  if (!info) return '';
  return `<div class="day-transport"><strong>交通備案：${info.title}</strong><p>${info.items[0]}</p>${useCaseHtml(day, true)}</div>`;
}

fetch('tmb.json').then(r => {
  if (!r.ok) throw new Error(`無法載入 tmb.json（${r.status}）`);
  return r.json();
}).then(data => {
  const config = data.find(x => x.type === 'siteConfig') || {};
  siteConfig = config;
  days = data.filter(x => x.type !== 'preparation' && x.type !== 'siteConfig');
  renderPrep(data.filter(x => x.type === 'preparation'));
  render(days);
  renderTransportOptions();
}).catch(err => {
  console.error(err);
  list.innerHTML = '<p class="notice">行程資料載入失敗，請重新整理頁面。</p>';
});

function renderPrep(items) {
  prepList.innerHTML = items.map(d => {
    const a = d.arrivalOptions;
    const arrival = a ? `<div class="prep-arrival"><h4>${a.heading}</h4><p>${a.intro}</p><p>${a.tunnel}</p><p class="prep-links">${(a.links || []).map(x => `<a href="${x.url}" target="_blank" rel="noopener">${x.label}</a>`).join('　')}</p><h4>${a.stayHeading}</h4><p>${a.stay}</p></div>` : '';
    const ordinary = !a ? `<p>${d.details || ''}</p><p>${d.transport || ''}</p>` : '';
    return `<article class="day prep-day"><div class="day-top"><span>出發與行前準備</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.title}</h3>${ordinary}${arrival}</article>`;
  }).join('');
}

function render(items) {
  list.innerHTML = items.map(d => `<button class="day" data-day="${d.day}"><div class="day-top"><span>DAY ${d.day}</span><span>${d.date} · ${d.weekday}</span></div><h3>${d.route}</h3><p>${d.transport}</p><div class="metrics"><div><small>距離</small><b>${d.distance}</b></div><div><small>D+ 爬升</small><b>${d.ascent}</b></div><div><small>D− 下降</small><b>${d.descent}</b></div></div>${transportHtml(d.day)}<div class="camp">住宿／露營：${d.camp}</div></button>`).join('');
  document.querySelectorAll('.day[data-day]').forEach(b => b.onclick = () => openDay(+b.dataset.day));
}

function openDay(n) {
  const d = days.find(x => x.day === n);
  if (!d) return;
  const t = transportForDay()[n];
  const transportDetails = t ? `<h3>沿線交通備案</h3><h4>${t.title}</h4><ul>${t.items.map(x => `<li>${x}</li>`).join('')}</ul><p>${(t.links || []).map(x => `<a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a>`).join('　｜　')}</p>` : '';
  content.innerHTML = `<p class="eyebrow">DAY ${d.day} · ${d.date} ${d.weekday}</p><h2>${d.route}</h2><div class="metrics"><div><small>距離</small><b>${d.distance}</b></div><div><small>D+ 爬升</small><b>${d.ascent}</b></div><div><small>D− 下降</small><b>${d.descent}</b></div></div><h3>健行路線</h3><p>${d.route}</p>${d.trail ? `<p><a href="${d.trail}" target="_blank" rel="noopener">開啟 AllTrails 路線</a></p>` : ''}<h3>交通與替代方案</h3><p>${d.transport}</p><p>${d.saved}</p>${transportDetails}${useCaseHtml(n)}<h3>營地與住宿</h3><p>${d.camp}</p>${d.campLinks?.length ? `<div class="camp-map-links"><strong>營地 Google Maps 位置</strong><ul>${d.campLinks.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${x.label}</a></li>`).join('')}</ul></div>` : (d.campUrl ? `<p><a href="${d.campUrl}" target="_blank" rel="noopener">Google Maps 位置</a></p>` : '')}<h3>餐飲與補給</h3><p>${d.food}</p>${d.foodUrl ? `<p><a href="${d.foodUrl}" target="_blank" rel="noopener">營地官方訂位／資訊</a></p>` : ''}<h3>設施與注意事項</h3><p>${d.facilities}</p><p class="notice">資料註記：內容依你提供的行程表及交通備忘整理；2026 班次與票價僅作參考，2027 班次、價格、營業日期及露營規範仍須出發前核實。</p>`;
  modal.classList.add('open');
}

function renderTransportOptions() {
  const target = document.getElementById('transport-list');
  if (!target) return;
  const options = siteConfig.transportOptions || [];
  target.innerHTML = options.map(x => `<article class="transport-item"><div class="meta">${x[3]}</div><h3>${x[0]}</h3><p>${x[1]}</p><p>${x[2]}</p></article>`).join('');
}

document.getElementById('close').onclick = () => modal.classList.remove('open');
modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };
document.getElementById('search').oninput = e => {
  const q = e.target.value.toLowerCase();
  const tf = transportForDay();
  const uc = transportUseCases();
  render(days.filter(d => (d.route + d.camp + d.transport + d.date + (tf[d.day]?.title || '') + (tf[d.day]?.items.join(' ') || '') + (uc[d.day]?.map(x => x.type + x.detail).join(' ') || '')).toLowerCase().includes(q)));
};
