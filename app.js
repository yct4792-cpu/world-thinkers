{
const NOW = 2026;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;

// ===== 语言 =====
let LANG = 'zh'; try { LANG = localStorage.getItem('wt-lang') || 'zh'; } catch (e) {}
if (!['zh', 'bi', 'en'].includes(LANG)) LANG = 'zh';
const EN = LANG === 'en', BI = LANG === 'bi';
const tt = (zh, en) => EN && en ? en : zh;                                                     // 纯文本
const th = (zh, en) => BI && en ? `${esc(zh)}<span class="en">${esc(en)}</span>` : esc(tt(zh, en)); // 段落：双语时英文另起一行
const tl = (zh, en) => BI && en ? `${esc(zh)} <small class="en1">${esc(en)}</small>` : esc(tt(zh, en)); // 行内
document.documentElement.lang = EN ? 'en' : 'zh-CN';
if (EN) document.title = 'World Thinkers';
for (const el of document.querySelectorAll('[data-en]')) {
  const en = el.dataset.en;
  if (EN) { el.textContent = en; continue; }
  if (!BI) continue;
  const inline = !!el.closest('#tabs,th,.seg,.chips,button');
  const sp = document.createElement(inline ? 'small' : 'span');
  sp.className = inline ? 'en1' : 'en'; if (el.closest('#tabs')) sp.style.display = 'block';
  sp.textContent = en; el.appendChild(sp);
}
for (const b of document.querySelectorAll('#langBox button')) {
  b.setAttribute('aria-pressed', b.dataset.lang === LANG);
  b.onclick = () => { try { localStorage.setItem('wt-lang', b.dataset.lang); } catch (e) {} location.reload(); };
}
for (const [id, zh, en] of [['pq', '搜索姓名、思想、著作', 'Search names, ideas, works'], ['eq', '搜索大事', 'Search events']]) if ($(id)) $(id).placeholder = tt(zh, en);

// ===== 分类 =====
const FIELDS = [
 ['phil','哲学','Philosophy','#283593','追问存在、知识、道德与人生意义','Existence, knowledge, ethics and meaning'],
 ['rel','宗教','Religion','#795548','创立或革新宗教与信仰传统','Founding or renewing faiths'],
 ['pol','政治与法律','Politics & law','#c62828','国家、权利、法律与革命的思想','The state, rights, law and revolution'],
 ['econ','经济与社会','Economics & society','#ef6c00','财富、市场、社会结构与人类学','Wealth, markets, society and anthropology'],
 ['math','数学','Mathematics','#00838f','数、形、证明与算法','Number, shape, proof and algorithms'],
 ['phys','物理与天文','Physics & astronomy','#1565c0','力、光、电、原子与宇宙','Force, light, electricity, atoms and the cosmos'],
 ['chem','化学','Chemistry','#4527a0','物质的组成与变化','What matter is made of and how it changes'],
 ['bio','生物与地球','Life & earth sciences','#2e7d32','生命、进化、遗传、农业与地球科学','Life, evolution, heredity, farming and the Earth'],
 ['med','医学','Medicine','#ec407a','疾病、治疗、防疫与公共卫生','Disease, cure, vaccines and public health'],
 ['tech','发明与工程','Invention & engineering','#9e7700','改变生产与生活的发明','Inventions that changed work and life'],
 ['comp','计算与信息','Computing','#263238','计算机、程序、信息与互联网','Computers, programs, information and the Web'],
 ['psy','心理学','Psychology','#8e24aa','心智、行为与潜意识','Mind, behaviour and the unconscious'],
 ['lit','语言与文学','Language & literature','#ad1457','诗歌、小说、戏剧、语言与文字','Poetry, fiction, drama, language and writing'],
 ['art','艺术与音乐','Art & music','#6d8b00','绘画、雕塑、建筑、书法与音乐','Painting, sculpture, architecture, calligraphy, music'],
 ['hist','历史与地理','History & geography','#607d8b','史学、游记、航海与地图','History, travel, navigation and maps']
].map(([id, n, ne, c, d, de]) => ({id, n, ne, c, d, de}));
const REGIONS = [
 ['cn','中国','China','#c62828','黄河、长江流域的文明，诸子百家、四大发明与宋明理学','Hundred Schools, the Four Great Inventions, Neo-Confucianism'],
 ['jk','日本与朝鲜半岛','Japan & Korea','#ad1457','吸收汉字、儒学与佛教，又发展出自己的文字与学问','Took in Chinese script, Confucianism and Buddhism, then built their own'],
 ['sa','南亚','South Asia','#ef6c00','印度次大陆：佛教、耆那教、零与十进制、近代独立运动','Buddhism, Jainism, zero and decimals, independence'],
 ['me','中东、北非与中亚','Middle East, N. Africa & Central Asia','#9e7700','两河、埃及、波斯与伊斯兰世界：一神教、代数、亚历山大城科学','Monotheism, algebra, Alexandrian science, the Islamic world'],
 ['eu','欧洲','Europe','#1565c0','希腊罗马、文艺复兴、科学革命、启蒙与工业革命','Greece and Rome, Renaissance, Scientific Revolution, Enlightenment'],
 ['na','北美','North America','#283593','美国独立、实用主义、民权运动与现代科技','Independence, pragmatism, civil rights, modern tech'],
 ['la','拉丁美洲','Latin America','#2e7d32','阿兹特克诗人、殖民时代的史家、独立运动与魔幻现实主义','Aztec poets, colonial historians, independence, magical realism'],
 ['af','撒哈拉以南非洲','Sub-Saharan Africa','#6d4c41','廷巴克图学者、废奴作家、民族独立与当代文学','Timbuktu scholars, abolitionists, independence, modern literature'],
 ['oc','大洋洲','Oceania','#00838f','新西兰与澳大利亚','New Zealand and Australia']
].map(([id, n, ne, c, d, de]) => ({id, n, ne, c, d, de}));
const ERAS = [
 ['axial','上古与轴心时代','Antiquity & Axial Age',-3000,-200,'#a0522d','前200年以前：诸子百家、佛陀、古希腊哲人，几大文明同时奠定思想根基。','Before 200 BC: the Hundred Schools, the Buddha and the Greek philosophers laid the foundations.'],
 ['classical','古典晚期','Late Antiquity',-200,600,'#b7791f','前200—600年：汉代与罗马，佛教东传、基督教兴起，张衡、托勒密、阿耶波多。','200 BC–600: Han and Rome, Buddhism moves east, Christianity rises.'],
 ['medieval','中古','Middle Ages',600,1400,'#2f7d6d','600—1400年：唐宋文化、伊斯兰黄金时代、欧洲大学与经院哲学。','600–1400: Tang and Song, the Islamic Golden Age, Europe\u2019s universities.'],
 ['renais','文艺复兴与科学革命','Renaissance & Scientific Revolution',1400,1700,'#2b6cb0','1400—1700年：印刷术、大航海、宗教改革，从哥白尼到牛顿。','1400–1700: printing, voyages, the Reformation, Copernicus to Newton.'],
 ['enlight','启蒙与革命','Enlightenment & Revolution',1700,1830,'#6b46c1','1700—1830年：理性、人权与三权分立，美法革命，蒸汽机与化学革命。','1700–1830: reason, rights, revolutions, steam and modern chemistry.'],
 ['modern','工业与现代','Industrial & Modern',1830,1945,'#c53030','1830—1945年：进化论、马克思主义、电力、相对论与量子力学，东方的变法与革命。','1830–1945: evolution, Marxism, electricity, relativity, quanta, reform in Asia.'],
 ['contemp','当代','Contemporary',1945,2100,'#2d3748','1945年至今：DNA、计算机、互联网、民权与环境运动。','1945–today: DNA, computers, the Internet, civil rights, ecology.']
].map(([id, n, ne, s, e, c, d, de]) => ({id, n, ne, s, e, c, d, de}));
const FM = Object.fromEntries(FIELDS.map(x => [x.id, x]));
const RM = Object.fromEntries(REGIONS.map(x => [x.id, x]));
const EM = Object.fromEntries(ERAS.map(x => [x.id, x]));
const nm = x => tt(x.n, x.ne), nmh = x => tl(x.n, x.ne);
const RELT = {inf: ['思想影响', 'Influence', '#8a90a6'], teacher: ['师生', 'Teacher', '#1565c0'], collab: ['合作', 'Colleague', '#2e7d32'], rival: ['论敌/对手', 'Rival', '#c62828'], family: ['亲属', 'Family', '#8e24aa'], friend: ['朋友', 'Friend', '#ef6c00']};

// ===== 人物 =====
const PXD = window.PX || {};
const P = PEOPLE.map((p, i) => ({...p, i, x: PXD[p.id] || null}));
const PM = Object.fromEntries(P.map(p => [p.id, p]));
const fl = p => p.s + Math.min(35, Math.max(0, ((p.e ?? NOW) - p.s) * 0.6));
for (const p of P) { const f = fl(p); p.era = (ERAS.find(e => f >= e.s && f < e.e) || ERAS[ERAS.length - 1]).id; p.out = []; p.ties = []; }
for (const p of P) for (const x of p.inf) if (PM[x]) PM[x].out.push(p.id);
// 人际关系：合并双方记录，去重
const TIES = new Map();
for (const p of P) for (const [o, t] of (p.x?.rel || [])) { if (!PM[o] || o === p.id) continue;
  const key = t === 'teacher' ? `${o}>${p.id}` : [o, p.id].sort().join('~') + t;
  if (!TIES.has(key)) TIES.set(key, t === 'teacher' ? {a: o, b: p.id, t} : {a: o, b: p.id, t}); }
for (const r of TIES.values()) { PM[r.a].ties.push({o: r.b, t: r.t, dir: 'out'}); PM[r.b].ties.push({o: r.a, t: r.t, dir: 'in'}); }
const col = p => FM[p.f[0]].c;
const pn = p => tt(p.n, p.x?.en?.n);
const pnh = p => tl(p.n, p.x?.en?.n);
const fy = (y, ap) => y == null ? tt('今', 'now') : EN ? (ap ? 'c. ' : '') + (y < 0 ? -y + ' BC' : String(y)) : (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
const life = p => p.e == null ? (EN ? `b. ${fy(p.s, p.ap)}` : `${fy(p.s, p.ap)}年生`) : `${fy(p.s, p.ap)}—${fy(p.e, p.ap && p.e < 0).replace(/^约|^c\. /, '')}`;
const age = p => { const t = p.e ?? NOW; return t - p.s - (p.s < 0 && t > 0 ? 1 : 0); };
const ageTxt = p => p.e == null ? tt(`${age(p)}岁（在世）`, `${age(p)} (living)`) : (p.ap ? tt('约', 'c. ') : '') + age(p) + (EN ? '' : '岁');
const fnames = p => p.f.map(f => nm(FM[f])).join(tt('、', ', '));
const ptag = p => tt(p.tag, p.x?.en?.tag);
const IEN = window.IDEAS_EN || {};
const IDEA = IDEAS.map(([id, n, s, e, where, d, key, ps, imp], i) => ({id, n, s, e, where, d, key, ps: ps.filter(x => PM[x]), imp, i, en: IEN[id] || {}}));
const IM = Object.fromEntries(IDEA.map(x => [x.id, x]));
const ideaCol = x => EM[(ERAS.find(e => x.s >= e.s && x.s < e.e) || ERAS[0]).id].c;
const pIdeas = id => IDEA.filter(x => x.ps.includes(id));
const EDGES = P.reduce((n, p) => n + p.inf.filter(x => PM[x]).length, 0);
const famous = (a, b) => b.out.length - a.out.length || a.s - b.s;
// 大事
const ECATS = [['思想','Ideas','#283593'],['宗教','Religion','#795548'],['政治','Politics','#c62828'],['科学','Science','#1565c0'],['发明','Invention','#9e7700'],['医学','Medicine','#ec407a'],['探险','Exploration','#00838f'],['文艺','Arts','#ad1457']].map(([n, ne, c]) => ({n, ne, c}));
const ECM = Object.fromEntries(ECATS.map(c => [c.n, c]));
const EV = (window.EVENTS || []).map((e, i) => ({...e, i, ps: (e.ps || []).filter(x => PM[x])}));
const EVM = Object.fromEntries(EV.map(e => [e.id, e]));
const evEra = e => (ERAS.find(x => e.y >= x.s && e.y < x.e) || ERAS[0]).id;
const evYear = e => e.y2 && e.y2 !== e.y ? `${fy(e.y, e.ap)}—${fy(e.y2)}` : fy(e.y, e.ap);
const pEvents = id => EV.filter(e => e.ps.includes(id));
const VID = window.VIDEOS || [];
const vFor = k => VID.filter(v => v.for === k);

// 链接
const wikiUrl = (t, l) => `https://${l}.wikipedia.org/wiki/${enc(String(t).replace(/ /g, '_'))}`;
const baike = q => 'https://baike.baidu.com/item/' + enc(q.replace(/[（(].*?[)）]/g, '').trim());
const brit = q => 'https://www.britannica.com/search?query=' + enc(q);
const sep = q => 'https://plato.stanford.edu/search/searcher.py?query=' + enc(q);
const bing = q => 'https://www.bing.com/search?q=' + enc(q);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

// ===== 能否连外网（claude.ai 预览中不能） =====
let netP = null;
const netOK = () => netP || (netP = Promise.race([
  fetch('https://en.wikipedia.org/api/rest_v1/page/summary/Earth').then(r => r.ok).catch(() => false),
  new Promise(r => setTimeout(() => r(false), 6000))]));
const jget = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });

// ===== 主题 =====
let netChart = null, mapChart = null, egoChart = null, mEgoChart = null;
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? tt('浅色', 'Light') : tt('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('wt-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
let dark0 = false; try { dark0 = localStorage.getItem('wt-theme') === 'dark'; } catch (e) {}
setTheme(dark0);
$('themeBtn').onclick = () => { setTheme(!document.documentElement.classList.contains('dark')); if (netChart) drawNet(true); if (mapChart) drawMap(); if (egoChart) drawEgo($('egoSel').value); };
const isDark = () => document.documentElement.classList.contains('dark');

// ===== 标签 =====
const VIEWS = ['overview','timeline','people','events','fields','regions','influence','map','ideas','media','charts','sources'];
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) b.setAttribute('aria-selected', b.dataset.v === v);
  const tb = [...$('tabs').children].find(b => b.dataset.v === v); if (tb) tb.scrollIntoView({block: 'nearest', inline: 'nearest'});
  if (v === 'timeline') drawTL();
  if (v === 'influence') { drawNet(); drawEgo($('egoSel').value); }
  if (v === 'map') drawMap();
  if (v === 'media') drawVids();
};
const go = v => { if (location.hash.slice(1) === v) show(v); else location.hash = v; window.scrollTo({top: 0}); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

const pChip = id => { const p = PM[id]; return p ? `<button type="button" class="chip dot" style="--c:${col(p)}" data-p="${p.id}">${pnh(p)}</button>` : ''; };
const pCard = p => `<button type="button" class="pcard" style="--c:${col(p)}" data-p="${p.id}"><div class="pn">${esc(pn(p))}<small>${esc(life(p))}</small></div>${BI && p.x?.en?.n ? `<div class="small">${esc(p.x.en.n)}</div>` : ''}<div class="pt">${esc(ptag(p))} · ${esc(nm(RM[p.r]))}</div><div class="pd">${esc(tt(p.idea, p.x?.en?.idea))}</div></button>`;
const evCard = e => { const c = ECM[e.c] || ECATS[0];
  return `<button type="button" class="ev" style="--c:${c.c}" data-e="${e.id}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(nm(c))}</span>${EN ? '' : `<span class="tag">${esc(e.place || '')}</span>`}</div><div class="tt">${tl(e.t, e.te)}</div><div class="ds">${esc(tt(e.d, e.de))}</div></button>`; };

// ===== 总览 =====
$('river').innerHTML = ERAS.map(e => { const n = P.filter(p => p.era === e.id).length;
  return `<button type="button" data-era="${e.id}" style="background:${e.c};flex:${Math.sqrt(n).toFixed(2)} 1 0"><b>${esc(nm(e))}</b><em>${n}</em><i>${e.s < -1000 ? tt('前200年以前', 'before 200 BC') : fy(e.s) + (e.e > 2050 ? tt('年至今', '–today') : '—' + fy(e.e))}</i></button>`; }).join('');
$('stats').innerHTML = [[P.length, '位人物', 'people'], [EV.length, '件大事与故事', 'events & stories'], [IDEA.length, '个思想史专题', 'idea topics'], [EDGES + TIES.size, '条人物关系', 'links between people'], [VID.length, '个讲解视频', 'videos']]
  .map(([a, b, c]) => `<div class="stat"><b>${a}</b><span>${tl(b, c)}</span></div>`).join('');
$('eraCards').innerHTML = ERAS.map(e => { const ps = P.filter(p => p.era === e.id);
  const top = ps.slice().sort(famous).slice(0, 10).sort((a, b) => a.s - b.s);
  return `<div class="gcard" style="--c:${e.c}"><h4>${nmh(e)}</h4><div class="small">${ps.length} ${tt('位人物', 'people')}</div><p>${th(e.d, e.de)}</p><div class="chips">${top.map(p => pChip(p.id)).join('')}<button type="button" class="chip" data-era="${e.id}">${tt('全部', 'All')} ${ps.length} ›</button></div></div>`; }).join('');
const iTitle = x => tl(x.n, x.en.n);
const iCard = x => `<button type="button" class="icard" style="--c:${ideaCol(x)}" data-i="${x.id}"><h4>${iTitle(x)}</h4><div class="small">${esc(fy(x.s))}—${x.e >= NOW ? tt('今', 'today') : esc(fy(x.e))} · ${esc(tt(x.where, x.en.where))}</div><p>${esc(tt(x.d, x.en.d))}</p></button>`;
$('ideaPick').innerHTML = ['axial','islamgold','scirev','enlightenment','evolution','modernphys','computing','germ'].map(id => iCard(IM[id])).join('');
$('evPick').innerHTML = `<div class="pgrid">${['socrates_death','cailun_paper','house_of_wisdom','gutenberg_bible','galileo_trial','origin_of_species','einstein_annus_mirabilis','penicillin','dna_double_helix','www'].map(id => EVM[id]).filter(Boolean).concat(EV.filter((e, k) => k % 37 === 5)).slice(0, 8).map(evCard).join('')}</div>`;

// ===== 时间轴 =====
const SEG = [[-1850, -800, .22], [-800, 1400, 1.6], [1400, NOW + 30, 3.6]];
const X = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
const TLW = X(NOW + 30) + 20;
$('tlField').innerHTML = `<option value="">${tt('全部领域', 'All fields')}</option>` + FIELDS.map(f => `<option value="${f.id}">${esc(nm(f))}</option>`).join('');
$('tlRegion').innerHTML = `<option value="">${tt('全部地区', 'All regions')}</option>` + REGIONS.map(r => `<option value="${r.id}">${esc(nm(r))}</option>`).join('');
$('tlLegend').innerHTML = FIELDS.map(f => `<span style="--c:${f.c}">${esc(nm(f))}</span>`).join('') + `<span style="--c:transparent">${tt('右端虚线：在世', 'Dashed end: living')}</span>`;
$('tlJump').innerHTML = ERAS.map(e => `<button type="button" class="chip dot" style="--c:${e.c}" data-tj="${Math.max(e.s, -1850)}">${esc(nm(e))}</button>`).join('');
let tlKey = null;
const drawTL = () => {
  const f = $('tlField').value, r = $('tlRegion').value, key = f + '|' + r;
  if (key === tlKey) return; tlKey = key;
  const list = P.filter(p => (!f || p.f.includes(f)) && (!r || p.r === r)).sort((a, b) => a.s - b.s);
  $('tlCount').textContent = tt(`共 ${list.length} 位`, `${list.length} people`);
  const ends = []; let h = '';
  const RH = 26, TOP = 50;
  const ticks = [-1800, -1500, -1000, -800, -600, -400, -200, 1, 200, 400, 600, 800, 1000, 1200, 1400, 1500, 1600, 1700, 1800, 1900, 2000];
  for (const e of ERAS) { const a = X(Math.max(e.s, -1850)), b = X(Math.min(e.e, NOW + 30));
    h += `<div class="band" style="left:${a}px;width:${b - a}px;background:${e.c}"></div><div class="bandl" style="left:${a}px">${esc(nm(e))}</div>`; }
  for (const t of ticks) h += `<div class="grid" style="left:${X(t)}px"></div>`;
  for (const p of list) {
    const label = pn(p), x0 = X(p.s), lw = Math.max(4, X(p.e ?? NOW) - x0), w = Math.max(lw, label.length * (EN ? 7.2 : 13.5) + 14);
    let L = ends.findIndex(v => v <= x0 - 4); if (L < 0) { L = ends.length; ends.push(0); } ends[L] = x0 + w;
    const c = col(p), pct = (lw / w * 100).toFixed(1);
    h += `<button type="button" class="bar${p.e == null ? ' live' : ''}" data-p="${p.id}" style="left:${x0.toFixed(1)}px;top:${TOP + L * RH}px;width:${w.toFixed(1)}px;background:linear-gradient(90deg,${c} ${pct}%,${c}99 ${pct}%)" aria-label="${esc(label + ' ' + life(p))}">${esc(label)}</button>`;
  }
  h += `<div class="now" style="left:${X(NOW)}px"></div>`;
  const H = TOP + ends.length * RH + 12;
  const ax = `<div class="axis" style="width:${TLW}px">${ticks.map(t => `<span style="left:${X(t)}px">${esc(fy(t))}</span>`).join('')}</div>`;
  $('tl').style.width = TLW + 'px'; $('tl').style.height = H + 'px';
  $('tl').innerHTML = ax + h;
  if (!$('tlBox').dataset.init) { $('tlBox').dataset.init = 1; $('tlBox').scrollLeft = X(-600) - 10; }
};
$('tlField').addEventListener('input', drawTL); $('tlRegion').addEventListener('input', drawTL);
$('tlJump').onclick = e => { const b = e.target.closest('[data-tj]'); if (!b) return; const x = X(+b.dataset.tj);
  let top = 1e9; for (const el of $('tl').querySelectorAll('.bar')) { const l = parseFloat(el.style.left); if (l >= x && l < x + 900) top = Math.min(top, parseFloat(el.style.top)); }
  $('tlBox').scrollTo({left: x - 8, top: top < 1e9 ? top - 40 : 0, behavior: 'smooth'}); };

// ===== 人物 =====
$('pf').innerHTML = `<option value="">${tt('全部领域', 'All fields')}</option>` + FIELDS.map(f => `<option value="${f.id}">${esc(nm(f))}</option>`).join('');
$('pr').innerHTML = `<option value="">${tt('全部地区', 'All regions')}</option>` + REGIONS.map(r => `<option value="${r.id}">${esc(nm(r))}</option>`).join('');
$('pe').innerHTML = `<option value="">${tt('全部时代', 'All eras')}</option>` + ERAS.map(e => `<option value="${e.id}">${esc(nm(e))}</option>`).join('');
$('ps').innerHTML = [['t', '按时间', 'By time'], ['i', '影响后人最多', 'Most influential'], ['g', '按寿命', 'By lifespan']].map(([v, a, b]) => `<option value="${v}">${esc(tt(a, b))}</option>`).join('');
const pText = p => [p.n, p.o, p.tag, p.idea, p.works.join(' '), p.imp, p.home, p.x?.st, ...(p.x ? [p.x.en.n, p.x.en.tag, p.x.en.idea, p.x.en.imp, p.x.en.works.join(' '), (p.x.tm || []).flat().join(' ')] : [])].join(' ').toLowerCase();
const drawPeople = () => {
  const q = $('pq').value.trim().toLowerCase(), f = $('pf').value, r = $('pr').value, er = $('pe').value, so = $('ps').value;
  let list = P.filter(p => (!f || p.f.includes(f)) && (!r || p.r === r) && (!er || p.era === er) && (!q || pText(p).includes(q)));
  $('pcount').textContent = tt(`共 ${list.length} 位`, `${list.length} people`);
  if (so !== 't') {
    list = so === 'i' ? list.slice().sort(famous) : list.filter(p => !p.ap).sort((a, b) => age(b) - age(a));
    $('pList').innerHTML = `<div class="rlist">${list.map(p => `<button type="button" class="row" style="--c:${col(p)}" data-p="${p.id}"><span><span class="t">${pnh(p)}</span><span class="s">${esc(ptag(p))} · ${esc(nm(RM[p.r]))}</span></span><span class="y">${esc(life(p))}<br>${so === 'i' ? tt(`启发后人 ${p.out.length} 位`, `inspired ${p.out.length}`) : esc(ageTxt(p))}</span></button>`).join('')}</div>`;
    return;
  }
  $('pList').innerHTML = ERAS.map(e => { const ps = list.filter(p => p.era === e.id); return ps.length ? `<div class="ghead" style="--c:${e.c}">${nmh(e)}<span class="small">${ps.length}</span></div><div class="pgrid">${ps.map(pCard).join('')}</div>` : ''; }).join('') || `<p class="small">${tt('没有找到匹配的人物。', 'No match.')}</p>`;
};
for (const id of ['pq', 'pf', 'pr', 'pe', 'ps']) $(id).addEventListener('input', drawPeople);
drawPeople();
const filterPeople = (k, v) => { $('pq').value = ''; for (const id of ['pf', 'pr', 'pe']) $(id).value = ''; $(k).value = v; $('ps').value = 't'; drawPeople(); go('people'); };

// ===== 大事 =====
let ecat = '';
$('eEra').innerHTML = `<option value="">${tt('全部时代', 'All eras')}</option>` + ERAS.map(e => `<option value="${e.id}">${esc(nm(e))}</option>`).join('');
const drawCats = () => { $('ecats').innerHTML = [{n: '', ne: ''}, ...ECATS].map(c => `<button type="button" class="chip${c.n === ecat ? ' sel' : ''}${c.c ? ' dot' : ''}" style="--c:${c.c || ''}" data-ec="${c.n}" aria-pressed="${c.n === ecat}">${c.n ? esc(nm(c)) : tt('全部类别', 'All')}</button>`).join(''); };
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), er = $('eEra').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!er || evEra(e) === er) && (!q || [e.t, e.te, e.d, e.de, e.place].join(' ').toLowerCase().includes(q)));
  $('ecount').textContent = tt(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = ERAS.map(x => { const es = list.filter(e => evEra(e) === x.id); return es.length ? `<div class="ghead" style="--c:${x.c}">${nmh(x)}<span class="small">${es.length}</span></div>${es.map(evCard).join('')}` : ''; }).join('') || `<p class="small">${tt('没有找到匹配的大事。', 'No match.')}</p>`;
};
$('ecats').onclick = e => { const b = e.target.closest('[data-ec]'); if (!b) return; ecat = b.dataset.ec; drawCats(); drawEvents(); };
$('eq').addEventListener('input', drawEvents); $('eEra').addEventListener('input', drawEvents);
drawCats(); drawEvents();

// ===== 领域 / 地区 =====
const eraMini = ps => `<div style="display:flex;height:10px;border-radius:4px;overflow:hidden;margin-top:8px;background:var(--bg2)">${ERAS.map(e => { const n = ps.filter(p => p.era === e.id).length; return n ? `<span title="${esc(nm(e))} ${n}" style="flex:${n} 1 0;background:${e.c}"></span>` : ''; }).join('')}</div>`;
$('fieldCards').innerHTML = FIELDS.map(f => { const ps = P.filter(p => p.f.includes(f.id)).sort((a, b) => a.s - b.s);
  return `<div class="gcard" style="--c:${f.c}"><h4>${nmh(f)}</h4><div class="small">${ps.length} · ${esc(tt(f.d, f.de))}</div>${eraMini(ps)}<div class="chips">${ps.map(p => pChip(p.id)).join('')}</div><div class="nav2"><button type="button" data-ff="${f.id}">${tt('在人物页查看', 'Open in People')}</button></div></div>`; }).join('');
$('regionCards').innerHTML = REGIONS.map(r => { const ps = P.filter(p => p.r === r.id).sort((a, b) => a.s - b.s);
  return `<div class="gcard" style="--c:${r.c}"><h4>${nmh(r)}</h4><div class="small">${ps.length} · ${esc(tt(r.d, r.de))}</div>${eraMini(ps)}<div class="chips">${ps.map(p => pChip(p.id)).join('')}</div><div class="nav2"><button type="button" data-rr="${r.id}">${tt('在人物页查看', 'Open in People')}</button></div></div>`; }).join('') +
  `<p class="small" style="grid-column:1/-1">${ERAS.map(e => `<span style="color:${e.c};font-weight:700">■</span>${esc(nm(e))}`).join(' ')}</p>`;

// ===== 图形库 =====
let ecP = null;
const loadScript = src => new Promise((res, rej) => { const t = document.createElement('script'); t.src = src; t.onload = res; t.onerror = rej; document.head.appendChild(t); });
const loadEC = () => ecP || (ecP = (window.echarts ? Promise.resolve() : loadScript('https://cdnjs.cloudflare.com/ajax/libs/echarts/5.5.1/echarts.min.js')));
const loadGeo = () => loadEC().then(() => window.WORLD_GEO ? 0 : loadScript('lib/world-geo.js')).then(() => { if (!echarts.getMap('world')) echarts.registerMap('world', window.WORLD_GEO); });
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const openFromChart = q => { const d = q.data || {}; if (d.pid) openP(d.pid); else if (d.eid) open({k: 'e', id: d.eid}); };

// ===== 关系图 =====
$('relCount').textContent = tt(`共收录思想影响 ${EDGES} 条、人际关系 ${TIES.size} 条。`, `${EDGES} influence links and ${TIES.size} personal ties.`);
$('egoSel').innerHTML = ERAS.map(e => `<optgroup label="${esc(nm(e))}">${P.filter(p => p.era === e.id && (p.inf.length || p.out.length || p.ties.length)).map(p => `<option value="${p.id}">${esc(pn(p))}（${esc(life(p))}）</option>`).join('')}</optgroup>`).join('');
$('egoLegend').innerHTML = Object.values(RELT).map(([a, b, c]) => `<span style="--c:${c}">${esc(tt(a, b))}</span>`).join('');
// 以某人为中心的关系图数据
const egoData = id => {
  const p = PM[id], nodes = new Map(), links = [];
  const add = (q, cat) => { if (!nodes.has(q)) nodes.set(q, {cat}); };
  add(id, 'me');
  for (const x of p.inf.filter(x => PM[x])) { add(x, 'in'); links.push([x, id, 'inf']); }
  for (const x of p.out) { add(x, 'out'); links.push([id, x, 'inf']); }
  for (const r of p.ties) { add(r.o, 'tie'); links.push(r.dir === 'in' ? [r.o, id, r.t] : [id, r.o, r.t]); }
  if (nodes.size < 14) for (const x of p.inf.filter(x => PM[x])) for (const y of PM[x].inf.filter(y => PM[y])) { if (nodes.size > 24) break; if (!nodes.has(y)) { add(y, 'in2'); links.push([y, x, 'inf']); } }
  const dk = isDark();
  const data = [...nodes].map(([q, o]) => { const pp = PM[q];
    return {name: q, value: pn(pp), pid: q, symbolSize: o.cat === 'me' ? 46 : o.cat === 'in2' ? 14 : 22, itemStyle: {color: o.cat === 'me' ? col(pp) : rgba(col(pp), o.cat === 'in2' ? .55 : .9), borderColor: dk ? '#121420' : '#fff', borderWidth: 2},
      label: {show: true, formatter: pn(pp), fontSize: o.cat === 'me' ? 14 : 12, fontWeight: o.cat === 'me' ? 700 : 400, color: dk ? '#eceef5' : '#171923', position: o.cat === 'me' ? 'inside' : 'bottom'}}; });
  const lk = links.map(([a, b, t]) => ({source: a, target: b, lineStyle: {color: RELT[t][2], width: t === 'inf' ? 1.2 : 2.4, type: t === 'rival' ? 'dashed' : 'solid', curveness: .12}, symbol: ['none', t === 'inf' || t === 'teacher' ? 'arrow' : 'none'], tip: tt(RELT[t][0], RELT[t][1])}));
  return {data, links: lk};
};
const egoOpt = id => { const {data, links} = egoData(id);
  return {animation: false, tooltip: {confine: true, formatter: q => q.dataType === 'node' ? `${esc(q.data.value)}<br>${esc(life(PM[q.data.pid]))}` : `${esc(pn(PM[q.data.source]))} → ${esc(pn(PM[q.data.target]))}：${esc(q.data.tip)}`},
    series: [{type: 'graph', layout: 'force', roam: true, draggable: true, force: {repulsion: 260, edgeLength: [70, 130], gravity: .12}, data, links, edgeSymbolSize: 7}]}; };
const drawEgo = id => { const p = PM[id]; if (!p) return; $('egoSel').value = id;
  const ins = p.inf.filter(x => PM[x]), outs = p.out.slice().sort((a, b) => PM[a].s - PM[b].s);
  const tieH = p.ties.length ? `<div class="col"><h4>${tt('人际关系', 'Personal ties')}（${p.ties.length}）</h4><div class="chips">${p.ties.map(r => `<button type="button" class="chip dot" style="--c:${RELT[r.t][2]}" data-p="${r.o}">${pnh(PM[r.o])}<span class="tag">${esc(tt(RELT[r.t][0], RELT[r.t][1]))}${r.t === 'teacher' ? tt(r.dir === 'in' ? '（老师）' : '（学生）', r.dir === 'in' ? ' (teacher)' : ' (student)') : ''}</span></button>`).join('')}</div></div>` : '';
  $('ego').innerHTML = `<div class="col"><h4>${tt('继承了谁', 'Built on')}（${ins.length}）</h4><div class="chips">${ins.map(pChip).join('') || `<span class="small">${tt('本页未收录其前人', 'None recorded')}</span>`}</div></div>
<div class="me" style="--c:${col(p)}"><b>${esc(pn(p))}</b><div class="small">${esc(life(p))} · ${esc(ptag(p))}</div><p class="small" style="text-align:left">${esc(tt(p.idea, p.x?.en?.idea))}</p><div class="nav2"><button type="button" data-p="${p.id}">${tt('阅读详情', 'Read more')}</button></div></div>
<div class="col"><h4>${tt('启发了谁', 'Inspired')}（${outs.length}）</h4><div class="chips">${outs.map(pChip).join('') || `<span class="small">${tt('本页未收录其后人', 'None recorded')}</span>`}</div></div>${tieH}`;
  loadEC().then(() => { if (!egoChart) { egoChart = echarts.init($('egoG')); egoChart.on('click', q => { if (q.dataType === 'node') drawEgo(q.data.pid); }); new ResizeObserver(() => egoChart.resize()).observe($('egoG')); }
    egoChart.setOption(egoOpt(id), true); }).catch(() => { $('egoG').innerHTML = `<p class="small" style="padding:12px">${tt('图表库加载失败', 'Chart library failed to load')}</p>`; });
};
$('egoSel').addEventListener('input', () => drawEgo($('egoSel').value));
$('egoSel').value = 'aristotle';
const CHAINS = [
 ['从苏格拉底到经院哲学', 'Socrates to Scholasticism', ['socrates','plato','aristotle','avicenna','averroes','aquinas']],
 ['儒学的传承', 'The Confucian line', ['confucius','mencius','xunzi','dongzhongshu','hanyu','zhuxi','wangyangming']],
 ['从佛陀到禅', 'From the Buddha to Zen', ['buddha','nagarjuna','kumarajiva','huineng','dogen']],
 ['代数的旅程', 'The journey of algebra', ['diophantus','brahmagupta','khwarizmi','khayyam','fibonacci','descartes','galois']],
 ['从日心说到黑洞', 'Heliocentrism to black holes', ['aristarchus','copernicus','kepler','galileo','newton','maxwell','einstein','hawking']],
 ['原子的故事', 'The story of the atom', ['democritus','dalton','mendeleev','curie','rutherford','bohr','heisenberg']],
 ['医学与防疫', 'Medicine and vaccines', ['hippocrates','galen','avicenna','vesalius','harvey','jenner','pasteur','fleming']],
 ['政治自由的思想', 'Ideas of political liberty', ['aristotle','locke','montesquieu','rousseau','jefferson','mill','rawls']],
 ['经济学家谱', 'The economists', ['smith','ricardo','marx','keynes','hayek','friedman','sen']],
 ['进化与遗传', 'Evolution and heredity', ['linnaeus','lamarck','darwin','mendel','crick','watson']],
 ['计算机的诞生', 'Birth of the computer', ['leibniz','babbage','lovelace','turing','neumann','shannon','bernerslee']],
 ['非暴力抗争', 'Non-violent resistance', ['thoreau','tolstoy','gandhi','mlk','mandela']],
 ['存在主义', 'Existentialism', ['kierkegaard','nietzsche','husserl','heidegger','sartre','beauvoir','camus']],
 ['中国近代思想', 'Modern Chinese thought', ['weiyuan','yanfu','kangyouwei','liangqichao','sunyatsen','caiyuanpei','hushi','luxun']]
];
$('chains').innerHTML = `<div class="groups">${CHAINS.map(([t, te, ids]) => `<div class="chain"><h4>${tl(t, te)}</h4><div class="steps">${ids.filter(i => PM[i]).map((id, k, a) => pChip(id) + (k < a.length - 1 ? `<span class="ar">${PM[a[k + 1]].inf.includes(id) ? '→' : '⋯'}</span>` : '')).join('')}</div></div>`).join('')}</div><p class="small">${tt('→ 表示本页记录了直接影响，⋯ 表示时间上的先后接续。', '→ a recorded direct influence; ⋯ simply the next in time.')}</p>`;

// 关系总图
let netMode = 'inf';
const netNodes = () => {
  const order = P.slice().sort((a, b) => a.s - b.s), rank = {}; order.forEach((p, k) => rank[p.id] = k);
  const ri = Object.fromEntries(REGIONS.map((r, k) => [r.id, k]));
  const hsh = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return ((h >>> 0) % 1000) / 1000; };
  const deg = p => netMode === 'inf' ? p.out.length : p.ties.length;
  return P.map(p => ({name: pn(p), pid: p.id, x: rank[p.id] * 4, y: ri[p.r] * 120 + hsh(p.id) * 90, symbolSize: 6 + Math.sqrt(deg(p)) * 5,
    itemStyle: {color: RM[p.r].c}, label: {show: deg(p) >= (netMode === 'inf' ? 6 : 4)}}));
};
const drawNet = force => {
  loadEC().then(() => {
    $('netLoad').classList.add('off');
    if (!netChart) { netChart = echarts.init($('net')); netChart.on('click', openFromChart); new ResizeObserver(() => netChart.resize()).observe($('net')); }
    else if (!force) { netChart.resize(); return; }
    const txt = isDark() ? '#eceef5' : '#171923', links = [];
    if (netMode === 'inf') { for (const p of P) for (const x of p.inf) if (PM[x]) links.push({source: PM[x].i, target: p.i}); }
    else for (const r of TIES.values()) links.push({source: PM[r.a].i, target: PM[r.b].i, lineStyle: {color: RELT[r.t][2], opacity: .55, width: 1.2}, tip: tt(RELT[r.t][0], RELT[r.t][1])});
    netChart.setOption({animation: false,
      tooltip: {confine: true, formatter: q => q.dataType === 'node' ? `${esc(q.data.name)}<br>${esc(life(PM[q.data.pid]))}<br>${esc(ptag(PM[q.data.pid]))}` : `${esc(P[q.data.source]?.n)} — ${esc(P[q.data.target]?.n)}${q.data.tip ? '：' + esc(q.data.tip) : ''}`},
      series: [{type: 'graph', layout: 'none', roam: true, scaleLimit: {min: .5, max: 12}, data: netNodes(), links,
        edgeSymbol: ['none', netMode === 'inf' ? 'arrow' : 'none'], edgeSymbolSize: 4, lineStyle: {color: isDark() ? 'rgba(200,210,255,.18)' : 'rgba(40,50,90,.16)', width: .8, curveness: .2},
        label: {position: 'top', fontSize: 11, color: txt}, emphasis: {focus: 'adjacency', lineStyle: {width: 2, opacity: 1}}}]}, true);
  }).catch(() => { $('netLoad').textContent = tt('关系网加载失败，请刷新页面', 'Failed to load; please refresh'); });
};
$('netMode').onclick = e => { const b = e.target.closest('[data-nm]'); if (!b) return; netMode = b.dataset.nm; for (const c of $('netMode').children) c.setAttribute('aria-pressed', c.dataset.nm === netMode);
  $('netLegend').innerHTML = netMode === 'inf' ? REGIONS.map(r => `<span style="--c:${r.c}">${esc(nm(r))}</span>`).join('') : Object.entries(RELT).filter(([k]) => k !== 'inf').map(([, [a, b2, c]]) => `<span style="--c:${c}">${esc(tt(a, b2))}</span>`).join(''); drawNet(true); };
$('netLegend').innerHTML = REGIONS.map(r => `<span style="--c:${r.c}">${esc(nm(r))}</span>`).join('');

// ===== 地图 =====
let mapEra = '', mapLines = false, mapEv = false, mapView = 0;
$('mapEra').innerHTML = `<button type="button" class="chip sel" data-me="">${tt('全部时代', 'All eras')}</button>` + ERAS.map(e => `<button type="button" class="chip dot" style="--c:${e.c}" data-me="${e.id}">${esc(nm(e))}</button>`).join('');
const ZOOMS = [['全世界', 'World', [30, 25], 1.1], ['欧洲与地中海', 'Europe', [15, 46], 4], ['中东与中亚', 'Middle East', [50, 32], 3.5], ['南亚', 'South Asia', [80, 21], 4], ['东亚', 'East Asia', [120, 33], 3.6], ['美洲', 'Americas', [-80, 20], 1.8], ['非洲', 'Africa', [18, 2], 2.2]];
$('mapZoom').innerHTML = ZOOMS.map(([a, b], k) => `<button type="button" class="chip" data-mz="${k}">${esc(tt(a, b))}</button>`).join('');
const drawMap = () => {
  loadGeo().then(() => {
    $('mapLoad').classList.add('off');
    if (!mapChart) { mapChart = echarts.init($('map')); mapChart.on('click', openFromChart); new ResizeObserver(() => mapChart.resize()).observe($('map')); }
    const list = P.filter(p => !mapEra || p.era === mapEra), evs = mapEv ? EV.filter(e => e.lng != null && (!mapEra || evEra(e) === mapEra)) : [];
    const dk = isDark(), [, , center, zoom] = ZOOMS[mapView];
    $('mapCount').textContent = tt(`显示 ${list.length} 位人物`, `${list.length} people`) + (mapEv ? tt(`、${evs.length} 件大事`, `, ${evs.length} events`) : '');
    const lines = []; if (mapLines) { const ids = new Set(list.map(p => p.id)); for (const p of list) for (const x of p.inf) if (ids.has(x)) lines.push({coords: [[PM[x].lng, PM[x].lat], [p.lng, p.lat]]}); }
    mapChart.setOption({animation: false,
      tooltip: {trigger: 'item', confine: true, formatter: q => q.data && q.data.pid ? `${esc(q.data.name)}<br>${esc(life(PM[q.data.pid]))}<br>${esc(tt(PM[q.data.pid].home, PM[q.data.pid].x?.en?.home))}` : q.data && q.data.eid ? `${esc(q.data.name)}<br>${esc(evYear(EVM[q.data.eid]))}` : ''},
      geo: {map: 'world', roam: true, center, zoom, scaleLimit: {min: 1, max: 40}, label: {show: false}, emphasis: {disabled: true},
        itemStyle: {areaColor: dk ? '#2a2f45' : '#e7e9f1', borderColor: dk ? '#121420' : '#ffffff', borderWidth: .6}},
      series: [
        {type: 'lines', coordinateSystem: 'geo', data: lines, silent: true, lineStyle: {color: dk ? 'rgba(255,200,120,.35)' : 'rgba(198,40,40,.28)', width: .8, curveness: .25}},
        {type: 'scatter', coordinateSystem: 'geo', symbolSize: 9, data: list.map(p => ({name: pn(p), pid: p.id, value: [p.lng, p.lat], itemStyle: {color: EM[p.era].c, borderColor: '#fff', borderWidth: .8}})),
          label: {show: true, formatter: '{b}', position: 'right', fontSize: 10, color: dk ? '#eceef5' : '#171923'}, labelLayout: {hideOverlap: true}, emphasis: {scale: 1.6}},
        {type: 'scatter', coordinateSystem: 'geo', symbol: 'diamond', symbolSize: 11, data: evs.map(e => ({name: tt(e.t, e.te), eid: e.id, value: [e.lng, e.lat], itemStyle: {color: (ECM[e.c] || ECATS[0]).c, borderColor: '#fff', borderWidth: 1}})),
          label: {show: true, formatter: '{b}', position: 'left', fontSize: 10, color: dk ? '#ffd9a0' : '#7a3b00'}, labelLayout: {hideOverlap: true}}
      ]}, true);
    mapChart.resize();
  }).catch(() => { $('mapLoad').textContent = tt('地图加载失败，请刷新页面', 'Map failed to load; please refresh'); });
};
$('mapEra').onclick = e => { const b = e.target.closest('[data-me]'); if (!b) return; mapEra = b.dataset.me; for (const c of $('mapEra').children) c.classList.toggle('sel', c.dataset.me === mapEra); drawMap(); };
$('mapZoom').onclick = e => { const b = e.target.closest('[data-mz]'); if (!b) return; mapView = +b.dataset.mz; drawMap(); };
$('mapLines').onclick = () => { mapLines = !mapLines; $('mapLines').classList.toggle('sel', mapLines); $('mapLines').setAttribute('aria-pressed', mapLines); drawMap(); };
$('mapEv').onclick = () => { mapEv = !mapEv; $('mapEv').classList.toggle('sel', mapEv); $('mapEv').setAttribute('aria-pressed', mapEv); drawMap(); };
const PLACES = {};
for (const p of P) { const k = p.home.replace(/^今/, '').replace(/[（(].*$/, '').split(/[，、,；]/)[0].trim(); (PLACES[k] = PLACES[k] || []).push(p); }
$('mapPlaces').innerHTML = Object.entries(PLACES).filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length).slice(0, 24)
  .map(([k, v]) => `<button type="button" class="chip" data-place="${esc(k)}">${esc(k)} · ${v.length}</button>`).join('');
$('mapPlaces').onclick = e => { const b = e.target.closest('[data-place]'); if (b) open({k: 'l', t: b.dataset.place, ids: PLACES[b.dataset.place].map(p => p.id)}); };

// ===== 思想史 =====
const IX = y => (Math.max(y, -900) + 900) / (NOW + 900) * 100;
$('igantt').innerHTML = IDEA.slice().sort((a, b) => a.s - b.s).map(x => `<button type="button" class="igrow" style="--c:${ideaCol(x)}" data-i="${x.id}"><span class="lb">${esc(tt(x.n, x.en.n))}</span><span class="tr"><span class="fl" style="left:${IX(x.s).toFixed(1)}%;width:${Math.max(1.2, IX(x.e) - IX(x.s)).toFixed(1)}%"></span></span></button>`).join('') +
  `<div class="igrow"><span></span><span class="small" style="display:flex;justify-content:space-between"><span>${fy(-900)}</span><span>1</span><span>1000</span><span>${tt('今', 'now')}</span></span></div>`;
$('ideaList').innerHTML = IDEA.slice().sort((a, b) => a.s - b.s).map(iCard).join('');

// ===== 视频 =====
const vCard = v => `<div class="vcard"><div class="vframe" data-yt="${esc(v.yt)}"><img alt="" loading="lazy" data-src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg"><a class="play" href="https://www.youtube.com/watch?v=${esc(v.yt)}" target="_blank" rel="noopener" data-play="${esc(v.yt)}"><b>▶ ${tt('播放', 'Play')}</b></a></div><div class="vt">${esc(v.title)}<span>${esc(v.ch)}${v.lang === 'zh' ? ' · 中文' : ' · English'}</span></div></div>`;
const vidsHTML = list => list.length ? `<div class="vgrid">${list.map(vCard).join('')}</div>` : '';
const showThumbs = root => netOK().then(ok => { if (!ok) return; for (const im of root.querySelectorAll('img[data-src]')) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
let vidsDone = false;
const drawVids = () => { if (vidsDone) return; vidsDone = true;
  const groups = [];
  for (const x of IDEA.slice().sort((a, b) => a.s - b.s)) { const vs = vFor('idea:' + x.id); if (vs.length) groups.push([`<button type="button" class="chip dot" style="--c:${ideaCol(x)}" data-i="${x.id}">${iTitle(x)}</button>`, vs]); }
  const pv = P.filter(p => vFor(p.id).length).sort((a, b) => a.s - b.s);
  $('vidList').innerHTML = `<h3>${tt('思想史专题', 'Idea topics')}</h3>` + groups.map(([h, vs]) => `<div style="margin:14px 0 4px">${h}</div>${vidsHTML(vs)}`).join('') +
    `<h3>${tt('人物', 'People')}</h3>` + pv.map(p => `<div style="margin:14px 0 4px">${pChip(p.id)}</div>${vidsHTML(vFor(p.id))}`).join('');
  showThumbs($('vidList'));
};
// 点播放：能连外网时在页面内嵌入，否则按链接打开 YouTube
document.addEventListener('click', e => { const a = e.target.closest('[data-play]'); if (!a) return;
  if (NET !== true) return; e.preventDefault(); const f = a.closest('.vframe');
  f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(a.dataset.play)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`; }, true);
let NET = null; netOK().then(ok => { NET = ok; });

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr">${(r.parts || [[r.v, r.c]]).map(([v, c]) => `<span class="fl" style="--c:${c};width:${(v / max * 100).toFixed(2)}%"></span>`).join('')}</span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
const cent = p => { const f = fl(p); return f < 0 ? -Math.floor(-f / 100) - 1 : Math.floor(f / 100) + 1; };
const cName = c => EN ? (c < 0 ? `${-c}th c. BC` : `${c}th c.`) : (c < 0 ? `前${-c}世纪` : `${c}世纪`);
const cs = [...new Set(P.map(cent))].sort((a, b) => a - b), early = c => c < -8;
const crow = [{l: tt('前9世纪以前', 'Before 9th c. BC'), ps: P.filter(p => early(cent(p)))}, ...cs.filter(c => !early(c)).map(c => ({l: cName(c), ps: P.filter(p => cent(p) === c)}))];
bars('c1', crow.map(r => ({l: r.l, v: r.ps.length, parts: REGIONS.map(g => [r.ps.filter(p => p.r === g.id).length, g.c])})));
$('c1l').innerHTML = REGIONS.map(r => `<span style="--c:${r.c}">${esc(nm(r))}</span>`).join('');
bars('c2', FIELDS.map(f => ({l: nm(f), v: P.filter(p => p.f.includes(f.id)).length, c: f.c, a: `data-ff="${f.id}"`})).sort((a, b) => b.v - a.v));
bars('c3', REGIONS.map(r => ({l: nm(r), v: P.filter(p => p.r === r.id).length, c: r.c, a: `data-rr="${r.id}"`})));
bars('c4', P.slice().sort(famous).slice(0, 20).map(p => ({l: pn(p), v: p.out.length, c: col(p), a: `data-p="${p.id}"`})));
const dead = P.filter(p => !p.ap && p.e != null && p.id !== 'wright');
bars('c5', dead.slice().sort((a, b) => age(b) - age(a)).slice(0, 20).map(p => ({l: pn(p), v: age(p), c: col(p), a: `data-p="${p.id}"`})));
bars('c6', dead.slice().sort((a, b) => age(a) - age(b)).slice(0, 10).map(p => ({l: pn(p), v: age(p), c: col(p), a: `data-p="${p.id}"`})), 100);
bars('c7', ERAS.map(e => ({l: nm(e), v: P.filter(p => p.era === e.id).length, c: e.c, a: `data-era="${e.id}"`})));
bars('c8', ECATS.map(c => ({l: nm(c), v: EV.filter(e => e.c === c.n).length, c: c.c})).sort((a, b) => b.v - a.v));
{ const mx = Math.max(...ERAS.flatMap(e => FIELDS.map(f => P.filter(p => p.era === e.id && p.f.includes(f.id)).length)));
  $('heat').innerHTML = `<thead><tr><th>${tt('领域', 'Field')}</th>${ERAS.map(e => `<th>${esc(EN ? e.ne.replace(/ &.*$/, '') : e.n.replace(/与.*$/, ''))}</th>`).join('')}</tr></thead><tbody>${FIELDS.map(f => `<tr><td>${esc(nm(f))}</td>${ERAS.map(e => { const n = P.filter(p => p.era === e.id && p.f.includes(f.id)).length; return `<td style="background:${n ? rgba(f.c, .12 + .78 * n / mx) : 'transparent'};color:${n / mx > .5 ? '#fff' : 'inherit'}">${n || ''}</td>`; }).join('')}</tr>`).join('')}</tbody>`; }
$('tEra').innerHTML = `<option value="">${tt('全部时代', 'All eras')}</option>` + ERAS.map(e => `<option value="${e.id}">${esc(nm(e))}</option>`).join('');
const drawTable = () => { const er = $('tEra').value;
  $('ptable').tBodies[0].innerHTML = P.filter(p => !er || p.era === er).sort((a, b) => a.s - b.s).map(p => `<tr><td class="name"><button type="button" data-p="${p.id}">${esc(pn(p))}</button><div class="small">${esc(EN ? p.n : p.o)}</div></td><td style="white-space:nowrap">${esc(life(p))}</td><td>${esc(nm(RM[p.r]))}</td><td>${esc(fnames(p))}</td><td>${esc(ptag(p))}</td><td>${esc(tt(p.works[0], p.x?.en?.works?.[0]) || '')}</td></tr>`).join(''); };
$('tEra').addEventListener('input', drawTable); drawTable();

// ===== 资料 =====
{ const srcP = P.filter(p => p.src.length), dnP = P.filter(p => p.dn), apP = P.filter(p => p.ap);
  const nsrc = new Set(P.flatMap(p => p.src)).size;
  const zh = `<p class="lead">本页收录 ${P.length} 位人物、${EV.length} 件大事与故事、${IDEA.length} 个思想史专题、${EDGES} 条思想影响、${TIES.size} 条人际关系和 ${VID.length} 个讲解视频，中英双语。</p>
<h3>怎样整理的</h3>
<ul><li>人物兼顾时代、地区和领域：从轴心时代到当代，覆盖中国、日本与朝鲜半岛、南亚、中东与伊斯兰世界、欧洲、美洲、非洲和大洋洲。</li>
<li>每位人物有生卒年、故乡（今地名）、身份、核心思想、代表作、“如何改变世界”、一个小故事和关键术语（中英对照），并有英文版。</li>
<li>生卒年：古代人物、年份有争议的人物，以及2015年以后去世或仍在世的人物，用网上资料核对，${srcP.length} 位人物附有核对网页（${nsrc} 个网址）。其余家喻户晓的年份按通行说法。</li>
<li>“思想影响”只记录有据可查的师承、阅读继承和明确回应；“人际关系”记录老师、合作者、论敌、朋友和亲属。</li>
<li>视频只收录在搜索结果中找到、并经 YouTube 核对过标题和频道的视频。</li>
<li>弹窗中的维基百科、图片和视频，在 GitHub 网站版可直接在页面内阅读和播放；在 claude.ai 预览中受安全限制，会改为在新窗口打开。</li></ul>
<h3>需要留意的地方</h3>
<ul><li>共 ${apP.length} 位人物的生卒年是约数，弹窗中标为“约”。荷马、老子、孙武、扁鹊、贾比尔等人是否真有其人，学界仍有争论。</li>
<li>欧洲人物约占一半；非洲、拉丁美洲、东南亚人物较少。</li>
<li>人物故事、人际关系和大事中的部分细节来自通行说法，带“相传”“据说”的是传说或孤证。</li>
<li>维基百科条目名是按常用名填写的，个别条目可能打开搜索结果页。</li></ul>`;
  const en = `<p class="lead">${P.length} people, ${EV.length} events and stories, ${IDEA.length} idea topics, ${EDGES} influence links, ${TIES.size} personal ties and ${VID.length} videos, in Chinese and English.</p>
<h3>How it was compiled</h3>
<ul><li>People were chosen across eras, regions and fields, from the Axial Age to today.</li>
<li>Each person has dates, birthplace, role, key ideas, works, impact, a short story and key terms in both languages.</li>
<li>Dates for ancient, disputed, recently deceased and living people were checked online; ${srcP.length} people carry links to the pages used (${nsrc} URLs).</li>
<li>Influence links record documented teaching, reading or explicit response; personal ties record teachers, colleagues, rivals, friends and family.</li>
<li>Videos were found in search results and checked by title and channel.</li>
<li>Wikipedia, pictures and videos open inside the page on the GitHub site; in the claude.ai preview they open in a new tab.</li></ul>
<h3>Caveats</h3>
<ul><li>${apP.length} people have approximate dates. Whether Homer, Laozi, Sun Tzu, Bian Que or Jabir existed is debated.</li>
<li>About half the people are European; Africa, Latin America and Southeast Asia are thin.</li>
<li>Some story details follow popular accounts; "legend says" marks legend.</li></ul>`;
  $('srcBody').innerHTML = (EN ? en : zh) + `
<h3>${tt('主要参考', 'Main references')}</h3>
<ul class="srcs"><li>Wikipedia（中文、English）</li><li>Encyclopaedia Britannica</li><li>Stanford Encyclopedia of Philosophy</li><li>MacTutor History of Mathematics (St Andrews)</li><li>nobelprize.org</li><li>百度百科</li></ul>
<details><summary>${tt('年份有不同说法的人物', 'People with disputed dates')}（${dnP.length}）</summary><ul>${dnP.map(p => `<li><button type="button" class="chip" data-p="${p.id}">${esc(pn(p))}</button> ${esc(p.dn)}</li>`).join('')}</ul></details>
<details><summary>${tt('附有核对网页的人物', 'People with checked sources')}（${srcP.length}）</summary><ul class="srcs">${srcP.map(p => `<li><b>${esc(pn(p))}</b>：${p.src.map(u => /^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>` : '').join('，')}</li>`).join('')}</ul></details>
<p class="small">${tt('世界地图底图：Natural Earth（公有领域）。图表库：Apache ECharts。图片与条目：维基百科、维基共享资源（各图片版权见原页面）。', 'Basemap: Natural Earth (public domain). Charts: Apache ECharts. Articles and pictures: Wikipedia and Wikimedia Commons (see each file page for licence).')}</p>`;
}

// ===== 弹窗 =====
const stack = []; let curItem = null;
const wikiBtns = (wz, we) => `<div class="links">${wz ? `<button type="button" class="chip" data-wiki="${esc(wz)}" data-wl="zh">📖 ${tt('读维基百科（中文）', 'Wikipedia (Chinese)')}</button>` : ''}${we ? `<button type="button" class="chip" data-wiki="${esc(we)}" data-wl="en">📖 ${tt('读维基百科（英文）', 'Wikipedia (English)')}</button>` : ''}</div>`;
const extLinks = (zhq, enq, phil) => `<div class="links">${zhq ? `<a class="alt" href="${wikiUrl(zhq, 'zh')}" target="_blank" rel="noopener">${tt('中文维基', 'zh.wikipedia')}</a><a class="alt" href="${baike(zhq)}" target="_blank" rel="noopener">${tt('百度百科', 'Baidu Baike')}</a>` : ''}${enq ? `<a class="alt" href="${wikiUrl(enq, 'en')}" target="_blank" rel="noopener">${tt('英文维基', 'en.wikipedia')}</a><a class="alt" href="${brit(enq)}" target="_blank" rel="noopener">Britannica</a>` : ''}${phil ? `<a class="alt" href="${sep(enq)}" target="_blank" rel="noopener">${tt('斯坦福哲学百科', 'Stanford Encyclopedia')}</a>` : ''}<a class="alt" href="https://search.bilibili.com/all?keyword=${enc(zhq || enq)}" target="_blank" rel="noopener">${tt('哔哩哔哩视频', 'Bilibili')}</a><a class="alt" href="https://www.youtube.com/results?search_query=${enc(enq || zhq)}" target="_blank" rel="noopener">${tt('YouTube 搜索', 'YouTube search')}</a></div><p class="small">${tt('以上链接在新窗口打开。', 'These open in a new tab.')}</p>`;
const contemps = p => { const e = p.e ?? NOW; return P.filter(x => x.id !== p.id && x.r !== p.r && Math.min(e, x.e ?? NOW) - Math.max(p.s, x.s) >= 15).sort(famous).slice(0, 8); };
const personHTML = p => {
  const X = p.x, en = X?.en || {}, ins = p.inf.filter(x => PM[x]), outs = p.out.slice().sort((a, b) => PM[a].s - PM[b].s), ids = pIdeas(p.id), ct = contemps(p), evs = pEvents(p.id), vs = vFor(p.id);
  const seq = P.slice().sort((a, b) => a.s - b.s), k = seq.indexOf(p);
  const works = p.works.map((w, i) => `<li>${th(w, en.works?.[i])}</li>`).join('');
  return `<img class="portrait" id="pImg" alt="" hidden><h2>${esc(pn(p))}</h2><div class="sub">${esc(EN ? p.n : (en.n || p.o))}${en.n && en.n !== p.o && !EN ? ' · ' + esc(p.o) : ''} · ${esc(life(p))}</div>
<p><b>${th(p.tag, en.tag)}</b></p>
<div class="facts" style="clear:both"><div><span>${tt('生卒', 'Dates')}</span>${esc(life(p))}${p.ap ? tt('（约数）', ' (approx.)') : ''}</div><div><span>${tt('享年', 'Age')}</span>${esc(ageTxt(p))}</div>
<div class="w"><span>${tt('故乡与活动地', 'Home')}</span>${th(p.home, en.home)}</div><div><span>${tt('地区', 'Region')}</span>${nmh(RM[p.r])}</div><div><span>${tt('时代', 'Era')}</span>${nmh(EM[p.era])}</div>
<div class="w"><span>${tt('领域', 'Fields')}</span>${p.f.map(f => `<button type="button" class="chip dot" style="--c:${FM[f].c}" data-ff="${f}">${esc(nm(FM[f]))}</button>`).join(' ')}</div></div>
${X?.tm?.length ? `<div class="sec"><h3>${tt('关键术语', 'Key terms')}</h3><div class="chips">${X.tm.map(([a, b]) => `<span class="chip">${esc(a)} · <i>${esc(b)}</i></span>`).join('')}</div></div>` : ''}
<div class="sec"><h3>${tt('核心思想与发现', 'Key ideas')}</h3><p>${th(p.idea, en.idea)}</p></div>
<div class="sec"><h3>${tt('代表作与成果', 'Major works')}</h3><ul>${works}</ul></div>
<div class="impact"><h3>${tt('如何改变世界', 'How they changed the world')}</h3><p>${th(p.imp, en.imp)}</p></div>
${X?.st ? `<div class="sec"><h3>${tt('小故事', 'A story')}</h3><p>${th(X.st, en.story)}</p></div>` : ''}
<div class="sec"><h3>${tt('人物关系图', 'Relationship map')}</h3><div id="mEgo" class="egog" style="height:300px"></div><div class="legend">${Object.values(RELT).map(([a, b, c]) => `<span style="--c:${c}">${esc(tt(a, b))}</span>`).join('')}</div><p class="small">${tt('点图中的人可以打开他的详情；可拖动、缩放。', 'Tap a name to open it; drag or zoom.')}</p></div>
${ins.length ? `<div class="sec"><h3>${tt('继承了谁', 'Built on')}</h3><div class="chips">${ins.map(pChip).join('')}</div></div>` : ''}
${outs.length ? `<div class="sec"><h3>${tt('启发了谁', 'Inspired')}（${outs.length}）</h3><div class="chips">${outs.map(pChip).join('')}</div></div>` : ''}
${p.ties.length ? `<div class="sec"><h3>${tt('人际关系', 'Personal ties')}</h3><div class="chips">${p.ties.map(r => `<button type="button" class="chip dot" style="--c:${RELT[r.t][2]}" data-p="${r.o}">${pnh(PM[r.o])}<span class="tag">${esc(tt(RELT[r.t][0], RELT[r.t][1]))}${r.t === 'teacher' ? tt(r.dir === 'in' ? '·老师' : '·学生', r.dir === 'in' ? ' · teacher' : ' · student') : ''}</span></button>`).join('')}</div></div>` : ''}
${evs.length ? `<div class="sec"><h3>${tt('相关大事与故事', 'Related events')}</h3>${evs.map(evCard).join('')}</div>` : ''}
${ids.length ? `<div class="sec"><h3>${tt('所属思想史专题', 'Idea topics')}</h3><div class="chips">${ids.map(x => `<button type="button" class="chip dot" style="--c:${ideaCol(x)}" data-i="${x.id}">${iTitle(x)}</button>`).join('')}</div></div>` : ''}
${ct.length ? `<div class="sec"><h3>${tt('同一时代的世界其他地方', 'Meanwhile elsewhere')}</h3><div class="chips">${ct.map(x => `<button type="button" class="chip dot" style="--c:${col(x)}" data-p="${x.id}">${esc(pn(x))}<span class="tag">${esc(nm(RM[x.r]))}</span></button>`).join('')}</div></div>` : ''}
${vs.length ? `<div class="sec"><h3>${tt('讲解视频', 'Videos')}</h3>${vidsHTML(vs)}</div>` : ''}
<div class="sec" id="galSec" hidden><h3>${tt('图片', 'Pictures')}</h3><div class="gallery" id="gal"></div><p class="small">${tt('图片来自维基百科条目，点图放大。', 'From the Wikipedia article; tap to enlarge.')}</p></div>
${p.dn ? `<div class="note">${tt('年份说明：', 'Date note: ')}${esc(p.dn)}</div>` : ''}
<div class="sec"><h3>${tt('在页面内阅读', 'Read here')}</h3>${wikiBtns(X?.wz || p.q, X?.we || p.o)}<h3 style="margin-top:12px">${tt('更多资料', 'More sources')}</h3>${extLinks(X?.wz || p.q, X?.we || p.o, p.f.includes('phil'))}
${p.src.length ? `<p class="small">${tt('年份核对：', 'Dates checked at: ')}${p.src.filter(u => /^https:\/\//.test(u)).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>`).join('，')}</p>` : ''}</div>
<div class="nav2"><button type="button" ${k > 0 ? `data-p="${seq[k - 1].id}"` : 'disabled'}>‹ ${k > 0 ? esc(pn(seq[k - 1])) : ''}</button><button type="button" data-ego="${p.id}">${tt('看关系图', 'Relations')}</button><button type="button" ${k < seq.length - 1 ? `data-p="${seq[k + 1].id}"` : 'disabled'}>${k < seq.length - 1 ? esc(pn(seq[k + 1])) : ''} ›</button></div>`;
};
const ideaHTML = x => { const en = x.en, vs = vFor('idea:' + x.id);
  return `<h2>${esc(tt(x.n, en.n))}</h2><div class="sub">${BI && en.n ? esc(en.n) + ' · ' : ''}${esc(fy(x.s))}—${x.e >= NOW ? tt('今', 'today') : esc(fy(x.e))} · ${esc(tt(x.where, en.where))}</div>
<p>${th(x.d, en.d)}</p>
<div class="sec"><h3>${tt('关键转变', 'Key shifts')}</h3><ul>${x.key.map((t, i) => `<li>${th(t, en.key?.[i])}</li>`).join('')}</ul></div>
<div class="impact"><h3>${tt('如何改变世界', 'How it changed the world')}</h3><p>${th(x.imp, en.imp)}</p></div>
<div class="sec"><h3>${tt('代表人物', 'Key people')}（${x.ps.length}）</h3><div class="chips">${x.ps.slice().sort((a, b) => PM[a].s - PM[b].s).map(pChip).join('')}</div></div>
${vs.length ? `<div class="sec"><h3>${tt('讲解视频', 'Videos')}</h3>${vidsHTML(vs)}</div>` : ''}
<div class="sec"><h3>${tt('在页面内阅读', 'Read here')}</h3>${wikiBtns(x.n, en.we)}${extLinks(x.n, en.we || en.n, false)}</div>`; };
const eventHTML = e => { const c = ECM[e.c] || ECATS[0];
  return `<h2>${esc(tt(e.t, e.te))}</h2><div class="sub">${BI ? esc(e.te) + ' · ' : ''}${esc(evYear(e))}${EN ? '' : ' · ' + esc(e.place || '')}</div>
<div class="chips"><span class="chip dot" style="--c:${c.c}">${esc(nm(c))}</span><span class="chip">${nmh(EM[evEra(e)])}</span></div>
<div class="impact"><p>${th(e.d, e.de)}</p></div>
${e.ps.length ? `<div class="sec"><h3>${tt('相关人物', 'People')}</h3><div class="chips">${e.ps.map(pChip).join('')}</div></div>` : ''}
<div class="sec"><h3>${tt('在页面内阅读', 'Read here')}</h3>${wikiBtns(e.wz, e.we)}${extLinks(e.wz, e.we, false)}</div>
<div class="nav2">${(() => { const k = EV.indexOf(e); return `<button type="button" ${k > 0 ? `data-e="${EV[k - 1].id}"` : 'disabled'}>‹ ${k > 0 ? esc(tt(EV[k - 1].t, EV[k - 1].te)) : ''}</button><button type="button" ${k < EV.length - 1 ? `data-e="${EV[k + 1].id}"` : 'disabled'}>${k < EV.length - 1 ? esc(tt(EV[k + 1].t, EV[k + 1].te)) : ''} ›</button>`; })()}</div>`; };
const listHTML = (t, ids) => `<h2>${esc(t)}</h2><div class="sub">${ids.length}</div><div class="pgrid">${ids.map(i => PM[i]).sort((a, b) => a.s - b.s).map(pCard).join('')}</div>`;

// 维基百科阅读器：在弹窗内载入条目正文（需要能连外网）
const WCACHE = new Map();
const cleanWiki = (html, lang) => {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html'), root = doc.body.firstChild;
  root.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,noscript,.mw-editsection,.navbox,.vertical-navbox,.noprint,.metadata,.mw-empty-elt,.sistersitebox,.ambox').forEach(n => n.remove());
  root.querySelectorAll('*').forEach(n => { for (const a of [...n.attributes]) { const k = a.name.toLowerCase(); if (k.startsWith('on') || k === 'style' && /expression|url\(/i.test(a.value)) n.removeAttribute(a.name); } });
  root.querySelectorAll('img').forEach(im => { for (const k of ['src', 'srcset']) { const v = im.getAttribute(k); if (v) im.setAttribute(k, v.replace(/(^|,\s*)\/\//g, '$1https://')); } im.loading = 'lazy'; im.removeAttribute('width'); im.removeAttribute('height'); });
  root.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
    const m = h.match(/^\/wiki\/([^#?]+)/);
    if (m && !/^(File|Special|Help|Category|Template|Wikipedia|Portal|Talk|文件|特殊|分类|模板|帮助|Wikipedia):/i.test(decodeURIComponent(m[1]))) { a.setAttribute('href', `https://${lang}.wikipedia.org${h}`); a.dataset.wiki = decodeURIComponent(m[1]).replace(/_/g, ' '); a.dataset.wl = lang; }
    else if (h.startsWith('#')) { a.removeAttribute('href'); }
    else { if (h.startsWith('//')) a.setAttribute('href', 'https:' + h); else if (h.startsWith('/')) a.setAttribute('href', `https://${lang}.wikipedia.org${h}`); a.target = '_blank'; a.rel = 'noopener'; } });
  return root.innerHTML;
};
const loadWiki = (title, lang) => {
  const key = lang + ':' + title; if (WCACHE.has(key)) return WCACHE.get(key);
  const u = `https://${lang}.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&origin=*&redirects=1&prop=text%7Cdisplaytitle&disableeditsection=1&disablelimitreport=1&page=${enc(title)}${lang === 'zh' ? '&variant=zh-cn' : ''}`;
  const p = jget(u).then(j => { if (j.error) throw new Error(j.error.info); return {title: (j.parse.displaytitle || title).replace(/<[^>]+>/g, ''), html: cleanWiki(j.parse.text, lang)}; });
  WCACHE.set(key, p); p.catch(() => WCACHE.delete(key)); return p;
};
const wikiHTML = it => `<h2>${esc(it.title)}</h2><div class="sub">${it.lang === 'zh' ? tt('中文维基百科', 'Chinese Wikipedia') : tt('英文维基百科', 'English Wikipedia')} · <a href="${wikiUrl(it.title, it.lang)}" target="_blank" rel="noopener">${tt('在维基百科打开', 'Open on Wikipedia')}</a></div><div class="wikibody" id="wbody"><p class="small">${tt('正在载入…', 'Loading…')}</p></div>`;
const fillWiki = it => loadWiki(it.title, it.lang).then(r => { if (curItem !== it) return; $('wbody').innerHTML = r.html; $('mttl').textContent = r.title; }).catch(() => { if (curItem !== it) return;
  $('wbody').innerHTML = `<div class="note">${tt('这里不能直接载入维基百科。claude.ai 的预览出于安全原因不允许页面连到其他网站；在 GitHub 网站版里，条目会直接显示在这里。', 'Wikipedia can\'t load here. The claude.ai preview blocks connections to other sites; on the GitHub site the article shows right here.')}</div><div class="links"><a href="${wikiUrl(it.title, it.lang)}" target="_blank" rel="noopener">${tt('在新窗口打开维基百科', 'Open Wikipedia in a new tab')}</a></div>`; });
// 人物照片与图片集（维基百科）
const fillPics = p => { const we = p.x?.we || p.o;
  netOK().then(ok => { if (!ok) return;
    jget(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc(we.replace(/ /g, '_'))}`).then(j => { const im = $('pImg'); const src = j.thumbnail?.source; if (im && src && curItem?.id === p.id) { im.src = src; im.alt = pn(p); im.hidden = false; im.onclick = () => lightbox(j.originalimage?.source || src, pn(p)); } }).catch(() => {});
    jget(`https://en.wikipedia.org/api/rest_v1/page/media-list/${enc(we.replace(/ /g, '_'))}`).then(j => { if (curItem?.id !== p.id) return;
      const items = (j.items || []).filter(x => x.type === 'image' && !/\.svg$/i.test(x.title) && x.srcset?.length && !/(icon|logo|flag|signature|symbol|map)/i.test(x.title)).slice(0, 9);
      if (!items.length || !$('gal')) return;
      $('gal').innerHTML = items.map((x, i) => { const s = x.srcset[0].src.replace(/^\/\//, 'https://'); const cap = (x.caption?.text || x.title.replace(/^File:/, '')).slice(0, 200);
        return `<button type="button" data-lb="${esc(s)}" data-cap="${esc(cap)}"><img src="${esc(s)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join('');
      $('galSec').hidden = false; }).catch(() => {}); }); };
const lightbox = (src, cap) => { $('lbImg').src = src.replace(/\/(\d+)px-/, '/1280px-'); $('lbImg').onerror = () => { $('lbImg').onerror = null; $('lbImg').src = src; }; $('lbCap').textContent = cap || ''; $('lb').classList.add('on'); };
$('lbClose').onclick = () => $('lb').classList.remove('on');
$('lb').onclick = e => { if (e.target === $('lb')) $('lb').classList.remove('on'); };

const render = it => {
  curItem = it; let c, t, h;
  if (mEgoChart) { mEgoChart.dispose(); mEgoChart = null; }
  if (it.k === 'p') { const p = PM[it.id]; c = col(p); t = pn(p); h = personHTML(p); }
  else if (it.k === 'i') { const x = IM[it.id]; c = ideaCol(x); t = tt(x.n, x.en.n); h = ideaHTML(x); }
  else if (it.k === 'e') { const e = EVM[it.id]; c = (ECM[e.c] || ECATS[0]).c; t = tt(e.t, e.te); h = eventHTML(e); }
  else if (it.k === 'w') { c = '#555b6e'; t = it.title; h = wikiHTML(it); }
  else { c = '#555b6e'; t = it.t; h = listHTML(it.t, it.ids); }
  $('sheet').style.setProperty('--c', c); $('shead').style.borderTopColor = c;
  $('mttl').textContent = t; $('mbody').innerHTML = h; $('mbody').scrollTop = 0;
  $('mBack').style.visibility = stack.length ? 'visible' : 'hidden';
  showThumbs($('mbody'));
  if (it.k === 'w') fillWiki(it);
  if (it.k === 'p') { fillPics(PM[it.id]);
    loadEC().then(() => { if (curItem !== it || !$('mEgo')) return; mEgoChart = echarts.init($('mEgo')); mEgoChart.setOption(egoOpt(it.id), true);
      mEgoChart.on('click', q => { if (q.dataType === 'node' && q.data.pid !== it.id) openP(q.data.pid); }); }).catch(() => { const el = $('mEgo'); if (el) el.style.display = 'none'; }); }
};
const open = it => { if ($('modal').classList.contains('on') && curItem) stack.push(curItem); else stack.length = 0;
  $('modal').classList.add('on'); document.body.style.overflow = 'hidden'; render(it); };
const openP = id => PM[id] && open({k: 'p', id});
const close = () => { $('modal').classList.remove('on'); document.body.style.overflow = ''; stack.length = 0; curItem = null; if (mEgoChart) { mEgoChart.dispose(); mEgoChart = null; } };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (stack.length) render(stack.pop()); };
$('modal').addEventListener('click', e => { if (e.target === $('modal')) close(); });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('lb').classList.contains('on')) $('lb').classList.remove('on'); else if ($('modal').classList.contains('on')) close(); });

// 全局点击
document.addEventListener('click', e => {
  const lb = e.target.closest('[data-lb]'); if (lb) { lightbox(lb.dataset.lb, lb.dataset.cap); return; }
  const w = e.target.closest('[data-wiki]');
  if (w) { e.preventDefault(); open({k: 'w', title: w.dataset.wiki, lang: w.dataset.wl || 'zh'}); return; }
  const b = e.target.closest('[data-p],[data-i],[data-e],[data-era],[data-ff],[data-rr],[data-ego]'); if (!b || b.disabled) return;
  if (b.dataset.p) return openP(b.dataset.p);
  if (b.dataset.i) return open({k: 'i', id: b.dataset.i});
  if (b.dataset.e) return open({k: 'e', id: b.dataset.e});
  if (b.closest('#modal')) close();
  if (b.dataset.era) return filterPeople('pe', b.dataset.era);
  if (b.dataset.ff) return filterPeople('pf', b.dataset.ff);
  if (b.dataset.rr) return filterPeople('pr', b.dataset.rr);
  if (b.dataset.ego) { $('egoSel').value = b.dataset.ego; go('influence'); drawEgo(b.dataset.ego); }
});

show(location.hash.slice(1));
}
