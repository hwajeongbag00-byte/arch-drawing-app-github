// 출력 파일명 생성: 파일명 정책을 한 곳에서 관리합니다.
const OUT = (stem, ext) => stem + '.' + ext;
const $ = id => document.getElementById(id);
const P = 1600;
let photoData = null;
let toastTimer = null;
let LANG = 'ko';
let PRICING_MODE = 'KR';
let customRateTouched = false;
const isEN = () => LANG === 'en';
const isPH = () => PRICING_MODE === 'PH';
const CURR = () => isPH() ? 'PHP' : 'KRW';
const CURRSYM = () => isPH() ? '₱' : '원';

function escHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg){
  const el = $('toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function numOr(id, def){
  const el = $(id);
  if(!el) return def;
  const v = parseFloat(el.value);
  return isFinite(v) && v >= 0 ? v : def;
}

function procCheck(){
  if(isPH()){
    const estEdc = window.__archStats ? window.__archStats.estDirect || 0 : 0;
    const isSmall = estEdc > 0 && estEdc <= 5000000;
    const ocmTxt = isSmall ? '12% (EDC ≤ ₱5M)' : '11% (EDC > ₱5M)';
    const cpTxt  = isSmall ? '10% (EDC ≤ ₱5M)' : '8% (EDC > ₱5M)';
    const msg = `Philippines DPWH Government Construction Basis (D.O. No. 30, s. 2025 · 12% VAT): Applied OCM ${ocmTxt}, Contractor's Profit ${cpTxt} on Estimated Direct Cost (EDC).`;
    return `<p style="font-size:14px;margin:0 0 8px">${msg}</p>` +
      tbl(['Status','Checklist Item'], [
        ['✔','Drawing index, general notes, and CAD sheet drafts generated'],
        ['✔','Philippines DPWH 2026 CMPD & DOLE NCR labor rates auto-applied (PHP)'],
        ['✔','D.O. 30 s. 2025 indirect cost structure (OCM + CP + 12% VAT) applied'],
        ['△','Licensed Civil/Structural Engineer review & seal (PE/SE) required'],
        ['△','Verify latest District Engineering Office (DEO) CMPD before ABC submission']
      ]);
  }
  const cost = numOr('cost', 20);
  const org = ($('org') && $('org').value) || 'state';
  const msg = org === 'state'
    ? (cost >= 30
      ? `추정 공사비 ${cost}억원: 국가기관 계약요청 대상 여부를 확인해야 합니다.`
      : `추정 공사비 ${cost}억원: 국가기관 기준(30억원) 미만 가능성이 있습니다.`)
    : '지방자치단체·기타 기관은 발주기관 기준을 직접 확인하세요.';
  return `<p style="font-size:14px;margin:0 0 8px">${msg}</p>` +
    tbl(['상태','점검 항목'], [
      ['✔','도면목록 및 일반사항 초안 생성'],
      ['✔','2026 참고 노임·자재·제비율 자동 적용 (KRW · 원문 대조 후 사용)'],
      ['✔','지하층·기초·터파기 도면 연동'],
      ['△','구조기술사 검토 및 날인 필요'],
      ['△','내역서·시방서 최종 대조 필요 (입찰공고일 기준 나라장터 단가 확인)']
    ]);
}

function txt(x, y, s, size = 260, rot = 0, anchor = 'middle'){
  const tr = rot ? ` transform="rotate(${rot} ${x} ${y})"` : '';
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#222"${tr}>${s}</text>`;
}

function hdim(x1, x2, y, label){
  const t = 150;
  return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#222" stroke-width="25"/>
  <line x1="${x1}" y1="${y-t}" x2="${x1}" y2="${y+t}" stroke="#222" stroke-width="25"/>
  <line x1="${x2}" y1="${y-t}" x2="${x2}" y2="${y+t}" stroke="#222" stroke-width="25"/>
  ${txt((x1+x2)/2, y-170, label, 260)}`;
}

function vdim(x, y1, y2, label){
  const t = 150;
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#222" stroke-width="25"/>
  <line x1="${x-t}" y1="${y1}" x2="${x+t}" y2="${y1}" stroke="#222" stroke-width="25"/>
  <line x1="${x-t}" y1="${y2}" x2="${x+t}" y2="${y2}" stroke="#222" stroke-width="25"/>
  ${txt(x-200, (y1+y2)/2, label, 260, -90)}`;
}

// CAD 여닫이문 (수평벽) — 어두운 목재 문짝 + 양단 문틀 + 90° 개폐 호 + 힌지 점
function doorH(cx, y, dir, w = 800, hingeRight = false){
  const hw = w / 2;
  const hx = hingeRight ? cx + hw : cx - hw;
  const ox = hingeRight ? cx - hw : cx + hw;
  const sweep = hingeRight ? (dir > 0 ? 0 : 1) : (dir > 0 ? 1 : 0);
  return `<rect x="${cx-hw}" y="${y-72}" width="${w}" height="144" fill="#fff"/>
  <rect x="${cx-hw-22}" y="${y-76}" width="44" height="152" fill="#111827"/>
  <rect x="${cx+hw-22}" y="${y-76}" width="44" height="152" fill="#111827"/>
  <line x1="${cx-hw}" y1="${y}" x2="${cx+hw}" y2="${y}" stroke="#cbd5e1" stroke-width="10"/>
  <line x1="${hx}" y1="${y}" x2="${hx}" y2="${y+dir*w}" stroke="#6b3e1b" stroke-width="44" stroke-linecap="square"/>
  <circle cx="${hx}" cy="${y}" r="34" fill="#111827"/>
  <path d="M${hx} ${y+dir*w} A${w} ${w} 0 0 ${sweep} ${ox} ${y}" fill="none" stroke="#475569" stroke-width="18" stroke-dasharray="58 38"/>`;
}

// CAD 여닫이문 (수직벽) — 어두운 목재 문짝 + 양단 문틀 + 90° 개폐 호 + 힌지 점
function doorV(x, cy, dir, w = 800, hingeBottom = false){
  const hw = w / 2;
  const hy = hingeBottom ? cy + hw : cy - hw;
  const oy = hingeBottom ? cy - hw : cy + hw;
  const sweep = hingeBottom ? (dir > 0 ? 1 : 0) : (dir > 0 ? 0 : 1);
  return `<rect x="${x-72}" y="${cy-hw}" width="144" height="${w}" fill="#fff"/>
  <rect x="${x-76}" y="${cy-hw-22}" width="152" height="44" fill="#111827"/>
  <rect x="${x-76}" y="${cy+hw-22}" width="152" height="44" fill="#111827"/>
  <line x1="${x}" y1="${cy-hw}" x2="${x}" y2="${cy+hw}" stroke="#cbd5e1" stroke-width="10"/>
  <line x1="${x}" y1="${hy}" x2="${x+dir*w}" y2="${hy}" stroke="#6b3e1b" stroke-width="44" stroke-linecap="square"/>
  <circle cx="${x}" cy="${hy}" r="34" fill="#111827"/>
  <path d="M${x+dir*w} ${hy} A${w} ${w} 0 0 ${sweep} ${x} ${oy}" fill="none" stroke="#475569" stroke-width="18" stroke-dasharray="58 38"/>`;
}

// CAD 미닫이/3연동 중문 (수평벽) — 갈색 목재 패널 + 문틀 + 이동 방향 화살표 (파란 유리창과 100% 구별!)
function slidingDoorH(cx, y, w = 1100, panels = 3){
  const hw = w / 2;
  if(panels === 1){
    const pw = Math.round(w * 0.62);
    const ax1 = cx + hw - 70, ax2 = cx - hw + 80;
    return `<rect x="${cx-hw}" y="${y-72}" width="${w}" height="144" fill="#fff"/>
    <rect x="${cx-hw-20}" y="${y-76}" width="40" height="152" fill="#111827"/>
    <rect x="${cx+hw-20}" y="${y-76}" width="40" height="152" fill="#111827"/>
    <line x1="${cx-hw-120}" y1="${y}" x2="${cx+hw}" y2="${y}" stroke="#94a3b8" stroke-width="10" stroke-dasharray="36 26"/>
    <rect x="${cx-hw+10}" y="${y-28}" width="${pw}" height="56" rx="6" fill="#92400e" stroke="#451a03" stroke-width="14"/>
    <line x1="${ax1}" y1="${y}" x2="${ax2+pw*0.35}" y2="${y}" stroke="#1f2937" stroke-width="14"/>
    <polygon points="${ax2+pw*0.35-42},${y} ${ax2+pw*0.35+18},${y-32} ${ax2+pw*0.35+18},${y+32}" fill="#1f2937"/>`;
  }
  const seg = w / 3;
  return `<rect x="${cx-hw}" y="${y-78}" width="${w}" height="156" fill="#fff"/>
  <rect x="${cx-hw-24}" y="${y-82}" width="48" height="164" fill="#111827"/>
  <rect x="${cx+hw-24}" y="${y-82}" width="48" height="164" fill="#111827"/>
  <line x1="${cx-hw}" y1="${y-52}" x2="${cx+hw}" y2="${y-52}" stroke="#94a3b8" stroke-width="10"/>
  <line x1="${cx-hw}" y1="${y+52}" x2="${cx+hw}" y2="${y+52}" stroke="#94a3b8" stroke-width="10"/>
  <rect x="${cx-hw+10}" y="${y-44}" width="${seg+55}" height="28" fill="#78350f" stroke="#451a03" stroke-width="10"/>
  <rect x="${cx-hw+seg-30}" y="${y-14}" width="${seg+60}" height="28" fill="#92400e" stroke="#451a03" stroke-width="10"/>
  <rect x="${cx+hw-seg-65}" y="${y+16}" width="${seg+55}" height="28" fill="#78350f" stroke="#451a03" stroke-width="10"/>
  <line x1="${cx-110}" y1="${y+95}" x2="${cx+110}" y2="${y+95}" stroke="#78350f" stroke-width="14"/>
  <polygon points="${cx-145},${y+95} ${cx-92},${y+68} ${cx-92},${y+122}" fill="#78350f"/>
  <polygon points="${cx+145},${y+95} ${cx+92},${y+68} ${cx+92},${y+122}" fill="#78350f"/>`;
}

// CAD 포켓 미닫이 / 3연동 도어 (수직벽) — 갈색 목재 패널 + 문틀 + 이동 방향 화살표 (파란 유리창과 100% 구별!)
function slidingDoorV(x, cy, w = 1000, panels = 3){
  const hw = w / 2;
  if(panels === 1){
    const pw = Math.round(w * 0.62);
    const ay1 = cy + hw - 70, ay2 = cy - hw + 80;
    return `<rect x="${x-72}" y="${cy-hw}" width="144" height="${w}" fill="#fff"/>
    <rect x="${x-76}" y="${cy-hw-20}" width="152" height="40" fill="#111827"/>
    <rect x="${x-76}" y="${cy+hw-20}" width="152" height="40" fill="#111827"/>
    <line x1="${x}" y1="${cy-hw-120}" x2="${x}" y2="${cy+hw}" stroke="#94a3b8" stroke-width="10" stroke-dasharray="36 26"/>
    <rect x="${x-28}" y="${cy-hw+10}" width="56" height="${pw}" rx="6" fill="#92400e" stroke="#451a03" stroke-width="14"/>
    <line x1="${x}" y1="${ay1}" x2="${x}" y2="${ay2+pw*0.35}" stroke="#1f2937" stroke-width="14"/>
    <polygon points="${x},${ay2+pw*0.35-42} ${x-32},${ay2+pw*0.35+18} ${x+32},${ay2+pw*0.35+18}" fill="#1f2937"/>`;
  }
  const seg = w / 3;
  return `<rect x="${x-78}" y="${cy-hw}" width="156" height="${w}" fill="#fff"/>
  <rect x="${x-82}" y="${cy-hw-24}" width="164" height="48" fill="#111827"/>
  <rect x="${x-82}" y="${cy+hw-24}" width="164" height="48" fill="#111827"/>
  <line x1="${x-52}" y1="${cy-hw}" x2="${x-52}" y2="${cy+hw}" stroke="#94a3b8" stroke-width="10"/>
  <line x1="${x+52}" y1="${cy-hw}" x2="${x+52}" y2="${cy+hw}" stroke="#94a3b8" stroke-width="10"/>
  <rect x="${x-44}" y="${cy-hw+10}" width="28" height="${seg+55}" fill="#78350f" stroke="#451a03" stroke-width="10"/>
  <rect x="${x-14}" y="${cy-hw+seg-30}" width="28" height="${seg+60}" fill="#92400e" stroke="#451a03" stroke-width="10"/>
  <rect x="${x+16}" y="${cy+hw-seg-65}" width="28" height="${seg+55}" fill="#78350f" stroke="#451a03" stroke-width="10"/>`;
}

// CAD 유리 창호 (수평벽) — 하늘색 유리면 + 검은 창틀/외측 턱선 + 복층유리 선
function winH(x1, x2, y){
  const w = x2 - x1;
  return `<rect x="${x1}" y="${y-95}" width="${w}" height="190" fill="#e0f2fe"/>
  <rect x="${x1}" y="${y-82}" width="${w}" height="164" fill="none" stroke="#0f172a" stroke-width="18"/>
  <line x1="${x1}" y1="${y-28}" x2="${x2}" y2="${y-28}" stroke="#0284c7" stroke-width="20"/>
  <line x1="${x1}" y1="${y+28}" x2="${x2}" y2="${y+28}" stroke="#0284c7" stroke-width="20"/>
  <line x1="${(x1+x2)/2}" y1="${y-72}" x2="${(x1+x2)/2}" y2="${y+72}" stroke="#0369a1" stroke-width="16"/>
  <rect x="${x1-16}" y="${y-88}" width="32" height="176" fill="#0f172a"/>
  <rect x="${x2-16}" y="${y-88}" width="32" height="176" fill="#0f172a"/>`;
}

// CAD 유리 창호 (수직벽) — 하늘색 유리면 + 검은 창틀/외측 턱선 + 복층유리 선
function winV(x, y1, y2){
  const h = y2 - y1;
  return `<rect x="${x-95}" y="${y1}" width="190" height="${h}" fill="#e0f2fe"/>
  <rect x="${x-82}" y="${y1}" width="164" height="${h}" fill="none" stroke="#0f172a" stroke-width="18"/>
  <line x1="${x-28}" y1="${y1}" x2="${x-28}" y2="${y2}" stroke="#0284c7" stroke-width="20"/>
  <line x1="${x+28}" y1="${y1}" x2="${x+28}" y2="${y2}" stroke="#0284c7" stroke-width="20"/>
  <line x1="${x-72}" y1="${(y1+y2)/2}" x2="${x+72}" y2="${(y1+y2)/2}" stroke="#0369a1" stroke-width="16"/>
  <rect x="${x-88}" y="${y1-16}" width="176" height="32" fill="#0f172a"/>
  <rect x="${x-88}" y="${y2-16}" width="176" height="32" fill="#0f172a"/>`;
}

// CAD 문 부호 원형 배지 (D1~D5)
function tagDoor(x, y, code){
  const fs = code.length >= 3 ? 115 : 132;
  return `<circle cx="${x}" cy="${y}" r="165" fill="#fffbeb" stroke="#78350f" stroke-width="22"/>
  <text x="${x}" y="${y+Math.round(fs*0.36)}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#451a03">${code}</text>`;
}

// CAD 창호 부호 마름모 배지 (W1~W5)
function tagWin(x, y, code){
  return `<polygon points="${x},${y-190} ${x+190},${y} ${x},${y+190} ${x-190},${y}" fill="#eff6ff" stroke="#0284c7" stroke-width="22"/>
  <text x="${x}" y="${y+46}" font-size="126" font-weight="800" text-anchor="middle" fill="#0369a1">${code}</text>`;
}

// 북쪽 방위표 (N)
function northArrow(x, y){
  return `<circle cx="${x}" cy="${y}" r="280" fill="#fff" stroke="#1e293b" stroke-width="22"/>
  <polygon points="${x},${y-260} ${x-95},${y+105} ${x},${y+25}" fill="#1e293b"/>
  <polygon points="${x},${y-260} ${x+95},${y+105} ${x},${y+25}" fill="#fff" stroke="#1e293b" stroke-width="16"/>
  <text x="${x}" y="${y-345}" font-size="220" font-weight="800" text-anchor="middle" fill="#1e293b">N</text>`;
}

// 평면도 하단 창호/기호 미니 범례 (전문가 완성형 도면 표기)
function planSymbolKey(x0, y0, W, en){
  const bw = Math.max(5400, W);
  const bh = 540;
  const cols = 6;
  const cw = bw / cols;
  const items = [
    { icon: `<line x1="0" y1="20" x2="220" y2="20" stroke="#cbd5e1" stroke-width="10"/><line x1="0" y1="20" x2="0" y2="-130" stroke="#6b3e1b" stroke-width="32"/><path d="M0 -130 A150 150 0 0 1 150 20" fill="none" stroke="#475569" stroke-width="16" stroke-dasharray="40 28"/>`, label: en ? 'Swing Door' : '여닫이문' },
    { icon: `<line x1="-20" y1="0" x2="240" y2="0" stroke="#94a3b8" stroke-width="10" stroke-dasharray="30 20"/><rect x="10" y="-22" width="140" height="44" rx="5" fill="#92400e" stroke="#451a03" stroke-width="12"/><polygon points="220,0 175,-24 175,24" fill="#1f2937"/>`, label: en ? 'Sliding Door' : '미닫이문' },
    { icon: `<rect x="0" y="-28" width="105" height="18" fill="#78350f"/><rect x="75" y="-9" width="105" height="18" fill="#92400e"/><rect x="150" y="10" width="105" height="18" fill="#78350f"/>`, label: en ? '3-Panel Airlock' : '3연동 중문' },
    { icon: `<rect x="0" y="-42" width="240" height="84" fill="#e0f2fe" stroke="#0f172a" stroke-width="14"/><line x1="0" y1="-14" x2="240" y2="-14" stroke="#0284c7" stroke-width="16"/><line x1="0" y1="14" x2="240" y2="14" stroke="#0284c7" stroke-width="16"/>`, label: en ? 'Window (Glass)' : '창호 (유리)' },
    { icon: `<circle cx="45" cy="0" r="88" fill="#fffbeb" stroke="#78350f" stroke-width="18"/><text x="45" y="34" font-size="95" font-weight="800" text-anchor="middle" fill="#451a03">D</text><polygon points="230,-100 330,0 230,100 130,0" fill="#eff6ff" stroke="#0284c7" stroke-width="18"/><text x="230" y="34" font-size="95" font-weight="800" text-anchor="middle" fill="#0369a1">W</text>`, label: en ? 'Mark (D/W)' : '부호 (문/창)' },
    { icon: `<line x1="0" y1="0" x2="240" y2="0" stroke="#dc2626" stroke-width="22" stroke-dasharray="70 36"/><circle cx="45" cy="0" r="46" fill="#fee2e2" stroke="#dc2626" stroke-width="16"/>`, label: en ? 'Wet Wall (PS)' : '배관벽 (PS)' }
  ];
  let out = `<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" fill="#f8fafc" stroke="#334155" stroke-width="22"/>`;
  items.forEach((it, i) => {
    const cx = x0 + i * cw + cw * 0.14;
    const cy = y0 + bh * 0.44;
    if(i > 0) out += `<line x1="${x0 + i * cw}" y1="${y0 + 70}" x2="${x0 + i * cw}" y2="${y0 + bh - 70}" stroke="#cbd5e1" stroke-width="12"/>`;
    out += `<g transform="translate(${cx},${cy})">${it.icon}</g>`;
    out += `<text x="${x0 + i * cw + cw * 0.50}" y="${y0 + bh - 72}" font-size="165" font-weight="700" text-anchor="middle" fill="#1e293b">${it.label}</text>`;
  });
  return out;
}

function room(x, y, w, h, name, showArea = true, cyOffset = 0){
  const minDim = Math.min(w, h);
  const fName = Math.min(280, Math.max(155, Math.round(minDim * 0.135)));
  const fArea = Math.min(220, Math.max(130, Math.round(fName * 0.78)));
  const cx = x + w / 2;
  const cy = y + h / 2 + cyOffset;
  let out = `<text x="${cx}" y="${showArea ? cy - fArea * 0.25 : cy + fName * 0.35}" font-size="${fName}" font-weight="700" text-anchor="middle" fill="#1e293b" stroke="#fff" stroke-width="55" paint-order="stroke">${name}</text>`;
  if(showArea){
    out += `<text x="${cx}" y="${cy + fArea * 0.95}" font-size="${fArea}" text-anchor="middle" fill="#475569" stroke="#fff" stroke-width="45" paint-order="stroke">${(w*h/1e6).toFixed(1)}㎡</text>`;
  }
  return out;
}

const C_E = '#d97706', C_C = '#059669', C_M = '#7c3aed', C_R = '#dc2626';
const SYM = {
  outlet: (x,y) => `<circle cx="${x}" cy="${y}" r="115" fill="#fff" stroke="${C_E}" stroke-width="24"/><line x1="${x-115}" y1="${y}" x2="${x+115}" y2="${y}" stroke="${C_E}" stroke-width="22"/>`,
  ac:     (x,y) => `<circle cx="${x}" cy="${y}" r="130" fill="#fff7ed" stroke="${C_E}" stroke-width="24"/>` + txt(x, y+60, 'AC', 145),
  wp:     (x,y) => `<circle cx="${x}" cy="${y}" r="125" fill="#eff6ff" stroke="${C_E}" stroke-width="24"/>` + txt(x, y+55, 'WP', 135),
  light:  (x,y) => `<circle cx="${x}" cy="${y}" r="145" fill="#fff" stroke="${C_E}" stroke-width="24"/><line x1="${x-145}" y1="${y}" x2="${x+145}" y2="${y}" stroke="${C_E}" stroke-width="18"/><line x1="${x}" y1="${y-145}" x2="${x}" y2="${y+145}" stroke="${C_E}" stroke-width="18"/>`,
  smoke:  (x,y) => `<circle cx="${x}" cy="${y}" r="115" fill="#fef2f2" stroke="${C_R}" stroke-width="20"/>` + txt(x, y+55, 'S', 145),
  em:     (x,y) => `<rect x="${x-150}" y="${y-95}" width="300" height="190" rx="22" fill="#dcfce7" stroke="#15803d" stroke-width="20"/>` + txt(x, y+58, 'EM', 145),
  sw:     (x,y) => `<circle cx="${x}" cy="${y}" r="95" fill="#fffbeb" stroke="${C_E}" stroke-width="20"/>` + txt(x, y+55, 'S', 145),
  db:     (x,y) => `<rect x="${x-200}" y="${y-170}" width="400" height="340" fill="#fde68a" stroke="${C_E}" stroke-width="26"/><line x1="${x-200}" y1="${y+170}" x2="${x+200}" y2="${y-170}" stroke="${C_E}" stroke-width="16"/>` + txt(x, y+68, 'DB', 195),
  gnd:    (x,y) => `<line x1="${x}" y1="${y-110}" x2="${x}" y2="${y+15}" stroke="${C_E}" stroke-width="22"/><line x1="${x-110}" y1="${y+15}" x2="${x+110}" y2="${y+15}" stroke="${C_E}" stroke-width="22"/><line x1="${x-70}" y1="${y+65}" x2="${x+70}" y2="${y+65}" stroke="${C_E}" stroke-width="20"/><line x1="${x-32}" y1="${y+110}" x2="${x+32}" y2="${y+110}" stroke="${C_E}" stroke-width="18"/>`,
  tag:    t => (x,y) => `<rect x="${x-170}" y="${y-145}" width="340" height="290" rx="24" fill="#fff" stroke="${C_C}" stroke-width="24"/>` + txt(x, y+62, t, 165),
  idf:    t => (x,y) => `<rect x="${x-215}" y="${y-170}" width="430" height="340" fill="#d1fae5" stroke="${C_C}" stroke-width="26"/>` + txt(x, y+68, t || 'IDF', 180),
  ap:     (x,y) => `<circle cx="${x}" cy="${y}" r="135" fill="#ecfdf5" stroke="${C_C}" stroke-width="22" stroke-dasharray="50 28"/>` + txt(x, y+56, 'AP', 145),
  cam:    (x,y) => `<polygon points="${x-145},${y-95} ${x+80},${y-95} ${x+145},${y} ${x+80},${y+95} ${x-145},${y+95}" fill="#ecfdf5" stroke="${C_C}" stroke-width="20"/>` + txt(x-20, y+50, 'C', 130),
  vp:     (x,y) => `<rect x="${x-150}" y="${y-125}" width="300" height="250" rx="30" fill="#f0fdf4" stroke="${C_C}" stroke-width="22"/>` + txt(x, y+56, 'VP', 145),
  dist:   (x,y) => `<rect x="${x-250}" y="${y-190}" width="500" height="380" fill="#ede9fe" stroke="${C_M}" stroke-width="25"/>` + txt(x, y+70, '분배기', 185),
  vent:   (x,y) => `<circle cx="${x}" cy="${y}" r="190" fill="#fff" stroke="${C_M}" stroke-width="25"/>` + txt(x, y+65, '환기', 160),
  pipe:   (x,y) => `<line x1="${x-200}" y1="${y}" x2="${x+200}" y2="${y}" stroke="${C_R}" stroke-width="25" stroke-dasharray="120 60"/>`
};

// ===== 성능 최적화: 렌더 사이클 메모이제이션 캐시 =====
let _lpCache = new Map();
let _qtyCache = null;
let _cmCache = null;
let _planSvgCache = new Map();
let _birdEyeCache = new Map();
let _docFragCache = new Map();
let _lastHtmlMap = new Map();
let _lastRenderSig = '';
let _lastPartBoxHtml = '';
function clearRenderCaches(){
  _lpCache.clear();
  _qtyCache = null;
  _cmCache = null;
  _planSvgCache.clear();
  _birdEyeCache.clear();
  _docFragCache.clear();
  _lastRenderSig = '';
}
function cachedFrag(key, fn){
  if(_docFragCache.has(key)) return _docFragCache.get(key);
  const v = fn();
  _docFragCache.set(key, v);
  return v;
}
function setHTMLFast(id, html){
  const el = $(id);
  if(!el) return;
  if(_lastHtmlMap.get(id) === html && (el.childNodes.length > 0 || html === '')) return;
  _lastHtmlMap.set(id, html);
  el.innerHTML = html;
}

const DEFS_SVG = `<defs>
  <pattern id="wood" width="400" height="400" patternUnits="userSpaceOnUse"><rect width="400" height="400" fill="#ead7b0"/><line x1="0" y1="100" x2="400" y2="100" stroke="#c9a96e" stroke-width="12"/><line x1="0" y1="300" x2="400" y2="300" stroke="#c9a96e" stroke-width="12"/></pattern>
  <pattern id="tile" width="500" height="500" patternUnits="userSpaceOnUse"><rect width="500" height="500" fill="#e6f1f7"/><path d="M0 0H500M0 0V500" stroke="#9fc3d9" stroke-width="12" fill="none"/></pattern>
  <pattern id="deck" width="300" height="300" patternUnits="userSpaceOnUse"><rect width="300" height="300" fill="#dcbb8a"/><line x1="0" y1="0" x2="300" y2="0" stroke="#a9834f" stroke-width="10"/></pattern>
  <pattern id="hatch" width="200" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="200" height="200" fill="#e5e5e5"/><line x1="0" y1="0" x2="0" y2="200" stroke="#444" stroke-width="40"/></pattern>
</defs>`;

function svgWrap(body, w, h){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-P} ${-P} ${w+2*P} ${h+2*P}">${DEFS_SVG}${body}</svg>`;
}
function svgBox(body, x0, y0, w, h){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}">${DEFS_SVG}${body}</svg>`;
}

function legend(W){
  const en = isEN();
  const x0 = W + 280;
  const col1 = [
    [SYM.db, en ? 'Panel DB' : '분전반'],
    [SYM.light, en ? 'Ceiling Light' : '천장 조명'],
    [SYM.outlet, en ? 'Outlet' : '콘센트'],
    [SYM.ac, en ? 'AC Outlet' : '에어컨전용'],
    [SYM.wp, en ? 'WP Outlet' : '방수콘센트'],
    [SYM.sw, en ? 'Switch' : '스위치'],
    [SYM.smoke, en ? 'Smoke Det.' : '화재감지기'],
    [SYM.em, en ? 'Exit/EM Lt' : '비상·유도등'],
    [SYM.gnd, en ? 'Ground E3' : '접지극(E3)']
  ];
  const col2 = [
    [SYM.idf('IDF'), en ? 'IDF/MDF Box' : '통신단자함'],
    [SYM.tag('LAN'), en ? 'LAN Cat.6' : '랜 단자'],
    [SYM.tag('TV'), en ? 'TV Coax' : 'TV 단자'],
    [SYM.tag('TEL'), en ? 'Tel / Wallpad' : '전화·월패드'],
    [SYM.ap, en ? 'Wi-Fi AP' : '무선 AP'],
    [SYM.vp, en ? 'Video Phone' : '비디오폰'],
    [SYM.cam, en ? 'CCTV Cam' : 'CCTV'],
    [SYM.dist, en ? 'Manifold' : '온돌 분배기'],
    [SYM.vent, en ? 'Exhaust Fan' : '욕실 환기팬']
  ];
  const rows = Math.max(col1.length, col2.length);
  const bw = 2050, bh = rows * 200 + 260;
  let out = `<rect x="${x0}" y="0" width="${bw}" height="${bh}" rx="36" fill="#fff" stroke="#222" stroke-width="24"/>`;
  out += txt(x0 + bw/2, 130, en ? 'MEP LEGEND' : '전기·통신·기계 범례', 165);
  col1.forEach(([fn, label], k) => {
    const y = 300 + k * 200;
    out += `<g transform="translate(${x0 + 250},${y}) scale(0.58)">${fn(0, 0)}</g>`;
    out += `<text x="${x0 + 440}" y="${y + 52}" font-size="145" fill="#222">${label}</text>`;
  });
  col2.forEach(([fn, label], k) => {
    const y = 300 + k * 200;
    out += `<g transform="translate(${x0 + 1230},${y}) scale(0.58)">${fn(0, 0)}</g>`;
    out += `<text x="${x0 + 1420}" y="${y + 52}" font-size="145" fill="#222">${label}</text>`;
  });
  return out;
}

// ===== 층별 배치 · 계단실 코어 모델 =====
let floorConfigs = {};
let activeCfgFloor = '1F';
let activeViewFloor = '1F';

const FLOOR_TYPES_KO = {
  ldk: '주거 LDK + 침실 스위트',
  bedrooms: '상층 가족실 + 침실 전용',
  studio: '오픈 스튜디오 · 업무 공간',
  terrace: '펜트하우스 + 루프 테라스',
  parking: '필로티 · 주차장 + 코어',
  utility: '지하 기계 · 창고 · 주차'
};
const FLOOR_TYPES_EN = {
  ldk: 'Residential LDK + Suites',
  bedrooms: 'Upper Family Lounge + Suites',
  studio: 'Open Studio / Office Loft',
  terrace: 'Penthouse + Roof Terrace',
  parking: 'Ground Pilotis / Parking',
  utility: 'Basement Utility / Parking'
};

function getFloorKeys(F, BF){
  const keys = [];
  for(let b = BF; b >= 1; b--) keys.push(`B${b}`);
  for(let f = 1; f <= F; f++) keys.push(`${f}F`);
  return keys;
}

function resolveDefaultStairType(F, BF){
  const el = $('stairType');
  const raw = el ? el.value : 'auto';
  if(raw === 'auto') return (F > 1 || BF > 0) ? 'u' : 'none';
  return raw;
}

function resolveDefaultStairPos(){
  const el = $('stairPos');
  return el ? el.value : 'center-n';
}

function getFloorSpec(key, W, D, H, globalNR, globalNB, F, BF){
  const isBase = key.startsWith('B');
  const levelNum = parseInt(key.replace(/[^0-9]/g, ''), 10) || 1;
  const saved = (floorConfigs && floorConfigs[key]) || {};
  const defaultType = isBase ? 'utility' : (levelNum === 1 ? 'ldk' : (F >= 3 && levelNum === F ? 'terrace' : 'bedrooms'));
  const type = saved.type || defaultType;
  const nR = Math.max(1, Math.min(6, Math.round(saved.rooms != null ? Number(saved.rooms) : globalNR)));
  const nB = Math.max(1, Math.min(7, Math.round(saved.baths != null ? Number(saved.baths) : (isBase ? 1 : (levelNum === 1 ? globalNB : Math.min(7, Math.max(1, nR)))))));
  const globalST = resolveDefaultStairType(F, BF);
  const globalSP = resolveDefaultStairPos();
  const stairType = (!saved.stairType || saved.stairType === 'inherit') ? globalST : saved.stairType;
  const stairPos = (!saved.stairPos || saved.stairPos === 'inherit') ? globalSP : saved.stairPos;
  const keys = getFloorKeys(F, BF);
  const orderIdx = Math.max(0, keys.indexOf(key));
  const hasBelow = orderIdx > 0;
  const hasAbove = orderIdx < keys.length - 1;
  const elevMm = isBase ? -levelNum * H : (levelNum - 1) * H + 150;
  const labelKo = isBase ? `지하 ${levelNum}층` : `${levelNum}층`;
  const labelEn = isBase ? `Basement B${levelNum}` : `${levelNum}F`;
  return {
    key, isBase, levelNum, type, nR, nB,
    stairType, stairPos,
    hasStair: stairType !== 'none',
    hasBelow, hasAbove,
    hasEntrance: !isBase && levelNum === 1,
    elevMm, labelKo, labelEn, F, BF, H,
    orderIdx, totalFloors: keys.length,
    isAlignedStair: stairPos === globalSP && stairType === globalST
  };
}

function computeStairGeometry(W, D, H, xWL, xWR, isOneBed, stairType, stairPos){
  if(!stairType || stairType === 'none') return null;
  const risers = Math.max(12, Math.min(20, Math.round(Math.max(2000, H) / 175)));
  const riserH = Math.round(H / risers);
  const tread = 260;
  const cw = isOneBed ? (W - xWL) : (xWR - xWL);
  const leftW = xWL;
  const rightW = isOneBed ? (W - xWL) : (W - xWR);
  let x = xWL, y = 0, w = 1800, h = 2100, outerWall = 'top', doorEdge = 'bottom';

  if(stairPos === 'center-n'){
    const maxW = stairType === 'straight' ? 1280 : Math.min(2100, Math.round(cw * 0.50));
    w = Math.min(maxW, Math.max(1050, Math.round(cw * (stairType === 'straight' ? 0.34 : 0.46))));
    h = stairType === 'straight'
      ? Math.min(2600, Math.max(1750, Math.round(D * 0.34)))
      : Math.min(2250, Math.max(1500, Math.round(D * 0.28)));
    x = xWL;
    y = 0;
    outerWall = 'top';
    doorEdge = 'bottom';
  } else if(stairPos === 'left-n'){
    w = leftW;
    h = stairType === 'straight'
      ? Math.min(2500, Math.max(1700, Math.round(D * 0.32)))
      : Math.min(2150, Math.max(1480, Math.round(D * 0.26)));
    x = 0; y = 0;
    outerWall = 'left';
    doorEdge = 'right';
  } else if(stairPos === 'right-n'){
    w = rightW;
    h = stairType === 'straight'
      ? Math.min(2500, Math.max(1700, Math.round(D * 0.32)))
      : Math.min(2150, Math.max(1480, Math.round(D * 0.26)));
    x = isOneBed ? xWL : xWR; y = 0;
    outerWall = 'right';
    doorEdge = 'left';
  } else if(stairPos === 'left-s'){
    w = leftW;
    h = stairType === 'straight'
      ? Math.min(2500, Math.max(1700, Math.round(D * 0.32)))
      : Math.min(2150, Math.max(1480, Math.round(D * 0.26)));
    x = 0; y = D - h;
    outerWall = 'left';
    doorEdge = 'right';
  } else { // right-s
    w = rightW;
    h = stairType === 'straight'
      ? Math.min(2500, Math.max(1700, Math.round(D * 0.32)))
      : Math.min(2150, Math.max(1480, Math.round(D * 0.26)));
    x = isOneBed ? xWL : xWR; y = D - h;
    outerWall = 'right';
    doorEdge = 'left';
  }
  return { x, y, w, h, type: stairType, pos: stairPos, risers, riserH, tread, outerWall, doorEdge };
}

function drawStairSVG(st, hasBelow, hasAbove, en){
  if(!st) return '';
  const { x, y, w, h, type, risers, riserH } = st;
  const pad = 70;
  const ix = x + pad, iy = y + pad, iw = Math.max(300, w - pad * 2), ih = Math.max(300, h - pad * 2);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f1f5f9"/>`;
  s += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#ffffff" stroke="#334155" stroke-width="18"/>`;

  const dirText = hasAbove && hasBelow ? 'UP·DN' : (hasAbove ? 'UP' : (hasBelow ? 'DN' : 'UP'));
  if(type === 'u'){
    const halfW = iw / 2;
    const landH = Math.min(Math.round(ih * 0.34), Math.round(halfW * 0.92));
    const runH = ih - landH;
    const nStep = Math.max(5, Math.min(9, Math.floor(risers / 2)));
    const dy = runH / nStep;
    // 참(Landing)
    s += `<rect x="${ix}" y="${iy}" width="${iw}" height="${landH}" fill="#e2e8f0" stroke="#475569" stroke-width="14"/>`;
    // 좌·우 계단 단
    for(let k = 1; k < nStep; k++){
      const sy = iy + landH + k * dy;
      s += `<line x1="${ix}" y1="${sy}" x2="${ix + halfW - 22}" y2="${sy}" stroke="#475569" stroke-width="13"/>`;
      s += `<line x1="${ix + halfW + 22}" y1="${sy}" x2="${ix + iw}" y2="${sy}" stroke="#475569" stroke-width="13"/>`;
    }
    // 중앙 난간/디바이더
    s += `<rect x="${ix + halfW - 22}" y="${iy + landH}" width="44" height="${runH}" fill="#cbd5e1" stroke="#334155" stroke-width="14"/>`;
    // 보행 화살표 (좌측 상행, 우측 하행)
    const lx = ix + halfW * 0.5, rx = ix + halfW * 1.5;
    s += `<line x1="${lx}" y1="${iy + ih - 90}" x2="${lx}" y2="${iy + landH * 0.55}" stroke="#0f172a" stroke-width="20"/>`;
    s += `<polygon points="${lx},${iy + landH * 0.42} ${lx-65},${iy + landH * 0.65} ${lx+65},${iy + landH * 0.65}" fill="#0f172a"/>`;
    s += `<line x1="${rx}" y1="${iy + landH * 0.55}" x2="${rx}" y2="${iy + ih - 90}" stroke="#0f172a" stroke-width="16" stroke-dasharray="60 36"/>`;
    s += `<polygon points="${rx},${iy + ih - 50} ${rx-60},${iy + ih - 140} ${rx+60},${iy + ih - 140}" fill="#0f172a"/>`;
  } else if(type === 'l'){
    const landS = Math.min(Math.round(Math.min(iw, ih) * 0.44), 950);
    s += `<rect x="${ix}" y="${iy}" width="${landS}" height="${landS}" fill="#e2e8f0" stroke="#475569" stroke-width="14"/>`;
    const runH = ih - landS;
    const n1 = Math.max(4, Math.min(8, Math.floor(risers / 2)));
    for(let k = 1; k < n1; k++){
      const sy = iy + landS + k * (runH / n1);
      s += `<line x1="${ix}" y1="${sy}" x2="${ix + landS}" y2="${sy}" stroke="#475569" stroke-width="13"/>`;
    }
    const runW = iw - landS;
    const n2 = Math.max(4, Math.min(8, risers - n1));
    for(let k = 1; k < n2; k++){
      const sx = ix + landS + k * (runW / n2);
      s += `<line x1="${sx}" y1="${iy}" x2="${sx}" y2="${iy + landS}" stroke="#475569" stroke-width="13"/>`;
    }
    // L형 진행선
    s += `<polyline points="${ix + landS/2},${iy + ih - 90} ${ix + landS/2},${iy + landS/2} ${ix + iw - 90},${iy + landS/2}" fill="none" stroke="#0f172a" stroke-width="20"/>`;
    s += `<polygon points="${ix + iw - 55},${iy + landS/2} ${ix + iw - 145},${iy + landS/2 - 60} ${ix + iw - 145},${iy + landS/2 + 60}" fill="#0f172a"/>`;
  } else {
    // 일자형 계단
    const nStep = Math.max(6, Math.min(12, Math.round(risers * 0.72)));
    const dy = ih / nStep;
    for(let k = 1; k < nStep; k++){
      const sy = iy + k * dy;
      s += `<line x1="${ix}" y1="${sy}" x2="${ix + iw}" y2="${sy}" stroke="#475569" stroke-width="13"/>`;
    }
    const cx = ix + iw / 2;
    s += `<line x1="${cx}" y1="${iy + ih - 90}" x2="${cx}" y2="${iy + 110}" stroke="#0f172a" stroke-width="20"/>`;
    s += `<polygon points="${cx},${iy + 55} ${cx-65},${iy + 150} ${cx+65},${iy + 150}" fill="#0f172a"/>`;
  }
  // 계단 절단 지그재그 선 (1층 및 상행 시 표현)
  if(hasAbove && !hasBelow){
    const by = iy + Math.round(ih * 0.56);
    s += `<polyline points="${ix},${by} ${ix+iw*0.42},${by} ${ix+iw*0.48},${by-85} ${ix+iw*0.52},${by+85} ${ix+iw*0.58},${by} ${ix+iw},${by}" fill="none" stroke="#dc2626" stroke-width="16"/>`;
  }
  const fs = Math.min(190, Math.max(125, Math.round(Math.min(w, h) * 0.11)));
  s += `<text x="${x + w/2}" y="${y + h/2 - 20}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#0f172a" stroke="#fff" stroke-width="48" paint-order="stroke">${en ? 'STAIR' : '계단실'}</text>`;
  s += `<text x="${x + w/2}" y="${y + h/2 + Math.round(fs*0.95)}" font-size="${Math.round(fs*0.72)}" font-weight="700" text-anchor="middle" fill="#334155" stroke="#fff" stroke-width="40" paint-order="stroke">${dirText} · ${risers}R@${riserH}</text>`;
  return s;
}

// A-407 계단 상세도 (1/20 단면)
function stairDetail(H, stairType = 'u'){
  const en = isEN();
  const risers = Math.max(12, Math.min(20, Math.round(Math.max(2000, H) / 175)));
  const riserH = Math.round(H / risers);
  const tread = 260;
  const halfR = stairType === 'straight' ? Math.min(10, risers) : Math.ceil(risers / 2);
  const runW = halfR * tread;
  const runH = halfR * riserH;
  let pts = `0,${runH}`;
  for(let k = 0; k < halfR; k++){
    const px = k * tread;
    const py = runH - (k + 1) * riserH;
    pts += ` ${px},${py} ${px + tread},${py}`;
  }
  const topX = runW + 900;
  pts += ` ${topX},0 ${topX},150 ${runW + 40},150 180,${runH} 0,${runH}`;
  let s = `<polygon points="${pts}" fill="url(#hatch)" stroke="#0f172a" stroke-width="22"/>`;
  // 난간 (높이 900mm)
  s += `<polyline points="130,${runH - 900} ${runW},${-900} ${topX - 60},${-900}" fill="none" stroke="#1e293b" stroke-width="24"/>`;
  s += `<line x1="130" y1="${runH}" x2="130" y2="${runH - 900}" stroke="#334155" stroke-width="18"/>`;
  s += `<line x1="${runW}" y1="0" x2="${runW}" y2="${-900}" stroke="#334155" stroke-width="18"/>`;
  s += `<line x1="${topX - 60}" y1="0" x2="${topX - 60}" y2="${-900}" stroke="#334155" stroke-width="18"/>`;
  s += hdim(0, tread, runH + 340, `T=${tread}`);
  s += vdim(-280, runH - riserH, runH, `R=${riserH}`);
  s += vdim(topX + 260, -900, 0, '900');
  s += txt(topX / 2, runH + 680, en ? `Stair Detail (${risers}R @${riserH}, T=${tread}, Handrail 900)` : `계단 상세도 (${risers}단 R=${riserH} / T=${tread} / 난간 900)`, 180);
  return svgBox(s, -600, -1200, topX + 1250, runH + 2150);
}

function planLayout(W, D, nR, nB, floorOpt = null){
  const fType = (floorOpt && floorOpt.type) || 'ldk';
  nR = Math.max(1, Math.min(6, Math.round(nR || 3)));
  nB = Math.max(1, Math.min(7, Math.round(nB || (nR + 1))));
  const lpKey = `${W}|${D}|${nR}|${nB}|${fType}|${(floorOpt&&floorOpt.stairType)||'none'}|${(floorOpt&&floorOpt.stairPos)||'center-n'}|${(floorOpt&&floorOpt.H)||2700}|${floorOpt&&floorOpt.hasEntrance!==undefined?Number(!!floorOpt.hasEntrance):'a'}`;
  const cachedLP = _lpCache.get(lpKey);
  if(cachedLP) return cachedLP;
  const _res = _planLayoutImpl(W, D, nR, nB, floorOpt, fType);
  _lpCache.set(lpKey, _res);
  return _res;
}
function _planLayoutImpl(W, D, nR, nB, floorOpt, fType){

  // 건축가형 좌우 날개·중앙 오픈 LDK 빌라 (Split-Wing Suite Villa)
  // - 전 층 계단실 수직 코어 연동 + 층별 독립 용도/방/욕실 구성 지원
  const isOneBed = nR === 1;
  const xWL = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.32);
  const xWR = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.68);
  const stairH = (floorOpt && floorOpt.H) || 2700;
  const stairType = (floorOpt && floorOpt.stairType) || 'none';
  const stairPos = (floorOpt && floorOpt.stairPos) || 'center-n';
  const stairCore = computeStairGeometry(W, D, stairH, xWL, xWR, isOneBed, stairType, stairPos);

  const hasEntrance = floorOpt && floorOpt.hasEntrance !== undefined ? !!floorOpt.hasEntrance : (fType === 'ldk' || fType === 'parking');
  const isTerrace = fType === 'terrace';
  const effD = isTerrace ? Math.max(3200, Math.round(D * 0.66)) : D;
  const terraceBox = isTerrace ? { x: 0, y: effD, w: W, h: D - effD } : null;

  // 스튜디오/주차장 특수 평면
  if(fType === 'studio' || fType === 'parking'){
    const baths = [];
    const bw = Math.min(2000, Math.max(1450, Math.round(W * 0.20)));
    const bh = Math.min(1800, Math.max(1350, Math.round(effD * 0.25)));
    let bx = W - bw, by = 0;
    if(stairCore && stairCore.pos === 'right-n') bx = 0;
    const guestBox = nB >= 1 ? { idx: 0, kind: 'guest', roomIdx: -1, outerWall: bx === 0 ? 'left' : 'right', wetEdge: 'bottom', x: bx, y: by, w: bw, h: bh, isOnlyCommon: true } : null;
    if(guestBox) baths.push(guestBox);
    const foyerBox = hasEntrance ? {
      x: Math.round(W * 0.38), y: effD - Math.min(1350, Math.round(effD * 0.19)),
      w: Math.min(2100, Math.round(W * 0.24)), h: Math.min(1350, Math.round(effD * 0.19)),
      doorX: Math.round(W * 0.50), midDoorX: Math.round(W * 0.50), side: 'center'
    } : { x: 0, y: 0, w: 0, h: 0, doorX: Math.round(W * 0.5), midDoorX: Math.round(W * 0.5), side: 'none' };
    const topBandH = Math.round(effD * 0.40);
    let kX0 = 0, kX1 = W;
    if(guestBox && guestBox.y < topBandH){
      if(guestBox.x === 0) kX0 = Math.max(kX0, guestBox.x + guestBox.w);
      else kX1 = Math.min(kX1, guestBox.x);
    }
    if(stairCore && stairCore.y < topBandH){
      if(stairCore.x <= kX0 + 100) kX0 = Math.max(kX0, stairCore.x + stairCore.w);
      else if(stairCore.x + stairCore.w >= kX1 - 100) kX1 = Math.min(kX1, stairCore.x);
      else kX0 = Math.max(kX0, stairCore.x + stairCore.w);
    }
    return {
      nR: 0, nB: guestBox ? 1 : 0, isOneBed, centerEntry: true,
      xWL, xWR, yN: Math.round(effD * 0.5), yS: Math.round(effD * 0.42),
      xL: xWL, xK: xWR, xR: W,
      rxs: [...new Set([0, xWL, xWR, W])].sort((a, b) => a - b),
      suites: [], baths, closets: [], guestBox, pantryBox: null, extraBaths: [],
      foyerBox, powderHallBox: null,
      kitchenBox: { x: kX0, y: 0, w: Math.max(0, kX1 - kX0), h: topBandH },
      livingBox: { x: 0, y: topBandH, w: W, h: effD - topBandH },
      hallX1: xWR, hasGuestBath: !!guestBox, masterIdx: 0,
      floorType: fType, hasEntrance, stairCore, terraceBox, effD, isUpper: !hasEntrance
    };
  }

  const masterIdx = nR - 1;
  const hasGuestBath = nB !== nR;
  const enSuiteCount = hasGuestBath ? Math.min(nR, Math.max(0, nB - 1)) : nR;
  const extraCount = Math.max(0, nB - enSuiteCount - (hasGuestBath ? 1 : 0));

  const enSuiteSet = new Set();
  if(enSuiteCount > 0){
    enSuiteSet.add(masterIdx);
    for(let i = 0; i < nR && enSuiteSet.size < enSuiteCount; i++){
      if(i !== masterIdx) enSuiteSet.add(i);
    }
  }

  const centerEntry = nR >= 4 || !hasEntrance || (stairCore && stairCore.pos === 'right-s');

  const leftRooms = [];
  const rightRooms = [];
  if(nR === 1){
    leftRooms.push(0);
  } else if(nR === 2){
    leftRooms.push(0);
    rightRooms.push(1);
  } else if(nR === 3){
    leftRooms.push(0, 1);
    rightRooms.push(2);
  } else {
    const leftCount = Math.ceil(nR / 2);
    for(let i = 0; i < leftCount; i++) leftRooms.push(i);
    rightRooms.push(masterIdx);
    for(let i = leftCount; i < nR; i++){
      if(i !== masterIdx) rightRooms.push(i);
    }
  }

  const suites = [];
  const baths = [];
  const closets = [];
  let nextBathIdx = 0;

  function buildWing(x0, x1, y0, y1, roomIndices, wingSide){
    const count = roomIndices.length;
    if(count === 0) return;
    const ww = x1 - x0;
    const wh = Math.max(1200, y1 - y0);
    const isOuterLeft = wingSide === 'left';
    const bathW = Math.min(2600, Math.min(Math.max(480, ww - 520), Math.max(1500, Math.round(ww * 0.64))));
    const vestW = Math.max(0, ww - bathW);

    if(count === 1){
      const rIdx = roomIndices[0];
      const isMaster = rIdx === masterIdx;
      const hasBath = enSuiteSet.has(rIdx);
      const coreH = Math.min(1800, Math.max(1020, Math.round(wh * (isMaster ? 0.33 : 0.28))));
      const bedH = Math.max(700, wh - coreH);
      const bathX = isOuterLeft ? x0 : (x1 - bathW);
      const vestX = isOuterLeft ? (x0 + bathW) : x0;
      const sleepBox = { x: x0, y: y0, w: ww, h: bedH };
      const vestBox = { x: vestX, y: y0 + bedH, w: vestW, h: coreH, side: isOuterLeft ? 'right' : 'left', bedEdge: 'top' };
      const wetEdge = (y1 < effD - 200) ? 'bottom' : 'top';
      let bath = null;
      if(hasBath){
        bath = {
          idx: nextBathIdx++, kind: isMaster ? 'master' : 'ensuite', roomIdx: rIdx,
          wing: wingSide, wetEdge, outerWall: isOuterLeft ? 'left' : 'right',
          x: bathX, y: y0 + bedH, w: bathW, h: coreH,
          doorWallX: isOuterLeft ? (bathX + bathW) : bathX
        };
        baths.push(bath);
      } else {
        closets.push({ x: bathX, y: y0 + bedH, w: bathW, h: coreH, roomIdx: rIdx });
      }
      suites.push({
        idx: rIdx, isMaster, wing: wingSide,
        x0, x1, y0, y1, w: ww, h: wh,
        sleepBox, vestBox, bath, hasBath,
        closetBox: !hasBath ? { x: bathX, y: y0 + bedH, w: bathW, h: coreH } : null
      });
      return;
    }

    if(count === 2){
      const coreH = Math.min(1650, Math.max(960, Math.round(wh * 0.18)));
      const midY = Math.round(y0 + wh / 2);
      const topBedH = Math.max(700, midY - coreH - y0);
      const botBedH = Math.max(700, y1 - (midY + coreH));
      const bathX = isOuterLeft ? x0 : (x1 - bathW);
      const vestX = isOuterLeft ? (x0 + bathW) : x0;
      const defs = [
        { rIdx: roomIndices[0], sy: y0, sh: topBedH, cy: midY - coreH, ch: coreH, bedEdge: 'top', wetEdge: 'bottom', yStart: y0, yEnd: midY },
        { rIdx: roomIndices[1], sy: midY + coreH, sh: botBedH, cy: midY, ch: coreH, bedEdge: 'bottom', wetEdge: 'top', yStart: midY, yEnd: y1 }
      ];
      defs.forEach(d => {
        const isMaster = d.rIdx === masterIdx;
        const hasBath = enSuiteSet.has(d.rIdx);
        const sleepBox = { x: x0, y: d.sy, w: ww, h: d.sh };
        const vestBox = { x: vestX, y: d.cy, w: vestW, h: d.ch, side: isOuterLeft ? 'right' : 'left', bedEdge: d.bedEdge };
        let bath = null;
        if(hasBath){
          bath = {
            idx: nextBathIdx++, kind: isMaster ? 'master' : 'ensuite', roomIdx: d.rIdx,
            wing: wingSide, wetEdge: d.wetEdge, outerWall: isOuterLeft ? 'left' : 'right',
            x: bathX, y: d.cy, w: bathW, h: d.ch,
            doorWallX: isOuterLeft ? (bathX + bathW) : bathX
          };
          baths.push(bath);
        } else {
          closets.push({ x: bathX, y: d.cy, w: bathW, h: d.ch, roomIdx: d.rIdx });
        }
        suites.push({
          idx: d.rIdx, isMaster, wing: wingSide,
          x0, x1, y0: d.yStart, y1: d.yEnd, w: ww, h: d.yEnd - d.yStart,
          sleepBox, vestBox, bath, hasBath,
          closetBox: !hasBath ? { x: bathX, y: d.cy, w: bathW, h: d.ch } : null
        });
      });
      return;
    }

    const step = wh / count;
    for(let k = 0; k < count; k++){
      const rIdx = roomIndices[k];
      const isMaster = rIdx === masterIdx;
      const hasBath = enSuiteSet.has(rIdx);
      const sy0 = Math.round(y0 + k * step);
      const sy1 = k === count - 1 ? y1 : Math.round(y0 + (k + 1) * step);
      const sh = sy1 - sy0;
      const bH = Math.min(1150, Math.max(760, Math.round(sh * 0.42)));
      const bW = Math.min(2200, Math.max(1250, Math.round(ww * 0.56)));
      const bathX = isOuterLeft ? x0 : (x1 - bW);
      const vestX = isOuterLeft ? (x0 + bW) : x0;
      const sleepBox = { x: x0, y: sy0, w: ww, h: Math.max(500, sh - bH) };
      const vestBox = { x: vestX, y: sy0 + (sh - bH), w: Math.max(500, ww - bW), h: bH, side: isOuterLeft ? 'right' : 'left', bedEdge: 'top' };
      let bath = null;
      if(hasBath){
        bath = {
          idx: nextBathIdx++, kind: isMaster ? 'master' : 'ensuite', roomIdx: rIdx,
          wing: wingSide, wetEdge: 'bottom', outerWall: isOuterLeft ? 'left' : 'right',
          x: bathX, y: sy0 + (sh - bH), w: bW, h: bH,
          doorWallX: isOuterLeft ? (bathX + bW) : bathX
        };
        baths.push(bath);
      } else {
        closets.push({ x: bathX, y: sy0 + (sh - bH), w: bW, h: bH, roomIdx: rIdx });
      }
      suites.push({
        idx: rIdx, isMaster, wing: wingSide,
        x0, x1, y0: sy0, y1: sy1, w: ww, h: sh,
        sleepBox, vestBox, bath, hasBath,
        closetBox: !hasBath ? { x: bathX, y: sy0 + (sh - bH), w: bW, h: bH } : null
      });
    }
  }

  // 계단실이 날개 코너에 있으면 해당 날개 구간에서 계단실 높이를 정확히 비워 충돌 제로 보장!
  const lY0 = (stairCore && stairCore.pos === 'left-n') ? stairCore.h : 0;
  const lY1 = (stairCore && stairCore.pos === 'left-s') ? Math.min(effD, stairCore.y) : effD;
  const rY0 = (stairCore && stairCore.pos === 'right-n') ? stairCore.h : 0;
  const rY1Base = (stairCore && stairCore.pos === 'right-s') ? Math.min(effD, stairCore.y) : effD;

  let foyerBox, powderHallBox, guestBox = null, pantryBox = null, kitchenBox, livingBox;
  const extraBaths = [];

  if(isOneBed){
    buildWing(0, xWL, lY0, lY1, leftRooms, 'left');
    const cStart = (stairCore && stairCore.pos === 'center-n') ? stairCore.h : 0;
    const foyerH = hasEntrance ? Math.min(1450, Math.max(1050, Math.round(effD * 0.18))) : 0;
    const guestH = Math.min(1450, Math.max(1050, Math.round(effD * 0.18)));
    const guestW = Math.min(2000, Math.max(1400, Math.round((W - xWL) * 0.34)));
    const hallW = Math.min(1650, Math.max(1000, Math.round((W - xWL) * 0.25)));
    const foyerX = W - Math.max(guestW + hallW, Math.round((W - xWL) * 0.56));
    const yFoyer0 = hasEntrance ? (effD - foyerH) : effD;
    const yGuest0 = yFoyer0 - guestH;
    const yKD = Math.max(cStart + 800, Math.round(effD * 0.38));

    kitchenBox = { x: (stairCore && stairCore.pos === 'center-n') ? stairCore.x + stairCore.w : xWL, y: 0, w: W - ((stairCore && stairCore.pos === 'center-n') ? stairCore.x + stairCore.w : xWL), h: yKD };
    livingBox = { x: xWL, y: yKD, w: foyerX - xWL, h: effD - yKD, upperX: foyerX, upperW: W - foyerX, upperH: Math.max(0, yGuest0 - yKD) };
    powderHallBox = hasEntrance ? { x: foyerX, y: yGuest0, w: W - foyerX - guestW, h: guestH, side: 'right' } : null;
    foyerBox = hasEntrance
      ? { x: foyerX, y: yFoyer0, w: W - foyerX, h: foyerH, doorX: foyerX + Math.round((W - foyerX) * 0.42), midDoorX: foyerX + Math.round((W - foyerX - guestW) / 2), side: 'right' }
      : { x: xWL, y: effD, w: 0, h: 0, doorX: Math.round(W * 0.65), midDoorX: Math.round(W * 0.65), side: 'none' };
    if(hasGuestBath){
      guestBox = { idx: nextBathIdx++, kind: 'guest', roomIdx: -1, outerWall: 'right', wetEdge: 'top', x: W - guestW, y: yGuest0, w: guestW, h: guestH, isOnlyCommon: nB === 1 };
      baths.push(guestBox);
    } else {
      pantryBox = { x: W - guestW, y: yGuest0, w: guestW, h: guestH };
    }
  } else if(!centerEntry){
    const foyerH = Math.min(1500, Math.max(1050, Math.round(effD * 0.18)));
    const guestH = Math.min(1480, Math.max(1040, Math.round(effD * 0.18)));
    const yMasterEnd = effD - foyerH - guestH;

    buildWing(0, xWL, lY0, lY1, leftRooms, 'left');
    buildWing(xWR, W, rY0, yMasterEnd, rightRooms, 'right');

    const rw = W - xWR;
    const guestW = Math.min(2200, Math.max(1400, Math.round(rw * 0.56)));
    const pHallW = rw - guestW;
    const yKD = Math.round(effD * 0.41);

    const kX0 = (stairCore && stairCore.pos === 'center-n') ? (stairCore.x + stairCore.w) : xWL;
    kitchenBox = { x: kX0, y: 0, w: Math.max(900, xWR - kX0), h: yKD };
    livingBox = { x: xWL, y: yKD, w: xWR - xWL, h: effD - yKD };
    powderHallBox = { x: xWR, y: yMasterEnd, w: pHallW, h: guestH, side: 'right' };
    foyerBox = {
      x: xWR, y: effD - foyerH, w: rw, h: foyerH,
      doorX: xWR + Math.round(rw * 0.36),
      midDoorX: xWR + Math.round(pHallW / 2),
      side: 'right'
    };
    if(hasGuestBath){
      guestBox = {
        idx: nextBathIdx++, kind: 'guest', roomIdx: -1, outerWall: 'right', wetEdge: 'top',
        x: W - guestW, y: yMasterEnd, w: guestW, h: guestH, isOnlyCommon: nB === 1
      };
      baths.push(guestBox);
    } else {
      pantryBox = { x: W - guestW, y: yMasterEnd, w: guestW, h: guestH };
    }
  } else {
    // 4~6룸 또는 상층(현관 없음) 또는 우측남측 계단실: 좌·우 날개 + 중앙 오픈 LDK/가족실 (+ 1층 중앙 현관 & 게스트WC)
    buildWing(0, xWL, lY0, lY1, leftRooms, 'left');
    buildWing(xWR, W, rY0, rY1Base, rightRooms, 'right');

    const cw = xWR - xWL;
    const foyerH = hasEntrance ? Math.min(1380, Math.max(1050, Math.round(effD * 0.165))) : (hasGuestBath ? Math.min(1320, Math.max(980, Math.round(effD * 0.16))) : 0);
    const foyerW = hasEntrance ? Math.min(2000, Math.max(1350, Math.round(cw * 0.50))) : 0;
    const guestW = hasEntrance ? (cw - foyerW) : Math.min(1850, Math.max(1250, Math.round(cw * 0.52)));
    const yEntry0 = effD - foyerH;
    const yKD = Math.round(yEntry0 * 0.44);

    const kX0 = (stairCore && stairCore.pos === 'center-n') ? (stairCore.x + stairCore.w) : xWL;
    kitchenBox = { x: kX0, y: 0, w: Math.max(900, xWR - kX0), h: yKD };
    livingBox = { x: xWL, y: yKD, w: cw, h: yEntry0 - yKD };
    powderHallBox = null;
    foyerBox = hasEntrance
      ? { x: xWL, y: yEntry0, w: foyerW, h: foyerH, doorX: xWL + Math.round(foyerW * 0.5), midDoorX: xWL + Math.round(foyerW * 0.5), side: 'center' }
      : { x: xWL, y: effD, w: 0, h: 0, doorX: xWL + Math.round(cw * 0.5), midDoorX: xWL + Math.round(cw * 0.5), side: 'none' };
    if(hasGuestBath){
      guestBox = {
        idx: nextBathIdx++, kind: 'guest', roomIdx: -1, outerWall: 'none', wetEdge: 'bottom',
        x: xWL + foyerW, y: yEntry0, w: guestW, h: foyerH, isOnlyCommon: nB === 1
      };
      baths.push(guestBox);
    } else if(hasEntrance){
      pantryBox = { x: xWL + foyerW, y: yEntry0, w: guestW, h: foyerH };
    }
  }

  // nR + 1 초과 추가 욕실 (계단실·주방 충돌 피함)
  if(extraCount > 0 && kitchenBox.w >= 1100){
    const maxEW = Math.min(1400, Math.round(kitchenBox.w * 0.40));
    const ew = Math.max(760, Math.round(maxEW / extraCount));
    const eh = Math.min(1080, Math.max(780, Math.round(kitchenBox.h * 0.42)));
    for(let k = 0; k < extraCount; k++){
      const eb = {
        idx: nextBathIdx++, kind: 'extra', roomIdx: -1, outerWall: 'top', wetEdge: 'top',
        x: kitchenBox.x + k * ew, y: 0, w: ew, h: eh
      };
      extraBaths.push(eb);
      baths.push(eb);
    }
  }

  suites.sort((a, b) => a.idx - b.idx);

  return {
    nR, nB, isOneBed, centerEntry,
    xWL, xWR,
    yN: suites[0] ? suites[0].y1 : Math.round(effD * 0.5),
    yS: kitchenBox.h,
    xL: xWL, xK: xWR, xR: W,
    rxs: [...new Set([0, xWL, xWR, W])].sort((a, b) => a - b),
    suites, baths, closets, guestBox, pantryBox, extraBaths,
    foyerBox, powderHallBox, kitchenBox, livingBox,
    hallX1: xWR,
    hasGuestBath, masterIdx,
    floorType: fType, hasEntrance, stairCore, terraceBox, effD, isUpper: !hasEntrance
  };
}

// 가로형 호텔 스위트 욕실 위생기구 (외벽: 샤워부스+창 / 중앙: 양변기 / 전실 문 옆: 세면대)
function drawHorizBathFixtures(b, stroke = '#475569'){
  const { x, y, w, h, outerWall, wetEdge } = b;
  const pad = Math.min(72, Math.floor(Math.min(w, h) * 0.08));
  const showerOnLeft = outerWall === 'left';
  const wcOnBottom = wetEdge === 'bottom';
  let out = '';

  // 1) 워크인 샤워 존 (외벽 창가)
  const shW = Math.min(860, Math.max(460, Math.round(w * 0.36)));
  const shX = showerOnLeft ? (x + pad) : (x + w - shW);
  const shBoxW = Math.max(200, shW - pad);
  const shBoxH = Math.max(200, h - pad * 2);
  out += `<rect x="${shX}" y="${y + pad}" width="${shBoxW}" height="${shBoxH}" fill="#dbeafe" fill-opacity="0.58" stroke="${stroke}" stroke-width="15"/>`;
  out += `<line x1="${shX}" y1="${y + pad}" x2="${shX + shBoxW}" y2="${y + pad + shBoxH}" stroke="#93c5fd" stroke-width="11" stroke-dasharray="48 32"/>`;
  out += `<circle cx="${shX + shBoxW / 2}" cy="${y + h / 2}" r="34" fill="#93c5fd" stroke="${stroke}" stroke-width="11"/>`;

  // 2) 양변기 (중앙 공유 배관벽 정렬)
  const remW = Math.max(500, w - shW - pad);
  const remX0 = showerOnLeft ? (x + shW) : x;
  const wcCx = showerOnLeft ? (remX0 + remW * 0.35) : (remX0 + remW * 0.65);
  const tankH = Math.min(155, Math.round(h * 0.14));
  const bowlRy = Math.min(175, Math.round(h * 0.17));
  if(wcOnBottom){
    const ty = y + h - pad - tankH;
    out += `<rect x="${wcCx - 125}" y="${ty}" width="250" height="${tankH}" rx="28" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
    out += `<ellipse cx="${wcCx}" cy="${ty - bowlRy * 0.92}" rx="125" ry="${bowlRy}" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  } else {
    const ty = y + pad;
    out += `<rect x="${wcCx - 125}" y="${ty}" width="250" height="${tankH}" rx="28" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
    out += `<ellipse cx="${wcCx}" cy="${ty + tankH + bowlRy * 0.92}" rx="125" ry="${bowlRy}" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  }

  // 3) 세면대 (전실 출입문 가까운 건식 존)
  const vanW = Math.min(440, Math.max(280, Math.round(remW * 0.38)));
  const vanH = Math.min(410, Math.max(250, Math.round(h * 0.34)));
  const vx = showerOnLeft ? (x + w - pad - vanW) : (x + pad);
  const vy = wcOnBottom ? (y + h - pad - vanH) : (y + pad);
  out += `<rect x="${vx}" y="${vy}" width="${vanW}" height="${vanH}" rx="42" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  out += `<ellipse cx="${vx + vanW / 2}" cy="${vy + vanH / 2}" rx="${vanW * 0.30}" ry="${vanH * 0.30}" fill="#e0f2fe" stroke="${stroke}" stroke-width="10"/>`;
  return out;
}

// 거실 손님용 게스트 파우더룸 (샤워 없는 쾌적한 건식 WC + 디자인 세면대)
function drawGuestPowderFixtures(b, stroke = '#475569'){
  const { x, y, w, h, outerWall, wetEdge } = b;
  const pad = Math.min(70, Math.floor(Math.min(w, h) * 0.09));
  let out = '';
  const wcRight = outerWall === 'right' || outerWall === 'none';
  const wcOnTop = wetEdge !== 'bottom';
  const tankH = Math.min(150, Math.round(h * 0.14));
  const bowlRy = Math.min(175, Math.round(h * 0.17));
  const wcCx = wcRight ? (x + w - pad - Math.min(340, w * 0.24)) : (x + pad + Math.min(340, w * 0.24));
  if(wcOnTop){
    out += `<rect x="${wcCx - 125}" y="${y + pad}" width="250" height="${tankH}" rx="28" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
    out += `<ellipse cx="${wcCx}" cy="${y + pad + tankH + bowlRy * 0.92}" rx="125" ry="${bowlRy}" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  } else {
    const ty = y + h - pad - tankH;
    out += `<rect x="${wcCx - 125}" y="${ty}" width="250" height="${tankH}" rx="28" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
    out += `<ellipse cx="${wcCx}" cy="${ty - bowlRy * 0.92}" rx="125" ry="${bowlRy}" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  }
  const sw = Math.min(480, Math.max(300, Math.round(w * 0.30)));
  const sh = Math.min(400, Math.max(250, Math.round(h * 0.34)));
  const sx = wcRight ? (x + pad + 180) : (x + w - pad - sw - 180);
  const sy = wcOnTop ? (y + pad) : (y + h - pad - sh);
  out += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="46" fill="#fff" stroke="${stroke}" stroke-width="14"/>`;
  out += `<ellipse cx="${sx + sw / 2}" cy="${sy + sh / 2}" rx="${sw * 0.31}" ry="${sh * 0.29}" fill="#e0f2fe" stroke="${stroke}" stroke-width="10"/>`;
  return out;
}

function plan(W, D, nR, nB, opt = {}){
  const {layers = {}, photo = null, opacity = 0.4, deck = 0, equip = false, floorSpec = null} = opt;
  const lay = equip ? {elec:true, comm:true, mech:true} : layers;
  const fNR = floorSpec ? floorSpec.nR : nR;
  const fNB = floorSpec ? floorSpec.nB : nB;
  const _photoKey = photo ? `${photo.length}:${opacity}` : '0';
  const _fsKey = floorSpec ? `${floorSpec.key}:${floorSpec.type}:${floorSpec.stairType}:${floorSpec.stairPos}:${floorSpec.elevMm}:${floorSpec.hasBelow?1:0}:${floorSpec.hasAbove?1:0}` : '0';
  const _pKey = `${W}|${D}|${fNR}|${fNB}|${deck}|${equip?1:0}|${_fsKey}|${lay.elec?1:0}${lay.comm?1:0}${lay.mech?1:0}|${_photoKey}|${LANG}`;
  if(_planSvgCache.has(_pKey)) return _planSvgCache.get(_pKey);
  const lp = planLayout(W, D, fNR, fNB, floorSpec);
  const { isOneBed, centerEntry, xWL, xWR, suites, baths, closets, guestBox, pantryBox, extraBaths, foyerBox, powderHallBox, kitchenBox, livingBox, floorType, hasEntrance, stairCore, terraceBox, effD } = lp;
  const dimY = D + deck + 900;
  const L = (x1,y1,x2,y2,sw=92) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="${sw}"/>`;
  const FILL = !equip;
  const en = isEN();
  const isSpecial = floorType === 'studio' || floorType === 'parking';
  const isBedrooms = floorType === 'bedrooms';
  const isTerrace = floorType === 'terrace';
  const floorPrefix = floorSpec ? (en ? `${floorSpec.labelEn} ` : `${floorSpec.labelKo} `) : '';
  const flVal = floorSpec ? floorSpec.elevMm : 150;
  const flText = flVal >= 0 ? `▽ FL+${flVal}` : `▽ FL${flVal}`;
  const hasBelow = floorSpec ? floorSpec.hasBelow : false;
  const hasAbove = floorSpec ? floorSpec.hasAbove : false;

  let s = `<rect x="0" y="0" width="${W}" height="${D}" fill="#fff"/>`;
  // 남향 외부 데크 (1층 기본)
  if(deck > 0){
    s += `<rect x="-300" y="${D}" width="${W+600}" height="${deck}" fill="url(#deck)" stroke="#8b6b3d" stroke-width="25"/>`;
    s += txt(W/2, D + deck/2 + 90, en ? 'SOUTH TERRACE DECK' : '남향 테라스 데크', 290);
  }
  // 펜트하우스/루프 테라스 (건물 윤곽 내부 남측 오픈 데크)
  if(terraceBox){
    s += `<rect x="${terraceBox.x}" y="${terraceBox.y}" width="${terraceBox.w}" height="${terraceBox.h}" fill="url(#deck)" stroke="#8b6b3d" stroke-width="28"/>`;
    // 강화유리/금속 난간 (외곽 테두리)
    s += `<rect x="${terraceBox.x + 60}" y="${terraceBox.y + 60}" width="${terraceBox.w - 120}" height="${terraceBox.h - 120}" fill="none" stroke="#475569" stroke-width="34" stroke-dasharray="160 60"/>`;
    s += txt(terraceBox.x + terraceBox.w/2, terraceBox.y + terraceBox.h/2 + 40, en ? 'ROOF TERRACE' : '루프 테라스 (야외 데크)', 290);
    s += txt(terraceBox.x + terraceBox.w/2, terraceBox.y + terraceBox.h/2 + 300, `${(terraceBox.w * terraceBox.h / 1e6).toFixed(1)}㎡`, 200);
  }

  // ===== 바닥 마감 존 =====
  if(FILL){
    if(floorType === 'parking'){
      s += `<rect x="0" y="0" width="${W}" height="${effD}" fill="#e5e7eb"/>`;
    } else if(floorType === 'studio'){
      s += `<rect x="0" y="0" width="${W}" height="${effD}" fill="#f8fafc"/>`;
      s += `<rect x="${Math.round(W*0.06)}" y="${Math.round(effD*0.42)}" width="${Math.round(W*0.88)}" height="${Math.round(effD*0.50)}" fill="url(#wood)" fill-opacity="0.55"/>`;
    } else {
      s += `<rect x="${kitchenBox.x}" y="${kitchenBox.y}" width="${kitchenBox.w}" height="${kitchenBox.h}" fill="${isBedrooms ? '#f6f3ee' : '#f1f5f9'}"/>`;
      s += `<rect x="${livingBox.x}" y="${livingBox.y}" width="${livingBox.w}" height="${livingBox.h}" fill="url(#wood)"/>`;
      if(livingBox.upperW && livingBox.upperH > 0){
        s += `<rect x="${livingBox.upperX}" y="${livingBox.y}" width="${livingBox.upperW}" height="${livingBox.upperH}" fill="url(#wood)"/>`;
      }
      if(powderHallBox) s += `<rect x="${powderHallBox.x}" y="${powderHallBox.y}" width="${powderHallBox.w}" height="${powderHallBox.h}" fill="#f6f2ea"/>`;
      if(hasEntrance && foyerBox.w > 0) s += `<rect x="${foyerBox.x}" y="${foyerBox.y}" width="${foyerBox.w}" height="${foyerBox.h}" fill="#eae7e1"/>`;
      suites.forEach(st => {
        s += `<rect x="${st.sleepBox.x}" y="${st.sleepBox.y}" width="${st.sleepBox.w}" height="${st.sleepBox.h}" fill="${st.isMaster ? '#faf5ec' : '#fcfaf5'}"/>`;
        s += `<rect x="${st.vestBox.x}" y="${st.vestBox.y}" width="${st.vestBox.w}" height="${st.vestBox.h}" fill="#f3efe7"/>`;
      });
      closets.forEach(cl => {
        s += `<rect x="${cl.x}" y="${cl.y}" width="${cl.w}" height="${cl.h}" fill="#efeae1"/>`;
      });
      if(pantryBox) s += `<rect x="${pantryBox.x}" y="${pantryBox.y}" width="${pantryBox.w}" height="${pantryBox.h}" fill="#f1efe9"/>`;
    }
    baths.forEach(b => {
      s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#tile)"/>`;
    });
  }
  if(photo){
    s += `<image href="${photo}" x="0" y="0" width="${W}" height="${effD}" preserveAspectRatio="none" opacity="${opacity}"/>`;
  }

  // ===== 계단실 수직 코어 렌더링 (전 층 정렬/개별 배치) =====
  if(stairCore){
    s += drawStairSVG(stairCore, hasBelow, hasAbove, en);
  }

  // ===== 벽체 (Architectural Wall Topology) =====
  if(!isSpecial){
    s += L(xWL, 0, xWL, effD, 102);
    if(!isOneBed) s += L(xWR, 0, xWR, effD, 102);

    suites.forEach(st => {
      const core = st.bath || st.closetBox;
      const wallY = st.vestBox.bedEdge === 'top' ? st.vestBox.y : (st.vestBox.y + st.vestBox.h);
      s += L(st.x0, wallY, st.x1, wallY, 92);
      if(core){
        const divX = st.wing === 'left' ? (core.x + core.w) : core.x;
        s += L(divX, st.vestBox.y, divX, st.vestBox.y + st.vestBox.h, 88);
      }
      if(st.y0 > 10 && st.y0 < effD - 10) s += L(st.x0, st.y0, st.x1, st.y0, 105);
    });

    if(!centerEntry){
      const gwBox = guestBox || pantryBox;
      if(powderHallBox){
        s += `<rect x="${powderHallBox.x - 52}" y="${powderHallBox.y + 60}" width="104" height="${Math.max(0, powderHallBox.h - 120)}" fill="#fff"/>`;
        s += L(powderHallBox.x, powderHallBox.y, W, powderHallBox.y, 108);
        if(gwBox) s += L(gwBox.x, gwBox.y, gwBox.x, gwBox.y + gwBox.h, 92);
        if(hasEntrance && foyerBox.w > 0){
          s += L(foyerBox.x, foyerBox.y, W, foyerBox.y, 100);
          if(isOneBed) s += L(foyerBox.x, foyerBox.y, foyerBox.x, effD, 100);
        }
      }
    } else {
      const gwBox = guestBox || pantryBox;
      if(hasEntrance && foyerBox.w > 0){
        s += L(foyerBox.x, foyerBox.y, foyerBox.x + foyerBox.w + (gwBox ? gwBox.w : 0), foyerBox.y, 100);
        if(gwBox) s += L(gwBox.x, gwBox.y, gwBox.x, effD, 92);
      } else if(gwBox){
        s += L(gwBox.x, gwBox.y, gwBox.x + gwBox.w, gwBox.y, 92);
        s += L(gwBox.x, gwBox.y, gwBox.x, effD, 92);
        s += L(gwBox.x + gwBox.w, gwBox.y, gwBox.x + gwBox.w, effD, 92);
      }
    }

    extraBaths.forEach(eb => {
      s += L(eb.x, eb.y + eb.h, eb.x + eb.w, eb.y + eb.h, 90);
      s += L(eb.x + eb.w, eb.y, eb.x + eb.w, eb.y + eb.h, 90);
    });
  } else if(guestBox){
    s += L(guestBox.x, guestBox.y + guestBox.h, guestBox.x + guestBox.w, guestBox.y + guestBox.h, 92);
    const gxWall = guestBox.x === 0 ? guestBox.w : guestBox.x;
    s += L(gxWall, guestBox.y, gxWall, guestBox.y + guestBox.h, 92);
    if(hasEntrance && foyerBox.w > 0){
      s += L(foyerBox.x, foyerBox.y, foyerBox.x + foyerBox.w, foyerBox.y, 96);
      s += L(foyerBox.x, foyerBox.y, foyerBox.x, effD, 96);
      s += L(foyerBox.x + foyerBox.w, foyerBox.y, foyerBox.x + foyerBox.w, effD, 96);
    }
  }

  // 계단실 내측 코어벽
  if(stairCore){
    s += `<rect x="${stairCore.x}" y="${stairCore.y}" width="${stairCore.w}" height="${stairCore.h}" fill="none" stroke="#111" stroke-width="105"/>`;
  }

  // 외벽 (테라스형은 실내 영역 effD까지 두꺼운 외벽!)
  s += `<rect x="0" y="0" width="${W}" height="${effD}" fill="none" stroke="#000" stroke-width="150"/>`;

  // ===== 도어 배치 + 정확한 CAD 부호 태그 (D1~D6) =====
  let tagsSVG = '';
  if(hasEntrance && foyerBox.w > 0){
    const d1W = Math.min(1000, Math.max(850, Math.round(foyerBox.w * 0.42)));
    s += doorH(foyerBox.doorX, effD, 1, d1W, false);
    s += `<polygon points="${foyerBox.doorX},${effD+d1W+300} ${foyerBox.doorX-110},${effD+d1W+470} ${foyerBox.doorX+110},${effD+d1W+470}" fill="#1e293b"/>`;
    s += txt(foyerBox.doorX, effD + d1W + 640, en ? 'ENT' : '주출입', 170);
    tagsSVG += tagDoor(foyerBox.doorX + d1W * 0.5 + 240, effD + 260, 'D1');

    const midMaxW = powderHallBox ? (powderHallBox.w - 220) : (foyerBox.w - 260);
    const d2W = Math.min(1200, Math.max(760, midMaxW));
    s += slidingDoorH(foyerBox.midDoorX, foyerBox.y, d2W, 3);
    tagsSVG += tagDoor(foyerBox.midDoorX, foyerBox.y - 260, 'D2');
  }

  // D3/D3b/D4 침실 스위트 출입문
  suites.forEach(st => {
    const vb = st.vestBox;
    const wallX = st.wing === 'left' ? xWL : xWR;
    const entryDW = Math.min(820, Math.max(600, Math.round(vb.h * 0.60)));
    s += slidingDoorV(wallX, vb.y + vb.h / 2, entryDW, 1);
    tagsSVG += tagDoor(wallX + (st.wing === 'left' ? 275 : -275), vb.y + vb.h / 2, 'D3');

    const bedDW = Math.min(800, Math.max(580, Math.round(vb.w * 0.68)));
    const doorY = vb.bedEdge === 'top' ? vb.y : (vb.y + vb.h);
    const openDir = vb.bedEdge === 'top' ? -1 : 1;
    s += doorH(vb.x + vb.w / 2, doorY, openDir, bedDW, st.wing === 'left');
    tagsSVG += tagDoor(vb.x + vb.w / 2, doorY - openDir * 240, 'D3b');

    if(st.bath){
      const bw = Math.min(720, Math.max(560, Math.round(vb.h * 0.56)));
      s += slidingDoorV(st.bath.doorWallX, vb.y + vb.h / 2, bw, 1);
      tagsSVG += tagDoor(st.bath.doorWallX + (st.wing === 'left' ? -260 : 260), vb.y + vb.h / 2, 'D4');
    }
  });

  // D5 손님용 게스트 WC 도어
  if(guestBox){
    if(isSpecial){
      const gxWall = guestBox.x === 0 ? guestBox.w : guestBox.x;
      const gw = Math.min(720, Math.max(560, Math.round(guestBox.h * 0.52)));
      s += slidingDoorV(gxWall, guestBox.y + guestBox.h / 2, gw, 1);
      tagsSVG += tagDoor(gxWall + (guestBox.x === 0 ? 265 : -265), guestBox.y + guestBox.h / 2, 'D5');
    } else if(!centerEntry && powderHallBox){
      const gw = Math.min(720, Math.max(560, Math.round(guestBox.h * 0.58)));
      s += slidingDoorV(guestBox.x, guestBox.y + guestBox.h / 2, gw, 1);
      tagsSVG += tagDoor(guestBox.x - 265, guestBox.y + guestBox.h / 2, 'D5');
    } else {
      const gw = Math.min(720, Math.max(560, Math.round(guestBox.w * 0.48)));
      s += slidingDoorH(guestBox.x + guestBox.w / 2, guestBox.y, gw, 1);
      tagsSVG += tagDoor(guestBox.x + guestBox.w / 2, guestBox.y - 265, 'D5');
    }
  }
  extraBaths.forEach(eb => {
    s += slidingDoorH(eb.x + eb.w / 2, eb.y + eb.h, Math.min(680, Math.round(eb.w * 0.52)), 1);
    tagsSVG += tagDoor(eb.x + eb.w / 2, eb.y + eb.h + 255, 'D5');
  });

  // D6 계단실 방화/출입문
  if(stairCore){
    const d6W = 860;
    if(stairCore.doorEdge === 'bottom'){
      s += doorH(stairCore.x + stairCore.w / 2, stairCore.y + stairCore.h, 1, Math.min(d6W, stairCore.w - 220), false);
      tagsSVG += tagDoor(stairCore.x + stairCore.w / 2, stairCore.y + stairCore.h + 265, 'D6');
    } else if(stairCore.doorEdge === 'right'){
      s += doorV(stairCore.x + stairCore.w, stairCore.y + stairCore.h / 2, 1, Math.min(d6W, stairCore.h - 220), false);
      tagsSVG += tagDoor(stairCore.x + stairCore.w + 265, stairCore.y + stairCore.h / 2, 'D6');
    } else {
      s += doorV(stairCore.x, stairCore.y + stairCore.h / 2, -1, Math.min(d6W, stairCore.h - 220), false);
      tagsSVG += tagDoor(stairCore.x - 265, stairCore.y + stairCore.h / 2, 'D6');
    }
  }

  // ===== 채광 · 환기 창호 + 정확한 CAD 부호 태그 (W1~W6) =====
  suites.forEach(st => {
    const sb = st.sleepBox;
    const hw = Math.min(640, Math.max(300, Math.round(sb.w * 0.28)));
    if(Math.abs(sb.y) < 10){
      s += winH(sb.x + sb.w / 2 - hw, sb.x + sb.w / 2 + hw, 0);
      tagsSVG += tagWin(sb.x + sb.w / 2, -260, 'W2');
    }
    if(Math.abs(sb.y + sb.h - effD) < 10){
      s += winH(sb.x + sb.w / 2 - hw, sb.x + sb.w / 2 + hw, effD);
      tagsSVG += tagWin(sb.x + sb.w / 2, effD + 260, 'W2');
    }
    const vh = Math.min(540, Math.max(240, Math.round(sb.h * 0.25)));
    if(st.wing === 'left'){
      s += winV(0, sb.y + sb.h / 2 - vh, sb.y + sb.h / 2 + vh);
      tagsSVG += tagWin(-280, sb.y + sb.h / 2, 'W2');
    } else {
      s += winV(W, sb.y + sb.h / 2 - vh, sb.y + sb.h / 2 + vh);
      tagsSVG += tagWin(W + 280, sb.y + sb.h / 2, 'W2');
    }
    if(st.bath){
      const bh = Math.min(280, Math.max(160, Math.round(st.bath.h * 0.23)));
      const bcy = st.bath.y + st.bath.h / 2;
      if(st.bath.outerWall === 'left'){
        s += winV(0, bcy - bh, bcy + bh);
        tagsSVG += tagWin(-280, bcy, 'W4');
      }
      if(st.bath.outerWall === 'right'){
        s += winV(W, bcy - bh, bcy + bh);
        tagsSVG += tagWin(W + 280, bcy, 'W4');
      }
    }
  });
  // W3 북향 창 (주방/상층 라운지/스튜디오)
  if(floorType !== 'parking' && kitchenBox.w >= 1000 && (!stairCore || stairCore.pos !== 'center-n' || kitchenBox.x > stairCore.x)){
    const kwHw = Math.min(720, Math.max(300, Math.round(kitchenBox.w * 0.28)));
    const kwCx = isSpecial ? Math.round(W * 0.42) : (kitchenBox.x + kitchenBox.w / 2);
    if(!stairCore || stairCore.outerWall !== 'top' || Math.abs(kwCx - (stairCore.x + stairCore.w/2)) > (kwHw + 350)){
      s += winH(kwCx - kwHw, kwCx + kwHw, 0);
      tagsSVG += tagWin(kwCx, -260, 'W3');
    }
  }
  // W1 남향 대형 파노라마 창 / 테라스 출입창
  if(isTerrace || !centerEntry || (!hasEntrance && !isSpecial)){
    const lvHw = Math.min(1380, Math.max(580, Math.round(livingBox.w * 0.36)));
    const lvCx = livingBox.x + livingBox.w / 2;
    if(!(guestBox && guestBox.y + guestBox.h >= effD - 10 && Math.abs(lvCx - (guestBox.x + guestBox.w/2)) < lvHw + guestBox.w/2)){
      s += winH(lvCx - lvHw, lvCx + lvHw, effD);
      tagsSVG += tagWin(lvCx, effD + 260, 'W1');
    }
  }
  // W4 게스트 WC 환기창
  if(guestBox && guestBox.outerWall === 'right'){
    const gh = Math.min(270, Math.max(160, Math.round(guestBox.h * 0.22)));
    const gcy = guestBox.y + guestBox.h / 2;
    s += winV(W, gcy - gh, gcy + gh);
    tagsSVG += tagWin(W + 280, gcy, 'W4');
  } else if(guestBox && guestBox.outerWall === 'left'){
    const gh = Math.min(270, Math.max(160, Math.round(guestBox.h * 0.22)));
    const gcy = guestBox.y + guestBox.h / 2;
    s += winV(0, gcy - gh, gcy + gh);
    tagsSVG += tagWin(-280, gcy, 'W4');
  } else if(guestBox && (centerEntry || !hasEntrance)){
    const ghw = Math.min(300, Math.max(180, Math.round(guestBox.w * 0.20)));
    s += winH(guestBox.x + guestBox.w / 2 - ghw, guestBox.x + guestBox.w / 2 + ghw, effD);
    tagsSVG += tagWin(guestBox.x + guestBox.w / 2, effD + 260, 'W4');
  }
  // W5 현관 동측 채광창
  if(hasEntrance && !centerEntry && foyerBox.w > 0){
    const fh = Math.min(280, Math.max(160, Math.round(foyerBox.h * 0.22)));
    s += winV(W, foyerBox.y + foyerBox.h / 2 - fh, foyerBox.y + foyerBox.h / 2 + fh);
    tagsSVG += tagWin(W + 280, foyerBox.y + foyerBox.h / 2, 'W5');
  }
  // W6 계단실 외벽 채광창
  if(stairCore){
    if(stairCore.outerWall === 'top'){
      const wh = Math.min(460, Math.max(240, Math.round(stairCore.w * 0.26)));
      const cx = stairCore.x + stairCore.w / 2;
      s += winH(cx - wh, cx + wh, 0);
      tagsSVG += tagWin(cx, -260, 'W6');
    } else if(stairCore.outerWall === 'left'){
      const vh = Math.min(420, Math.max(240, Math.round(stairCore.h * 0.22)));
      const cy = stairCore.y + stairCore.h / 2;
      s += winV(0, cy - vh, cy + vh);
      tagsSVG += tagWin(-280, cy, 'W6');
    } else if(stairCore.outerWall === 'right'){
      const vh = Math.min(420, Math.max(240, Math.round(stairCore.h * 0.22)));
      const cy = stairCore.y + stairCore.h / 2;
      s += winV(W, cy - vh, cy + vh);
      tagsSVG += tagWin(W + 280, cy, 'W6');
    }
  }

  // ===== 가구 · 위생기구 · 특수층 스타일링 =====
  if(FILL){
    if(floorType === 'parking'){
      // 2대 주차 구획 (실제 폭 2,300~2,500mm)
      const pw = Math.min(2500, Math.round(W * 0.26));
      const ph = Math.min(4600, Math.round(effD * 0.68));
      const p1x = Math.round(W * 0.10), p2x = Math.round(W * 0.10 + pw + 350);
      const py = Math.round(effD - ph - 320);
      if(!stairCore || stairCore.pos !== 'left-s'){
        s += `<rect x="${p1x}" y="${py}" width="${pw}" height="${ph}" fill="#fff" fill-opacity="0.55" stroke="#475569" stroke-width="26" stroke-dasharray="160 80"/>`;
        s += txt(p1x + pw/2, py + ph/2 + 80, 'P1', 360);
      }
      s += `<rect x="${p2x}" y="${py}" width="${pw}" height="${ph}" fill="#fff" fill-opacity="0.55" stroke="#475569" stroke-width="26" stroke-dasharray="160 80"/>`;
      s += txt(p2x + pw/2, py + ph/2 + 80, 'P2', 360);
    } else if(floorType === 'studio'){
      // 오픈 스튜디오: 대형 회의 테이블 + 워크스테이션 데스크 열
      const mw = Math.min(2800, Math.round(W * 0.32)), mh = Math.min(1100, Math.round(effD * 0.22));
      const mx = Math.round(W * 0.14), my = Math.round(effD * 0.56);
      s += `<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="48" fill="#f3ead8" stroke="#57534e" stroke-width="18"/>`;
      const dw = Math.min(2200, Math.round(W * 0.26)), dh = 760;
      const dx = Math.round(W * 0.60), dy = Math.round(effD * 0.52);
      s += `<rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" rx="28" fill="#e2e8f0" stroke="#475569" stroke-width="16"/>`;
      s += `<rect x="${dx}" y="${dy + dh + 260}" width="${dw}" height="${dh}" rx="28" fill="#e2e8f0" stroke="#475569" stroke-width="16"/>`;
    } else {
      // 침실 스위트 가구
      suites.forEach(st => {
        const sb = st.sleepBox;
        const bedLen = Math.min(1920, Math.max(1250, Math.round(sb.w * 0.58)));
        const bedWid = st.isMaster ? Math.min(1520, Math.max(950, Math.round(sb.h * 0.50))) : Math.min(1080, Math.max(760, Math.round(sb.h * 0.44)));
        const isTop = sb.y < effD / 2;
        let bx, by, bw, bh;
        if(sb.h >= 2750){
          bw = Math.min(1560, Math.max(1020, Math.round(sb.w * 0.46)));
          bh = Math.min(1920, Math.max(1380, sb.h - 920));
          bx = st.wing === 'left' ? (sb.x + 140) : (sb.x + sb.w - bw - 140);
          by = isTop ? (sb.y + 150) : (sb.y + sb.h - bh - 150);
          s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="38" fill="#e8dfd1" stroke="#57534e" stroke-width="16"/>`;
          const pilH = Math.min(260, Math.round(bh * 0.18));
          const pilY = isTop ? (by + 55) : (by + bh - pilH - 55);
          if(bw >= 1220){
            const pw = (bw - 200) / 2;
            s += `<rect x="${bx + 65}" y="${pilY}" width="${pw}" height="${pilH}" rx="30" fill="#fff" stroke="#78716c" stroke-width="11"/>`;
            s += `<rect x="${bx + 135 + pw}" y="${pilY}" width="${pw}" height="${pilH}" rx="30" fill="#fff" stroke="#78716c" stroke-width="11"/>`;
          } else {
            s += `<rect x="${bx + 65}" y="${pilY}" width="${bw - 130}" height="${pilH}" rx="30" fill="#fff" stroke="#78716c" stroke-width="11"/>`;
          }
          const deskSpace = sb.w - bw - 380;
          if(deskSpace >= 420){
            const dw2 = Math.min(600, Math.max(360, deskSpace - 140));
            const dx2 = st.wing === 'left' ? (sb.x + sb.w - dw2 - 140) : (sb.x + 140);
            const dy2 = isTop ? (sb.y + 180) : (sb.y + sb.h - 620);
            s += `<rect x="${dx2}" y="${dy2}" width="${dw2}" height="440" rx="18" fill="#e2e8f0" stroke="#64748b" stroke-width="12"/>`;
          }
        } else {
          bw = bedLen; bh = bedWid;
          bx = st.wing === 'left' ? (sb.x + 130) : (sb.x + sb.w - bw - 130);
          by = isTop ? (sb.y + 130) : (sb.y + sb.h - bh - 130);
          s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="36" fill="#e8dfd1" stroke="#57534e" stroke-width="16"/>`;
          const pilW = Math.min(260, Math.round(bw * 0.16));
          const pilX = st.wing === 'left' ? (bx + 55) : (bx + bw - pilW - 55);
          s += `<rect x="${pilX}" y="${by + 60}" width="${pilW}" height="${Math.max(180, bh - 120)}" rx="30" fill="#fff" stroke="#78716c" stroke-width="11"/>`;
        }
        if(!st.bath && st.closetBox){
          s += `<rect x="${st.closetBox.x + 90}" y="${st.closetBox.y + 110}" width="${st.closetBox.w - 180}" height="240" fill="#e2dfd7" stroke="#78716c" stroke-width="11"/>`;
        }
      });

      // 현관 신발장
      if(hasEntrance && foyerBox.w > 0){
        if(!centerEntry){
          s += `<rect x="${W - 430}" y="${foyerBox.y + 130}" width="310" height="${Math.max(380, foyerBox.h - 260)}" fill="#d6d3d1" stroke="#57534e" stroke-width="14"/>`;
        } else {
          s += `<rect x="${foyerBox.x + 100}" y="${foyerBox.y + 120}" width="260" height="${Math.max(360, foyerBox.h - 240)}" fill="#d6d3d1" stroke="#57534e" stroke-width="14"/>`;
        }
      }
      if(pantryBox){
        s += `<rect x="${pantryBox.x + 90}" y="${pantryBox.y + 100}" width="${pantryBox.w - 180}" height="220" fill="#e2dfd7" stroke="#78716c" stroke-width="11"/>`;
        s += `<rect x="${pantryBox.x + 90}" y="${pantryBox.y + pantryBox.h - 320}" width="${pantryBox.w - 180}" height="220" fill="#e2dfd7" stroke="#78716c" stroke-width="11"/>`;
      }

      // 주방 카운터 (1층/테라스 LDK에만 설치, 상층 침실전용은 미니 티바/책상!)
      const kX = extraBaths.length ? (kitchenBox.x + extraBaths[extraBaths.length - 1].w * extraBaths.length) : kitchenBox.x;
      const kW = kitchenBox.x + kitchenBox.w - kX;
      if(!isBedrooms && kW >= 1150){
        const cntH = Math.min(580, Math.max(400, Math.round(kitchenBox.h * 0.21)));
        const frW = Math.min(680, Math.max(440, Math.round(kW * 0.22)));
        s += `<rect x="${kX + 100}" y="105" width="${frW}" height="${cntH + 50}" fill="#e2e8f0" stroke="#334155" stroke-width="15"/>`;
        const cntX = kX + 100 + frW;
        const cntW = Math.max(520, kW - frW - 220);
        s += `<rect x="${cntX}" y="105" width="${cntW}" height="${cntH}" fill="#cbd5e1" stroke="#475569" stroke-width="15"/>`;
        const sinkW = Math.min(560, Math.max(280, Math.round(cntW * 0.30)));
        s += `<rect x="${cntX + Math.round(cntW * 0.14)}" y="155" width="${sinkW}" height="${Math.max(180, cntH - 120)}" rx="30" fill="#f8fafc" stroke="#64748b" stroke-width="12"/>`;
        if(cntW >= 1350){
          const indX = cntX + cntW - 520;
          s += `<rect x="${indX}" y="160" width="400" height="${Math.max(180, cntH - 130)}" rx="18" fill="#334155" stroke="#1e293b" stroke-width="10"/>`;
        }
      } else if(isBedrooms && kW >= 1000){
        // 상층 침실 전용: 북측 서재/책장 & 미니 티바
        const bw2 = Math.min(kW - 260, 1800);
        s += `<rect x="${kX + Math.round((kW - bw2)/2)}" y="120" width="${bw2}" height="380" rx="18" fill="#e7e0d2" stroke="#57534e" stroke-width="14"/>`;
      }

      // 다이닝 테이블 (공간 충분할 때만)
      if(!isBedrooms && kitchenBox.w >= 1700 && kitchenBox.h >= 1900){
        const dtW = Math.min(1800, Math.max(1050, Math.round(kitchenBox.w * 0.52)));
        const dtH = Math.min(760, Math.max(540, Math.round(kitchenBox.h * 0.28)));
        const dtX = kitchenBox.x + Math.round((kitchenBox.w - dtW) / 2);
        const dtY = Math.max(680, kitchenBox.h - dtH - 340);
        if(dtY + dtH <= kitchenBox.h + 220){
          const nSeats = dtW >= 1450 ? 3 : 2;
          for(let k = 0; k < nSeats; k++){
            const cx = dtX + (k + 0.5) * (dtW / nSeats);
            s += `<rect x="${cx - 135}" y="${dtY - 175}" width="270" height="145" rx="40" fill="#e7e0d2" stroke="#78716c" stroke-width="10"/>`;
            s += `<rect x="${cx - 135}" y="${dtY + dtH + 30}" width="270" height="145" rx="40" fill="#e7e0d2" stroke="#78716c" stroke-width="10"/>`;
          }
          s += `<rect x="${dtX}" y="${dtY}" width="${dtW}" height="${dtH}" rx="34" fill="#f3ead8" stroke="#57534e" stroke-width="15"/>`;
        }
      }

      // 거실 / 상층 가족실 소파 + 러그 + 티테이블
      const lvW = livingBox.w, lvH = livingBox.h;
      if(lvW >= 1600 && lvH >= 1500){
        const sofaW = Math.min(2450, Math.max(1280, Math.round(lvW * 0.60)));
        const sofaH = Math.min(720, Math.max(460, Math.round(lvH * 0.22)));
        const sofaX = livingBox.x + Math.round((lvW - sofaW) / 2);
        const sofaY = Math.max(livingBox.y + 380, livingBox.y + lvH - sofaH - 380);
        s += `<rect x="${sofaX - 160}" y="${Math.max(livingBox.y + 200, sofaY - 580)}" width="${sofaW + 320}" height="${Math.min(lvH - 320, sofaH + 760)}" rx="28" fill="#e7e2d5" fill-opacity="0.40" stroke="#c8bfa8" stroke-width="12" stroke-dasharray="60 40"/>`;
        s += `<rect x="${sofaX}" y="${sofaY}" width="${sofaW}" height="${sofaH}" rx="56" fill="#d8cbb8" stroke="#57534e" stroke-width="17"/>`;
        s += `<rect x="${sofaX}" y="${sofaY + Math.max(170, sofaH - 160)}" width="${sofaW}" height="${Math.min(160, sofaH * 0.32)}" rx="34" fill="#bfa98e" stroke="#57534e" stroke-width="12"/>`;
        const ttH = Math.min(380, Math.max(220, sofaY - livingBox.y - 340));
        if(ttH >= 200){
          s += `<rect x="${sofaX + sofaW * 0.24}" y="${sofaY - ttH - 150}" width="${sofaW * 0.52}" height="${ttH}" rx="48" fill="#f5f0e6" stroke="#78716c" stroke-width="12"/>`;
        }
      }
    }

    baths.forEach(b => {
      if(b.kind === 'guest' || b.kind === 'extra') s += drawGuestPowderFixtures(b);
      else s += drawHorizBathFixtures(b);
    });
  }

  // ===== 전기 · 통신 · 기계 설비 레이어 (배선·회로선 포함) =====
  if(lay.elec){
    const dbX = (hasEntrance && foyerBox.w > 0) ? (foyerBox.x + 290) : (livingBox.x + 290);
    const dbY = (hasEntrance && foyerBox.w > 0) ? (foyerBox.y + 270) : (livingBox.y + 270);
    let wire = '';
    const runE = (x1,y1,x2,y2) => `<path d="M${x1},${y1} L${x1},${y2} L${x2},${y2}" fill="none" stroke="${C_E}" stroke-width="14" stroke-dasharray="85 45" opacity="0.72"/>`;
    suites.forEach(st => {
      const lx = st.sleepBox.x + st.sleepBox.w / 2, ly = st.sleepBox.y + st.sleepBox.h / 2;
      const sx = st.vestBox.x + st.vestBox.w / 2, sy = st.vestBox.y + st.vestBox.h / 2;
      const ox = st.sleepBox.x + 280, oy = st.sleepBox.y + 280;
      const acx = st.sleepBox.x + st.sleepBox.w - 280, acy = st.sleepBox.y + 280;
      wire += runE(dbX, dbY, lx, ly);
      wire += `<path d="M${sx},${sy} Q${(sx+lx)/2},${ly+260} ${lx},${ly}" fill="none" stroke="${C_E}" stroke-width="12" opacity="0.8"/>`;
      wire += runE(lx, ly, acx, acy);
      s += SYM.outlet(ox, oy) + SYM.ac(acx, acy) + SYM.light(lx, ly) + SYM.sw(sx, sy);
      s += SYM.smoke(lx + 260, ly - 240);
      if(st.bath){
        const bx = st.bath.x + st.bath.w / 2, by = st.bath.y + st.bath.h / 2;
        wire += runE(sx, sy, bx, by);
        s += SYM.light(bx, by) + SYM.wp(st.bath.x + Math.min(st.bath.w - 240, 260), st.bath.y + 240);
      }
    });
    if(guestBox){
      const gx = guestBox.x + guestBox.w / 2, gy = guestBox.y + guestBox.h / 2;
      wire += runE(dbX, dbY, gx, gy);
      s += SYM.light(gx, gy) + SYM.wp(guestBox.x + 260, guestBox.y + 250);
    }
    if(stairCore){
      const stx = stairCore.x + stairCore.w / 2, sty = stairCore.y + 340;
      wire += runE(dbX, dbY, stx, sty);
      s += SYM.light(stx, sty) + SYM.em(stx, stairCore.y + stairCore.h - 240);
    }
    if(kitchenBox.w > 0 && kitchenBox.h > 0){
      const kx = kitchenBox.x + kitchenBox.w / 2, ky = kitchenBox.y + kitchenBox.h / 2;
      wire += runE(dbX, dbY, kx, ky);
      s += SYM.light(kx, ky) + SYM.wp(kitchenBox.x + Math.max(260, kitchenBox.w - 290), kitchenBox.y + 280);
      s += SYM.smoke(kx - Math.min(260, kitchenBox.w * 0.25), ky);
    }
    const lvx = livingBox.x + livingBox.w / 2, lvy = livingBox.y + livingBox.h / 2;
    const lvOutX = livingBox.x + 280, lvOutY = livingBox.y + Math.max(300, livingBox.h - 260);
    const lvAcX = livingBox.x + Math.max(300, livingBox.w - 280), lvAcY = livingBox.y + Math.max(300, livingBox.h - 260);
    wire += runE(dbX, dbY, lvx, lvy) + runE(lvx, lvy, lvOutX, lvOutY) + runE(lvx, lvy, lvAcX, lvAcY);
    s += wire;
    s += SYM.light(lvx, lvy) + SYM.outlet(lvOutX, lvOutY) + SYM.ac(lvAcX, lvAcY) + SYM.smoke(lvx + 280, lvy - 240);
    s += SYM.db(dbX, dbY) + SYM.gnd(dbX + 340, dbY + 80);
  }
  if(lay.comm){
    const idfX = (hasEntrance && foyerBox.w > 0) ? (foyerBox.x + Math.min(foyerBox.w - 260, 780)) : (livingBox.x + 760);
    const idfY = (hasEntrance && foyerBox.w > 0) ? (foyerBox.y + 270) : (livingBox.y + 270);
    let cwire = '';
    const runC = (x1,y1,x2,y2) => `<path d="M${x1},${y1} L${x2},${y1} L${x2},${y2}" fill="none" stroke="${C_C}" stroke-width="14" stroke-dasharray="70 40" opacity="0.78"/>`;
    suites.forEach(st => {
      const tx = st.sleepBox.x + st.sleepBox.w / 2, ty = st.sleepBox.y + 290;
      cwire += runC(idfX, idfY, tx, ty);
    });
    const tvX = livingBox.x + 290, tvY = livingBox.y + livingBox.h / 2;
    const apX = livingBox.x + livingBox.w / 2, apY = livingBox.y + Math.max(320, livingBox.h * 0.34);
    const telX = kitchenBox.w > 0 ? (kitchenBox.x + Math.max(240, kitchenBox.w - 360)) : (livingBox.x + Math.max(260, livingBox.w - 360));
    const telY = kitchenBox.w > 0 ? 310 : (livingBox.y + 310);
    cwire += runC(idfX, idfY, tvX, tvY) + runC(idfX, idfY, apX, apY) + runC(idfX, idfY, telX, telY);
    if(hasEntrance && foyerBox.w > 0){
      const vpX = foyerBox.x + Math.round(foyerBox.w * 0.5), vpY = effD - 220;
      cwire += runC(idfX, idfY, vpX, vpY);
      s += cwire + SYM.vp(vpX, vpY);
    } else {
      s += cwire;
    }
    suites.forEach(st => s += SYM.tag('LAN')(st.sleepBox.x + st.sleepBox.w / 2, st.sleepBox.y + 290));
    s += SYM.tag('TV')(tvX, tvY) + SYM.ap(apX, apY) + SYM.tag('TEL')(telX, telY);
    s += SYM.cam(220, effD - 220) + SYM.cam(W - 220, effD - 220);
    s += SYM.idf(floorSpec && floorSpec.levelNum === 1 ? 'MDF' : 'IDF')(idfX, idfY);
  }
  if(lay.mech){
    if(floorType !== 'parking') s += SYM.dist(kitchenBox.x + 420, 760);
    baths.forEach(b => { s += SYM.vent(b.x + b.w / 2, b.y + b.h / 2); });
    const drawnPS = new Set();
    baths.forEach(b => {
      const py = b.wetEdge === 'bottom' ? (b.y + b.h) : b.y;
      const key = `${Math.round(b.x / 100)}-${Math.round(py / 100)}`;
      if(!drawnPS.has(key)){
        drawnPS.add(key);
        s += `<line x1="${b.x + 120}" y1="${py}" x2="${b.x + b.w - 120}" y2="${py}" stroke="${C_R}" stroke-width="26" stroke-dasharray="95 50"/>`;
        s += `<circle cx="${b.x + 220}" cy="${py}" r="88" fill="#fee2e2" stroke="${C_R}" stroke-width="20"/>`;
      }
    });
  }

  // ===== 실명 / 면적 라벨 =====
  if(floorType === 'parking'){
    s += room(0, 0, W, effD, en ? 'Pilotis / Parking' : '필로티 · 주차장', !equip, -Math.round(effD*0.18));
  } else if(floorType === 'studio'){
    s += room(0, 0, W, effD, en ? 'Open Studio / Office' : '오픈 스튜디오 · 업무 공간', !equip, -Math.round(effD*0.20));
  } else {
    s += room(kitchenBox.x, kitchenBox.y, kitchenBox.w, kitchenBox.h, isBedrooms ? (en ? 'Study / Tea Bar' : '북측 서재·티바') : (en ? 'Kitchen · Dining' : '오픈 주방·식당'), !equip, 140);
    s += room(livingBox.x, livingBox.y, livingBox.w, livingBox.h, isBedrooms ? (en ? 'Family Lounge' : '가족실 · 멀티룸') : (isTerrace ? (en ? 'Penthouse Living' : '펜트하우스 거실') : (en ? 'Living Room' : '거실 (LDK)')), !equip, -120);
  }
  if(powderHallBox) s += room(powderHallBox.x, powderHallBox.y, powderHallBox.w, powderHallBox.h, en ? 'Hall' : '홀', false, 0);
  if(hasEntrance && foyerBox.w > 0) s += room(foyerBox.x, foyerBox.y, foyerBox.w, foyerBox.h, en ? 'Foyer' : '현관', !equip, 0);
  suites.forEach(st => {
    const label = st.isMaster
      ? (en ? 'Master BR' : `안방(방${st.idx + 1})`)
      : (en ? `Bedroom ${st.idx + 1}` : `방 ${st.idx + 1}`);
    s += room(st.sleepBox.x, st.sleepBox.y, st.sleepBox.w, st.sleepBox.h, label, !equip, 120);
    if(st.bath){
      const bl = st.bath.kind === 'master'
        ? (en ? 'M. Bath' : '안방욕실')
        : (en ? `Bath ${st.idx + 1}` : `욕실${st.idx + 1}`);
      s += room(st.bath.x, st.bath.y, st.bath.w, st.bath.h, bl, !equip, 0);
    }
    if(st.closetBox){
      s += room(st.closetBox.x, st.closetBox.y, st.closetBox.w, st.closetBox.h, en ? 'Closet' : '드레스룸', !equip, 0);
    }
  });
  if(guestBox){
    const gl = guestBox.isOnlyCommon
      ? (en ? 'Common Bath' : '공용욕실')
      : (en ? 'Guest WC' : '손님용 WC');
    s += room(guestBox.x, guestBox.y, guestBox.w, guestBox.h, gl, !equip, 0);
  }
  if(pantryBox){
    s += room(pantryBox.x, pantryBox.y, pantryBox.w, pantryBox.h, en ? 'Pantry' : '팬트리', !equip, 0);
  }
  extraBaths.forEach((eb, k) => {
    s += room(eb.x, eb.y, eb.w, eb.h, en ? `Aux ${k+1}` : `보조욕실${k+1}`, !equip, 0);
  });

  // ===== 완성형 CAD 단면선 (A-A) · 구조 그리드 버블 · 방위표 · 부호 배지 =====
  const gridXs = isOneBed ? [0, xWL, W] : [0, xWL, xWR, W];
  gridXs.forEach((gx, idx) => {
    s += `<line x1="${gx}" y1="-1700" x2="${gx}" y2="-220" stroke="#dc2626" stroke-width="11" stroke-dasharray="140 70 30 70"/>`;
    s += `<circle cx="${gx}" cy="-1920" r="220" fill="#fff" stroke="#dc2626" stroke-width="18"/>`;
    s += `<text x="${gx}" y="-1850" font-size="185" font-weight="800" text-anchor="middle" fill="#b91c1c">X${idx+1}</text>`;
  });
  const secY = Math.round(effD * 0.56);
  s += `<line x1="-650" y1="${secY}" x2="${W+650}" y2="${secY}" stroke="#0f172a" stroke-width="18" stroke-dasharray="260 90 45 90" opacity="0.55"/>`;
  s += `<polygon points="-650,${secY-180} -740,${secY} -560,${secY}" fill="#0f172a"/>`;
  s += `<circle cx="-860" cy="${secY}" r="185" fill="#fff" stroke="#0f172a" stroke-width="20"/>` + txt(-860, secY + 65, 'A', 190);
  s += `<polygon points="${W+650},${secY-180} ${W+560},${secY} ${W+740},${secY}" fill="#0f172a"/>`;
  s += `<circle cx="${W+860}" cy="${secY}" r="185" fill="#fff" stroke="#0f172a" stroke-width="20"/>` + txt(W + 860, secY + 65, 'A', 190);
  s += `<text x="${livingBox.x + livingBox.w/2}" y="${livingBox.y + Math.max(300, livingBox.h - 210)}" font-size="145" font-weight="700" text-anchor="middle" fill="#475569" stroke="#fff" stroke-width="35" paint-order="stroke">${flText}</text>`;
  if(deck > 0) s += `<text x="${W/2}" y="${D + deck - 150}" font-size="145" font-weight="700" text-anchor="middle" fill="#6b3e1b">▽ GL±0</text>`;
  s += northArrow(W + 960, -280);
  if(!equip) s += tagsSVG;

  // ===== 2단 외곽 치수선 =====
  s += hdim(0, W, dimY, String(W));
  s += vdim(-1080, 0, D, String(D));
  s += hdim(0, xWL, -720, String(xWL));
  if(!isOneBed){
    s += hdim(xWL, xWR, -720, String(xWR - xWL));
    s += hdim(xWR, W, -720, String(W - xWR));
  } else {
    s += hdim(xWL, W, -720, String(W - xWL));
  }
  s += hdim(0, W, -1180, String(W));
  const typeLabel = en ? (FLOOR_TYPES_EN[floorType] || 'Floor Plan') : (FLOOR_TYPES_KO[floorType] || '평면도');
  const titleText = equip
    ? `${floorPrefix}${en ? 'MEP Plan (Paired Wet Walls)' : '설비 도면 (쌍둥이 배관 코어)'}`
    : `${floorPrefix}${en ? 'Plan' : '평면도'} (${typeLabel})`;
  s += txt(W / 2, dimY + 450, titleText, 320);
  s += `<rect x="${W/2-1700}" y="${dimY+800}" width="3400" height="450" fill="#fff" stroke="#222" stroke-width="30"/>`;
  s += txt(W / 2, dimY + 1120, 'SCALE : 1/50', 260);
  if(equip){
    s += legend(W);
    const _eqOut = svgBox(s, -1800, -2350, W + 4350, Math.max(D + deck + 5150, 4450));
    _planSvgCache.set(_pKey, _eqOut);
    return _eqOut;
  }
  const keyX0 = Math.round((W - Math.max(5400, W)) / 2);
  s += planSymbolKey(keyX0, dimY + 1450, W, en);
  const bx0 = Math.min(-1800, keyX0 - 300);
  const bx1 = Math.max(W + 1650, keyX0 + Math.max(5400, W) + 300);
  const _pOut = svgBox(s, bx0, -2350, bx1 - bx0, D + deck + 5600);
  _planSvgCache.set(_pKey, _pOut);
  return _pOut;
}

// 평면도(planLayout)와 100% 연동되는 남·북측 입면도
function elev(W, H, F = 1, BF = 0, face = 'south', D = 7000, nR = 3, nB = 4){
  F = Math.max(1, Math.round(F));
  BF = Math.max(0, Math.round(BF));
  const totalH = H * F;
  const isNorth = face === 'north';
  const title = isNorth ? '북측 입면도' : '남측 입면도';
  let s = `<rect x="0" y="0" width="${W}" height="${totalH}" fill="#fdfdfb" stroke="#000" stroke-width="120"/>`;

  for(let f = 0; f < F; f++){
    const fy = totalH - (f + 1) * H;
    const fSpec = getFloorSpec(`${f + 1}F`, W, D, H, nR, nB, F, BF);
    const lp = planLayout(W, D, fSpec.nR, fSpec.nB, fSpec);
    const effD = lp.effD || D;
    const isSpecial = lp.floorType === 'studio' || lp.floorType === 'parking';
    if(f > 0){
      s += `<line x1="0" y1="${fy + H}" x2="${W}" y2="${fy + H}" stroke="#333" stroke-width="50"/>`;
    }
    const drawGlassWin = (cx, wy, ww, wh, label) => {
      s += `<rect x="${cx - ww/2}" y="${fy + wy}" width="${ww}" height="${wh}" fill="#bae6fd" stroke="#0f172a" stroke-width="26"/>`;
      s += `<line x1="${cx}" y1="${fy + wy}" x2="${cx}" y2="${fy + wy + wh}" stroke="#0369a1" stroke-width="18"/>`;
      s += tagWin(cx, fy + wy - 190, label);
    };
    if(!isNorth){
      if(lp.terraceBox){
        // 펜트하우스/루프 테라스 유리 난간
        s += `<rect x="60" y="${fy + H - 1050}" width="${W - 120}" height="1050" fill="#e0f2fe" fill-opacity="0.45" stroke="#334155" stroke-width="28"/>`;
        s += `<line x1="60" y1="${fy + H - 1050}" x2="${W - 60}" y2="${fy + H - 1050}" stroke="#0f172a" stroke-width="45"/>`;
      }
      lp.suites.forEach(st => {
        if(Math.abs(st.sleepBox.y + st.sleepBox.h - effD) < 10){
          const ww = Math.min(1280, Math.max(600, Math.round(st.sleepBox.w * 0.56)));
          drawGlassWin(st.sleepBox.x + st.sleepBox.w / 2, 900, ww, 1200, 'W2');
        }
      });
      if(lp.terraceBox || !lp.centerEntry || (!lp.hasEntrance && !isSpecial)){
        const lvW = Math.min(2760, Math.max(1160, Math.round(lp.livingBox.w * 0.72)));
        const lvCx = lp.livingBox.x + lp.livingBox.w / 2;
        if(!(lp.guestBox && lp.guestBox.y + lp.guestBox.h >= effD - 10 && Math.abs(lvCx - (lp.guestBox.x + lp.guestBox.w/2)) < lvW/2 + lp.guestBox.w/2)){
          drawGlassWin(lvCx, 820, lvW, 1380, 'W1');
        }
      } else if(lp.guestBox && (lp.centerEntry || !lp.hasEntrance)){
        drawGlassWin(lp.guestBox.x + lp.guestBox.w / 2, 900, Math.min(600, Math.round(lp.guestBox.w * 0.4)), 600, 'W4');
      }
      if(lp.hasEntrance && lp.foyerBox.w > 0){
        const d1W = Math.min(1000, Math.max(850, Math.round(lp.foyerBox.w * 0.42)));
        const dx = lp.foyerBox.doorX;
        s += `<rect x="${dx - d1W/2 - 220}" y="${fy + H - 2320}" width="${d1W + 440}" height="140" fill="#334155"/>`;
        s += `<rect x="${dx - d1W/2}" y="${fy + H - 2100}" width="${d1W}" height="2100" fill="#7c4a1e" stroke="#1e293b" stroke-width="28"/>`;
        s += `<circle cx="${dx + d1W/2 - 140}" cy="${fy + H - 1020}" r="42" fill="#f8fafc" stroke="#1e293b" stroke-width="14"/>`;
        s += tagDoor(dx, fy + H - 2520, 'D1');
      }
    } else {
      lp.suites.forEach(st => {
        if(Math.abs(st.sleepBox.y) < 10){
          const ww = Math.min(1280, Math.max(600, Math.round(st.sleepBox.w * 0.56)));
          drawGlassWin(st.sleepBox.x + st.sleepBox.w / 2, 900, ww, 1200, 'W2');
        }
      });
      if(lp.floorType !== 'parking' && lp.kitchenBox.w >= 1000 && (!lp.stairCore || lp.stairCore.pos !== 'center-n' || lp.kitchenBox.x > lp.stairCore.x)){
        const kw = Math.min(1440, Math.max(600, Math.round(lp.kitchenBox.w * 0.56)));
        const kwCx = isSpecial ? Math.round(W * 0.42) : (lp.kitchenBox.x + lp.kitchenBox.w / 2);
        if(!lp.stairCore || lp.stairCore.outerWall !== 'top' || Math.abs(kwCx - (lp.stairCore.x + lp.stairCore.w/2)) > (kw/2 + 350)){
          drawGlassWin(kwCx, 980, kw, 950, 'W3');
        }
      }
      if(lp.stairCore && lp.stairCore.outerWall === 'top'){
        drawGlassWin(lp.stairCore.x + lp.stairCore.w / 2, 680, Math.min(920, Math.max(480, Math.round(lp.stairCore.w * 0.52))), 1350, 'W6');
      }
    }
    s += txt(W + 500, fy + H/2 + 80, `${f+1}F`, 220, 0, 'start');
  }
  s += `<line x1="-600" y1="${totalH}" x2="${W+600}" y2="${totalH}" stroke="#000" stroke-width="120"/>`;
  s += vdim(-1000, 0, totalH, String(totalH));
  s += hdim(0, W, totalH+900, String(W));
  s += txt(W/2, totalH+1400, `${title} (${BF>0 ? `지하${BF}층/` : ''}지상${F}층)  SCALE : 1/50`, 350);
  return svgWrap(s, W + 400, totalH + 1800);
}

// 각 층별 평면도(getFloorSpec + planLayout)와 100% 연동되는 동·서 측면도
function sideElev(D, H, nR, label, F = 1, side = null, W = 10000, nB = 4){
  F = Math.max(1, Math.round(F));
  const totalH = H * F;
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const resolvedSide = side || (String(label).includes('서') ? 'left' : 'right');
  let s = `<rect x="0" y="0" width="${D}" height="${totalH}" fill="#fdfdfb" stroke="#000" stroke-width="120"/>`;
  for(let f = 0; f < F; f++){
    const fy = totalH - (f + 1) * H;
    const fSpec = getFloorSpec(`${f + 1}F`, W, D, H, nR, nB, F, BF);
    const lp = planLayout(W, D, fSpec.nR, fSpec.nB, fSpec);
    if(f > 0) s += `<line x1="0" y1="${fy+H}" x2="${D}" y2="${fy+H}" stroke="#333" stroke-width="50"/>`;
    if(lp.terraceBox){
      const ty = lp.effD;
      s += `<rect x="${ty}" y="${fy}" width="${D - ty}" height="${H - 1050}" fill="#e2e8f0" fill-opacity="0.35"/>`;
      s += `<line x1="${ty}" y1="${fy + H - 1050}" x2="${D}" y2="${fy + H - 1050}" stroke="#0f172a" stroke-width="45"/>`;
    }
    const drawSideWin = (cy, ww, wh, isFrost, code) => {
      s += `<rect x="${cy - ww/2}" y="${fy + (isFrost ? 1500 : 900)}" width="${ww}" height="${wh}" fill="${isFrost ? '#e2e8f0' : '#bae6fd'}" stroke="#0f172a" stroke-width="24"/>`;
      s += tagWin(cy, fy + (isFrost ? 1310 : 710), code);
    };
    lp.suites.filter(st => st.wing === resolvedSide).forEach(st => {
      const sb = st.sleepBox;
      drawSideWin(sb.y + sb.h / 2, Math.min(1080, Math.max(480, Math.round(sb.h * 0.50))), 1200, false, 'W2');
      if(st.bath && st.bath.outerWall === resolvedSide){
        drawSideWin(st.bath.y + st.bath.h / 2, Math.min(560, Math.max(320, Math.round(st.bath.h * 0.44))), 580, true, 'W4');
      }
    });
    if(lp.guestBox && lp.guestBox.outerWall === resolvedSide){
      drawSideWin(lp.guestBox.y + lp.guestBox.h / 2, Math.min(540, Math.max(320, Math.round(lp.guestBox.h * 0.44))), 580, true, 'W4');
    }
    if(resolvedSide === 'right' && lp.hasEntrance && !lp.centerEntry && lp.foyerBox.w > 0){
      drawSideWin(lp.foyerBox.y + lp.foyerBox.h / 2, Math.min(560, Math.max(320, Math.round(lp.foyerBox.h * 0.44))), 900, false, 'W5');
    }
    if(lp.stairCore && lp.stairCore.outerWall === resolvedSide){
      drawSideWin(lp.stairCore.y + lp.stairCore.h / 2, Math.min(840, Math.max(480, Math.round(lp.stairCore.h * 0.44))), 1350, false, 'W6');
    }
    s += txt(D + 450, fy + H/2 + 80, `${f+1}F`, 220, 0, 'start');
  }
  s += `<line x1="-600" y1="${totalH}" x2="${D+600}" y2="${totalH}" stroke="#000" stroke-width="120"/>`
     + vdim(-1000, 0, totalH, String(totalH))
     + hdim(0, D, totalH+900, String(D))
     + txt(D/2, totalH+1400, `${label} (${F}층)  SCALE : 1/50`, 350);
  return svgWrap(s, D + 400, totalH + 1800);
}

function sect(W, H, F = 1, BF = 0, D = 7000, nR = 3, nB = 4){
  F = Math.max(1, Math.round(F));
  BF = Math.max(0, Math.round(BF));
  const totalH = H * F;
  const subH = H * BF;
  const stType = resolveDefaultStairType(F, BF);
  const stPos = resolveDefaultStairPos();
  const hasStair = stType !== 'none' && (F > 1 || BF > 0);
  const isOneBed = nR === 1;
  const xWL = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.32);
  const xWR = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.68);
  const sc = hasStair ? computeStairGeometry(W, D, H, xWL, xWR, isOneBed, stType, stPos) : null;

  let s = `<rect x="0" y="-200" width="${W}" height="200" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
  s += txt(W + 350, -60, 'RFL', 200, 0, 'start');
  for(let f = 0; f < F; f++){
    const fy = totalH - (f + 1) * H;
    const fSpec = getFloorSpec(`${f + 1}F`, W, D, H, nR, nB, F, BF);
    s += `<rect x="0" y="${fy+H}" width="${W}" height="200" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    s += `<rect x="0" y="${fy}" width="150" height="${H}" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    s += `<rect x="${W-150}" y="${fy}" width="150" height="${H}" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    if(!hasStair) s += `<rect x="${W/2-50}" y="${fy}" width="100" height="${H}" fill="url(#hatch)" stroke="#000" stroke-width="25"/>`;
    s += txt(W + 350, fy + H + 80, `${f+1}FL`, 200, 0, 'start');
    s += txt(W * 0.20, fy + H * 0.55, `${f+1}F · ${fSpec.type === 'terrace' ? '테라스' : (fSpec.type === 'bedrooms' ? '가족실·침실' : (fSpec.type === 'studio' ? '스튜디오' : (fSpec.type === 'parking' ? '주차' : '주거 LDK')))}`, 185);
    if(f > 0){
      s += vdim(-550, fy, fy + H, String(H));
    }
    // 수직 계단실 개구부 + 지그재그 계단 단면
    if(sc && (f < F - 1 || BF > 0)){
      const sx = sc.x, sw = sc.w;
      s += `<rect x="${sx}" y="${fy}" width="${sw}" height="${H}" fill="#f1f5f9" fill-opacity="0.7" stroke="#334155" stroke-width="18" stroke-dasharray="100 50"/>`;
      if(f < F - 1){
        // 중간 참 + 상/하행 사선 계단
        s += `<rect x="${sx + 40}" y="${fy + H/2 - 70}" width="${sw - 80}" height="140" fill="#cbd5e1" stroke="#0f172a" stroke-width="20"/>`;
        s += `<line x1="${sx + 60}" y1="${fy + H}" x2="${sx + sw/2}" y2="${fy + H/2 + 70}" stroke="#0f172a" stroke-width="32"/>`;
        s += `<line x1="${sx + sw/2}" y1="${fy + H/2 - 70}" x2="${sx + sw - 60}" y2="${fy}" stroke="#0f172a" stroke-width="32"/>`;
        // 슬래브 개구부
        s += `<rect x="${sx + 20}" y="${fy}" width="${sw - 40}" height="210" fill="#fff"/>`;
      }
    }
  }
  for(let b = 0; b < BF; b++){
    const by = totalH + b * H + 200;
    s += `<rect x="0" y="${by}" width="${W}" height="${H}" fill="#eef2f6" fill-opacity="0.6"/>`;
    s += `<rect x="0" y="${by}" width="250" height="${H}" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    s += `<rect x="${W-250}" y="${by}" width="250" height="${H}" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    s += `<rect x="0" y="${by+H}" width="${W}" height="300" fill="url(#hatch)" stroke="#000" stroke-width="30"/>`;
    s += txt(W + 350, by + H + 120, `B${b+1}FL`, 200, 0, 'start');
    s += vdim(-550, by, by + H, String(H));
    if(sc){
      const sx = sc.x, sw = sc.w;
      s += `<rect x="${sx}" y="${by}" width="${sw}" height="${H}" fill="#e2e8f0" fill-opacity="0.7" stroke="#334155" stroke-width="18" stroke-dasharray="100 50"/>`;
      s += `<line x1="${sx + 60}" y1="${by + H}" x2="${sx + sw/2}" y2="${by + H/2}" stroke="#0f172a" stroke-width="32"/>`;
      s += `<line x1="${sx + sw/2}" y1="${by + H/2}" x2="${sx + sw - 60}" y2="${by - 200}" stroke="#0f172a" stroke-width="32"/>`;
    }
  }
  s += `<line x1="-800" y1="${totalH+200}" x2="${W+800}" y2="${totalH+200}" stroke="#000" stroke-width="120"/>`;
  s += txt(-950, totalH + 140, 'GL', 200, 0, 'end');
  s += txt(-300, -300, 'A', 300) + txt(W+300, -300, 'A', 300);
  s += vdim(-1150, 0, totalH + subH, String(totalH + subH));
  s += hdim(0, W, totalH + subH + 1100, String(W));
  s += txt(W/2, totalH + subH + 1600, `단면도 A-A (${BF>0 ? `지하${BF}층/` : ''}지상${F}층${hasStair ? ' · 계단 코어' : ''})  SCALE : 1/50`, 350);
  return svgWrap(s, W + 600, totalH + subH + 2000);
}

// 공통 유틸
let PRICE = {};
let QTY = {};
const fmt = n => Math.round(n).toLocaleString(isEN() ? 'en-PH' : 'ko-KR');
const fq  = n => n.toLocaleString(isEN() ? 'en-PH' : 'ko-KR', {maximumFractionDigits: 2});
const f1  = n => n.toLocaleString(isEN() ? 'en-PH' : 'ko-KR', {maximumFractionDigits: 2});
function tbl(head, rows){
  return `<div class="table-wrap"><table class="dl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${
    rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div>`;
}
const linspace = (a, b, n) => Array.from({length: n}, (_, i) => n === 1 ? (a+b)/2 : a + (b-a)*i/(n-1));

function geo(W, D, nR, nB = 4){
  const lp = planLayout(W, D, nR, nB);
  const { yN, yS, xL, xK, xR, rxs } = lp;
  const rawXs = [...new Set([0, xL, xK, W, ...rxs])].sort((a,b) => a-b);
  // 기둥·기초 중복 방지를 위해 600mm 미만 인접 그리드 병합
  const xs = [0];
  for(const x of rawXs){
    if(x === 0 || x === W) continue;
    if(x - xs[xs.length - 1] >= 650 && W - x >= 650) xs.push(x);
  }
  xs.push(W);
  return { yN, yS, xL, xK, xR, rw: W / Math.max(1, nR), rxs, xs };
}

function drawingList(W, D, H, nR, nB, deck){
  const en = isEN();
  const F = Math.max(1, Math.round(numOr('fl', 1)));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const globalST = resolveDefaultStairType(F, BF);
  const anyStair = F > 1 || BF > 0 || globalST !== 'none' || getFloorKeys(F, BF).some(k => getFloorSpec(k, W, D, H, nR, nB, F, BF).hasStair);
  const pn = escHtml((($('pname') && $('pname').value) || '').trim() || (en ? 'Architectural Project' : '건축공사'));
  const cl = escHtml((($('client') && $('client').value) || '').trim() || '-');
  const ds = escHtml((($('designer') && $('designer').value) || '').trim() || '-');
  const dt = escHtml((($('ddate') && $('ddate').value) || '').trim() || new Date().toISOString().slice(0, 10));

  const archRows = [];
  const mepRows = [];
  const strRows = [];
  for(let b = BF; b >= 1; b--){
    const fs = getFloorSpec(`B${b}`, W, D, H, nR, nB, F, BF);
    const suf = b === 1 ? '' : `-${b}`;
    archRows.push([`A-100${suf}`, en ? `Basement B${b} Plan` : `지하 ${b}층 평면도`, '1/50', 'A3', `${W}×${D} mm · ${en ? 'Mech/Parking' : '기계·주차'}`, true]);
    mepRows.push([`M-100${suf}`, en ? `Basement B${b} Mech Plan` : `지하 ${b}층 기계설비 평면도`, '1/50', 'A3', en ? 'Sump · Pump · Piping' : '집수정·배관·환기', true]);
    mepRows.push([`E-100${suf}`, en ? `Basement B${b} Elec Plan` : `지하 ${b}층 전기 평면도`, '1/50', 'A3', en ? 'Lighting · Power' : '조명·동력', true]);
    mepRows.push([`T-100${suf}`, en ? `Basement B${b} Comm Plan` : `지하 ${b}층 통신 평면도`, '1/50', 'A3', en ? 'LAN · Interphone' : '랜·통신', true]);
    strRows.push([`S-100${suf}`, en ? `Basement B${b} Struct Plan` : `지하 ${b}층 구조 평면도`, '1/50', 'A3', fs.hasStair ? (en ? 'Stair Core' : '계단 코어') : '-', true]);
  }
  for(let f = 1; f <= F; f++){
    const fs = getFloorSpec(`${f}F`, W, D, H, nR, nB, F, BF);
    const suf = f === 1 ? '' : `-${f}`;
    const ftagKo = F > 1 ? `${f}층 ` : '';
    const ftagEn = F > 1 ? `${f}F ` : '';
    const tLabel = en ? (FLOOR_TYPES_EN[fs.type] || fs.type) : (FLOOR_TYPES_KO[fs.type] || fs.type);
    archRows.push([`A-101${suf}`, en ? `${ftagEn}Floor Plan` : `${ftagKo}평면도`, '1/50', 'A3', `${tLabel} · ${fs.nR}R/${fs.nB}B${f===1 && deck>0 ? (en ? ` · Deck ${deck}` : ` · 데크 ${deck}`) : ''}`, true]);
    archRows.push([`A-103${suf}`, en ? `${ftagEn}Ceiling Plan` : `${ftagKo}천장 평면도`, '1/50', 'A3', en ? 'Lighting' : '조명 배치', true]);
    archRows.push([`A-104${suf}`, en ? `${ftagEn}Finish Plan` : `${ftagKo}바닥 마감 평면도`, '1/50', 'A3', en ? 'Flooring' : '바닥 마감', true]);
    mepRows.push([`M-101${suf}`, en ? `${ftagEn}Mechanical Plan` : `${ftagKo}기계설비 평면도`, '1/50', 'A3', en ? 'Plumbing · Exhaust' : '배관·환기·분배기', true]);
    mepRows.push([`E-101${suf}`, en ? `${ftagEn}Electrical Plan` : `${ftagKo}전기설비 평면도`, '1/50', 'A3', en ? 'Outlets · Lights · DB · Ground' : '콘센트·조명·분전반·접지·감지기', true]);
    mepRows.push([`T-101${suf}`, en ? `${ftagEn}Telecom Plan` : `${ftagKo}통신설비 평면도`, '1/50', 'A3', en ? 'LAN · TV · AP · CCTV · IDF' : '랜·TV·AP·비디오폰·CCTV·단자함', true]);
    strRows.push([`S-101${suf}`, en ? `${ftagEn}Structural Plan` : `${ftagKo}구조 평면도`, '1/50', 'A3', fs.hasBelow && fs.hasStair ? (en ? 'Slab VOID' : '계단 슬래브 개구부') : (en ? 'RC Slab' : 'RC 슬래브'), true]);
  }
  mepRows.push(['E-201', en ? 'Electrical Single-Line Diagram' : '전기 단선결선도', '-', 'A3', en ? 'Auto-sized MCCB/ELB/SPD' : '메인차단기·분기회로·접지', true]);
  mepRows.push(['E-202', en ? 'Panelboard Load Schedule' : '분전반 부하일람표', '-', 'A3', en ? 'All floors synced' : '전 층 부하 자동 집계', true]);
  mepRows.push(['T-201', en ? 'Telecom Riser Diagram' : '정보통신 계통도', '-', 'A3', en ? 'MDF · IDF · Fiber/Cat.6' : 'MDF·IDF·광/Cat.6 간선', true]);
  mepRows.push(['T-202', en ? 'Telecom Equipment Schedule' : '정보통신 설비 일람표', '-', 'A3', en ? 'All floors synced' : '전 층 수량 자동 집계', true]);
  mepRows.push(['M-201', en ? 'Mechanical Schematic' : '기계설비 계통도', '-', 'A3', en ? 'Water · Drain · HVAC' : '급수·배수·난방·환기', true]);
  const items = en ? [
    ['G', 'Cover & Index'],
    ['G-001', 'Cover Sheet & Drawing Index', '-', 'A3', 'Auto-generated', true],
    ['G', 'Architectural'],
    ['A-001', 'General Notes & Legend', '-', 'A3', 'Auto-generated (Draft)', true],
    ...archRows,
    ['A-102', 'Roof Plan', '1/50', 'A3', 'Auto-generated', true],
    ['A-111', 'Site Plan', '1/200', 'A3', 'Auto-generated', true],
    ['A-201~204', 'Elevations (S/N/E/W)', '1/50', 'A3', `${BF>0 ? `B${BF}/` : ''}${F}F`, true],
    ['A-301~302', 'Sections A-A / B-B', '1/50', 'A3', `H ${H} mm`, true],
    ['A-401', 'Door & Window Schedule', '-', 'A3', 'All floors synced', true],
    ['A-402~406', 'Bath/Kitchen/Window/Wall/Floor Details', '1/10~20', 'A3', 'Auto-generated', true],
    ...(anyStair ? [['A-407', 'Stairwell Detail', '1/20', 'A3', 'Auto-generated', true]] : []),
    ['G', 'MEP (Mechanical / Electrical / Comms)'],
    ...mepRows,
    ['G', 'Structural'],
    ['S-001~002', 'Excavation Plan & Section', '1/100', 'A3', 'Auto-generated (Draft)', true],
    ...strRows,
    ['S-102', 'Foundation Plan', '1/50', 'A3', 'Auto-generated (Draft)', true],
    ['S-201', 'Structural Details', '1/20', 'A3', 'Auto-generated (Ref.)', true],
  ] : [
    ['G', '표지 및 목록'],
    ['G-001', '표지 및 도면목록', '-', 'A3', '본 앱 생성', true],
    ['G', '건축'],
    ['A-001', '건축 일반사항 및 범례', '-', 'A3', '본 앱 생성 (초안)', true],
    ...archRows,
    ['A-102', '지붕 평면도', '1/50', 'A3', '본 앱 생성', true],
    ['A-111', '배치도', '1/200', 'A3', '본 앱 생성', true],
    ['A-201~204', '남·북·동·서 입면도', '1/50', 'A3', `${BF>0 ? `지하${BF}층/` : ''}지상${F}층`, true],
    ['A-301~302', '종·횡단면도 (A-A/B-B)', '1/50', 'A3', `층고 ${H} mm`, true],
    ['A-401', '창호 일람표', '-', 'A3', '전 층 자동 합산', true],
    ['A-402~406', '욕실·주방·창호·외벽·바닥 상세도', '1/10~20', 'A3', '본 앱 생성', true],
    ...(anyStair ? [['A-407', '계단 상세도', '1/20', 'A3', '본 앱 생성', true]] : []),
    ['G', '설비'],
    ...mepRows,
    ['G', '구조'],
    ['S-001~002', '터파기 평면·단면도', '1/100', 'A3', '본 앱 생성 (초안)', true],
    ...strRows,
    ['S-102', '기초 평면도', '1/50', 'A3', '본 앱 생성 (초안)', true],
    ['S-201', '구조 상세도', '1/20', 'A3', '본 앱 생성 (예시)', true],
  ];
  let rows = '', total = 0, done = 0;
  items.forEach(it => {
    if(it[0] === 'G'){ rows += `<tr class="grp"><td colspan="5">${it[1]}</td></tr>`; return; }
    const [no, name, scale, size, note, made] = it;
    total++; if(made) done++;
    rows += `<tr class="${made ? '' : 'todo'}"><td>${no}</td><td>${name}</td><td>${scale}</td><td>${size}</td><td>${note}</td></tr>`;
  });
  return en
    ? `<div class="cover"><h2>${pn}</h2><p>Client: ${cl} · Designer: ${ds} · Date: ${dt}</p></div>
      <div class="table-wrap"><table class="dl"><thead><tr><th>Sheet No.</th><th>Title</th><th>Scale</th><th>Size</th><th>Remarks</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="info">${done} of ${total} sheets generated automatically.</div>`
    : `<div class="cover"><h2>${pn}</h2><p>발주처: ${cl} · 설계: ${ds} · 설계일자: ${dt}</p></div>
      <div class="table-wrap"><table class="dl"><thead><tr><th>도면번호</th><th>도면명</th><th>축척</th><th>용지</th><th>비고</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="info">총 ${total}매 중 ${done}매 생성 완료 · 나머지는 별도 작성이 필요합니다.</div>`;
}

function generalNotes(W, D, H, nR, nB, deck){
  const area = (W*D/1e6).toFixed(1);
  const fckVal = Math.max(10, Math.round(numOr('fck', 24)));
  const fyVal = Math.max(200, Math.round(numOr('fy', 400)));
  if(isEN()){
    return tbl(['Category','Description'], [
      ['Project Summary', `Footprint approx. ${area} m², floor height ${H} mm, ${nR} room(s), ${nB} bath(s)${deck>0 ? ', deck width '+deck+' mm' : ''}.`],
      ['Layout & Circulation', 'Split-Wing Luxury Villa: private en-suite bath + sound-buffer vestibule per bedroom (back-to-back wet walls / PS), open central LDK with south panorama terrace, and dedicated guest powder room off living/foyer.'],
      ['Applicable Standards', 'National Building Code of the Philippines (NBCP), NSCP, and DPWH Blue Book Standard Specifications take precedence.'],
      ['Document Priority', 'Drawings, specifications, and BOQ must remain coordinated; resolve discrepancies with the implementing office prior to construction.'],
      ['Materials Basis', 'No proprietary brand restrictions; PNS / ASTM or equal approved quality applies.'],
      ['Dimensions & Scale', 'All dimensions in mm; verify field conditions prior to execution. Plans/Elevations/Sections 1/50, Details 1/20.'],
      ['Structural Basis', `Reinforced Concrete (RC). Typical f'c = ${fckVal} MPa, Rebar fy = ${fyVal} MPa (subject to SE seal).`],
      ['Finishes', 'Flooring: Wood/laminate (Living/Rooms), Ceramic/Porcelain tile (Bath/Kitchen). Walls: 2 coats water-based latex paint.'],
      ['MEP Works', 'Electrical, telecom, and plumbing layouts follow MEP sheets. Confirm DB and fixture rough-in on site.'],
      ['Safety & Pricing', 'Follow DOLE CSHP guidelines. Unit costs auto-applied from 2026 Philippines DPWH CMPD / D.O. No. 30 s. 2025 reference (PHP).'],
      ['Note', 'Auto-generated preliminary draft. Subject to review and signature by a licensed architect/engineer.']
    ]);
  }
  return tbl(['구분','내용'], [
    ['공사 개요', `면적 약 ${area}㎡, 층고 ${H}mm, 방 ${nR}실, 화장실 ${nB}실${deck>0 ? ', 데크 폭 '+deck+'mm' : ''}`],
    ['동선 및 배치', '스플릿 윙 럭셔리 빌라: 침실별 1방 1전용 욕실 + 방음 전실(배관벽 맞대기 PS), 중앙 오픈 LDK(북향 주방·식당 + 남향 파노라마 거실), 거실·파우더홀 직결 손님용 WC(외벽 환기창).'],
    ['적용 기준', '관계 법령 및 건축 기준, 발주기관이 지정한 표준시방서·전문시방서를 우선 적용합니다.'],
    ['설계도서 구성', '도면, 시방서, 내역서는 상호 일치해야 하며, 불일치 사항은 시공 전 발주기관과 협의합니다.'],
    ['재료 지정', '특정 기술·제품명을 지정하지 않습니다. KS 또는 동등 이상 품질의 자재를 기준으로 합니다.'],
    ['치수 및 축척', '치수는 mm 단위이며 현장 실측 후 시공합니다. 평면도·정면도·단면도 축척 1/50, 상세도 축척 1/20.'],
    ['구조 기준', `RC 구조. 콘크리트 f_ck ${fckVal}MPa, 철근 SD${fyVal} (예시값, 구조기술사 확인 필요).`],
    ['마감', '바닥: 목재 마루(거실·방), 타일(욕실·주방). 벽: 수성 도장. 욕실 방수 공법은 별도 명시합니다.'],
    ['설비', '전기·통신·기계설비는 설비도면 및 범례를 따릅니다. 분전반, 분배기 위치는 현장 확인 후 확정합니다.'],
    ['안전 및 단가', '산업안전보건법 설계안전보건대장 확인 필요. 2026 참고 단가 기준(KRW) 자동 적용 (원문 대조 필요).'],
    ['비고', '본 일반사항은 자동 작성된 초안이며, 담당 기술자의 검토와 확정이 필요합니다.']
  ]);
}

function countOpeningBadgesFromSVG(svg){
  const counts = { D1:0, D2:0, D3:0, D3b:0, D4:0, D5:0, D6:0, W1:0, W2:0, W3:0, W4:0, W5:0, W6:0 };
  for(const tm of svg.matchAll(/<text[^>]*>([DW]\d[a-z]?)<\/text>/g)){
    if(counts[tm[1]] !== undefined) counts[tm[1]]++;
  }
  return counts;
}

function doorSchedule(W, D, nR, nB, F = 1, BF = 0, H = 2700){
  F = Math.max(1, Math.round(F || numOr('fl', 1)));
  BF = Math.max(0, Math.round(BF != null ? BF : numOr('bfl', 0)));
  H = Math.max(2000, numOr('H', H));
  const totals = { D1:0, D2:0, D3:0, D3b:0, D4:0, D5:0, D6:0, W1:0, W2:0, W3:0, W4:0, W5:0, W6:0 };
  const perFloorNote = [];
  for(let b = BF; b >= 1; b--){
    const fs = getFloorSpec(`B${b}`, W, D, H, nR, nB, F, BF);
    if(fs.hasStair){ totals.D6++; perFloorNote.push(`B${b}: D6×1`); }
  }
  for(let f = 1; f <= F; f++){
    const fs = getFloorSpec(`${f}F`, W, D, H, nR, nB, F, BF);
    const fSvg = plan(W, D, nR, nB, { floorSpec: fs, equip: false, layers: {} });
    const c = countOpeningBadgesFromSVG(fSvg);
    let fd = 0, fw = 0;
    Object.keys(totals).forEach(k => {
      totals[k] += c[k];
      if(k[0] === 'D') fd += c[k]; else fw += c[k];
    });
    perFloorNote.push(isEN() ? `${f}F: ${fd}D/${fw}W` : `${f}층: 문 ${fd}/창 ${fw}`);
  }
  const totalDoors = ['D1','D2','D3','D3b','D4','D5','D6'].reduce((a,k)=>a+totals[k], 0);
  const totalWins = ['W1','W2','W3','W4','W5','W6'].reduce((a,k)=>a+totals[k], 0);
  const meta = isEN() ? [
    ['D1', 'Main Entrance (Outward Swing)', '1000 × 2100', 'Insulated Steel Fire Door (Egress)'],
    ['D2', 'Foyer ↔ Powder Hall (3-Panel Sliding)', '1150 × 2100', 'Slim Alum. Sliding Airlock Door'],
    ['D3', 'LDK ↔ Suite Vestibule (Pocket)', '820 × 2100', 'Sound-Buffer Sliding Door'],
    ['D3b', 'Vestibule ↔ Bedroom (Inward Swing)', '800 × 2100', 'Flush Wood Door (Privacy Swing)'],
    ['D4', 'Vestibule ↔ Private En-suite Bath', '720 × 2100', 'Waterproof Pocket Sliding Door'],
    ['D5', 'Living / Hall ↔ Guest WC / Aux', '720 × 2100', 'Acoustic Waterproof Sliding Door'],
    ['D6', 'Stairwell Core Door', '860 × 2100', 'Fire-Rated Swing Door (Self-Closing)'],
    ['W1', 'Living South Panorama / Terrace Window', '2600 × 1380', 'PVC Double Glazed, Sill 800'],
    ['W2', 'Bedroom Outer Daylight Window', '1200 × 1200', 'PVC Double Glazed, Exterior Faces'],
    ['W3', 'Kitchen / Lounge North Window', '1400 × 950', 'PVC Double Glazed, Sill 1000'],
    ['W4', 'En-suite & Guest Bath Vent', '600 × 600', 'Frosted Glass, Sill 1500'],
    ['W5', 'Foyer Side Daylight Window', '700 × 900', 'PVC Double Glazed, Sill 1100'],
    ['W6', 'Stairwell Daylight Window', '900 × 1350', 'Tempered Double Glazed, Stair Core']
  ] : [
    ['D1', '현관 주출입문 (외여닫이)', '1000 × 2100', '단열 철재 방화문 (피난 안전 외열림)'],
    ['D2', '현관 ↔ 거실 파우더홀 (중문)', '1150 × 2100', '3연동 슬라이딩 도어 (단열·방음)'],
    ['D3', '거실 ↔ 침실 전실', '820 × 2100', '차음 슬라이딩 도어 (시선·소음 차단)'],
    ['D3b', '전실 ↔ 침실 수면 공간', '800 × 2100', '목재 플러시문 (간섭 방지 경첩)'],
    ['D4', '전실 ↔ 전용 욕실 (스위트)', '720 × 2100', '방수 포켓 미닫이 도어'],
    ['D5', '거실·홀 ↔ 손님용 WC / 보조욕실', '720 × 2100', '방음·방수 슬라이딩 도어'],
    ['D6', '계단실 출입문 (방화)', '860 × 2100', '자동폐쇄 단열 방화문'],
    ['W1', '거실 남향 파노라마·테라스창', '2600 × 1380', 'PVC 복층유리, 창대 높이 800'],
    ['W2', '침실 외벽 채광창', '1200 × 1200', 'PVC 복층유리, 외벽면 채광·환기'],
    ['W3', '주방·상층 서재 북향 창', '1400 × 950', 'PVC 복층유리, 창대 높이 1000'],
    ['W4', '전용욕실·게스트WC 환기창', '600 × 600', '반투명 유리, 창대 높이 1500'],
    ['W5', '현관 측면 채광창', '700 × 900', 'PVC 복층유리, 창대 높이 1100'],
    ['W6', '계단실 채광·환기창', '900 × 1350', '강화 복층유리, 수직 계단 코어']
  ];
  const rows = meta.filter(([k]) => totals[k] > 0).map(([k, loc, sz, mat]) => [k, loc, sz, String(totals[k]), mat]);
  const breakdown = perFloorNote.length > 1 ? ` (${perFloorNote.join(' · ')})` : '';
  return tbl(
    isEN() ? ['Mark','Location','Size (W×H, mm)','Qty','Material / Remarks'] : ['부호','위치','크기 (W×H, mm)','수량','재질 · 비고'],
    rows
  ) + `<div class="info">${isEN()
    ? `Total Doors: ${totalDoors} sets · Total Windows: ${totalWins} sets${breakdown}. Strictly synced 1:1 with all floor plans.`
    : `전체 문 합계 ${totalDoors}개 · 창 합계 ${totalWins}개${breakdown}. 전 층 평면도의 개구부 부호와 1:1 일치합니다.`}</div>`;
}

function structPlan(W, D, nR, nB, floorSpec = null){
  const fNR = floorSpec ? floorSpec.nR : nR;
  const fNB = floorSpec ? floorSpec.nB : nB;
  const lp = planLayout(W, D, fNR, fNB, floorSpec);
  const g = geo(W, D, fNR, fNB), cy2 = (g.yS + D)/2;
  const xs = g.xs, ys = [0, g.yS, D], yl = ['A','B','C'];
  const effD = lp.effD || D;
  let s = `<rect x="0" y="0" width="${W}" height="${effD}" fill="#f7f7f4"/>`;
  if(lp.terraceBox){
    s += `<rect x="${lp.terraceBox.x}" y="${lp.terraceBox.y}" width="${lp.terraceBox.w}" height="${lp.terraceBox.h}" fill="#e2e8f0" stroke="#475569" stroke-width="40" stroke-dasharray="160 80"/>`;
    s += txt(lp.terraceBox.w/2, lp.terraceBox.y + lp.terraceBox.h/2 + 60, 'TERRACE SLAB t=180 (방수·구배)', 200);
  }
  s += txt((g.xL+g.xK)/2, Math.min(effD - 300, cy2 + 120), 'SLAB t=150', Math.min(220, Math.max(120, Math.round(D/28))));
  // 계단실 슬래브 개구부 (VOID)
  if(lp.stairCore && (floorSpec ? floorSpec.hasBelow : false)){
    const st = lp.stairCore;
    s += `<rect x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}" fill="#fff" stroke="#dc2626" stroke-width="32" stroke-dasharray="140 70"/>`;
    s += `<line x1="${st.x}" y1="${st.y}" x2="${st.x+st.w}" y2="${st.y+st.h}" stroke="#dc2626" stroke-width="22"/>`;
    s += `<line x1="${st.x+st.w}" y1="${st.y}" x2="${st.x}" y2="${st.y+st.h}" stroke="#dc2626" stroke-width="22"/>`;
    s += txt(st.x + st.w/2, st.y + st.h/2 + 60, 'OPEN (계단실)', 160);
  }
  ys.forEach(y => s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#9ca3af" stroke-width="250"/>`);
  xs.forEach(x => s += `<line x1="${x}" y1="0" x2="${x}" y2="${D}" stroke="#9ca3af" stroke-width="250"/>`);
  s += `<rect x="0" y="0" width="${W}" height="${D}" fill="none" stroke="#000" stroke-width="120"/>`;
  xs.forEach((x,i) => {
    s += `<line x1="${x}" y1="-600" x2="${x}" y2="${D+600}" stroke="#c2410c" stroke-width="12" stroke-dasharray="300 120 60 120"/>`;
    s += `<circle cx="${x}" cy="-900" r="300" fill="#fff" stroke="#222" stroke-width="20"/>` + txt(x, -790, String(i+1), 260);
  });
  ys.forEach((y,j) => {
    s += `<line x1="-600" y1="${y}" x2="${W+600}" y2="${y}" stroke="#c2410c" stroke-width="12" stroke-dasharray="300 120 60 120"/>`;
    s += `<circle cx="-900" cy="${y}" r="300" fill="#fff" stroke="#222" stroke-width="20"/>` + txt(-900, y+90, yl[j], 260);
  });
  xs.forEach(x => ys.forEach(y => {
    s += `<rect x="${x-600}" y="${y-600}" width="1200" height="1200" fill="none" stroke="#555" stroke-width="20" stroke-dasharray="120 60"/>`;
    s += `<rect x="${x-200}" y="${y-200}" width="400" height="400" fill="#111"/>`;
  }));
  s += hdim(0, W, D+1000, String(W));
  s += vdim(W+900, 0, D, String(D));
  const flLbl = floorSpec ? `${floorSpec.labelKo} ` : '';
  s += txt(W/2, D+1500, `${flLbl}구조 평면도 (S-101)  SCALE : 1/50`, 350);
  return svgWrap(s, W + 400, D + 1800);
}

// 기초 평면도 (S-102)
function foundationPlan(W, D, nR, c, nB = 4){
  const g = geo(W, D, nR, nB);
  const xs = g.xs, ys = [0, g.yS, D], yl = ['A','B','C'];
  const Bm = Math.max(1200, Math.round(c.Bmm || 1200));
  const half = Bm / 2;
  let s = `<rect x="-300" y="-300" width="${W+600}" height="${D+600}" fill="#f3f4f6" stroke="#9ca3af" stroke-width="30" stroke-dasharray="150 80"/>`;
  ys.forEach(y => s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#6b7280" stroke-width="300"/>`);
  xs.forEach(x => s += `<line x1="${x}" y1="0" x2="${x}" y2="${D}" stroke="#6b7280" stroke-width="300"/>`);
  xs.forEach((x,i) => {
    s += `<line x1="${x}" y1="-900" x2="${x}" y2="${D+900}" stroke="#c2410c" stroke-width="12" stroke-dasharray="300 120 60 120"/>`;
    s += `<circle cx="${x}" cy="-1200" r="280" fill="#fff" stroke="#222" stroke-width="20"/>` + txt(x, -1100, String(i+1), 240);
  });
  ys.forEach((y,j) => {
    s += `<line x1="-900" y1="${y}" x2="${W+900}" y2="${y}" stroke="#c2410c" stroke-width="12" stroke-dasharray="300 120 60 120"/>`;
    s += `<circle cx="-1200" cy="${y}" r="280" fill="#fff" stroke="#222" stroke-width="20"/>` + txt(-1200, y+85, yl[j], 240);
  });
  xs.forEach(x => ys.forEach(y => {
    s += `<rect x="${x-half}" y="${y-half}" width="${Bm}" height="${Bm}" fill="#e5e7eb" fill-opacity="0.85" stroke="#111" stroke-width="35"/>`;
    s += `<rect x="${x-200}" y="${y-200}" width="400" height="400" fill="#111"/>`;
    s += txt(x, y + half + 230, 'F1', 180);
  }));
  s += hdim(0, W, D + half + 900, String(W));
  s += vdim(W + half + 700, 0, D, String(D));
  s += txt(W/2, D + half + 1400, `기초 평면도 (S-102) · F1 ${Bm}×${Bm}×500  SCALE : 1/50`, 320);
  return svgWrap(s, W + half + 1000, D + half + 1800);
}

// 지하층 평면도 (A-100 / 설비 레이어 지원 · 전 층 계단실 정렬)
function basementPlan(W, D, nR, level = 1, nB = 2, floorSpec = null, opt = {}){
  const { layers = {}, equip = false } = opt;
  const lay = equip ? { elec: true, comm: true, mech: true } : layers;
  const en = isEN();
  const F = Math.max(1, Math.round(numOr('fl', 1)));
  const BF = Math.max(1, Math.round(numOr('bfl', 1)));
  const H = Math.max(2000, numOr('H', 2700));
  const fs = floorSpec || getFloorSpec(`B${level}`, W, D, H, nR, nB, F, BF);
  const g = geo(W, D, nR, nB);
  const isOneBed = fs.nR === 1;
  const xWL = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.32);
  const xWR = isOneBed ? Math.round(W * 0.42) : Math.round(W * 0.68);
  const st = computeStairGeometry(W, D, H, xWL, xWR, isOneBed, fs.stairType, fs.stairPos);

  let s = `<rect x="0" y="0" width="${W}" height="${D}" fill="${equip ? '#fff' : '#eef2f6'}"/>`;
  if(!equip){
    // 기계·전기실 코어 구획
    s += `<rect x="${W - 2600}" y="0" width="2600" height="2300" fill="#e2e8f0" stroke="#334155" stroke-width="80"/>`;
    s += txt(W - 1300, 1080, en ? 'MECH / PUMP' : '기계·전기실', 200);
    s += txt(W - 1300, 1380, `${(2.6*2.3).toFixed(1)}㎡`, 160);
    // 집수정
    s += `<rect x="${W-1450}" y="${D-1450}" width="1100" height="1100" fill="#dbeafe" stroke="#2563eb" stroke-width="28"/>`;
    s += txt(W-900, D-840, en ? 'SUMP' : '집수정', 180);
    // 주차 구획 (공간 여유 시)
    if(D >= 5600 && W >= 7000){
      const pw = Math.min(2400, Math.round(W * 0.25)), ph = Math.min(4400, Math.round(D * 0.62));
      const py = D - ph - 320;
      const p1x = (!st || st.pos !== 'left-s') ? 450 : Math.round(W * 0.36);
      s += `<rect x="${p1x}" y="${py}" width="${pw}" height="${ph}" fill="#fff" fill-opacity="0.6" stroke="#475569" stroke-width="24" stroke-dasharray="150 80"/>`;
      s += txt(p1x + pw/2, py + ph/2 + 70, 'B-P1', 280);
    }
  }
  s += `<rect x="0" y="0" width="${W}" height="${D}" fill="none" stroke="#111827" stroke-width="220"/>`;
  g.xs.forEach(x => [0, g.yS, D].forEach(y => {
    s += `<rect x="${x-200}" y="${y-200}" width="400" height="400" fill="#111"/>`;
  }));
  // 계단실 코어 (지상층과 수직 정렬!)
  if(st){
    s += drawStairSVG(st, level < BF, true, en);
    s += `<rect x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}" fill="none" stroke="#111" stroke-width="105"/>`;
    if(st.doorEdge === 'bottom'){
      s += doorH(st.x + st.w/2, st.y + st.h, 1, Math.min(860, st.w - 220), false);
      if(!equip) s += tagDoor(st.x + st.w/2, st.y + st.h + 265, 'D6');
    } else if(st.doorEdge === 'right'){
      s += doorV(st.x + st.w, st.y + st.h/2, 1, Math.min(860, st.h - 220), false);
      if(!equip) s += tagDoor(st.x + st.w + 265, st.y + st.h/2, 'D6');
    } else {
      s += doorV(st.x, st.y + st.h/2, -1, Math.min(860, st.h - 220), false);
      if(!equip) s += tagDoor(st.x - 265, st.y + st.h/2, 'D6');
    }
  }
  // 설비 레이어 (지하 배선·비상등·MDF·CCTV 포함)
  if(lay.elec){
    const dbX = W - 2100, dbY = 1750;
    s += `<path d="M${dbX},${dbY} L${W/2},${dbY} L${W/2},${D/2} L${W/2},${D-350}" fill="none" stroke="${C_E}" stroke-width="14" stroke-dasharray="85 45" opacity="0.72"/>`;
    if(st) s += `<path d="M${dbX},${dbY} L${st.x+st.w/2},${dbY} L${st.x+st.w/2},${st.y+340}" fill="none" stroke="${C_E}" stroke-width="14" stroke-dasharray="85 45" opacity="0.72"/>` + SYM.light(st.x + st.w/2, st.y + 340) + SYM.em(st.x + st.w/2, st.y + st.h - 240);
    s += SYM.db(dbX, dbY) + SYM.gnd(dbX + 360, dbY + 90) + SYM.light(W/2, D/2) + SYM.wp(W/2, D - 350) + SYM.smoke(W/2 + 300, D/2 - 260);
  }
  if(lay.comm){
    const mx = W - 1200, my = 600;
    s += `<path d="M${mx},${my} L${W/2},${my} L${W/2},${D/2}" fill="none" stroke="${C_C}" stroke-width="14" stroke-dasharray="70 40" opacity="0.78"/>`;
    s += SYM.idf('MDF')(mx, my) + SYM.tag('LAN')(W/2, D/2) + SYM.cam(260, D - 260);
  }
  if(lay.mech){ s += SYM.vent(W - 1300, 1800) + SYM.dist(W - 2000, 500); }

  s += txt(W/2, D/2 - 120, en ? `Basement B${level}F` : `지하 ${level}층 (B${level}F)`, 340);
  s += txt(W/2, D/2 + 220, en ? (FLOOR_TYPES_EN[fs.type] || 'Utility / Parking') : (FLOOR_TYPES_KO[fs.type] || '다용도실 / 주차 / 기계실'), 210);
  s += `<text x="${W/2}" y="${D/2 + 520}" font-size="180" font-weight="700" text-anchor="middle" fill="#475569">▽ FL${fs.elevMm} · ${(W*D/1e6).toFixed(1)}㎡</text>`;
  s += northArrow(W + 960, -280);
  s += hdim(0, W, D + 900, String(W));
  s += vdim(-1080, 0, D, String(D));
  const titleSuffix = equip ? (en ? 'MEP Plan' : '설비 평면도') : (en ? 'Floor Plan' : '평면도');
  s += txt(W/2, D + 1450, `${en ? `B${level}F` : `지하 ${level}층`} ${titleSuffix}  SCALE : 1/50`, 340);
  if(equip){
    s += legend(W);
    return svgBox(s, -1800, -1400, W + 4350, Math.max(D + 3400, 3800));
  }
  return svgBox(s, -1800, -1400, W + 3400, D + 3400);
}

// 터파기 평면도 (S-001)
function excavationPlan(W, D, excD){
  const margin = 1000;
  const slope = excD;
  const bx1 = -margin, by1 = -margin, bw = W + margin*2, bh = D + margin*2;
  const tx1 = bx1 - slope, ty1 = by1 - slope, tw = bw + slope*2, th = bh + slope*2;
  const bArea = (bw/1000) * (bh/1000);
  const tArea = (tw/1000) * (th/1000);
  const vol = ((bArea + tArea) / 2) * (excD / 1000);

  let s = '';
  s += `<rect x="${tx1}" y="${ty1}" width="${tw}" height="${th}" fill="#fef3c7" fill-opacity="0.45" stroke="#b45309" stroke-width="50" stroke-dasharray="220 120"/>`;
  s += `<g stroke="#b45309" stroke-width="25" stroke-dasharray="100 80">
    <line x1="${tx1}" y1="${ty1}" x2="${bx1}" y2="${by1}"/>
    <line x1="${tx1+tw}" y1="${ty1}" x2="${bx1+bw}" y2="${by1}"/>
    <line x1="${tx1}" y1="${ty1+th}" x2="${bx1}" y2="${by1+bh}"/>
    <line x1="${tx1+tw}" y1="${ty1+th}" x2="${bx1+bw}" y2="${by1+bh}"/>
  </g>`;
  s += `<rect x="${bx1}" y="${by1}" width="${bw}" height="${bh}" fill="#fde68a" fill-opacity="0.55" stroke="#92400e" stroke-width="40"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${D}" fill="#fff" fill-opacity="0.85" stroke="#111" stroke-width="100"/>`;
  const en = isEN();
  const titleSz = Math.min(280, Math.max(160, Math.round(W / 22)));
  const subSz = Math.min(240, Math.max(130, Math.round(W / 26)));
  s += txt(W/2, D/2 - 150, en ? 'Building Footprint' : '건축물 바닥선', titleSz);
  s += txt(W/2, D/2 + 200, en ? `Depth ${excD}mm · Est. Vol ${fq(vol)} m³` : `터파기 깊이 ${excD}mm · 개략 굴착량 ${fq(vol)} ㎥`, subSz);
  s += txt(W/2, ty1 + slope/2 + 80, en ? `Slope 1:1.0 (Clearance ${margin}mm)` : `사면 경사 1:1.0 (여유폭 ${margin}mm)`, 200);
  s += hdim(bx1, bx1+bw, ty1 + th + 650, en ? `Bot ${bw}` : `바닥 ${bw}`);
  s += hdim(tx1, tx1+tw, ty1 + th + 1250, en ? `Top ${tw}` : `상단 ${tw}`);
  s += vdim(tx1 - 550, ty1, ty1+th, String(th));
  s += txt(W/2, ty1 + th + 1850, en ? 'Excavation Plan (S-001)  SCALE : 1/100' : '터파기 평면도 (S-001)  SCALE : 1/100', 340);
  return svgBox(s, tx1 - 1400, ty1 - 800, tw + 2400, th + 3200);
}

// 터파기 단면도 (S-002)
function excavationSect(W, excD){
  const margin = 1000, slope = excD;
  const bx1 = -margin, bw = W + margin*2;
  const tx1 = bx1 - slope, tw = bw + slope*2;
  let s = '';
  s += `<line x1="${tx1-1200}" y1="0" x2="${tx1}" y2="0" stroke="#111" stroke-width="70"/>`;
  s += `<line x1="${tx1+tw}" y1="0" x2="${tx1+tw+1200}" y2="0" stroke="#111" stroke-width="70"/>`;
  s += `<polygon points="${tx1},0 ${bx1},${excD} ${bx1+bw},${excD} ${tx1+tw},0" fill="#fef3c7" fill-opacity="0.7" stroke="#b45309" stroke-width="50"/>`;
  s += `<rect x="${bx1+400}" y="${excD-100}" width="${bw-800}" height="100" fill="#d1d5db" stroke="#4b5563" stroke-width="25"/>`;
  s += `<rect x="0" y="${excD-600}" width="${W}" height="500" fill="#9ca3af" stroke="#111" stroke-width="35"/>`;
  const excFont = Math.min(200, Math.max(115, Math.round(W / 24)));
  const excLabel = isEN() ? 'Footing (t=500) + Lean Concrete (t=100)' : '기초 (t=500) + 버림콘크리트 (t=100)';
  s += txt(W/2, excD - 300, excLabel, excFont);
  s += txt(tx1 - 200, -140, 'GL ±0', 220, 0, 'end');
  s += txt(tx1 + tw + 200, -140, 'GL ±0', 220, 0, 'start');
  s += vdim(tx1 - 550, 0, excD, String(excD));
  s += hdim(bx1, bx1+bw, excD + 650, isEN() ? `Bottom W ${bw}` : `바닥 폭 ${bw}`);
  s += hdim(tx1, tx1+tw, excD + 1250, isEN() ? `Top W ${tw}` : `상단 폭 ${tw}`);
  s += txt(W/2, excD + 1850, isEN() ? 'Excavation Section (S-002)  SCALE : 1/100' : '터파기 단면도 (S-002)  SCALE : 1/100', 320);
  return svgBox(s, tx1 - 1600, -900, tw + 3200, excD + 3200);
}

function solveAs(Mu, b, d, fck, fy){
  const phi = 0.85;
  const safeMu = Math.max(0, isFinite(Mu) ? Mu : 0);
  const safeFck = Math.max(10, fck);
  const safeFy = Math.max(200, fy);
  let As = safeMu / (phi * safeFy * 0.9 * d);
  for(let i = 0; i < 30; i++){
    const a = As * safeFy / (0.85 * safeFck * b);
    const arm = Math.max(d * 0.25, d - a/2);
    As = safeMu / (phi * safeFy * arm);
  }
  return (isFinite(As) && As >= 0) ? As : safeMu / (phi * safeFy * 0.25 * d);
}

function structCalc(W, D, nR, nB, H){
  const g = geo(W, D, nR, nB);
  const F = Math.max(1, Math.round(numOr('fl', 1))), fck = Math.max(10, numOr('fck', 24)), fy = Math.max(200, numOr('fy', 400));
  const qa = Math.max(10, numOr('qa', 150)), LL = Math.max(0, numOr('ll', 2)), DLf = Math.max(0, numOr('dlf', 1));
  const avgX = W / Math.max(1, g.xs.length - 1) / 1000;
  const avgY = D / 2 / 1000;
  const DLs = 0.15*24, DL = DLs + DLf;
  const wu = 1.2*DL + 1.6*LL;
  const Atrib = avgX * avgY;
  const Pu = wu * Atrib * F;
  const Ag = 160000, Ast = 0.01*Ag;
  const phiPn = 0.8*0.65*(0.85*fck*(Ag - Ast) + fy*Ast) / 1000;
  const bB = 250, hB = 500, dB = 440;
  const wb = wu*avgY/2 + 1.2*24*0.25*0.35;
  const Lb = avgX;
  const Mu = wb*Lb*Lb/8, Vu = wb*Lb/2;
  const AsB = solveAs(Mu*1e6, bB, dB, fck, fy);
  const AsMinB = Math.max(0.25*Math.sqrt(fck)/fy, 1.4/fy) * bB * dB;
  const AsReqB = Math.max(AsB, AsMinB);
  const nBotB = Math.max(3, Math.ceil(AsReqB/507));
  const VcKN = Math.sqrt(fck)/6 * bB * dB / 1000;
  const VsReq = Vu/0.75 - VcKN;
  let sB = Math.min(dB/2, 300);
  if(VsReq > 0) sB = Math.min(dB/2, 300, Math.floor(2*71.3*fy*dB/(VsReq*1000)/10)*10);
  sB = Math.max(100, Math.floor(sB/10)*10);
  const Ls = Math.min(avgX, avgY);
  const MuS = wu*Ls*Ls/8;
  const AsS = solveAs(MuS*1e6, 1000, 125, fck, fy);
  const AsReqS = Math.max(AsS, 0.0018*1000*150);
  const sS = Math.min(300, Math.max(100, Math.floor(71.3*1000/AsReqS/10)*10));
  const Ps = Atrib * (DL + LL) * F;
  const Af = Ps / qa;
  const Bm = Math.max(1.2, Math.ceil(Math.sqrt(Af)*10)/10);
  const AsF = 0.0018*1000*440;
  const sF = Math.min(300, Math.floor(198.6*1000/AsF/10)*10);
  return {F, fck, fy, qa, LL, DLf, DL, DLs, wu, avgX, avgY, Atrib, Pu, phiPn, colOK: Pu <= phiPn,
          wb, Lb, Mu, Vu, bB, hB, dB, AsB, AsReqB, nBotB, VcKN, VsReq, sB,
          Ls, MuS, AsReqS, sS, Ps, Af, Bm, Bmm: Bm*1000, sF,
          Ncol: g.xs.length*3, xs: g.xs, yS: g.yS, xL: g.xL, xK: g.xK, xR: g.xR, rw: g.rw,
          nR, nB, W, D, H};
}

function calcHTML(c){
  const sec = t => `<p style="font-weight:600;margin:14px 0 4px">${t}</p>`;
  if(isEN()){
    return sec('1. Design Criteria') + tbl(['Parameter','Value','Remarks'], [
      ['Concrete f\'c', `${c.fck} MPa`, 'Structural concrete (ref.)'],
      ['Rebar fy', `${c.fy} MPa`, `Deformed bar (ref.)`],
      ['Soil Bearing qa', `${c.qa} kN/m²`, 'Verify via geotech report'],
      ['Dead Load (Slab + Finish)', `${f1(c.DL)} kN/m²`, `Slab ${f1(c.DLs)} + Finish ${c.DLf}`],
      ['Live Load', `${c.LL} kN/m²`, 'Residential occupancy'],
      ['Factored Load wu', `${f1(c.wu)} kN/m²`, '1.2D + 1.6L'],
      ['Tributary Area', `${f1(c.avgX)} × ${f1(c.avgY)} = ${f1(c.Atrib)} m²`, 'Avg. grid bay'],
    ]) +
    sec('2. Column C1 (400×400)') + tbl(['Check','Formula / Value','Status'], [
      ['Factored Axial Pu', `wu × A × Floors = ${f1(c.Pu)} kN`, ''],
      ['Design Strength φPn,max', `${f1(c.phiPn)} kN (8-D22, ρ=1%)`, c.colOK ? '<span style="color:#059669">OK</span>' : '<span style="color:#dc2626">Revise</span>'],
      ['Ties', 'D10 @ 200 (typical)', 'Verify'],
    ]) +
    sec('3. Beam B1 (250×500)') + tbl(['Check','Formula / Value','Status'], [
      ['Factored Moment Mu', `${f1(c.Mu)} kN·m (wb·L²/8, L=${f1(c.Lb)} m)`, ''],
      ['Required Steel As', `${fq(c.AsReqB)} mm²`, ''],
      ['Main Bars', `Top 3-D22, Bot ${c.nBotB}-D25`, '<span style="color:#059669">OK</span>'],
      ['Shear Check', `Vu ${f1(c.Vu)} kN, φVc ${f1(0.75*c.VcKN)} kN`, c.VsReq <= 0 ? '<span style="color:#059669">Min. Stirrups</span>' : 'Shear Reinf. Req.'],
      ['Stirrups', `D10 @ ${c.sB}`, 'Verify'],
    ]) +
    sec('4. Slab S1 (t=150)') + tbl(['Check','Formula / Value','Status'], [
      ['Factored Moment Mu', `${f1(c.MuS)} kN·m/m (span ${f1(c.Ls)} m)`, ''],
      ['Required Steel As', `${fq(c.AsReqS)} mm²/m`, ''],
      ['Main Bars', `D10 @ ${c.sS} (bottom both ways)`, '<span style="color:#059669">OK</span>'],
    ]) +
    sec('5. Footing F1') + tbl(['Check','Formula / Value','Status'], [
      ['Service Load Ps', `${f1(c.Ps)} kN`, ''],
      ['Required Area', `Ps / qa = ${f1(c.Af)} m²`, ''],
      ['Footing Size', `${c.Bm} × ${c.Bm} m (t=500 mm)`, '<span style="color:#059669">OK</span>'],
      ['Bottom Bars', `D16 @ ${c.sF} both ways`, 'Verify'],
    ]);
  }
  return sec('1. 설계 조건') + tbl(['항목','값','비고'], [
    ['콘크리트 f_ck', `${c.fck} MPa`, '구조용 콘크리트 (예시)'],
    ['철근 f_y', `${c.fy} MPa`, `SD${c.fy} (예시)`],
    ['지내력 q_a', `${c.qa} kN/m²`, '지반조사 결과로 대체 필요'],
    ['고정하중 (슬래브 + 마감)', `${f1(c.DL)} kN/m²`, `슬래브 ${f1(c.DLs)} + 마감 ${c.DLf}`],
    ['활하중', `${c.LL} kN/m²`, '거주 용도 예시값'],
    ['계수하중 w_u', `${f1(c.wu)} kN/m²`, '1.2D + 1.6L'],
    ['기둥 영향면적', `${f1(c.avgX)} × ${f1(c.avgY)} = ${f1(c.Atrib)} m²`, '격자 간격 평균'],
  ]) +
  sec('2. 기둥 C1 (400×400)') + tbl(['검토 항목','산식 / 값','판정'], [
    ['계수 축력 P_u', `w_u × A × 층수 = ${f1(c.Pu)} kN`, ''],
    ['설계 축강도 φP_n,max', `${f1(c.phiPn)} kN (8-D22, 철근비 1%)`, c.colOK ? '<span style="color:#059669">적합</span>' : '<span style="color:#dc2626">재검토</span>'],
    ['띠철근', 'D10 @ 200 (기본 배근)', '설계 확인 필요'],
  ]) +
  sec('3. 보 B1 (250×500)') + tbl(['검토 항목','산식 / 값','판정'], [
    ['계수 휨모멘트 M_u', `${f1(c.Mu)} kN·m (w_b L²/8, L=${f1(c.Lb)} m)`, ''],
    ['소요 철근 A_s', `${fq(c.AsReqB)} mm²`, ''],
    ['주철근 배근', `상부 3-D22, 하부 ${c.nBotB}-D25`, '<span style="color:#059669">적합</span>'],
    ['전단 검토', `V_u ${f1(c.Vu)} kN, φV_c ${f1(0.75*c.VcKN)} kN`, c.VsReq <= 0 ? '<span style="color:#059669">보강 불필요</span>' : '전단철근 필요'],
    ['스터럽', `D10 @ ${c.sB}`, '설계 확인 필요'],
  ]) +
  sec('4. 슬래브 S1 (t=150)') + tbl(['검토 항목','산식 / 값','판정'], [
    ['계수 휨모멘트 M_u', `${f1(c.MuS)} kN·m/m (단변 ${f1(c.Ls)} m)`, ''],
    ['소요 철근 A_s', `${fq(c.AsReqS)} mm²/m`, ''],
    ['주철근 배근', `D10 @ ${c.sS} (하부 양방향)`, '<span style="color:#059669">적합</span>'],
  ]) +
  sec('5. 기초 F1') + tbl(['검토 항목','산식 / 값','판정'], [
    ['사용하중 P_s', `${f1(c.Ps)} kN`, ''],
    ['소요 면적', `P_s / q_a = ${f1(c.Af)} m²`, ''],
    ['기초 크기', `${c.Bm} × ${c.Bm} m (두께 500mm)`, '<span style="color:#059669">적합</span>'],
    ['하부 철근', `D16 @ ${c.sF} 양방향`, '설계 확인 필요'],
  ]);
}

function detailHTML(c){
  const en = isEN();
  const bw = c.bB, bh = c.hB;
  const beamBars = linspace(61, bw-61, 3).map(x => `<circle cx="${x}" cy="61" r="11" fill="#111"/>`).join('')
                 + linspace(61, bw-61, c.nBotB).map(x => `<circle cx="${x}" cy="${bh-61}" r="12.5" fill="#111"/>`).join('');
  const beam = `<svg viewBox="-150 -150 ${bw+300} ${bh+420}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid var(--line)">
    <rect x="0" y="0" width="${bw}" height="${bh}" fill="#f5f5f5" stroke="#000" stroke-width="12"/>
    <rect x="45" y="45" width="${bw-90}" height="${bh-90}" fill="none" stroke="#2563eb" stroke-width="10"/>
    ${beamBars}${txt(bw/2, -60, `B1 ${bw}×${bh}`, 80)}${txt(bw/2, bh+100, en ? `Top 3-D22 · Bot ${c.nBotB}-D25` : `상부 3-D22 · 하부 ${c.nBotB}-D25`, 64)}${txt(bw/2, bh+200, en ? `Stirrups D10 @ ${c.sB}` : `스터럽 D10 @ ${c.sB}`, 64)}
  </svg>`;
  const colPts = [[61,61],[339,61],[61,339],[339,339],[200,61],[200,339],[61,200],[339,200]];
  const col = `<svg viewBox="-150 -150 700 720" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid var(--line)">
    <rect x="0" y="0" width="400" height="400" fill="#f5f5f5" stroke="#000" stroke-width="12"/>
    <rect x="45" y="45" width="310" height="310" fill="none" stroke="#2563eb" stroke-width="10"/>
    ${colPts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#111"/>`).join('')}${txt(200, -60, 'C1 400×400', 80)}${txt(200, 480, en ? '8-D22 · Ties D10 @ 200' : '8-D22 · 띠철근 D10 @ 200', 60)}
  </svg>`;
  const Bm = c.Bmm;
  const ftgBars = Array.from({length: Math.max(2, Math.floor((Bm-200)/c.sF)+1)}, (_, i) => 100 + i*c.sF)
    .filter(x => x <= Bm-100).map(x => `<circle cx="${x}" cy="440" r="9" fill="#111"/>`).join('');
  const ftg = `<svg viewBox="-200 -200 ${Bm+400} 950" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid var(--line)">
    <rect x="0" y="0" width="${Bm}" height="500" fill="#eee" stroke="#000" stroke-width="12"/>
    ${ftgBars}${txt(Bm/2, -60, `F1 ${Bm}×${Bm}×500`, 100)}${txt(Bm/2, 650, en ? `Bot D16 @ ${c.sF} B.W.` : `하부 D16 @ ${c.sF} 양방향`, 84)}
  </svg>`;
  const slabBars = Array.from({length: Math.min(40, Math.floor((1000-50)/c.sS)+1)}, (_, i) => 50 + i*c.sS)
    .filter(x => x <= 950).map(x => `<circle cx="${x}" cy="125" r="5" fill="#111"/>`).join('');
  const slab = `<svg viewBox="-150 -150 1300 480" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid var(--line)">
    <rect x="0" y="0" width="1000" height="150" fill="#f5f5f5" stroke="#000" stroke-width="12"/>
    ${slabBars}${txt(500, -60, 'S1 t=150', 90)}${txt(500, 275, en ? `Bot D10 @ ${c.sS} (B.W.)` : `하부 D10 @ ${c.sS} (양방향)`, 74)}
  </svg>`;
  const cell = (title, svg) => `<div><h3>${title}</h3>${svg}</div>`;
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px">
    ${cell(en ? 'Beam B1 Section (B-B)' : '보 B1 단면 (B-B)', beam)}${cell(en ? 'Column C1 Section (C-C)' : '기둥 C1 단면 (C-C)', col)}${cell(en ? 'Footing F1 Section (F-F)' : '기초 F1 단면 (F-F)', ftg)}${cell(en ? 'Slab S1 Section' : '슬래브 S1 단면', slab)}
  </div>`;
}

function specHTML(c){
  const excDm = Math.max(0.5, numOr('excD', 1500) / 1000);
  if(isEN()){
    return tbl(['Item','Specification'], [
      ['Standards', 'DPWH Standard Specifications (Blue Book), NBCP, and NSCP govern.'],
      ['Submittals', 'Submit construction method statement, material submittals, and QCP prior to work.'],
      ['Materials', 'Comply with PNS / ASTM standards or approved equivalent.'],
      ['Earthwork', `Excavation depth approx. ${fq(excDm)} m; verify allowable bearing capacity ≥ ${c.qa} kN/m².`],
      ['Concrete Works', `Class A / structural concrete f'c ${c.fck} MPa (3,500 psi), max agg. 25 mm, slump 120–150 mm, wet cure min. 7 days.`],
      ['Reinforcing Steel', `Deformed bar fy ${c.fy} MPa (Grade 40/60). Clear cover: Slab 20 mm, Beam/Column 40 mm, Footing 60 mm.`],
      ['Waterproofing', 'Bathroom floor elastomeric waterproofing membrane, min. 2 coats + 24-hour flood test.'],
      ['Finishes', 'Wood/laminate flooring, anti-slip porcelain/ceramic tile, 2 coats water-based latex wall paint.'],
      ['Doors & Windows', 'Per schedule A-401. Confirm aluminum/PVC frame gauges, seals, and glass thicknesses.'],
    ]);
  }
  return tbl(['항목','내용'], [
    ['적용 기준', '발주기관이 지정한 표준시방서·전문시방서를 우선 적용합니다.'],
    ['일반 사항', '시공 전 시공계획서, 자재 승인원, 품질시험 계획서를 제출합니다.'],
    ['재료 지정', '특정 기술·제품명을 지정하지 않으며 KS 또는 동등 이상 품질을 적용합니다.'],
    ['토공사', `터파기 깊이 약 ${fq(excDm)}m, 기초 지지층의 지내력 ${c.qa} kN/m² 이상을 확인합니다.`],
    ['콘크리트 공사', `구조용 콘크리트 f_ck ${c.fck} MPa, 굵은골재 최대치수 25mm, 슬럼프 120~150mm, 습윤 양생 7일 이상.`],
    ['철근 공사', `철근 SD${c.fy}. 피복 두께: 슬래브 20mm, 보·기둥 40mm, 기초 60mm.`],
    ['방수 공사', '욕실 바닥 도막방수 2회 이상. 시공 후 물 채움 시험을 실시합니다.'],
    ['목공·마감 공사', '목재 마루는 KS 또는 동등 이상, 타일은 미끄럼 방지 기준 적용, 벽은 수성 페인트 2회 도장.'],
    ['창호 공사', '창호 일람표(A-401) 기준. 복층유리와 단열 성능은 에너지 절약 설계기준을 따릅니다.'],
  ]);
}

function quantityRows(W, D, H, nR, nB, c){
  const F = c.F, A = W*D/1e6, Nc = c.Ncol, Bm = c.Bmm/1000, hm = H/1000;
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const mep = calcMepCounts(W, D, H, nR, nB, F, BF);
  const excDm = Math.max(0.5, numOr('excD', 1500) / 1000);
  const Lbt = (3*W + c.xs.length*D)/1000;
  const Lw  = (W + c.yS*(nR+1) + 2*(D-c.yS))/1000;
  const lp = planLayout(W, D, nR, nB);
  const doorN = 2 + nR * 2 + nB, winN = 1 + nR * 2 + 1 + nB + 1;
  const openA = 1.0*2.1 + 1.15*2.1 + nR*0.82*2.1 + nR*0.8*2.1 + nB*0.72*2.1 + 2.6*1.38 + nR*2*1.2*1.2 + 1.4*0.95 + nB*0.6*0.6 + 0.7*0.9;
  const wallA = Math.max(0, (2*(W+D)/1000 + 2*Lw) * hm * F - openA*F);
  const sleepA = lp.suites.reduce((sum, st) => sum + st.sleepBox.w * st.sleepBox.h + st.vestBox.w * st.vestBox.h, 0);
  const bathRawA = lp.baths.reduce((sum, b) => sum + b.w * b.h, 0);
  const lvRawA = lp.livingBox.w * lp.livingBox.h + (lp.livingBox.upperW && lp.livingBox.upperH ? lp.livingBox.upperW * lp.livingBox.upperH : 0) + (lp.powderHallBox ? lp.powderHallBox.w * lp.powderHallBox.h : 0);
  const woodA = (lvRawA + sleepA) / 1e6 * F;
  const tileA = (lp.foyerBox.w * lp.foyerBox.h + lp.kitchenBox.w * lp.kitchenBox.h + bathRawA) / 1e6 * F;
  const bathA = bathRawA / 1e6 * F;
  const colV = Nc*0.16*hm*F, beamV = Lbt*0.25*0.5*F, slabV = A*0.15*F, ftgV = Nc*Bm*Bm*0.5;
  const rebarKg = colV*150 + beamV*120 + slabV*80 + ftgV*60;
  const formA = A*F + Lbt*1.25*F + Nc*4*0.4*hm*F;
  if(isEN()){
    return [
      {k:'E01', name:'Temporary Facilities', spec:'Scaffolding · Site Safety', unit:'lot', qty:1, f:'Lump sum'},
      {k:'E02', name:'Excavation & Disposal', spec:`Earthwork, depth ${fq(excDm)} m`, unit:'m³', qty:A*excDm, f:`Footprint ${fq(A)} m² × ${fq(excDm)} m`},
      {k:'E03', name:'Lean Concrete', spec:'t=100 mm', unit:'m³', qty:A*0.1, f:`Footprint ${fq(A)} m² × 0.1 m`},
      {k:'E04', name:'Footing Concrete', spec:`f'c ${c.fck} MPa, ${c.Bmm}×${c.Bmm}×500`, unit:'m³', qty:ftgV, f:`${Nc} × (${fq(Bm)} m)² × 0.5 m`},
      {k:'E05', name:'Column Concrete', spec:`f'c ${c.fck} MPa, 400×400`, unit:'m³', qty:colV, f:`${Nc} × 0.16 m² × ${fq(hm)} m × ${F}F`},
      {k:'E06', name:'Beam Concrete', spec:`f'c ${c.fck} MPa, 250×500`, unit:'m³', qty:beamV, f:`${fq(Lbt)} m × 0.125 m² × ${F}F`},
      {k:'E07', name:'Slab Concrete', spec:`f'c ${c.fck} MPa, t=150`, unit:'m³', qty:slabV, f:`${fq(A)} m² × 0.15 m × ${F}F`},
      {k:'E08', name:'Rebar Fabrication & Placing', spec:`Grade 40/60 (${c.fy} MPa)`, unit:'MT', qty:rebarKg/1000, f:`Total ${fq(rebarKg)} kg ÷ 1000`},
      {k:'E09', name:'Formwork', spec:'Phenolic plywood & shoring', unit:'m²', qty:formA, f:'Slab + Beam + Column'},
      {k:'E10', name:'Bathroom Waterproofing', spec:'2-coat elastomeric', unit:'m²', qty:bathA, f:`Bath floor × ${F}F`},
      {k:'E11', name:'Wood/Laminate Flooring', spec:'Living & Bedrooms', unit:'m²', qty:woodA, f:`Living + Rooms × ${F}F`},
      {k:'E12', name:'Tile Works', spec:'Entry · Kitchen · Bath', unit:'m²', qty:tileA, f:`Entry + Kitchen + Bath × ${F}F`},
      {k:'E13', name:'Wall Painting', spec:'2-coat latex paint', unit:'m²', qty:wallA, f:'Wall area − Openings'},
      {k:'E14', name:'Window Works', spec:'Per A-401 Schedule', unit:'set', qty:winN, f:'A-401 Total'},
      {k:'E15', name:'Door Works', spec:'Per A-401 Schedule', unit:'set', qty:doorN, f:'A-401 Total'},
      {k:'EL01', name:'Panelboards & Breakers (DB)', spec:`MCCB/ELB ${mep.mainAmp}A Main`, unit:'set', qty:mep.panels, f:`${mep.totF} floor(s)`},
      {k:'EL02', name:'Electrical Conduit & Wiring', spec:'HIV 2.5/4sq, CV 6sq, CD16', unit:'m', qty:mep.elecWireM, f:`Per floor area & circuits`},
      {k:'EL03', name:'LED Lighting Fixtures', spec:'Room · Living · Bath · Stair', unit:'ea', qty:mep.lights, f:`${mep.totF}F fixture count`},
      {k:'EL04', name:'Outlets, Switches & Detectors', spec:'Twin · AC · WP · Smoke', unit:'ea', qty:mep.devices, f:`Outlets+Switches+Smoke`},
      {k:'EL05', name:'Grounding, SPD & Emergency Lights', spec:'Class 3/1 E3 + SPD + EM', unit:'lot', qty:1, f:`${mep.emLights} EM light(s) + E3`},
      {k:'TC01', name:'Telecom Enclosures (MDF/IDF)', spec:'Main MDF + Floor IDF', unit:'set', qty:mep.commBoxes, f:`1 MDF + ${Math.max(0,mep.totF-1)} IDF`},
      {k:'TC02', name:'Telecom Cabling & Conduit', spec:'UTP Cat.6 · Fiber · Coax', unit:'m', qty:mep.commWireM, f:`Star runs + vertical riser`},
      {k:'TC03', name:'LAN / TV / TEL Outlets & Wi-Fi AP', spec:'Cat.6 · Coax · Dual-band AP', unit:'ea', qty:mep.commOutlets, f:`LAN ${mep.lan}+TV ${mep.tv}+TEL ${mep.tel}+AP ${mep.ap}`},
      {k:'TC04', name:'Video Intercom & CCTV System', spec:'Doorphone · IP Cam · NVR', unit:'lot', qty:1, f:`${mep.cams} cam(s) + ${mep.vp} VP`},
      {k:'M01', name:'Plumbing, Heating & Ventilation', spec:'Water · Drain · Floor Heat · Fan', unit:'lot', qty:1, f:`${mep.totBaths} bath(s), ${mep.totF}F`},
    ];
  }
  return [
    {k:'E01', name:'가설공사', spec:'비계·안전시설', unit:'식', qty:1, f:'일식 계상'},
    {k:'E02', name:'터파기 잔토처리', spec:`토공, 깊이 ${fq(excDm)}m`, unit:'m³', qty:A*excDm, f:`건축면적 ${fq(A)}㎡ × ${fq(excDm)}m`},
    {k:'E03', name:'버림콘크리트', spec:'t=100', unit:'m³', qty:A*0.1, f:`건축면적 ${fq(A)}㎡ × 0.1m`},
    {k:'E04', name:'기초 콘크리트', spec:`f_ck ${c.fck}, ${c.Bmm}×${c.Bmm}×500`, unit:'m³', qty:ftgV, f:`${Nc}개 × (${fq(Bm)}m)² × 0.5m`},
    {k:'E05', name:'기둥 콘크리트', spec:`f_ck ${c.fck}, 400×400`, unit:'m³', qty:colV, f:`${Nc}개 × 0.16㎡ × ${fq(hm)}m × ${F}층`},
    {k:'E06', name:'보 콘크리트', spec:`f_ck ${c.fck}, 250×500`, unit:'m³', qty:beamV, f:`${fq(Lbt)}m × 0.125㎡ × ${F}층`},
    {k:'E07', name:'슬래브 콘크리트', spec:`f_ck ${c.fck}, t=150`, unit:'m³', qty:slabV, f:`${fq(A)}㎡ × 0.15m × ${F}층`},
    {k:'E08', name:'철근 가공·조립', spec:`SD${c.fy}`, unit:'ton', qty:rebarKg/1000, f:`총 ${fq(rebarKg)} kg ÷ 1000`},
    {k:'E09', name:'거푸집', spec:'합판, 동바리 포함', unit:'m²', qty:formA, f:'슬래브+보+기둥 합계'},
    {k:'E10', name:'욕실 방수', spec:'도막방수 2회', unit:'m²', qty:bathA, f:`욕실 바닥 × ${F}층`},
    {k:'E11', name:'목재 마루', spec:'거실·방', unit:'m²', qty:woodA, f:`거실+방 바닥 × ${F}층`},
    {k:'E12', name:'타일 공사', spec:'현관·주방·욕실', unit:'m²', qty:tileA, f:`현관+주방+욕실 × ${F}층`},
    {k:'E13', name:'벽 도장', spec:'수성 2회', unit:'m²', qty:wallA, f:'벽면적 − 개구부'},
    {k:'E14', name:'창 공사', spec:'창호 일람표 기준', unit:'ea', qty:winN, f:'A-401 합계'},
    {k:'E15', name:'문 공사', spec:'창호 일람표 기준', unit:'ea', qty:doorN, f:'A-401 합계'},
    {k:'EL01', name:'분전반 및 차단기', spec:`MCCB/ELB 메인 ${mep.mainAmp}A`, unit:'면', qty:mep.panels, f:`지상${F}+지하${BF}층 분전반`},
    {k:'EL02', name:'전선 및 배관 공사', spec:'HIV 2.5/4sq · CV 6sq · CD16', unit:'m', qty:mep.elecWireM, f:`전 층 분기회로+간선 산정`},
    {k:'EL03', name:'LED 조명기구', spec:'방등·거실·주방·욕실·계단등', unit:'개', qty:mep.lights, f:`전 층 도면 등기구 합계`},
    {k:'EL04', name:'배선기구·전열·감지기', spec:'콘센트·AC·방수·스위치·감지기', unit:'개', qty:mep.devices, f:`전열 ${mep.outlets}+AC ${mep.ac}+방수 ${mep.wp}+스위치 ${mep.sw}+감지 ${mep.smoke}`},
    {k:'EL05', name:'접지·SPD·비상등', spec:'E3 접지봉·SPD·비상/유도등', unit:'식', qty:1, f:`비상등 ${mep.emLights}개 + 접지/SPD`},
    {k:'TC01', name:'통신단자함 (MDF/IDF)', spec:'메인 MDF + 층별 IDF', unit:'면', qty:mep.commBoxes, f:`MDF 1면 + IDF ${Math.max(0,mep.totF-1)}면`},
    {k:'TC02', name:'통신 배선·배관 공사', spec:'UTP Cat.6 · 광케이블 · 동축', unit:'m', qty:mep.commWireM, f:`성형배선 + 수직간선`},
    {k:'TC03', name:'통신단자 · 무선 AP', spec:'LAN·TV·TEL 인출구, Wi-Fi AP', unit:'개', qty:mep.commOutlets, f:`LAN ${mep.lan}+TV ${mep.tv}+TEL ${mep.tel}+AP ${mep.ap}`},
    {k:'TC04', name:'비디오폰 · CCTV 설비', spec:'도어폰·IP 카메라·NVR', unit:'식', qty:1, f:`카메라 ${mep.cams}대 + 비디오폰 ${mep.vp}조`},
    {k:'M01', name:'기계설비 (급수·배수·난방)', spec:'분배기·배관·환기팬·집수정', unit:'식', qty:1, f:`욕실 ${mep.totBaths}실 · ${mep.totF}개층`},
  ];
}

function basisHTML(W, D, H, nR, nB, c){
  const rows = quantityRows(W, D, H, nR, nB, c);
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const note = BF > 0
    ? `<div class="info">${isEN()
        ? `※ Basement (${BF}F) excavation is included in E02. Verify basement retaining walls, waterproofing, and below-grade framing separately.`
        : `※ 지하 ${BF}층 터파기 물량은 E02에 반영되어 있습니다. 지하 외벽·방수·지하 골조 물량은 별도 정밀 산출이 필요합니다.`}</div>`
    : '';
  return (isEN()
    ? tbl(['Code','Item','Spec','Formula','Qty','Unit'], rows.map(r => [r.k, r.name, r.spec, r.f, fq(r.qty), r.unit]))
    : tbl(['번호','항목','규격','산출식','수량','단위'], rows.map(r => [r.k, r.name, r.spec, r.f, fq(r.qty), r.unit]))) + note;
}

// 단가·품셈·일위대가 (2026 대한민국 조달청 기준 / 2026 필리핀 DPWH 정부공사 기준)
const LABOR = [
  ['보통인부','보통인부','Common Laborer'],
  ['형틀목공','형틀목공','Formwork Carpenter'],
  ['철근공','철근공','Steelman / Rebar Worker'],
  ['콘크리트공','콘크리트공','Mason / Concrete Worker'],
  ['타일공','타일공','Tile Setter'],
  ['도장공','도장공','Painter'],
  ['방수공','방수공','Waterproofer'],
  ['목공','목공 (내장)','Finishing Carpenter'],
  ['설치공','창호·문 설치공','Window/Door Installer'],
  ['전기공','내선전공 (전기)','Electrician'],
  ['통신공','통신설비공','Telecom Technician'],
  ['배관공','배관공 (기계설비)','Plumber / MEP Tech']
];
const MATS = [
  ['rmc24','레미콘 25-24-150','Ready-Mix Concrete 3,500 psi (m³)'],
  ['rebar','철근 SD400 (톤)','Deformed Rebar Grade 40/60 (MT)'],
  ['form','합판 거푸집 (m²)','Phenolic Plywood Formwork (m²)'],
  ['wood','목재 마루 (m²)','Wood / Laminate Flooring (m²)'],
  ['tile','타일 (m²)','Ceramic / Porcelain Tile (m²)'],
  ['paint','수성 페인트 (m²)','Latex Wall Paint (m²)'],
  ['wp','도막방수재 (m²)','Waterproofing Membrane (m²)'],
  ['win','창호 PVC 복층 (조)','PVC/Alum Glass Window (set)'],
  ['door','문짝/문틀 (조)','Door Assembly (set)'],
  ['lumpA','가설공사 일식','Temporary Facilities (lot)'],
  ['elecPanel','분전반/차단기 (면)','Panelboard & Breakers (set)'],
  ['elecWire','전선·배관재 (m)','Power Wire & Conduit (m)'],
  ['elecLight','LED 등기구 (개)','LED Lighting Fixture (ea)'],
  ['elecDev','콘센트·스위치·감지기 (개)','Outlets/Switches/Smoke (ea)'],
  ['elecGnd','접지·SPD·비상등 (식)','Grounding, SPD & EM (lot)'],
  ['commBox','통신단자함 MDF/IDF (면)','MDF/IDF Enclosure (set)'],
  ['commCable','UTP Cat.6·광·동축 (m)','Cat.6/Fiber/Coax Cable (m)'],
  ['commOutlet','통신단자·Wi-Fi AP (개)','LAN/TV/TEL/AP Device (ea)'],
  ['commSec','비디오폰·CCTV·NVR (식)','Intercom & CCTV (lot)'],
  ['mechPlumb','기계설비 (급·배수·난방·환기)','Plumbing/HVAC/Heat (lot)']
];
const EQUIP = [['exc','굴삭기 (시간당)','Backhoe Excavator (hr)']];
const RATES = [
  ['indLab','간접노무비율 (%)','Indirect Labor (%)'],
  ['ins_ind','산재보험료율 (%)','Workmen\'s Comp. (%)'],
  ['ins_emp','고용보험료율 (%)','Employment Ins. (%)'],
  ['health','건강보험료율 (%)','Health Insurance (%)'],
  ['pension','국민연금료율 (%)','Pension / SSS (%)'],
  ['care','장기요양보험료율 (%)','Long-Term Care (%)'],
  ['retire','퇴직공제부금비율 (%)','Retirement Fund (%)'],
  ['safety','안전관리비율 (%)','Safety / CSHP (%)'],
  ['misc','기타경비율 (%)','Misc. Expenses (%)'],
  ['gna','일반관리비율 (%)','OCM — Overhead/Cont./Misc. (%)'],
  ['profit','이윤율 (%)','Contractor\'s Profit (%)'],
  ['vat','부가가치세율 (%)','VAT (%)']
];

const PRESET_KR_2026 = {
  label: '2026 대한민국 참고 기준 (KRW · 원문 대조 필요)',
  short: '조달청 2026',
  // 참고값: 건설업 시중노임단가 형태 (1일 8시간 기준 · 원문 대조 필요)
  labor: {
    '보통인부': 172698,
    '형틀목공': 275790,
    '철근공': 268187,
    '콘크리트공': 273540,
    '타일공': 290939,
    '도장공': 263017,
    '방수공': 228286,
    '목공': 258904,
    '설치공': 247188,
    '전기공': 294500,
    '통신공': 278400,
    '배관공': 281600
  },
  // 참고값: 관급자재 참고 단가 형태 (원 · 나라장터 원문 대조 필요)
  mat: {
    rmc24: 103650,
    rebar: 950000,
    form: 24000,
    wood: 55000,
    tile: 32000,
    paint: 9000,
    wp: 18000,
    win: 420000,
    door: 280000,
    lumpA: 6500000,
    elecPanel: 480000,
    elecWire: 4200,
    elecLight: 38000,
    elecDev: 18500,
    elecGnd: 1250000,
    commBox: 360000,
    commCable: 2800,
    commOutlet: 42000,
    commSec: 1850000,
    mechPlumb: 9800000,
    exc: 110000
  },
  // 참고값: 시설공사 원가계산 제비율 형태 (% · 조달청 제비율표 원문 대조 필요)
  rate: {
    indLab: 19.1,
    ins_ind: 3.56,
    ins_emp: 1.01,
    health: 3.595,
    pension: 4.75,
    care: 13.14,
    retire: 2.3,
    safety: 2.93,
    misc: 5.5,
    gna: 8.0,
    profit: 15.0,
    vat: 10.0
  }
};

const PRESET_PH_2026 = {
  label: '2026 Philippines DPWH CMPD / DOLE NCR / D.O. 30 s. 2025 (PHP) · reference, verify',
  short: 'DPWH 2026',
  // DOLE NCR Wage Order minimum floor ₱755/day + standard skilled trade rates (₱/day)
  labor: {
    '보통인부': 755,
    '형틀목공': 1050,
    '철근공': 1050,
    '콘크리트공': 1000,
    '타일공': 1100,
    '도장공': 950,
    '방수공': 950,
    '목공': 1100,
    '설치공': 1050,
    '전기공': 1250,
    '통신공': 1200,
    '배관공': 1200
  },
  // DPWH CMPD NCR 2025–2026 VAT-exclusive reference prices (₱)
  mat: {
    rmc24: 6200,
    rebar: 42000,
    form: 850,
    wood: 1800,
    tile: 950,
    paint: 280,
    wp: 550,
    win: 12500,
    door: 8500,
    lumpA: 180000,
    elecPanel: 16500,
    elecWire: 165,
    elecLight: 1100,
    elecDev: 520,
    elecGnd: 32000,
    commBox: 12500,
    commCable: 110,
    commOutlet: 1450,
    commSec: 48000,
    mechPlumb: 285000,
    exc: 2800
  },
  // DPWH D.O. No. 30 s. 2025 (OCM 12%/11%, Profit 10%/8% auto-scaled by EDC, 12% VAT)
  rate: {
    indLab: 0,
    ins_ind: 0,
    ins_emp: 0,
    health: 0,
    pension: 0,
    care: 0,
    retire: 0,
    safety: 0,
    misc: 0,
    gna: 12.0,
    profit: 10.0,
    vat: 12.0
  }
};

const NAME_KO = {}, NAME_EN = {};
[...LABOR, ...MATS, ...EQUIP].forEach(([k, ko, en]) => { NAME_KO[k] = ko; NAME_EN[k] = en; });
const itemName = k => (isEN() ? NAME_EN[k] : NAME_KO[k]) || k;

let CFG = {
  labor: { ...PRESET_KR_2026.labor },
  mat: { ...PRESET_KR_2026.mat },
  rate: { ...PRESET_KR_2026.rate }
};

function applyPricingPreset(mode, opts = {}){
  const preset = mode === 'PH' ? PRESET_PH_2026 : PRESET_KR_2026;
  PRICING_MODE = mode === 'PH' ? 'PH' : 'KR';
  CFG = {
    labor: { ...preset.labor },
    mat: { ...preset.mat },
    rate: { ...preset.rate }
  };
  customRateTouched = false;
  if(!opts.keepOverrides) PRICE = {};
  clearRenderCaches();
  if(!opts.silent){
    buildSettings();
    render();
    showToast(isEN()
      ? 'Applied 2026 Philippines DPWH unit prices (PHP)'
      : '2026 참고 기준 단가가 자동 적용되었습니다 (KRW · 원문 대조 필요)');
  }
}
window.__archResetPricing = () => applyPricingPreset(PRICING_MODE);

const COEF = {
  E01:{mat:[['lumpA',1]],lab:[],eq:[]}, E02:{mat:[],lab:[['보통인부',0.1]],eq:[['exc',0.1]]},
  E03:{mat:[['rmc24',1.0]],lab:[['보통인부',0.3],['콘크리트공',0.2]],eq:[]},
  E04:{mat:[['rmc24',1.02]],lab:[['보통인부',0.6],['콘크리트공',0.5]],eq:[]},
  E05:{mat:[['rmc24',1.02]],lab:[['보통인부',0.6],['콘크리트공',0.5]],eq:[]},
  E06:{mat:[['rmc24',1.02]],lab:[['보통인부',0.6],['콘크리트공',0.5]],eq:[]},
  E07:{mat:[['rmc24',1.02]],lab:[['보통인부',0.6],['콘크리트공',0.5]],eq:[]},
  E08:{mat:[['rebar',1.03]],lab:[['철근공',15],['보통인부',3]],eq:[]},
  E09:{mat:[['form',1.1]],lab:[['형틀목공',0.1],['보통인부',0.05]],eq:[]},
  E10:{mat:[['wp',1.0]],lab:[['방수공',0.15]],eq:[]},
  E11:{mat:[['wood',1.05]],lab:[['목공',0.12]],eq:[]},
  E12:{mat:[['tile',1.05]],lab:[['타일공',0.2],['보통인부',0.02]],eq:[]},
  E13:{mat:[['paint',1.0]],lab:[['도장공',0.05]],eq:[]},
  E14:{mat:[['win',1]],lab:[['설치공',0.8]],eq:[]},
  E15:{mat:[['door',1]],lab:[['설치공',0.5]],eq:[]},
  EL01:{mat:[['elecPanel',1]],lab:[['전기공',1.2],['보통인부',0.3]],eq:[]},
  EL02:{mat:[['elecWire',1.05]],lab:[['전기공',0.025]],eq:[]},
  EL03:{mat:[['elecLight',1]],lab:[['전기공',0.12]],eq:[]},
  EL04:{mat:[['elecDev',1]],lab:[['전기공',0.09]],eq:[]},
  EL05:{mat:[['elecGnd',1]],lab:[['전기공',1.5],['보통인부',0.5]],eq:[]},
  TC01:{mat:[['commBox',1]],lab:[['통신공',0.9]],eq:[]},
  TC02:{mat:[['commCable',1.05]],lab:[['통신공',0.02]],eq:[]},
  TC03:{mat:[['commOutlet',1]],lab:[['통신공',0.11]],eq:[]},
  TC04:{mat:[['commSec',1]],lab:[['통신공',1.6]],eq:[]},
  M01:{mat:[['mechPlumb',1]],lab:[['배관공',4.5],['보통인부',1.5]],eq:[]},
};

function unitCost(k){
  const d = COEF[k] || {mat:[], lab:[], eq:[]};
  let mat = 0, lab = 0, eq = 0;
  d.mat.forEach(([m, q]) => mat += q * (CFG.mat[m] || 0));
  d.lab.forEach(([l, q]) => lab += q * (CFG.labor[l] || 0));
  d.eq.forEach(([e, q]) => eq += q * (CFG.mat[e] || 0));
  return {mat, lab, eq};
}
function coefText(k){
  const d = COEF[k]; if(!d) return '-';
  const labU = isEN() ? 'md' : '인';
  return [...d.mat.map(([m,q])=>`${itemName(m)} ${q}`), ...d.lab.map(([l,q])=>`${itemName(l)} ${q}${labU}`), ...d.eq.map(([e,q])=>`${itemName(e)} ${q}h`)].join(', ');
}
const COST_TRADE_MAP = {
  E01:'temp',
  E02:'earth',
  E03:'rc', E04:'rc', E05:'rc', E06:'rc', E07:'rc', E08:'rc', E09:'rc',
  E10:'wp',
  E11:'finish', E12:'finish', E13:'finish',
  E14:'window', E15:'window',
  EL01:'elec', EL02:'elec', EL03:'elec', EL04:'elec', EL05:'elec',
  TC01:'comm', TC02:'comm', TC03:'comm', TC04:'comm',
  M01:'mech'
};
const COST_TRADES = [
  ['temp',   '1. 가설공사',          '1. Temporary Works'],
  ['earth',  '2. 토공사',            '2. Earthwork'],
  ['rc',     '3. 철근콘크리트공사',  '3. Concrete & Structural Works'],
  ['wp',     '4. 방수공사',          '4. Waterproofing Works'],
  ['finish', '5. 수장 · 마감공사',   '5. Architectural Finishes'],
  ['window', '6. 창호 · 유리공사',   '6. Doors & Windows'],
  ['elec',   '7. 전기공사',          '7. Electrical Works'],
  ['comm',   '8. 정보통신공사',      '8. Telecom & Low-Voltage Works'],
  ['mech',   '9. 기계설비공사',      '9. Mechanical & Plumbing Works']
];
function costCacheSig(W, D, H, nR, nB, c){
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const excD = Math.max(500, numOr('excD', 1500));
  return `${W}|${D}|${H}|${nR}|${nB}|${c&&c.F}|${BF}|${excD}|${c&&c.fck}|${c&&c.fy}|${LANG}|${PRICING_MODE}`;
}
function costModel(W, D, H, nR, nB, c){
  const _sig = costCacheSig(W, D, H, nR, nB, c);
  if(_cmCache && _cmCache._sig === _sig) return _cmCache;
  const rows = quantityRows(W, D, H, nR, nB, c);
  const missing = new Set();
  let M = 0, L = 0, E = 0;
  const lines = rows.map(r => {
    const uc = unitCost(r.k);
    let mat = uc.mat, lab = uc.lab, eq = uc.eq;
    const ov = PRICE[r.k];
    if(ov !== undefined){ mat = ov; lab = 0; eq = 0; }
    const d = COEF[r.k];
    if(d && ov === undefined){
      [...d.mat.map(x=>x[0]), ...d.eq.map(x=>x[0])].forEach(m => { if(!CFG.mat[m]) missing.add(itemName(m)); });
      d.lab.forEach(([l]) => { if(!CFG.labor[l]) missing.add(itemName(l)); });
    }
    const mT = mat*r.qty, lT = lab*r.qty, eT = eq*r.qty;
    M += mT; L += lT; E += eT;
    const cat = COST_TRADE_MAP[r.k] || 'mech';
    return {...r, cat, mat, lab, eq, mT, lT, eT, price: mat+lab+eq, amt: mT+lT+eT};
  });
  const R = k => (CFG.rate[k] || 0) / 100;
  const D0 = M + L + E;
  const en = isEN();
  const trades = COST_TRADES.map(([key, ko, enN]) => {
    const items = lines.filter(l => l.cat === key);
    const mat = items.reduce((a, x) => a + x.mT, 0);
    const lab = items.reduce((a, x) => a + x.lT, 0);
    const eq  = items.reduce((a, x) => a + x.eT, 0);
    const total = mat + lab + eq;
    const pct = D0 > 0 ? (total / D0 * 100) : 0;
    return { key, name: en ? enN : ko, mat, lab, eq, total, pct, items };
  }).filter(t => t.items.length > 0);
  const F = Math.max(1, Math.round((c && c.F) || numOr('fl', 1)));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const gfaSqm = Math.max(1, W * D * (F + BF) / 1e6);
  if(isPH()){
    // DPWH D.O. No. 30, s. 2025 indirect cost bracket based on Estimated Direct Cost (EDC)
    const ocmRate = customRateTouched ? R('gna') : (D0 <= 5000000 ? 0.12 : 0.11);
    const cpRate  = customRateTouched ? R('profit') : (D0 <= 5000000 ? 0.10 : 0.08);
    const gna = D0 * ocmRate;
    const profit = D0 * cpRate;
    const indirect = gna + profit;
    const subtotal = D0 + indirect;
    const vat = subtotal * R('vat');
    const ind = { indL:0, ins:0, emp:0, hea:0, pen:0, car:0, ret:0, saf:0, misc:0 };
    const _out = {lines, trades, M, L, E, D:D0, ind, indirect, cost:D0, gna, profit, ocmPct:ocmRate*100, cpPct:cpRate*100, subtotal, vat, total:subtotal+vat, gfaSqm, F, BF, missing:[...missing]};
    _cmCache = _out; _cmCache._sig = _sig;
    return _out;
  }
  const ind = { indL:L*R('indLab'), ins:L*R('ins_ind'), emp:L*R('ins_emp'), hea:L*R('health'), pen:L*R('pension'), car:L*R('health')*R('care'), ret:L*R('retire'), saf:D0*R('safety'), misc:L*R('misc') };
  const indirect = Object.values(ind).reduce((a,b)=>a+b,0);
  const cost = D0 + indirect, gna = cost * R('gna'), profit = (L + ind.indL + E + gna) * R('profit');
  const subtotal = cost + gna + profit, vat = subtotal * R('vat');
  const _out = {lines, trades, M, L, E, D:D0, ind, indirect, cost, gna, profit, ocmPct:R('gna')*100, cpPct:R('profit')*100, subtotal, vat, total:subtotal+vat, gfaSqm, F, BF, missing:[...missing]};
  _cmCache = _out; _cmCache._sig = _sig;
  return _out;
}
function buildSettings(){
  const el = $('settings');
  if(!el) return;
  const en = isEN();
  const preset = isPH() ? PRESET_PH_2026 : PRESET_KR_2026;
  const unitLab = isPH() ? '₱/day' : '원/인';
  const unitMat = isPH() ? '₱/unit' : '원/단위';
  const unitEq  = isPH() ? '₱/hr' : '원/시간';
  const inp = (group, k, val) => `<input type="number" min="0" step="any" value="${val !== undefined ? val : ''}" onchange="setCfg('${group}','${k}',this.value)">`;
  const activeRates = isPH()
    ? RATES.filter(([k]) => ['gna','profit','vat'].includes(k))
    : RATES;
  el.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:10px;background:var(--accent-soft);border:1px solid var(--line);margin-bottom:8px">
      <div style="font-size:12.5px;color:var(--ink);font-weight:500">${preset.label}</div>
      <button type="button" class="ghost" style="min-height:34px;padding:0 12px;font-size:12px" onclick="applyPricingPreset(PRICING_MODE)">${en ? 'Reset 2026 DPWH Rates' : '2026 표준단가 재적용'}</button>
    </div>
    <div class="info" style="margin:0 0 8px">${en
      ? 'Auto-applied using DOLE NCR wage orders, DPWH CMPD references (VAT-excl.), and D.O. No. 30 s. 2025 (OCM 12%/11%, CP 10%/8% by EDC, 12% VAT). Edit any field to override.'
      : '2026 참고 노임단가(시중노임단가 형태), 관급자재 참고가, 건축공사 제비율 적용기준이 자동 적용됩니다 (원문 대조 필요). 값을 수정하면 즉시 반영됩니다.'}</div>
    <h3>${en ? 'Labor Rates' : '노무 단가'}</h3><div class="form">${LABOR.map(([k,ko,enN])=>`<label>${en?enN:ko} (${unitLab})${inp('labor',k,CFG.labor[k])}</label>`).join('')}</div>
    <h3>${en ? 'Materials · Equipment · Temporary' : '자재·장비·가설 단가'}</h3><div class="form">${MATS.map(([k,ko,enN])=>`<label>${en?enN:ko} (${unitMat})${inp('mat',k,CFG.mat[k])}</label>`).join('')}${EQUIP.map(([k,ko,enN])=>`<label>${en?enN:ko} (${unitEq})${inp('mat',k,CFG.mat[k])}</label>`).join('')}</div>
    <h3>${en ? 'Indirect Cost & Tax Rates (DPWH)' : '제비율 (조달청 기준)'}</h3><div class="form">${activeRates.map(([k,ko,enN])=>`<label>${en?enN:ko}${inp('rate',k,CFG.rate[k])}</label>`).join('')}</div>`;
}
function setCfg(group, k, v){
  const n = parseFloat(v);
  CFG[group][k] = (v === '' || !isFinite(n)) ? undefined : Math.max(0, n);
  if(group === 'rate' && (k === 'gna' || k === 'profit')) customRateTouched = true;
  clearRenderCaches();
  render();
}
function setOverride(k, v){
  const n = parseFloat(v);
  PRICE[k] = (v === '' || !isFinite(n)) ? undefined : Math.max(0, n);
  clearRenderCaches();
  render();
}
function unitPriceHTML(W, D, H, nR, nB, c){
  const M = costModel(W, D, H, nR, nB, c);
  const sym = CURRSYM();
  const note = `<div class="info" style="margin:0 0 8px">${isPH() ? 'DUPA Basis: ' + PRESET_PH_2026.label : '적용 기준: ' + PRESET_KR_2026.label}</div>`;
  return note + (isEN()
    ? tbl(['Code','Item',`Material (${sym})`,`Labor (${sym})`,`Equip. (${sym})`,`Unit Rate (${sym})`,'Composition'], M.lines.map(l=>[l.k,l.name,fmt(l.mat),fmt(l.lab),fmt(l.eq),fmt(l.price),coefText(l.k)]))
    : tbl(['번호','품명','재료비','노무비','경비','단가 합계','일위대가 구성'], M.lines.map(l=>[l.k,l.name,fmt(l.mat),fmt(l.lab),fmt(l.eq),fmt(l.price),coefText(l.k)])));
}
function costSheetHTML(W, D, H, nR, nB, c, pkg = false){
  const M = costModel(W, D, H, nR, nB, c), I = M.ind;
  const en = isEN(), sym = CURRSYM();
  const unitPerM2 = M.total / M.gfaSqm;
  const unitPerPy = unitPerM2 * 3.305785;
  const pct = (v, base = M.total) => base > 0 ? `${(v / base * 100).toFixed(1)}%` : '0.0%';
  const money = v => fmt(v);
  const acts = pkg ? '' : `<div class="cost-actions"><button type="button" class="ghost" onclick="downloadXlsxPart({items:['pkg-abc','pkg-boq','pkg-dupa','pkg-basis']})">${en ? 'Export Cost (.xlsx)' : '원가 엑셀(.xlsx)'}</button><button type="button" class="ghost" onclick="printPart({items:['pkg-abc']})">${en ? 'Print Summary' : '집계표만 인쇄'}</button><button type="button" class="ghost" onclick="printPart({parts:['cost']})">${en ? 'Print All Cost' : '원가 전체 인쇄'}</button></div>`;
  const floorTag = en ? `${M.BF > 0 ? `B${M.BF}/` : ''}${M.F}F · ${fq(M.gfaSqm)} m²` : `${M.BF > 0 ? `지하${M.BF}층/` : ''}지상${M.F}층 · ${fq(M.gfaSqm)}㎡`;

  const kpiHTML = `<div class="cost-kpi-grid">
    <div class="cost-kpi primary">
      <div class="cost-kpi-lbl">${en ? 'Total Construction Cost (VAT-incl.)' : '총 공사금액 (VAT 포함)'}</div>
      <div class="cost-kpi-val">${en ? `${sym}${money(M.total)}` : `${money(M.total)}원`}</div>
      <div class="cost-kpi-sub">${floorTag}</div>
    </div>
    <div class="cost-kpi">
      <div class="cost-kpi-lbl">${en ? 'Direct Cost (EDC)' : '직접공사비 합계 (A)'}</div>
      <div class="cost-kpi-val">${en ? `${sym}${money(M.D)}` : `${money(M.D)}원`}</div>
      <div class="cost-kpi-sub">${pct(M.D)} ${en ? 'of Total' : '비중'}</div>
    </div>
    <div class="cost-kpi">
      <div class="cost-kpi-lbl">${en ? 'Indirect Cost · Profit · VAT' : '간접비 · 제비율 · VAT'}</div>
      <div class="cost-kpi-val">${en ? `${sym}${money(M.total - M.D)}` : `${money(M.total - M.D)}원`}</div>
      <div class="cost-kpi-sub">${en ? `VAT ${sym}${money(M.vat)}` : `부가세 ${money(M.vat)}원`}</div>
    </div>
    <div class="cost-kpi">
      <div class="cost-kpi-lbl">${en ? 'Unit Cost / m²' : '연면적 ㎡당 공사비'}</div>
      <div class="cost-kpi-val">${en ? `${sym}${money(unitPerM2)}` : `${money(unitPerM2)}원/㎡`}</div>
      <div class="cost-kpi-sub">${en ? `Approx. ${sym}${money(unitPerPy)} / py` : `약 ${money(unitPerPy / 10000)}만원/평`}</div>
    </div>
  </div>`;

  // 1) 공종별 공사금액 집계표
  const tradeRows = M.trades.map(t => `<tr>
    <td>${t.name}</td>
    <td class="num">${money(t.mat)}</td>
    <td class="num">${money(t.lab)}</td>
    <td class="num">${money(t.eq)}</td>
    <td class="num"><strong>${money(t.total)}</strong></td>
    <td class="num">${t.pct.toFixed(1)}%</td>
  </tr>`).join('');
  const tradeTable = `<div class="cost-sec-head"><h3>${en ? '1. Summary by Trade (Direct Cost)' : '1. 공종별 공사금액 집계표'}</h3>${acts}</div>
    <div class="table-wrap"><table class="dl"><thead><tr>
      <th>${en ? 'Trade / Division' : '공종명'}</th>
      <th class="num">${en ? `Material (${sym})` : '재료비 (원)'}</th>
      <th class="num">${en ? `Labor (${sym})` : '노무비 (원)'}</th>
      <th class="num">${en ? `Equipment (${sym})` : '경비 (원)'}</th>
      <th class="num">${en ? `Subtotal (${sym})` : '합계 (원)'}</th>
      <th class="num">${en ? 'Share' : '구성비'}</th>
    </tr></thead><tbody>${tradeRows}</tbody><tfoot><tr class="cost-total-row">
      <td>${en ? 'Total Direct Cost (EDC)' : '직접공사비 합계 (A)'}</td>
      <td class="num">${money(M.M)}</td>
      <td class="num">${money(M.L)}</td>
      <td class="num">${money(M.E)}</td>
      <td class="num">${money(M.D)}</td>
      <td class="num">100.0%</td>
    </tr></tfoot></table></div>`;

  // 2) 원가계산 총괄 집계표
  const rateVal = k => `${fq(CFG.rate[k] || 0)}%`;
  const summaryRows = isPH() ? [
    ['Direct Materials (VAT-excl.)', 'Per BOQ', M.M, ''],
    ['Direct Labor (VAT-excl.)', 'Per BOQ', M.L, ''],
    ['Direct Equipment (VAT-excl.)', 'Per BOQ', M.E, ''],
    ['Estimated Direct Cost (A = EDC)', 'Sum of Direct Costs', M.D, 'cost-sub-row'],
    [`OCM — Overhead, Contingencies & Misc.`, `EDC × ${fq(M.ocmPct)}%`, M.gna, ''],
    [`Contractor's Profit`, `EDC × ${fq(M.cpPct)}%`, M.profit, ''],
    ['Total Indirect Cost (B)', 'OCM + Profit', M.indirect, 'cost-sub-row'],
    ['Subtotal (VAT-exclusive)', 'A + B', M.subtotal, 'cost-total-row'],
    ['Value-Added Tax (VAT)', `Subtotal × ${rateVal('vat')}`, M.vat, ''],
    ['Total Approved Budget for Contract (ABC)', 'VAT-inclusive', M.total, 'cost-grand-row']
  ] : [
    ['직접재료비', '세부내역서 재료비 합계', M.M, ''],
    ['직접노무비', '세부내역서 노무비 합계', M.L, ''],
    ['직접경비', '세부내역서 경비 합계', M.E, ''],
    ['직접공사비 소계 (A)', '재료비 + 노무비 + 경비', M.D, 'cost-sub-row'],
    ['간접노무비', `직접노무비 × ${rateVal('indLab')}`, I.indL, ''],
    ['산재보험료', `직접노무비 × ${rateVal('ins_ind')}`, I.ins, ''],
    ['고용보험료', `직접노무비 × ${rateVal('ins_emp')}`, I.emp, ''],
    ['건강보험료', `직접노무비 × ${rateVal('health')}`, I.hea, ''],
    ['국민연금보험료', `직접노무비 × ${rateVal('pension')}`, I.pen, ''],
    ['장기요양보험료', `건강보험료 × ${rateVal('care')}`, I.car, ''],
    ['퇴직공제부금비', `직접노무비 × ${rateVal('retire')}`, I.ret, ''],
    ['산업안전보건관리비', `직접공사비 × ${rateVal('safety')}`, I.saf, ''],
    ['기타경비', `직접노무비 × ${rateVal('misc')}`, I.misc, ''],
    ['간접공사비 소계 (B)', '간접노무비 + 제보험 + 경비', M.indirect, 'cost-sub-row'],
    ['순공사원가 (C)', 'A + B', M.cost, 'cost-sub-row'],
    ['일반관리비', `순공사원가 × ${rateVal('gna')}`, M.gna, ''],
    ['이윤', `(노무+간노+경비+일반관리) × ${rateVal('profit')}`, M.profit, ''],
    ['공급가액 (세전)', 'C + 일반관리비 + 이윤', M.subtotal, 'cost-total-row'],
    ['부가가치세 (VAT)', `공급가액 × ${rateVal('vat')}`, M.vat, ''],
    ['총 공사금액 합계 (도급액)', '공급가액 + 부가가치세', M.total, 'cost-grand-row']
  ];
  const calcBody = summaryRows.map(([nm, basis, val, cls]) => `<tr${cls ? ` class="${cls}"` : ''}>
    <td>${nm}</td>
    <td>${basis}</td>
    <td class="num">${money(val)}</td>
    <td class="num">${pct(val)}</td>
  </tr>`).join('');
  const calcTable = `<div class="cost-sec-head"><h3>${en ? '2. Cost Calculation Summary (Indirect Cost & Tax)' : '2. 원가계산 총괄 집계표'}</h3></div>
    <div class="table-wrap"><table class="dl"><thead><tr>
      <th>${en ? 'Cost Item' : '비목'}</th>
      <th>${en ? 'Basis / Rate' : '산출 기준 · 요율'}</th>
      <th class="num">${en ? `Amount (${sym})` : '금액 (원)'}</th>
      <th class="num">${en ? 'Share' : '구성비'}</th>
    </tr></thead><tbody>${calcBody}</tbody></table></div>`;

  const headNote = `<div class="info" style="margin:0 0 10px">${isPH()
    ? `${PRESET_PH_2026.label} · Bracket: ${M.D <= 5000000 ? 'EDC ≤ ₱5M' : 'EDC > ₱5M'}`
    : `적용 기준: ${PRESET_KR_2026.label} · 도면 연동 자동 집계`}</div>`;
  return headNote + kpiHTML + tradeTable + calcTable;
}
function estimateHTMLv3(W, D, H, nR, nB, c, pkg = false){
  const M = costModel(W, D, H, nR, nB, c); QTY = {};
  const en = isEN(), sym = CURRSYM();
  const cols = pkg ? 13 : 14;
  let body = '';
  M.trades.forEach(t => {
    body += `<tr class="grp"><td colspan="${cols}">${t.name}</td></tr>`;
    t.items.forEach(l => {
      QTY[l.k] = l.qty;
      const ovVal = PRICE[l.k];
      const cellIn = pkg ? '' : `<td><input type="number" min="0" value="${ovVal !== undefined ? ovVal : ''}" placeholder="${en ? 'Override' : '직접입력'}" onchange="setOverride('${l.k}', this.value)" style="width:90px;min-height:32px;font-size:12px"></td>`;
      body += `<tr>
        <td class="center">${l.k}</td>
        <td>${l.name}</td>
        <td>${l.spec}</td>
        <td class="center">${l.unit}</td>
        <td class="num">${fq(l.qty)}</td>
        <td class="num">${fmt(l.mat)}</td>
        <td class="num">${fmt(l.mT)}</td>
        <td class="num">${fmt(l.lab)}</td>
        <td class="num">${fmt(l.lT)}</td>
        <td class="num">${fmt(l.eq)}</td>
        <td class="num">${fmt(l.eT)}</td>
        <td class="num">${fmt(l.price)}</td>
        <td class="num"><strong>${fmt(l.amt)}</strong></td>
        ${cellIn}
      </tr>`;
    });
    body += `<tr class="cost-sub-row">
      <td colspan="5" style="text-align:right">${en ? `${t.name} Subtotal` : `${t.name} 소계`}</td>
      <td class="num">-</td>
      <td class="num">${fmt(t.mat)}</td>
      <td class="num">-</td>
      <td class="num">${fmt(t.lab)}</td>
      <td class="num">-</td>
      <td class="num">${fmt(t.eq)}</td>
      <td class="num">-</td>
      <td class="num">${fmt(t.total)}</td>
      ${pkg ? '' : `<td class="center">${t.pct.toFixed(1)}%</td>`}
    </tr>`;
  });
  const headNote = `<div class="info" style="margin:0 0 8px">${en
    ? `Detailed Construction Cost Breakdown grouped by trade (${sym}). Editing the Override field recalculates both tables immediately.`
    : '공종별 재료비·노무비·경비 단가 및 금액을 분리한 세부내역서입니다. 직접입력란에 단가를 입력하면 세부내역서와 집계표가 즉시 재계산됩니다.'}</div>`;
  const thead = `<thead>
    <tr>
      <th rowspan="2" class="center">${en ? 'Code' : '코드'}</th>
      <th rowspan="2">${en ? 'Item' : '품명'}</th>
      <th rowspan="2">${en ? 'Spec' : '규격'}</th>
      <th rowspan="2" class="center">${en ? 'Unit' : '단위'}</th>
      <th rowspan="2" class="num">${en ? 'Qty' : '수량'}</th>
      <th colspan="2" class="center">${en ? `Material (${sym})` : '재료비 (원)'}</th>
      <th colspan="2" class="center">${en ? `Labor (${sym})` : '노무비 (원)'}</th>
      <th colspan="2" class="center">${en ? `Equipment (${sym})` : '경비 (원)'}</th>
      <th colspan="2" class="center">${en ? `Total (${sym})` : '합계 (원)'}</th>
      ${pkg ? '' : `<th rowspan="2" class="center">${en ? 'Override' : '직접입력'}</th>`}
    </tr>
    <tr>
      <th class="num">${en ? 'Rate' : '단가'}</th><th class="num">${en ? 'Amount' : '금액'}</th>
      <th class="num">${en ? 'Rate' : '단가'}</th><th class="num">${en ? 'Amount' : '금액'}</th>
      <th class="num">${en ? 'Rate' : '단가'}</th><th class="num">${en ? 'Amount' : '금액'}</th>
      <th class="num">${en ? 'Rate' : '단가'}</th><th class="num">${en ? 'Amount' : '금액'}</th>
    </tr>
  </thead>`;
  const tfoot = `<tfoot>
    <tr class="cost-total-row">
      <td colspan="5" style="text-align:right">${en ? 'Direct Cost Total (A = EDC)' : '직접공사비 합계 (A)'}</td>
      <td class="num">-</td><td class="num">${fmt(M.M)}</td>
      <td class="num">-</td><td class="num">${fmt(M.L)}</td>
      <td class="num">-</td><td class="num">${fmt(M.E)}</td>
      <td class="num">-</td><td class="num">${fmt(M.D)}</td>
      ${pkg ? '' : '<td></td>'}
    </tr>
    <tr class="cost-sub-row">
      <td colspan="12" style="text-align:right">${en ? 'Indirect Cost · Overhead · Profit' : '간접공사비 · 일반관리비 · 이윤'}</td>
      <td class="num">${fmt(M.subtotal - M.D)}</td>
      ${pkg ? '' : '<td></td>'}
    </tr>
    <tr class="cost-sub-row">
      <td colspan="12" style="text-align:right">${en ? `VAT (${fq(CFG.rate.vat || 12)}%)` : `부가가치세 (${fq(CFG.rate.vat || 10)}%)`}</td>
      <td class="num">${fmt(M.vat)}</td>
      ${pkg ? '' : '<td></td>'}
    </tr>
    <tr class="cost-grand-row">
      <td colspan="12" style="text-align:right">${en ? 'Total Construction Cost (VAT-incl.)' : '총 공사금액 합계 (VAT 포함)'}</td>
      <td class="num">${fmt(M.total)}</td>
      ${pkg ? '' : '<td></td>'}
    </tr>
  </tfoot>`;
  return headNote + `<div class="table-wrap"><table class="dl">${thead}<tbody>${body}</tbody>${tfoot}</table></div>`;
}

// 도면종류 전체
function roofPlan(W, D){
  const r = Math.min(W, D)/2;
  let s = `<rect x="0" y="0" width="${W}" height="${D}" fill="#fdfdfb" stroke="#000" stroke-width="120"/>`;
  s += `<g stroke="#555" stroke-width="40"><line x1="0" y1="0" x2="${r}" y2="${D/2}"/><line x1="0" y1="${D}" x2="${r}" y2="${D/2}"/><line x1="${W}" y1="0" x2="${W-r}" y2="${D/2}"/><line x1="${W}" y1="${D}" x2="${W-r}" y2="${D/2}"/><line x1="${r}" y1="${D/2}" x2="${W-r}" y2="${D/2}" stroke-width="60"/></g>`;
  [[0,0],[W,0],[0,D],[W,D]].forEach(([x,y]) => s += `<circle cx="${x}" cy="${y}" r="160" fill="#fff" stroke="#2563eb" stroke-width="25"/>`);
  s += txt(W/2, D/2 - 300, '경사 1/10 (예시)', 240) + hdim(0, W, D+1000, String(W)) + vdim(-1000, 0, D, String(D)) + txt(W/2, D+1500, '지붕 평면도 (A-102)  SCALE : 1/50', 350);
  return svgWrap(s, W, D+1800);
}
function siteSVG(W, D, deck){
  const sw = W + 8000, sh = D + deck + 12000;
  let s = `<rect x="0" y="0" width="${sw}" height="${sh}" fill="#f1f8e9" stroke="#555" stroke-width="60" stroke-dasharray="300 150"/>`;
  s += `<rect x="0" y="${sh-3000}" width="${sw}" height="3000" fill="#d6d3cd"/>` + txt(sw/2, sh-1100, '도로', 500);
  s += `<g transform="translate(4000,6000)"><rect x="0" y="0" width="${W}" height="${D}" fill="#fff" stroke="#000" stroke-width="150"/>${deck>0?`<rect x="-300" y="${D}" width="${W+600}" height="${deck}" fill="url(#deck)"/>`:''}${txt(W/2, D/2, '건축물', 400)}</g>`;
  s += `<circle cx="${sw-1000}" cy="1000" r="500" fill="#fff" stroke="#000" stroke-width="30"/><line x1="${sw-1000}" y1="1500" x2="${sw-1000}" y2="500" stroke="#000" stroke-width="60"/>` + txt(sw-1000, 300, 'N', 400);
  s += hdim(4000, 4000+W, 5000, String(W)) + vdim(3200, 6000, 6000+D, String(D)) + txt(sw/2, sh+900, '배치도 (A-111)  SCALE : 1/200', 450);
  return svgWrap(s, sw, sh+1400);
}
function bathDetail(){
  const bw = 2000, bd = 2200;
  let s = `<rect x="0" y="0" width="${bw}" height="${bd}" fill="url(#tile)" stroke="#000" stroke-width="100"/>`;
  s += `<rect x="100" y="100" width="1600" height="700" rx="200" fill="#fff" stroke="#555" stroke-width="20"/>`;
  s += `<rect x="100" y="1200" width="500" height="400" fill="#fff" stroke="#555" stroke-width="20"/><circle cx="350" cy="1400" r="60" fill="#fff" stroke="#555" stroke-width="15"/>`;
  s += `<rect x="1300" y="1500" width="400" height="200" fill="#fff" stroke="#555" stroke-width="20"/><circle cx="1500" cy="1700" r="250" fill="#fff" stroke="#555" stroke-width="20"/>`;
  s += hdim(0, bw, bd+500, '2000') + vdim(-500, 0, bd, '2200') + txt(bw/2, bd+1000, '욕실 상세도 (A-402)  SCALE : 1/20', 240);
  return svgBox(s, -800, -400, bw+1400, bd+1800);
}
function kitchenDetail(L){
  let s = `<rect x="0" y="-2100" width="${L}" height="700" fill="#f0e6d2" stroke="#555" stroke-width="20"/>`;
  s += `<rect x="0" y="-850" width="${L}" height="850" fill="#e8dcc2" stroke="#555" stroke-width="20"/>`;
  s += `<rect x="0" y="-900" width="${L}" height="50" fill="#bbb" stroke="#555" stroke-width="15"/>`;
  s += `<rect x="${L*0.6}" y="-880" width="500" height="30" fill="#e8e8e8" stroke="#666" stroke-width="10"/>`;
  s += `<rect x="${L*0.3}" y="-2100" width="600" height="250" fill="#fff" stroke="#555" stroke-width="15"/>`;
  s += `<line x1="0" y1="0" x2="${L}" y2="0" stroke="#000" stroke-width="60"/>` + vdim(-700, -2100, 0, '2100') + hdim(0, L, 500, String(L)) + txt(L/2, 1100, '주방 상세도 (A-403)  SCALE : 1/20', 240);
  return svgBox(s, -900, -2500, L+1600, 3900);
}
function calcMepCounts(W, D, H, nR, nB, F, BF){
  F = Math.max(1, Math.round(F || numOr('fl', 1)));
  BF = Math.max(0, Math.round(BF !== undefined ? BF : numOr('bfl', 0)));
  const keys = getFloorKeys(F, BF);
  let lights = 0, outlets = 0, ac = 0, wp = 0, sw = 0, smoke = 0, emLights = 0;
  let lan = 0, tv = 0, tel = 0, ap = 0, vp = 0, cams = 0, totBaths = 0, totRooms = 0;
  keys.forEach(k => {
    const fs = getFloorSpec(k, W, D, H, nR, nB, F, BF);
    if(fs.isBase){
      lights += 2 + (fs.hasStair ? 1 : 0);
      wp += 1;
      smoke += 1;
      emLights += fs.hasStair ? 1 : 0;
      lan += 1;
      cams += 1;
      return;
    }
    const lp = planLayout(W, D, fs.nR, fs.nB, fs);
    const sCnt = (lp.suites || []).length;
    const bCnt = (lp.baths || []).length;
    totRooms += sCnt;
    totBaths += bCnt;
    lights += sCnt + bCnt + 1 + (lp.kitchenBox && lp.kitchenBox.w > 0 ? 1 : 0) + (lp.stairCore ? 1 : 0);
    outlets += sCnt + 1;
    ac += sCnt + 1;
    wp += bCnt + (lp.kitchenBox && lp.kitchenBox.w > 0 ? 1 : 0);
    sw += sCnt + 2;
    smoke += sCnt + 1 + (lp.kitchenBox && lp.kitchenBox.w > 0 ? 1 : 0);
    if(lp.stairCore) emLights += 1;
    lan += sCnt;
    tv += 1;
    tel += 1;
    ap += 1;
    if(fs.hasEntrance) vp += 1;
    cams += 2;
  });
  const totF = F + BF;
  const panels = totF;
  const commBoxes = totF;
  const perFloorRun = Math.round((W + D) / 1000 * 2.8);
  const elecWireM = Math.max(45, Math.round(perFloorRun * totF + (lights + outlets + ac + wp) * 4.5 + Math.max(0, totF - 1) * (H / 1000) * 2.5));
  const commWireM = Math.max(30, Math.round(perFloorRun * totF * 0.75 + (lan + tv + tel + ap + cams) * 5.2 + Math.max(0, totF - 1) * (H / 1000) * 3));
  const devices = outlets + ac + wp + sw + smoke;
  const commOutlets = lan + tv + tel + ap;
  const kwLoad = Math.round((lights * 0.05 + outlets * 0.6 + ac * 1.2 + wp * 0.5 + totF * 1.5) * 10) / 10;
  const mainAmp = kwLoad > 18 ? 60 : (kwLoad > 12 ? 50 : (kwLoad > 8 ? 40 : 30));
  return { totF, F, BF, totRooms, totBaths, panels, elecWireM, lights, outlets, ac, wp, sw, smoke, emLights, devices, commBoxes, commWireM, lan, tv, tel, ap, vp, cams, commOutlets, kwLoad, mainAmp };
}

function elecDiagramSVG(W, D, H, nR, nB, F, BF){
  const m = calcMepCounts(W, D, H, nR, nB, F, BF);
  const en = isEN();
  const circuits = [
    ['L1', en ? `Lighting (${m.lights} ea)` : `조명 (${m.lights}등)`, '20A 1P', 'HIV 2.5sq / CD16'],
    ['C1', en ? `Outlets (${m.outlets} ea)` : `일반전열 (${m.outlets}구)`, '20A 1P ELB', 'HIV 2.5sq / CD16'],
    ['K1', en ? `Kitchen (${m.totF} zone)` : `주방전용 (${m.totF}식)`, '20A 1P ELB', 'HIV 4.0sq / CD22'],
    ['A1', en ? `Aircon (${m.ac} ea)` : `에어컨전용 (${m.ac}구)`, '20A 1P', 'HIV 4.0sq / CD22'],
    ['B1', en ? `Bath/Fan (${m.totBaths})` : `욕실·환기 (${m.totBaths}실)`, '20A 1P ELB', 'HIV 2.5sq / CD16'],
    ['H1', en ? 'Floor Heating' : '난방분배기', '20A 1P ELB', 'HIV 2.5sq / CD16'],
    ['EM', en ? `Stair/EM (${m.emLights})` : `계단·비상등 (${m.emLights}등)`, '15A 1P', 'HIV 2.5sq / CD16'],
    ['SP', en ? 'Spare Circuit' : '예비회로', '20A 1P', 'SPARE']
  ];
  const cw = 9600, ch = 5900;
  let s = `<rect x="0" y="0" width="${cw}" height="${ch}" fill="#fff" stroke="#cbd5e1" stroke-width="24"/>`;
  s += txt(cw/2, 420, en ? 'ELECTRICAL SINGLE-LINE DIAGRAM (E-201)' : '전기 단선결선도 (E-201)', 320);
  s += txt(cw/2, 740, en ? `1Φ 2W 220V · Est. Load ${m.kwLoad} kW · ${m.totF} Floor(s)` : `단상 2선식 220V · 추정 부하 ${m.kwLoad} kW · 총 ${m.totF}개층 (${BF>0?`B${BF}/`:''}${F}F)`, 185);
  // Utility entry -> KWH -> Main Breaker -> Busbar
  const bx = 950;
  s += `<rect x="${bx-420}" y="1100" width="840" height="520" rx="30" fill="#fef3c7" stroke="#d97706" stroke-width="28"/>`;
  s += txt(bx, 1320, en ? 'UTILITY' : '한전 인입', 175) + txt(bx, 1525, '220V 1Φ2W', 135);
  s += `<line x1="${bx+420}" y1="1360" x2="${bx+880}" y2="1360" stroke="#d97706" stroke-width="32"/>`;
  s += txt(bx+650, 1280, 'CV 10sq', 130);
  s += `<circle cx="${bx+1180}" cy="1360" r="300" fill="#fff" stroke="#0f172a" stroke-width="26"/>`;
  s += txt(bx+1180, 1340, 'WHM', 170) + txt(bx+1180, 1510, en ? 'Meter' : '계량기', 120);
  s += `<line x1="${bx+1480}" y1="1360" x2="${bx+2000}" y2="1360" stroke="#0f172a" stroke-width="32"/>`;
  s += `<rect x="${bx+2000}" y="1090" width="1180" height="540" rx="28" fill="#fde68a" stroke="#b45309" stroke-width="28"/>`;
  s += txt(bx+2590, 1315, `MAIN ${m.mainAmp}A 2P`, 185) + txt(bx+2590, 1520, 'MCCB / ELB', 135);
  // SPD & Grounding
  s += `<line x1="${bx+2590}" y1="1630" x2="${bx+2590}" y2="2050" stroke="#0f172a" stroke-width="22"/>`;
  s += `<rect x="${bx+2220}" y="2050" width="740" height="320" rx="18" fill="#eff6ff" stroke="#2563eb" stroke-width="22"/>`;
  s += txt(bx+2590, 2260, 'SPD (40kA)', 150);
  s += `<line x1="${bx+2590}" y1="2370" x2="${bx+2590}" y2="2620" stroke="#d97706" stroke-width="22"/>`;
  s += `<g transform="translate(${bx+2590},2740) scale(1.15)">${SYM.gnd(0,0)}</g>`;
  s += txt(bx+2590, 3040, en ? 'Ground E3 (≤100Ω)' : '제3종 접지 (E3)', 140);

  // Panelboard Box & Vertical Busbar
  s += `<line x1="${bx+3180}" y1="1360" x2="4950" y2="1360" stroke="#0f172a" stroke-width="36"/>`;
  s += `<rect x="4750" y="960" width="4450" height="4420" rx="34" fill="#fffbeb" fill-opacity="0.45" stroke="#d97706" stroke-width="28" stroke-dasharray="140 60"/>`;
  s += txt(6975, 1180, en ? `DISTRIBUTION PANEL DB-1 (${m.panels} panel(s))` : `세대 분전반 DB-1 (전 층 총 ${m.panels}면)`, 190);
  s += `<line x1="5180" y1="1360" x2="5180" y2="5120" stroke="#0f172a" stroke-width="46"/>`;

  circuits.forEach(([code, desc, brk, wire], i) => {
    const cy = 1520 + i * 485;
    s += `<line x1="5180" y1="${cy}" x2="5680" y2="${cy}" stroke="#d97706" stroke-width="24"/>`;
    s += `<rect x="5680" y="${cy-140}" width="1120" height="280" rx="18" fill="#fff" stroke="#0f172a" stroke-width="22"/>`;
    s += txt(6240, cy+55, brk, 145);
    s += `<line x1="6800" y1="${cy}" x2="7180" y2="${cy}" stroke="#0f172a" stroke-width="20"/>`;
    s += `<circle cx="5450" cy="${cy}" r="52" fill="#fde68a" stroke="#b45309" stroke-width="18"/>`;
    s += `<text x="7260" y="${cy-25}" font-size="160" font-weight="700" fill="#0f172a">${code} · ${desc}</text>`;
    s += `<text x="7260" y="${cy+140}" font-size="125" fill="#475569">${wire}</text>`;
  });

  // Per-floor feeder note box
  s += `<rect x="560" y="3460" width="3760" height="1900" rx="28" fill="#f8fafc" stroke="#64748b" stroke-width="22"/>`;
  s += txt(2440, 3760, en ? 'FLOOR RISER FEEDERS' : '층별 간선·부하 요약', 180);
  const fKeys = getFloorKeys(F, BF);
  fKeys.slice(0, 6).forEach((k, idx) => {
    const fy = 4120 + idx * 210;
    const fs = getFloorSpec(k, W, D, H, nR, nB, F, BF);
    s += `<text x="860" y="${fy}" font-size="145" font-weight="600" fill="#0f172a">${k}</text>`;
    s += `<text x="1480" y="${fy}" font-size="135" fill="#334155">${en ? `DB-${k} · ${fs.isBase?'Utility':`${fs.nR}R/${fs.nB}B`}` : `DB-${k} · ${fs.isBase?'지하 기계/주차':`${fs.nR}방/${fs.nB}욕`} · CV 6sq`}</text>`;
  });
  return svgBox(s, -220, -220, cw + 440, ch + 440);
}

function commDiagramSVG(W, D, H, nR, nB, F, BF){
  const m = calcMepCounts(W, D, H, nR, nB, F, BF);
  const en = isEN();
  const fKeys = getFloorKeys(F, BF);
  const cw = 9600, ch = Math.max(5400, 1900 + fKeys.length * 860);
  let s = `<rect x="0" y="0" width="${cw}" height="${ch}" fill="#fff" stroke="#cbd5e1" stroke-width="24"/>`;
  s += txt(cw/2, 420, en ? 'TELECOM & LOW-VOLTAGE RISER DIAGRAM (T-201)' : '정보통신 계통도 (T-201)', 320);
  s += txt(cw/2, 740, en ? `FTTH Fiber · UTP Cat.6 · Coax · Wi-Fi AP · CCTV (${m.cams} cam) · ${m.totF} Floor(s)` : `광케이블 인입 · UTP Cat.6 · 동축 · Wi-Fi AP · CCTV(${m.cams}대) · 총 ${m.totF}개층`, 185);

  // Outdoor manhole -> MDF
  s += `<rect x="520" y="${ch - 1420}" width="1360" height="720" rx="34" fill="#e2e8f0" stroke="#334155" stroke-width="26"/>`;
  s += txt(1200, ch - 1100, en ? 'OUTDOOR' : '통신 인입맨홀', 165) + txt(1200, ch - 860, en ? 'Fiber / Coax / Tel' : '광 4C · 동축 · 전화', 130);
  s += `<line x1="1880" y1="${ch - 1060}" x2="2560" y2="${ch - 1060}" stroke="#059669" stroke-width="34"/>`;

  // Vertical riser trunk
  const rx = 3160;
  const topY = 1280, botY = ch - 1060;
  s += `<line x1="${rx}" y1="${topY}" x2="${rx}" y2="${botY}" stroke="#059669" stroke-width="38" stroke-dasharray="140 50"/>`;
  s += `<text x="${rx - 220}" y="${(topY+botY)/2}" font-size="145" font-weight="700" fill="#047857" text-anchor="middle" transform="rotate(-90 ${rx-220} ${(topY+botY)/2})">${en ? 'RISER: FIBER 4C + UTP Cat.6 + COAX' : '수직간선: 광 4C + UTP Cat.6 + 동축'}</text>`;

  fKeys.forEach((k, idx) => {
    const fs = getFloorSpec(k, W, D, H, nR, nB, F, BF);
    const fy = ch - 1060 - idx * Math.round((botY - topY) / Math.max(1, fKeys.length - 1 || 1));
    const yBox = fKeys.length === 1 ? ch / 2 : fy;
    const isMain = idx === 0;
    s += `<rect x="${rx - 600}" y="${yBox - 280}" width="1200" height="560" rx="28" fill="${isMain ? '#a7f3d0' : '#d1fae5'}" stroke="#059669" stroke-width="26"/>`;
    s += txt(rx, yBox - 40, isMain ? `MDF (${k})` : `IDF (${k})`, 185);
    s += txt(rx, yBox + 170, isMain ? (en ? 'Main Hub + NVR' : '메인단자·NVR') : (en ? 'Floor Patch' : '세대단자함'), 130);

    const terms = fs.isBase
      ? [['LAN', en ? 'Utility' : '기계실'], ['CAM', en ? 'Parking' : '주차 CCTV']]
      : [['LAN', `${fs.nR} ea`], ['TV', '1 ea'], ['TEL', '1 ea'], ['AP', 'Wi-Fi'], ...(fs.hasEntrance ? [['VP', en ? 'Intercom' : '비디오폰']] : []), ['CAM', '2 ea']];
    let tx = 4450;
    s += `<line x1="${rx + 600}" y1="${yBox}" x2="${tx}" y2="${yBox}" stroke="#059669" stroke-width="24"/>`;
    terms.forEach(([t, sub]) => {
      s += `<rect x="${tx}" y="${yBox - 190}" width="720" height="380" rx="22" fill="#f0fdf4" stroke="#059669" stroke-width="20"/>`;
      s += txt(tx + 360, yBox - 20, t, 155) + txt(tx + 360, yBox + 130, sub, 120);
      if(tx + 720 < cw - 900) s += `<line x1="${tx + 720}" y1="${yBox}" x2="${tx + 840}" y2="${yBox}" stroke="#059669" stroke-width="18" stroke-dasharray="50 28"/>`;
      tx += 840;
    });
  });

  return svgBox(s, -220, -220, cw + 440, ch + 440);
}

function elecDiagramHTML(nR, nB, W = 10000, D = 7000, H = 2700, F = 1, BF = 0){
  const m = calcMepCounts(W, D, H, nR, nB, F, BF);
  const en = isEN();
  return en
    ? tbl(['Circuit','Description','Breaker','Wire / Conduit','Qty / Note'], [
        ['MAIN','Utility Entry → WHM → DB',`${m.mainAmp}A 2P MCCB`,'CV 10sq / ELP30',`Est. ${m.kwLoad} kW`],
        ['SPD/E3','Surge Protector + Ground','40kA SPD','GV 6sq + E3 Rod','≤100Ω'],
        ['L1','LED Lighting','20A 1P','HIV 2.5sq / CD16',`${m.lights} fixture(s)`],
        ['C1','General Outlets','20A 1P ELB','HIV 2.5sq / CD16',`${m.outlets} twin outlet(s)`],
        ['K1','Kitchen Dedicated','20A 1P ELB','HIV 4.0sq / CD22',`${m.totF} zone(s)`],
        ['A1','Air-Conditioner','20A 1P','HIV 4.0sq / CD22',`${m.ac} outlet(s)`],
        ['B1','Bath / Exhaust Fan','20A 1P ELB','HIV 2.5sq / CD16',`${m.totBaths} bath(s)`],
        ['H1','Floor Heating Manifold','20A 1P ELB','HIV 2.5sq / CD16','Dedicated'],
        ['EM','Stair / Emergency Light','15A 1P','HIV 2.5sq / CD16',`${m.emLights} ea`],
        ['S','Smoke Detectors','Battery/24V','- ',`${m.smoke} ea`]
      ])
    : tbl(['회로','용도','차단기','전선 · 배관','수량 · 비고'], [
        ['MAIN','한전 인입 → 계량기 → 분전반',`${m.mainAmp}A 2P MCCB`,'CV 10sq / ELP30',`추정부하 ${m.kwLoad} kW`],
        ['SPD/E3','서지보호기 · 접지설비','40kA SPD','GV 6sq + 접지봉','제3종 (≤100Ω)'],
        ['L1','조명 회로','20A 1P','HIV 2.5sq / CD16',`LED 등기구 ${m.lights}개`],
        ['C1','일반 전열 콘센트','20A 1P ELB','HIV 2.5sq / CD16',`콘센트 ${m.outlets}개`],
        ['K1','주방 전용 회로','20A 1P ELB','HIV 4.0sq / CD22',`${m.totF}개소`],
        ['A1','에어컨 전용 회로','20A 1P','HIV 4.0sq / CD22',`전용구 ${m.ac}개`],
        ['B1','욕실·환기팬 (방수)','20A 1P ELB','HIV 2.5sq / CD16',`욕실 ${m.totBaths}실`],
        ['H1','온돌 분배기','20A 1P ELB','HIV 2.5sq / CD16','전용 회로'],
        ['EM','계단·비상유도등','15A 1P','HIV 2.5sq / CD16',`${m.emLights}개`],
        ['S','단독경보형 화재감지기','DC 9V/연동','- ',`${m.smoke}개`]
      ]);
}
function commDiagramHTML(nR, nB, W = 10000, D = 7000, H = 2700, F = 1, BF = 0){
  const m = calcMepCounts(W, D, H, nR, nB, F, BF);
  const en = isEN();
  return en
    ? tbl(['System','Location','Spec','Qty','Remarks'], [
        ['Fiber Entry','Outdoor Manhole → MDF','FTTH 4C Single-mode','1 lot','Underground ELP'],
        ['MDF / IDF','Main / Each Floor Core','Wall-mount steel box',`${m.commBoxes} set(s)`,'1 MDF + Floor IDF'],
        ['LAN Outlets','Bedrooms / Utility','UTP Cat.6 / CD16',`${m.lan} ea`,'Star topology'],
        ['TV Outlets','Living Room (each F)','Coax 5C-HFBT',`${m.tv} ea`,'Wall-mount'],
        ['TEL / Wallpad','Kitchen / Living','UTP Cat.6',`${m.tel} ea`,'Home network'],
        ['Wi-Fi AP','Central Ceiling','Dual-band PoE',`${m.ap} ea`,'Per floor'],
        ['Video Phone','Main Entrance','Color Intercom',`${m.vp} set(s)`,'Door lock linked'],
        ['CCTV & NVR','Exterior Corners / B1','2MP+ IP Cam + NVR',`${m.cams} cam(s)`,'24h recording']
      ])
    : tbl(['구분','설치 위치','규격','수량','비고'], [
        ['광케이블 인입','인입맨홀 → MDF','FTTH 4C 싱글모드','1식','지중 배관'],
        ['MDF / IDF 단자함','메인·층별 코어 벽면','매입형 철재 단자함',`${m.commBoxes}면`,'MDF 1 + 층별 IDF'],
        ['LAN 인출구','각 침실·기계실','UTP Cat.6 / CD16',`${m.lan}개`,'성형 배선'],
        ['TV 인출구','각 층 거실','동축 5C-HFBT',`${m.tv}개`,'벽면 매입'],
        ['전화 · 월패드','주방 · 거실','UTP Cat.6',`${m.tel}개`,'홈네트워크'],
        ['Wi-Fi AP','각 층 중앙 천장','듀얼밴드 PoE',`${m.ap}개`,'무선 음영해소'],
        ['비디오폰 · 도어폰','주출입 현관','컬러 홈인터폰',`${m.vp}조`,'도어락 연동'],
        ['CCTV · NVR','외곽 모서리·지하','IP 카메라 + 녹화기',`${m.cams}대`,'상시 녹화']
      ]);
}
function mechDiagramHTML(nB){
  return tbl(['구분','내용','수량','비고'], [['급수','수도 인입 → 분배','1식','-'],['온돌 분배기','거실 하부','1개','-'],['난방 배관','분배기 → 각 실','1식','-'],['환기팬','욕실 천장',`${nB}개`,'-'],['배수','욕실·주방 → 오수관','1식','구배 1/100 이상']]);
}
function guideMap(){
  let s = `<rect x="-2000" y="0" width="12000" height="800" fill="#d6d3cd"/><rect x="0" y="-1200" width="800" height="5000" fill="#d6d3cd"/>`;
  s += `<rect x="3000" y="2000" width="3000" height="2500" fill="#f1f8e9" stroke="#2563eb" stroke-width="60"/>${txt(4500, 3400, '대지 (개략)', 300)}${txt(1200, 400, '도로', 260)}`;
  s += `<circle cx="9000" cy="-500" r="400" fill="#fff" stroke="#000" stroke-width="30"/><line x1="9000" y1="-100" x2="9000" y2="-900" stroke="#000" stroke-width="50"/>${txt(9000, -1000, 'N', 320)}${txt(4500, -1600, '안내도 (A-002)', 280)}`;
  return svgBox(s, -2500, -2000, 13000, 8000);
}
function windowDetail(){
  let s = `<rect x="0" y="0" width="1200" height="1200" fill="#fff" stroke="#333" stroke-width="60"/><rect x="60" y="60" width="1080" height="1080" fill="#cfe8f5" stroke="#333" stroke-width="20"/><line x1="600" y1="60" x2="600" y2="1140" stroke="#333" stroke-width="30"/><rect x="-100" y="1200" width="1400" height="60" fill="#bbb" stroke="#333" stroke-width="15"/>`;
  s += hdim(0, 1200, 1500, '1200') + vdim(-400, 0, 1200, '1200') + txt(600, 1950, '창호 상세도 (A-404)', 220);
  return svgBox(s, -800, -400, 2400, 2800);
}
function wallDetailCompact(){
  const en = isEN();
  const L = en
    ? [['Exterior Finish',20,'#c8c2b8'],['Ext. Insulation',100,'#fde68a'],['RC Wall',200,'#9ca3af'],['Int. Insulation',50,'#e5e7eb'],['Gypsum Board',12,'#f5f5f5']]
    : [['외장 마감',20,'#c8c2b8'],['외단열재',100,'#fde68a'],['RC 구조체',200,'#9ca3af'],['내단열 보드',50,'#e5e7eb'],['석고보드',12,'#f5f5f5']];
  const H = 1120;
  let x = 0, s = '';
  const totalW = L.reduce((acc, [,t]) => acc + Math.max(t * 2.1, 120), 0);
  const lx = totalW + 280;
  L.forEach(([n,t,f], i) => {
    const w = Math.max(t * 2.1, 120);
    const cx = x + w / 2;
    const labelY = 140 + i * 210;
    s += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="${f}" stroke="#222" stroke-width="6"/>`;
    s += `<circle cx="${cx}" cy="${labelY - 34}" r="42" fill="#ffffff" stroke="#0a2c5a" stroke-width="6"/>`;
    s += `<text x="${cx}" y="${labelY - 6}" font-size="78" font-weight="700" text-anchor="middle" fill="#0a2c5a">${i+1}</text>`;
    s += `<line x1="${cx + 42}" y1="${labelY - 34}" x2="${lx - 55}" y2="${labelY - 34}" stroke="#475569" stroke-width="5" stroke-dasharray="18 12"/>`;
    s += `<text x="${lx}" y="${labelY}" font-size="118" font-weight="600" fill="#0f172a">${i+1}. ${n} (${t}mm)</text>`;
    x += w;
  });
  const title = en ? 'Exterior Wall Detail (A-405) · SCALE : 1/10' : '외벽 상세도 (A-405) · SCALE : 1/10';
  s += `<text x="0" y="${H + 220}" font-size="122" font-weight="700" fill="#0a2c5a">${title}</text>`;
  return svgBox(s, -160, -140, lx + 1850, H + 480);
}
function floorDetail(){
  const en = isEN();
  const L = en
    ? [['Floor Finish',15,'#ead7b0'],['Cushion Pad',3,'#d1d5db'],['Mortar',40,'#e5e7eb'],['Waterproofing',3,'#fca5a5'],['RC Slab',150,'#9ca3af'],['Insulation',50,'#fde68a'],['Lean Concrete',100,'#d6d3cd']]
    : [['마루',15,'#ead7b0'],['완충재',3,'#d1d5db'],['모르타르',40,'#e5e7eb'],['방수층',3,'#fca5a5'],['슬래브(RC)',150,'#9ca3af'],['단열재',50,'#fde68a'],['버림콘크리트',100,'#d6d3cd']];
  const slabX = 160, slabW = 1320;
  const drawHeights = L.map(([,t]) => Math.max(Math.round(t * 2.2), 96));
  const totalSlabH = drawHeights.reduce((a, b) => a + b, 0);
  const stepY = 165;
  const labelStart = 115;
  const labelSpan = labelStart + (L.length - 1) * stepY + 60;
  const canvasH = Math.max(totalSlabH, labelSpan);
  const slabStartY = Math.round((canvasH - totalSlabH) / 2);
  let y = slabStartY, s = '';
  const leadX1 = slabX + slabW + 210;
  const leadX2 = leadX1 + 210;
  const textX = leadX2 + 70;
  L.forEach(([n, t, f], i) => {
    const h = drawHeights[i];
    const midY = Math.round(y + h / 2);
    const labelY = labelStart + i * stepY;
    const callY = labelY - 34;
    s += `<rect x="${slabX}" y="${y}" width="${slabW}" height="${h}" fill="${f}" stroke="#222" stroke-width="6"/>`;
    if(h >= 120){
      s += `<text x="${slabX + slabW/2}" y="${midY + 34}" font-size="96" font-weight="600" text-anchor="middle" fill="#1e293b">${n} (${t}mm)</text>`;
    }
    s += `<circle cx="${slabX - 95}" cy="${midY}" r="38" fill="#f8fafc" stroke="#0a2c5a" stroke-width="6"/>`;
    s += `<text x="${slabX - 95}" y="${midY + 25}" font-size="68" font-weight="700" text-anchor="middle" fill="#0a2c5a">${i+1}</text>`;
    s += `<circle cx="${slabX + slabW}" cy="${midY}" r="16" fill="#0a2c5a"/>`;
    s += `<polyline points="${slabX + slabW},${midY} ${leadX1},${midY} ${leadX2},${callY} ${textX - 24},${callY}" fill="none" stroke="#475569" stroke-width="5"/>`;
    s += `<text x="${textX}" y="${labelY}" font-size="114" font-weight="600" fill="#0f172a">${i+1}. ${n} (${t}mm)</text>`;
    y += h;
  });
  const totalT = L.reduce((a, [,t]) => a + t, 0);
  const titleY = canvasH + 170;
  const title = en
    ? `Floor Detail (A-406) · Total t=${totalT}mm · SCALE : 1/10`
    : `바닥 상세도 (A-406) · 총 두께 t=${totalT}mm · SCALE : 1/10`;
  s += `<text x="${slabX - 120}" y="${titleY}" font-size="118" font-weight="700" fill="#0a2c5a">${title}</text>`;
  const note = en ? '* Layer heights scaled for readability' : '* 얇은 층은 가독성을 위해 확대 표시됨';
  s += `<text x="${slabX - 120}" y="${titleY + 125}" font-size="86" fill="#64748b">${note}</text>`;
  return svgBox(s, -80, -80, textX + 1900, titleY + 260);
}

const RANK = {A:0, S:1, E:2, T:3, M:4};
const sheetSort = (a, b) => (RANK[a.no[0]] - RANK[b.no[0]]) || a.no.localeCompare(b.no, 'en', { numeric: true });

function buildFloorLightsSVG(lp){
  let lights = '';
  if(!lp) return lights;
  if(Array.isArray(lp.suites)){
    lp.suites.forEach(st => {
      if(st.sleepBox) lights += SYM.light(st.sleepBox.x + st.sleepBox.w / 2, st.sleepBox.y + st.sleepBox.h / 2);
      if(st.vestBox) lights += SYM.light(st.vestBox.x + st.vestBox.w / 2, st.vestBox.y + st.vestBox.h / 2);
    });
  }
  if(lp.kitchenBox && lp.kitchenBox.w > 0 && lp.kitchenBox.h > 0) lights += SYM.light(lp.kitchenBox.x + lp.kitchenBox.w / 2, lp.kitchenBox.y + lp.kitchenBox.h / 2);
  if(lp.livingBox && lp.livingBox.w > 0 && lp.livingBox.h > 0) lights += SYM.light(lp.livingBox.x + lp.livingBox.w / 2, lp.livingBox.y + lp.livingBox.h / 2);
  if(lp.foyerBox && lp.foyerBox.w > 0 && lp.foyerBox.h > 0) lights += SYM.light(lp.foyerBox.x + lp.foyerBox.w / 2, lp.foyerBox.y + lp.foyerBox.h / 2);
  if(lp.powderHallBox && lp.powderHallBox.w > 0 && lp.powderHallBox.h > 0) lights += SYM.light(lp.powderHallBox.x + lp.powderHallBox.w / 2, lp.powderHallBox.y + lp.powderHallBox.h / 2);
  if(lp.stairCore && lp.stairCore.w > 0 && lp.stairCore.h > 0) lights += SYM.light(lp.stairCore.x + lp.stairCore.w / 2, lp.stairCore.y + lp.stairCore.h / 2);
  if(Array.isArray(lp.baths)){
    lp.baths.forEach(b => { lights += SYM.light(b.x + b.w / 2, b.y + b.h / 2); });
  }
  return lights;
}

function sheetList(W, D, H, nR, nB, deck, layers, opacity, c){
  const g = geo(W, D, nR, nB), F = Math.max(1, Math.round(c.F || 1));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const excD = Math.max(500, numOr('excD', BF > 0 ? BF * H + 600 : 1500));
  const globalST = resolveDefaultStairType(F, BF);

  const baseSheets = [];
  for(let b = BF; b >= 1; b--){
    const fs = getFloorSpec(`B${b}`, W, D, H, nR, nB, F, BF);
    const suf = b === 1 ? '' : `-${b}`;
    baseSheets.push(
      {no:`A-100${suf}`, title:`지하 ${b}층 평면도`, scale:'1/50', svg: basementPlan(W, D, fs.nR, b, fs.nB, fs, {layers:{}})},
      {no:`E-100${suf}`, title:`지하 ${b}층 전기 평면도`, scale:'1/50', svg: basementPlan(W, D, fs.nR, b, fs.nB, fs, {layers:{elec:true}})},
      {no:`T-100${suf}`, title:`지하 ${b}층 통신 평면도`, scale:'1/50', svg: basementPlan(W, D, fs.nR, b, fs.nB, fs, {layers:{comm:true}})},
      {no:`M-100${suf}`, title:`지하 ${b}층 기계설비 평면도`, scale:'1/50', svg: basementPlan(W, D, fs.nR, b, fs.nB, fs, {layers:{mech:true}})},
      {no:`S-100${suf}`, title:`지하 ${b}층 구조 평면도`, scale:'1/50', svg: structPlan(W, D, fs.nR, fs.nB, fs)}
    );
  }

  const floorSheets = [];
  const ceilSheets = [];
  const finishSheets = [];
  const elecSheets = [];
  const commSheets = [];
  const mechSheets = [];
  const structSheets = [];
  for(let f = 1; f <= F; f++){
    const fs = getFloorSpec(`${f}F`, W, D, H, nR, nB, F, BF);
    const lp = planLayout(W, D, fs.nR, fs.nB, fs);
    const suf = f === 1 ? '' : `-${f}`;
    const ftag = F > 1 ? `${f}층 ` : '';
    const fDeck = f === 1 ? deck : 0;
    const planBase = plan(W, D, fs.nR, fs.nB, {layers, photo: f === 1 ? photoData : null, opacity, deck: fDeck, floorSpec: fs});
    const planClean = plan(W, D, fs.nR, fs.nB, {layers:{}, deck: fDeck, floorSpec: fs});
    const lights = buildFloorLightsSVG(lp);
    floorSheets.push({no:`A-101${suf}`, title:`${ftag}평면도`, scale:'1/50', svg: planBase});
    ceilSheets.push({
      no:`A-103${suf}`,
      title:`${ftag}천장 평면도`,
      scale:'1/50',
      svg: planClean.replace('</svg>', lights + '</svg>').replace(/(평면도|Plan) \([^)]*\)/, `${ftag}천장 평면도 (CEILING)`)
    });
    finishSheets.push({
      no:`A-104${suf}`,
      title:`${ftag}바닥 마감 평면도`,
      scale:'1/50',
      svg: planClean.replace(/(평면도|Plan) \([^)]*\)/, `${ftag}바닥 마감 평면도 (FINISH)`)
    });
    elecSheets.push({no:`E-101${suf}`, title:`${ftag}전기 평면도`, scale:'1/50', svg: plan(W, D, fs.nR, fs.nB, {layers:{elec:true}, deck:0, floorSpec: fs})});
    commSheets.push({no:`T-101${suf}`, title:`${ftag}통신 평면도`, scale:'1/50', svg: plan(W, D, fs.nR, fs.nB, {layers:{comm:true}, deck:0, floorSpec: fs})});
    mechSheets.push({no:`M-101${suf}`, title:`${ftag}기계설비 평면도`, scale:'1/50', svg: plan(W, D, fs.nR, fs.nB, {layers:{mech:true}, deck:0, floorSpec: fs})});
    structSheets.push({no:`S-101${suf}`, title:`${ftag}구조 평면도`, scale:'1/50', svg: structPlan(W, D, fs.nR, fs.nB, fs)});
  }

  const anyStair = F > 1 || BF > 0 || globalST !== 'none' || getFloorKeys(F, BF).some(k => getFloorSpec(k, W, D, H, nR, nB, F, BF).hasStair);
  const stairSheets = anyStair ? [{
    no:'A-407',
    title:'계단 상세도',
    scale:'1/20',
    svg: stairDetail(H, globalST === 'none' ? 'u' : globalST)
  }] : [];

  return [
    {no:'A-001', title:'건축 일반사항', note:'문서', html: cachedFrag('gen', () => generalNotes(W, D, H, nR, nB, deck))},
    ...baseSheets,
    ...floorSheets,
    {no:'A-102', title:'지붕 평면도', scale:'1/50', svg: roofPlan(W, D)},
    ...ceilSheets,
    ...finishSheets,
    {no:'A-111', title:'배치도', scale:'1/200', svg: siteSVG(W, D, deck)},
    {no:'A-201', title:'남측 입면도', scale:'1/50', svg: cachedFrag('elev_south', () => elev(W, H, F, BF, 'south', D, nR, nB))},
    {no:'A-202', title:'북측 입면도', scale:'1/50', svg: elev(W, H, F, BF, 'north', D, nR, nB)},
    {no:'A-203', title:'동측 입면도', scale:'1/50', svg: sideElev(D, H, nR, '동측 입면도', F, 'right', W, nB)},
    {no:'A-204', title:'서측 입면도', scale:'1/50', svg: sideElev(D, H, nR, '서측 입면도', F, 'left', W, nB)},
    {no:'A-301', title:'종단면도 A-A', scale:'1/50', svg: cachedFrag('sect_aa', () => sect(W, H, F, BF, D, nR, nB))},
    {no:'A-302', title:'횡단면도 B-B', scale:'1/50', svg: sect(D, H, F, BF, W, nR, nB).replace('단면도 A-A', '횡단면도 B-B')},
    {no:'A-401', title:'창호 일람표', note:'문서', html: cachedFrag('door', () => doorSchedule(W, D, nR, nB, F, BF, H))},
    {no:'A-402', title:'욕실 상세도', scale:'1/20', svg: bathDetail()},
    {no:'A-403', title:'주방 상세도', scale:'1/20', svg: kitchenDetail(Math.round(W - g.xK))},
    ...stairSheets,
    ...elecSheets,
    {no:'E-201', title:'전기 단선결선도', scale:'1/N', svg: elecDiagramSVG(W, D, H, nR, nB, F, BF)},
    {no:'E-202', title:'분전반 부하일람표', note:'문서', html: elecDiagramHTML(nR, nB, W, D, H, F, BF)},
    ...commSheets,
    {no:'T-201', title:'정보통신 계통도', scale:'1/N', svg: commDiagramSVG(W, D, H, nR, nB, F, BF)},
    {no:'T-202', title:'정보통신 설비 일람표', note:'문서', html: commDiagramHTML(nR, nB, W, D, H, F, BF)},
    ...mechSheets,
    {no:'M-201', title:'기계설비 계통도', note:'문서', html: mechDiagramHTML(nB)},
    {no:'S-001', title:'터파기 평면도', scale:'1/100', svg: excavationPlan(W, D, excD)},
    {no:'S-002', title:'터파기 단면도', scale:'1/100', svg: excavationSect(W, excD)},
    ...structSheets,
    {no:'S-102', title:'기초 평면도', scale:'1/50', svg: foundationPlan(W, D, nR, c, nB)},
    {no:'S-201', title:'구조 상세도', note:'도면·문서', html: cachedFrag('detail', () => detailHTML(c))},
  ];
}
function archExtra(W, D, H, nR, nB, deck, c){
  const F = Math.max(1, Math.round(c.F || 1));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const siteA = (W+8000)*(D+deck+12000)/1e6, bldA = W*D/1e6, gfa = bldA*(F + BF);
  const floorKeys = getFloorKeys(F, BF);
  const areaRows = [];
  floorKeys.forEach(key => {
    const fs = getFloorSpec(key, W, D, H, nR, nB, F, BF);
    const lp = planLayout(W, D, fs.nR, fs.nB, fs);
    const typeLabel = FLOOR_TYPES_KO[fs.type] || fs.type;
    if(fs.isBase){
      const mechA = 2.6 * 2.3;
      const stairA = lp.stairCore ? (lp.stairCore.w * lp.stairCore.h / 1e6) : 0;
      const utilA = Math.max(0, bldA - mechA - stairA);
      areaRows.push([`[${fs.labelKo}] 기계·전기실`, fq(mechA)]);
      if(stairA > 0) areaRows.push([`[${fs.labelKo}] 계단실 코어`, fq(stairA)]);
      areaRows.push([`[${fs.labelKo}] 주차·창고·복도`, fq(utilA)]);
      areaRows.push([`${fs.labelKo} 소계`, fq(bldA)]);
      return;
    }
    const flRooms = [];
    if(lp.foyerBox && lp.foyerBox.w > 0 && lp.foyerBox.h > 0) flRooms.push([`현관`, lp.foyerBox.w * lp.foyerBox.h]);
    if(lp.livingBox && lp.livingBox.w > 0 && lp.livingBox.h > 0){
      const lvA = lp.livingBox.w * lp.livingBox.h + (lp.livingBox.upperW && lp.livingBox.upperH ? lp.livingBox.upperW * lp.livingBox.upperH : 0);
      flRooms.push([fs.type === 'ldk' ? '거실 (LDK)' : (fs.type === 'bedrooms' ? '가족실' : (fs.type === 'studio' ? '오픈 스튜디오' : (fs.type === 'parking' ? '주차 공간' : '거실/라운지'))), lvA]);
    }
    if(lp.kitchenBox && lp.kitchenBox.w > 0 && lp.kitchenBox.h > 0) flRooms.push([fs.type === 'ldk' ? '오픈 주방·식당' : '간이 티바/서재', lp.kitchenBox.w * lp.kitchenBox.h]);
    if(lp.stairCore && lp.stairCore.w > 0 && lp.stairCore.h > 0) flRooms.push(['계단실 코어', lp.stairCore.w * lp.stairCore.h]);
    if(lp.powderHallBox && lp.powderHallBox.w > 0 && lp.powderHallBox.h > 0) flRooms.push(['파우더홀', lp.powderHallBox.w * lp.powderHallBox.h]);
    if(lp.guestBox && lp.guestBox.w > 0 && lp.guestBox.h > 0) flRooms.push([lp.guestBox.isOnlyCommon ? '공용욕실' : '손님용 WC', lp.guestBox.w * lp.guestBox.h]);
    if(lp.pantryBox && lp.pantryBox.w > 0 && lp.pantryBox.h > 0) flRooms.push(['팬트리', lp.pantryBox.w * lp.pantryBox.h]);
    (lp.suites || []).forEach(st => {
      const nm = st.isMaster ? `안방(방${st.idx + 1})` : `방 ${st.idx + 1}`;
      if(st.sleepBox) flRooms.push([nm, st.sleepBox.w * st.sleepBox.h]);
      if(st.vestBox) flRooms.push([`${nm} 전실`, st.vestBox.w * st.vestBox.h]);
      if(st.bath) flRooms.push([st.bath.kind === 'master' ? '안방 전용욕실' : `방${st.idx + 1} 전용욕실`, st.bath.w * st.bath.h]);
      if(st.closetBox) flRooms.push([`${nm} 드레스룸`, st.closetBox.w * st.closetBox.h]);
    });
    (lp.extraBaths || []).forEach((eb, k) => flRooms.push([`보조욕실 ${k + 1}`, eb.w * eb.h]));
    if(lp.terraceBox && lp.terraceBox.w > 0 && lp.terraceBox.h > 0) flRooms.push(['루프 테라스 (비포함)', lp.terraceBox.w * lp.terraceBox.h]);
    flRooms.forEach(([n, a]) => areaRows.push([`[${fs.labelKo}] ${n}`, fq(a/1e6)]));
    areaRows.push([`${fs.labelKo} (${typeLabel}) 소계`, fq(bldA)]);
  });
  areaRows.push([`총 연면적 합계 (${BF>0 ? `지하${BF}층/` : ''}지상${F}층)`, fq(gfa)]);
  return [
    {no:'A-002', title:'안내도', scale:'1/5000', svg: guideMap()},
    {no:'A-003', title:'개요서', note:'문서', html: tbl(['항목','내용'], [['대지면적',`${fq(siteA)} ㎡`],['건축면적',`${fq(bldA)} ㎡`],['연면적',`${fq(gfa)} ㎡ (${BF>0 ? `지하${BF}층+` : ''}지상${F}층)`],['건폐율',`${fq(bldA/siteA*100)} %`],['용적률',`${fq(bldA*F/siteA*100)} %`],['층수/높이',`${BF>0 ? `지하${BF}층 / ` : ''}지상${F}층 / 약 ${fq(H*F/1000)} m`]])},
    {no:'A-004', title:'구적도', note:'문서', html: tbl(['구분','면적 (㎡)'], areaRows)},
    {no:'A-404', title:'창호 상세도', scale:'1/10', svg: windowDetail()},
    {no:'A-405', title:'외벽 상세도', scale:'1/10', svg: wallDetailCompact()},
    {no:'A-406', title:'바닥 상세도', scale:'1/10', svg: floorDetail()},
    {no:'A-050', title:'건축 조감도', scale:'1/N', svg: birdEyeSVG(W, D, H, nR, nB, F, BF, deck, {mode:'exterior', mood: _beOpt.mood, angle: _beOpt.angle})},
    {no:'A-051', title:'내부 절개 조감도', scale:'1/N', svg: birdEyeSVG(W, D, H, nR, nB, F, BF, deck, {mode:'cutaway', mood: _beOpt.mood, angle: _beOpt.angle})},
  ];
}

// ===== 전문 2D 조감도 (아이소메트릭 SVG) =====
const _beOpt = { mode: 'exterior', mood: 'day', angle: 'se' };
function setBirdEyeOpt(key, val){
  _beOpt[key] = val;
  document.querySelectorAll(`[data-be-${key}]`).forEach(b => b.classList.toggle('on', b.dataset[`be${key[0].toUpperCase()}${key.slice(1)}`] === val));
  updateBirdEyeView();
}
function updateBirdEyeView(){
  const el = $('birdEye');
  if(!el) return;
  const W = Math.max(1000, numOr('W', 10000)), D = Math.max(1000, numOr('D', 7000)), H = Math.max(2000, numOr('H', 2700));
  const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
  const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
  const F = Math.max(1, Math.round(numOr('fl', 1)));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const deck = numOr('deck', 0);
  setHTMLFast('birdEye', birdEyeSVG(W, D, H, nR, nB, F, BF, deck, _beOpt));
}
function downloadBirdEyePng(){
  const svg = document.querySelector('#birdEye svg');
  if(!svg) return;
  const xml = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([xml], {type:'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 2400; c.height = 1520;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob(b => { if(b) triggerDownload(b, OUT(`2D_조감도_${_beOpt.mode}_${_beOpt.mood}`,'png')); }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); showToast(isEN() ? 'PNG export failed.' : 'PNG 저장에 실패했습니다.'); };
  img.src = url;
}

function birdEyeSVG(W, D, H, nR, nB, F, BF, deck, opts = {}){
  const mode = opts.mode || 'exterior'; // exterior | cutaway | exploded
  const mood = opts.mood || 'day';      // day | sunset | night
  const angle = opts.angle || 'se';     // se | sw
  const _beKey = `${W}|${D}|${H}|${nR}|${nB}|${F}|${BF}|${deck}|${mode}|${mood}|${angle}|${LANG}`;
  if(_birdEyeCache.has(_beKey)) return _birdEyeCache.get(_beKey);
  const en = isEN();
  const isSW = angle === 'sw';
  const cosA = 0.866025, sinA = 0.5;
  const scale = 1200 / Math.max(18000, W + D + Math.max(0, deck) + 6000);
  const cxW = W * 0.5, cyW = D * 0.5;
  const totalH = F * H;
  const explGap = mode === 'exploded' ? Math.max(2600, H * 1.15) : 0;
  const viewW = 1400, viewH = 880;
  const effScale = mode === 'exploded' ? scale * Math.max(0.56, 1 / (1 + (F + Math.min(BF,1) - 1) * 0.22)) : scale * 0.88;
  const originX = viewW * 0.50;
  const originY = viewH * (mode === 'exploded' ? 0.72 : 0.62) + (totalH * 0.16 * effScale);

  const P3 = (x, y, z = 0) => {
    const dx = x - cxW;
    const dy = y - cyW;
    const rx = isSW ? -dx : dx;
    const ry = dy;
    const sx = (rx - ry) * cosA * effScale + originX;
    const sy = ((rx + ry) * sinA - z) * effScale + originY;
    return [Math.round(sx * 10) / 10, Math.round(sy * 10) / 10];
  };
  const poly = (pts, fill, stroke = 'none', sw = 0, extra = '') =>
    `<polygon points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${extra}/>`;

  // Color palette by lighting mood
  const pal = mood === 'night' ? {
    sky0:'#0f172a', sky1:'#1e293b', sky2:'#334155', sun:'#e2e8f0', sunOp:0.85,
    grass0:'#1f3a2c', grass1:'#172c22', soil:'#27201b', conc:'#475569',
    deckTop:'#6b4423', deckSide:'#462b16',
    wallL:'#64748b', wallR:'#3f4d61', roof:'#2d3748', slab:'#94a3b8',
    winFill:'#fbbf24', winStroke:'#1e293b', winGlow:true,
    tree0:'#163a2a', tree1:'#1f4f38', tree2:'#2b6448', trunk:'#3b281c',
    ink:'#e2e8f0', sub:'#cbd5e1', panel:'#0f172a'
  } : mood === 'sunset' ? {
    sky0:'#4c3b6e', sky1:'#c97a63', sky2:'#fde4c3', sun:'#ffedd5', sunOp:0.95,
    grass0:'#6f8d4e', grass1:'#536e38', soil:'#5d473a', conc:'#b7aea8',
    deckTop:'#b87a4b', deckSide:'#7c4d2c',
    wallL:'#f6e3d1', wallR:'#c7a898', roof:'#6e6469', slab:'#e7d9cf',
    winFill:'#fcd34d', winStroke:'#473c44', winGlow:true,
    tree0:'#3d5c32', tree1:'#52753d', tree2:'#729148', trunk:'#5a3e2b',
    ink:'#1e293b', sub:'#475569', panel:'#fff8f0'
  } : {
    sky0:'#93c5fd', sky1:'#dbeafe', sky2:'#f8fafc', sun:'#fef9c3', sunOp:0.95,
    grass0:'#8ab86a', grass1:'#6f9c52', soil:'#7c6654', conc:'#cbd5e1',
    deckTop:'#c68f5d', deckSide:'#8f6239',
    wallL:'#ffffff', wallR:'#d6dfe9', roof:'#94a3b8', slab:'#e2e8f0',
    winFill:'#7dd3fc', winStroke:'#334155', winGlow:false,
    tree0:'#3f7a44', tree1:'#549553', tree2:'#72b264', trunk:'#6e4e35',
    ink:'#0f172a', sub:'#475569', panel:'#ffffff'
  };

  const uid = `be_${mode}_${mood}_${angle}`;
  let defs = `<defs>
    <linearGradient id="${uid}_sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${pal.sky0}"/>
      <stop offset="56%" stop-color="${pal.sky1}"/>
      <stop offset="100%" stop-color="${pal.sky2}"/>
    </linearGradient>
    <radialGradient id="${uid}_sun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.sun}" stop-opacity="${pal.sunOp}"/>
      <stop offset="50%" stop-color="${pal.sun}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${pal.sun}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}_glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.winGlow ? '#fef08a' : '#bae6fd'}"/>
      <stop offset="52%" stop-color="${pal.winFill}"/>
      <stop offset="100%" stop-color="${pal.winGlow ? '#f59e0b' : '#0284c7'}"/>
    </linearGradient>
    <linearGradient id="${uid}_lawn" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.grass0}"/>
      <stop offset="100%" stop-color="${pal.grass1}"/>
    </linearGradient>
    <linearGradient id="${uid}_shadow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a" stop-opacity="${mood==='night'?0.42:0.22}"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.02"/>
    </linearGradient>
  </defs>`;

  const box = (x0, y0, z0, x1, y1, z1, cTop, cFront, cSide, stroke = 'rgba(15,23,42,0.18)', sw = 0.7) => {
    const a = P3(x0, y0, z1), b = P3(x1, y0, z1), c = P3(x1, y1, z1), d = P3(x0, y1, z1);
    const e = P3(x0, y1, z0), f = P3(x1, y1, z0), g = P3(x1, y0, z0), h = P3(x0, y0, z0);
    let out = '';
    // In SE view: +y (south/front) is bottom-left, +x (east/right) is bottom-right.
    // In SW view: +y (south/front) is bottom-right, -x (west/left) is bottom-left.
    const sideFace = isSW ? [d, a, h, e] : [b, c, f, g];
    const frontFace = [d, c, f, e];
    if(cFront && cFront !== 'none') out += poly(frontFace, cFront, stroke, sw);
    if(cSide && cSide !== 'none') out += poly(sideFace, cSide, stroke, sw);
    if(cTop && cTop !== 'none') out += poly([a, b, c, d], cTop, stroke, sw);
    return out;
  };

  // Helper for window/door rectangle on south (y=yFace) or east/west (x=xFace) wall
  const wallRectY = (x0, x1, yFace, z0, z1, fill, stroke, sw = 0.9) =>
    poly([P3(x0, yFace, z1), P3(x1, yFace, z1), P3(x1, yFace, z0), P3(x0, yFace, z0)], fill, stroke, sw);
  const wallRectX = (xFace, y0, y1, z0, z1, fill, stroke, sw = 0.9) =>
    poly([P3(xFace, y0, z1), P3(xFace, y1, z1), P3(xFace, y1, z0), P3(xFace, y0, z0)], fill, stroke, sw);

  const drawTree = (tx, ty, tz, s = 1) => {
    const sh = P3(tx + 420 * s, ty + 320 * s, tz + 10);
    const trunkR = 110 * s, trunkH = 1250 * s;
    const base = P3(tx, ty, tz);
    const top = P3(tx, ty, tz + trunkH);
    const c1 = P3(tx, ty, tz + trunkH + 620 * s);
    const c2 = P3(tx - 460 * s, ty - 180 * s, tz + trunkH + 220 * s);
    const c3 = P3(tx + 440 * s, ty + 160 * s, tz + trunkH + 300 * s);
    const c4 = P3(tx + 80 * s, ty - 260 * s, tz + trunkH + 920 * s);
    const rMain = 760 * s * effScale;
    let out = `<ellipse cx="${sh[0]}" cy="${sh[1]}" rx="${rMain * 1.15}" ry="${rMain * 0.56}" fill="#0f172a" opacity="${mood==='night'?0.32:0.16}"/>`;
    out += `<line x1="${base[0]}" y1="${base[1]}" x2="${top[0]}" y2="${top[1]}" stroke="${pal.trunk}" stroke-width="${Math.max(2.2, trunkR * 2.1 * effScale)}" stroke-linecap="round"/>`;
    out += `<circle cx="${c2[0]}" cy="${c2[1]}" r="${rMain * 0.80}" fill="${pal.tree0}"/>`;
    out += `<circle cx="${c3[0]}" cy="${c3[1]}" r="${rMain * 0.78}" fill="${pal.tree0}"/>`;
    out += `<circle cx="${c1[0]}" cy="${c1[1]}" r="${rMain * 0.96}" fill="${pal.tree1}"/>`;
    out += `<circle cx="${c4[0]}" cy="${c4[1]}" r="${rMain * 0.62}" fill="${pal.tree2}" opacity="0.92"/>`;
    return out;
  };

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewW} ${viewH}" style="font-family:'Pretendard','Malgun Gothic',system-ui,sans-serif">`;
  s += defs;
  s += `<rect width="${viewW}" height="${viewH}" fill="url(#${uid}_sky)"/>`;
  // Sun / moon halo
  const sunX = isSW ? viewW * 0.22 : viewW * 0.78;
  const sunY = mood === 'sunset' ? viewH * 0.34 : viewH * 0.18;
  s += `<circle cx="${sunX}" cy="${sunY}" r="165" fill="url(#${uid}_sun)"/>`;
  if(mood === 'night'){
    [[140,80],[260,140],[410,68],[610,110],[820,62],[990,128],[1210,74],[1310,152],[190,210],[1120,210]].forEach(([sx,sy],i)=>{
      s += `<circle cx="${sx}" cy="${sy}" r="${i%3===0?1.8:1.2}" fill="#f8fafc" opacity="${0.45+(i%3)*0.18}"/>`;
    });
  }

  // Site plinth (architectural presentation base)
  const padL = 3600, padR = 3900, padB = 3400, padF = Math.max(4200, deck + 3000);
  const sx0 = -padL, sx1 = W + padR, sy0 = -padB, sy1 = D + padF;
  const baseZ = -480;
  s += box(sx0, sy0, baseZ, sx1, sy1, 0, `url(#${uid}_lawn)`, pal.soil, '#4b3b30', 'rgba(15,23,42,0.22)', 1);
  // Crisp upper concrete curb rim
  s += box(sx0, sy0, -110, sx1, sy1, 0, 'none', pal.conc, '#94a3b8', 'rgba(15,23,42,0.16)', 0.6);

  // Subtle mowed lawn stripes
  for(let lx = sx0 + 900; lx < sx1; lx += 1800){
    const xEnd = Math.min(sx1, lx + 900);
    s += poly([P3(lx, sy0, 4), P3(xEnd, sy0, 4), P3(xEnd, sy1, 4), P3(lx, sy1, 4)], '#ffffff', 'none', 0, ` opacity="${mood==='night'?0.025:0.055}"`);
  }

  // Driveway apron (side front)
  const dvX0 = isSW ? sx0 + 400 : W + 450;
  const dvX1 = isSW ? -450 : sx1 - 400;
  s += poly([P3(dvX0, sy1 - 2400, 14), P3(dvX1, sy1 - 2400, 14), P3(dvX1, sy1, 14), P3(dvX0, sy1, 14)], pal.conc, 'rgba(15,23,42,0.14)', 0.7);
  s += poly([P3(dvX0 + 100, 1200, 14), P3(dvX1 - 100, 1200, 14), P3(dvX1 - 100, sy1 - 2400, 14), P3(dvX0 + 100, sy1 - 2400, 14)], mood==='night'?'#3b4657':'#cbd5e1', 'rgba(15,23,42,0.12)', 0.6);

  // Back perimeter hedge/fence
  s += box(sx0 + 180, sy0 + 180, 0, sx1 - 180, sy0 + 520, 760, pal.tree1, pal.tree0, pal.tree0, 'rgba(15,23,42,0.12)', 0.5);
  if(!isSW){
    s += box(sx0 + 180, sy0 + 520, 0, sx0 + 520, sy1 - 1200, 720, pal.tree1, pal.tree0, pal.tree0, 'rgba(15,23,42,0.12)', 0.5);
  } else {
    s += box(sx1 - 520, sy0 + 520, 0, sx1 - 180, sy1 - 1200, 720, pal.tree1, pal.tree0, pal.tree0, 'rgba(15,23,42,0.12)', 0.5);
  }

  // Back trees (drawn behind the building for correct depth!)
  s += drawTree(-1900, -1450, 0, 1.15);
  s += drawTree(W * 0.42, -1950, 0, 0.92);
  s += drawTree(W + 1950, -1350, 0, 1.08);

  // Ground building cast shadow
  s += poly([P3(0, D, 12), P3(W, D, 12), P3(W + 1400, D + 1100, 12), P3(1100, D + 1100, 12)], `url(#${uid}_shadow)`);

  // Front timber deck + stepping stones
  if(deck > 0){
    s += box(0, D, 0, W, D + deck, 180, pal.deckTop, pal.deckSide, '#6b4728', 'rgba(15,23,42,0.22)', 0.8);
    // Plank lines
    for(let py = D + 260; py < D + deck; py += 260){
      const p1 = P3(0, py, 184), p2 = P3(W, py, 184);
      s += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#5c3d20" stroke-width="0.6" opacity="0.48"/>`;
    }
    // Front low steps
    const stepX0 = W * 0.52, stepX1 = Math.min(W - 400, stepX0 + 2200);
    s += box(stepX0, D + deck, 0, stepX1, D + deck + 360, 90, pal.deckTop, pal.deckSide, '#6b4728', 'rgba(15,23,42,0.2)', 0.6);
  }
  // Stepping stone walkway to entrance
  const walkX = W * 0.58;
  const walkY0 = D + deck + 620;
  for(let wy = walkY0; wy < sy1 - 350; wy += 620){
    s += box(walkX - 420, wy, 0, walkX + 420, wy + 400, 26, '#e2e8f0', '#94a3b8', '#64748b', 'rgba(15,23,42,0.16)', 0.5);
  }

  // Helper to draw cutaway interior room contents on a floor
  const drawCutawayFloor = (lp, zBase, wallH, labelText) => {
    const slabT = 180;
    let out = box(0, 0, zBase, W, D, zBase + slabT, '#f1f5f9', pal.slab, '#cbd5e1', 'rgba(15,23,42,0.22)', 0.8);
    const zF = zBase + slabT + 8;
    const roomFloor = (b, col) => poly([P3(b.x, b.y, zF), P3(b.x+b.w, b.y, zF), P3(b.x+b.w, b.y+b.h, zF), P3(b.x, b.y+b.h, zF)], col, 'rgba(15,23,42,0.15)', 0.5);
    if(lp.livingBox) out += roomFloor(lp.livingBox, '#e8cfa9');
    if(lp.livingBox && lp.livingBox.upperW && lp.livingBox.upperH) out += roomFloor({x:lp.livingBox.upperX,y:lp.livingBox.y-lp.livingBox.upperH,w:lp.livingBox.upperW,h:lp.livingBox.upperH}, '#e8cfa9');
    if(lp.kitchenBox) out += roomFloor(lp.kitchenBox, '#e2e8f0');
    if(lp.foyerBox && lp.foyerBox.w > 0) out += roomFloor(lp.foyerBox, '#cbd5e1');
    if(lp.powderHallBox) out += roomFloor(lp.powderHallBox, '#e8d7bd');
    (lp.suites || []).forEach(st => {
      if(st.sleepBox) out += roomFloor(st.sleepBox, '#e9d3b0');
      if(st.vestBox) out += roomFloor(st.vestBox, '#ebd9bd');
      if(st.closetBox) out += roomFloor(st.closetBox, '#d6c1a5');
    });
    (lp.baths || []).forEach(b => out += roomFloor(b, '#bae6fd'));
    if(lp.stairCore) out += roomFloor(lp.stairCore, '#cbd5e1');
    if(lp.terraceBox && lp.terraceBox.w > 0) out += roomFloor(lp.terraceBox, pal.deckTop);

    // Back perimeter walls (tall cutaway frame for crisp depth)
    const wt = 170;
    out += box(0, 0, zBase + slabT, W, wt, zBase + wallH, '#e2e8f0', '#f8fafc', '#cbd5e1', 'rgba(15,23,42,0.2)', 0.6);
    if(!isSW){
      out += box(0, 0, zBase + slabT, wt, D, zBase + wallH, '#e2e8f0', '#f8fafc', '#cbd5e1', 'rgba(15,23,42,0.2)', 0.6);
    } else {
      out += box(W - wt, 0, zBase + slabT, W, D, zBase + wallH, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.2)', 0.6);
    }

    // Interior furniture & low partition stubs
    const partH = Math.min(1380, wallH * 0.56);
    const drawBed = (bx, by, bw, bh) => {
      const m = Math.min(bw, bh);
      const w = Math.min(bw - 320, 1550), h = Math.min(bh - 320, 1950);
      if(w < 700 || h < 700) return '';
      const x = bx + (bw - w) * 0.5, y = by + Math.min(260, (bh - h) * 0.4);
      let b = box(x, y, zF, x + w, y + h, zF + 420, '#ffffff', '#e2e8f0', '#cbd5e1', 'rgba(15,23,42,0.2)', 0.5);
      // Duvet
      b += box(x + 20, y + h * 0.32, zF + 420, x + w - 20, y + h, zF + 490, '#60a5fa', '#3b82f6', '#2563eb', 'rgba(15,23,42,0.18)', 0.4);
      // Twin pillows
      b += box(x + 90, y + 80, zF + 420, x + w * 0.46, y + h * 0.28, zF + 540, '#f8fafc', '#e2e8f0', '#cbd5e1', 'rgba(15,23,42,0.16)', 0.4);
      b += box(x + w * 0.54, y + 80, zF + 420, x + w - 90, y + h * 0.28, zF + 540, '#f8fafc', '#e2e8f0', '#cbd5e1', 'rgba(15,23,42,0.16)', 0.4);
      return b;
    };
    (lp.suites || []).forEach(st => {
      if(st.sleepBox) out += drawBed(st.sleepBox.x, st.sleepBox.y, st.sleepBox.w, st.sleepBox.h);
      if(st.bath){
        const b = st.bath;
        out += box(b.x, b.y, zBase + slabT, b.x + b.w, b.y + 110, zBase + partH, '#e2e8f0', '#f1f5f9', '#cbd5e1', 'rgba(15,23,42,0.16)', 0.45);
        out += box(b.x + 120, b.y + 120, zF, b.x + Math.min(820, b.w * 0.4), b.y + Math.min(820, b.h * 0.8), zF + 90, '#e0f2fe', '#7dd3fc', '#38bdf8', 'rgba(15,23,42,0.18)', 0.45);
        out += box(b.x + b.w * 0.52, b.y + 140, zF, b.x + b.w * 0.52 + 360, b.y + 620, zF + 420, '#ffffff', '#e2e8f0', '#cbd5e1', 'rgba(15,23,42,0.18)', 0.45);
      }
    });
    if(lp.livingBox && lp.livingBox.w > 1600 && lp.livingBox.h > 1400){
      const lv = lp.livingBox;
      const sx = lv.x + lv.w * 0.16, sy = lv.y + lv.h * 0.34;
      const sw = Math.min(lv.w * 0.68, 2500), sh = Math.min(lv.h * 0.36, 950);
      out += poly([P3(sx - 200, sy - 200, zF + 8), P3(sx + sw + 200, sy - 200, zF + 8), P3(sx + sw + 200, sy + sh + 750, zF + 8), P3(sx - 200, sy + sh + 750, zF + 8)], '#d6d3d1', 'rgba(15,23,42,0.12)', 0.4);
      out += box(sx, sy, zF, sx + sw, sy + sh, zF + 460, '#cbd5e1', '#94a3b8', '#64748b', 'rgba(15,23,42,0.18)', 0.5);
      out += box(sx, sy, zF + 460, sx + sw, sy + 240, zF + 860, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.18)', 0.45);
      out += box(sx + sw * 0.25, sy + sh + 240, zF, sx + sw * 0.75, sy + sh + 640, zF + 380, '#a47148', '#7c5333', '#5c3d24', 'rgba(15,23,42,0.18)', 0.45);
    }
    if(lp.kitchenBox && lp.kitchenBox.w > 1200 && lp.kitchenBox.h > 1000){
      const kb = lp.kitchenBox;
      out += box(kb.x + 120, kb.y + 180, zF, kb.x + kb.w - 120, kb.y + 780, zF + 860, '#334155', '#f8fafc', '#cbd5e1', 'rgba(15,23,42,0.18)', 0.5);
      if(kb.h > 1900){
        out += box(kb.x + kb.w * 0.2, kb.y + 1200, zF, kb.x + kb.w * 0.8, kb.y + 1800, zF + 880, '#475569', '#e2e8f0', '#cbd5e1', 'rgba(15,23,42,0.18)', 0.5);
      }
    }
    if(lp.stairCore){
      const st = lp.stairCore;
      const steps = 6;
      for(let i = 0; i < steps; i++){
        const syA = st.y + 120 + i * ((st.h - 240) / steps);
        const syB = st.y + 120 + (i + 1) * ((st.h - 240) / steps);
        out += box(st.x + 120, syA, zF, st.x + st.w - 120, syB, zF + (i + 1) * 200, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.16)', 0.45);
      }
    }
    // Front low cutaway lip
    out += box(0, D - wt, zBase + slabT, W, D, zBase + slabT + 380, '#e2e8f0', pal.wallL, pal.wallR, 'rgba(15,23,42,0.18)', 0.55);
    if(!isSW){
      out += box(W - wt, 0, zBase + slabT, W, D, zBase + slabT + 380, '#e2e8f0', pal.wallL, pal.wallR, 'rgba(15,23,42,0.18)', 0.55);
    } else {
      out += box(0, 0, zBase + slabT, wt, D, zBase + slabT + 380, '#e2e8f0', pal.wallL, pal.wallR, 'rgba(15,23,42,0.18)', 0.55);
    }
    if(mode === 'exploded' && labelText){
      const lpPt = P3(-750, D * 0.5, zBase + wallH * 0.45);
      out += `<rect x="${lpPt[0]-32}" y="${lpPt[1]-12}" width="64" height="22" rx="6" fill="#0f172a" opacity="0.82"/>`;
      out += `<text x="${lpPt[0]}" y="${lpPt[1]+3}" font-size="11.5" font-weight="700" text-anchor="middle" fill="#fff">${labelText}</text>`;
    }
    return out;
  };

  // Optional basement plinth edge
  if(BF > 0 && mode === 'exterior'){
    s += box(-160, -160, 0, W + 160, D + 160, 420, '#94a3b8', '#64748b', '#475569', 'rgba(15,23,42,0.25)', 0.8);
  }
  const startZ = (BF > 0 && mode === 'exterior') ? 420 : 0;

  // Render floors bottom-up
  for(let f = 1; f <= F; f++){
    const fs = getFloorSpec(`${f}F`, W, D, H, nR, nB, F, BF);
    const lp = planLayout(W, D, fs.nR, fs.nB, fs);
    const z0 = startZ + (f - 1) * (H + explGap);
    const z1 = z0 + H;
    const isTop = f === F;

    // Exploded guide dashed lines
    if(mode === 'exploded' && f > 1){
      [[0,0],[W,0],[W,D],[0,D]].forEach(([gx, gy]) => {
        const a = P3(gx, gy, z0 - explGap), b = P3(gx, gy, z0);
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#2563eb" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>`;
      });
    }

    if(mode === 'cutaway' && isTop || mode === 'exploded'){
      s += drawCutawayFloor(lp, z0, H, `${f}F`);
      continue;
    }

    // Full architectural exterior floor shell
    s += box(0, 0, z0, W, D, z1, pal.roof, pal.wallL, pal.wallR, 'rgba(15,23,42,0.26)', 0.9);
    // Floor slab fascia band
    s += box(-80, -80, z1 - 210, W + 80, D + 80, z1, pal.slab, pal.slab, '#b7c4d3', 'rgba(15,23,42,0.22)', 0.7);
    // Wood louver accent strip on front façade
    const lx0 = W * 0.08, lx1 = W * 0.24;
    s += wallRectY(lx0, lx1, D + 14, z0 + 220, z1 - 220, '#8d5b34', 'rgba(15,23,42,0.2)', 0.5);
    for(let lv = lx0 + 180; lv < lx1; lv += 190){
      const a = P3(lv, D + 18, z0 + 220), b = P3(lv, D + 18, z1 - 220);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#5a361a" stroke-width="0.9"/>`;
    }

    // Windows along south (front) facade
    if(f === 1 && fs.hasEntrance){
      const dX = Math.min(W - 1400, Math.max(W * 0.54, lp.foyerBox && lp.foyerBox.doorX ? lp.foyerBox.doorX - 550 : W * 0.55));
      // Canopy overhang
      s += box(dX - 360, D, z0 + 2250, dX + 1460, D + 920, z0 + 2400, '#475569', '#334155', '#1e293b', 'rgba(15,23,42,0.3)', 0.7);
      // Timber front door
      s += wallRectY(dX, dX + 1100, D + 14, z0 + 180, z0 + 2180, '#7c4d2c', '#3e2718', 1.1);
      // Warm porch light glow
      if(mood !== 'day'){
        const pl = P3(dX + 550, D + 120, z0 + 2200);
        s += `<circle cx="${pl[0]}" cy="${pl[1]}" r="18" fill="#fef08a" opacity="0.48"/>`;
      }
    }
    // Large panoramic living window on front
    const w0x0 = W * 0.28, w0x1 = W * 0.50;
    s += wallRectY(w0x0, w0x1, D + 14, z0 + 520, z1 - 460, `url(#${uid}_glass)`, pal.winStroke, 1.2);
    const mw1 = P3((w0x0 + w0x1) * 0.5, D + 18, z0 + 520), mw2 = P3((w0x0 + w0x1) * 0.5, D + 18, z1 - 460);
    s += `<line x1="${mw1[0]}" y1="${mw1[1]}" x2="${mw2[0]}" y2="${mw2[1]}" stroke="${pal.winStroke}" stroke-width="1"/>`;
    // Right bay window
    if(f > 1 || !fs.hasEntrance){
      s += wallRectY(W * 0.62, W * 0.86, D + 14, z0 + 620, z1 - 480, `url(#${uid}_glass)`, pal.winStroke, 1.1);
    } else {
      s += wallRectY(W * 0.78, W * 0.92, D + 14, z0 + 1100, z1 - 560, `url(#${uid}_glass)`, pal.winStroke, 1.0);
    }
    // Side wall windows (east for SE, west for SW)
    const xSide = isSW ? -14 : W + 14;
    s += wallRectX(xSide, D * 0.16, D * 0.40, z0 + 780, z1 - 520, `url(#${uid}_glass)`, pal.winStroke, 1.1);
    s += wallRectX(xSide, D * 0.58, D * 0.82, z0 + 780, z1 - 520, `url(#${uid}_glass)`, pal.winStroke, 1.1);
  }

  // Roof assembly (only in exterior mode)
  if(mode === 'exterior'){
    const rz0 = startZ + F * H;
    const pH = 440, pw = 240;
    // Recessed dark membrane deck
    s += box(pw, pw, rz0 - 40, W - pw, D - pw, rz0 + 40, mood==='night'?'#1e293b':'#64748b', '#475569', '#334155', 'rgba(15,23,42,0.2)', 0.5);
    // Four parapet coping walls
    s += box(-100, -100, rz0, W + 100, pw, rz0 + pH, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.24)', 0.7);
    s += box(-100, D - pw, rz0, W + 100, D + 100, rz0 + pH, '#e2e8f0', pal.wallL, pal.wallR, 'rgba(15,23,42,0.24)', 0.7);
    s += box(-100, pw, rz0, pw, D - pw, rz0 + pH, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.24)', 0.7);
    s += box(W - pw, pw, rz0, W + 100, D - pw, rz0 + pH, '#e2e8f0', pal.wallL, pal.wallR, 'rgba(15,23,42,0.24)', 0.7);
    // Rooftop solar PV array
    for(let k = 0; k < 3; k++){
      const px = W * 0.16 + k * Math.max(1200, W * 0.18);
      s += poly([P3(px, D * 0.22, rz0 + 420), P3(px + 980, D * 0.22, rz0 + 420), P3(px + 980, D * 0.54, rz0 + 120), P3(px, D * 0.54, rz0 + 120)], '#1e3a8a', '#93c5fd', 0.9);
    }
    // Glazed skylight
    s += box(W * 0.62, D * 0.26, rz0 + 40, W * 0.84, D * 0.50, rz0 + 260, `url(#${uid}_glass)`, '#cbd5e1', '#94a3b8', '#334155', 0.9);
    // Rooftop HVAC condenser unit
    s += box(W * 0.72, D * 0.64, rz0 + 40, W * 0.84, D * 0.78, rz0 + 620, '#e2e8f0', '#cbd5e1', '#94a3b8', 'rgba(15,23,42,0.25)', 0.7);
  } else if(mode === 'exploded'){
    const rz0 = startZ + F * (H + explGap);
    s += box(-80, -80, rz0, W + 80, D + 80, rz0 + 260, mood==='night'?'#334155':'#94a3b8', '#cbd5e1', '#64748b', 'rgba(15,23,42,0.25)', 0.8);
    const rpPt = P3(-750, D * 0.5, rz0 + 120);
    s += `<rect x="${rpPt[0]-32}" y="${rpPt[1]-12}" width="64" height="22" rx="6" fill="#0f172a" opacity="0.82"/>`;
    s += `<text x="${rpPt[0]}" y="${rpPt[1]+3}" font-size="11.5" font-weight="700" text-anchor="middle" fill="#fff">ROOF</text>`;
  }

  // Foreground corner tree (off to the side so facade remains unobstructed)
  s += drawTree(isSW ? W + 2100 : -2150, D + 1700, 0, 0.96);

  // Title block (bottom-left)
  const pname = escHtml((($('pname') && $('pname').value) || '').trim() || (en ? 'Architectural Project' : '건축공사'));
  const modeLbl = mode === 'exterior' ? (en ? 'Exterior Aerial' : '외관 조감도') : (mode === 'cutaway' ? (en ? 'Interior Cutaway' : '내부 절개 조감도') : (en ? 'Exploded Axon' : '층별 분해 조감도'));
  const moodLbl = mood === 'day' ? (en ? 'Day' : '주간') : (mood === 'sunset' ? (en ? 'Sunset' : '노을') : (en ? 'Night' : '야간'));
  s += `<g transform="translate(26, ${viewH - 94})">
    <rect width="340" height="68" rx="10" fill="${pal.panel}" opacity="0.88" stroke="${mood==='night'?'#475569':'#cbd5e1'}" stroke-width="1"/>
    <text x="16" y="28" font-size="16" font-weight="800" fill="${pal.ink}">${pname} · ${modeLbl}</text>
    <text x="16" y="49" font-size="11.5" fill="${pal.sub}">${BF>0?`B${BF}/`:''}${F}F · ${(W/1000).toFixed(1)}×${(D/1000).toFixed(1)}m · ${nR}R/${nB}B · ${moodLbl} · ${mode==='cutaway'?'A-051':'A-050'}</text>
  </g>`;

  // Compass rose (top-right)
  s += `<g transform="translate(${viewW - 68}, 64)">
    <circle r="30" fill="${pal.panel}" opacity="0.82" stroke="${mood==='night'?'#475569':'#cbd5e1'}" stroke-width="1"/>
    <polygon points="0,-20 6,4 0,0 -6,4" fill="#dc2626"/>
    <polygon points="0,20 6,4 0,0 -6,4" fill="${pal.sub}"/>
    <text y="-22" font-size="9.5" font-weight="800" text-anchor="middle" fill="${pal.ink}">N</text>
  </g>`;

  // Scale bar (bottom-right)
  const barLenPx = Math.round(4000 * effScale);
  s += `<g transform="translate(${viewW - Math.max(120, barLenPx + 42)}, ${viewH - 52})">
    <rect x="-10" y="-22" width="${barLenPx + 36}" height="38" rx="8" fill="${pal.panel}" opacity="0.80"/>
    <line x1="0" y1="0" x2="${barLenPx}" y2="0" stroke="${pal.ink}" stroke-width="2.5"/>
    <line x1="0" y1="-5" x2="0" y2="5" stroke="${pal.ink}" stroke-width="2"/>
    <line x1="${barLenPx/2}" y1="-4" x2="${barLenPx/2}" y2="4" stroke="${pal.ink}" stroke-width="1.5"/>
    <line x1="${barLenPx}" y1="-5" x2="${barLenPx}" y2="5" stroke="${pal.ink}" stroke-width="2"/>
    <text x="0" y="-8" font-size="9.5" font-weight="600" fill="${pal.sub}">0</text>
    <text x="${barLenPx/2}" y="-8" font-size="9.5" font-weight="600" text-anchor="middle" fill="${pal.sub}">2m</text>
    <text x="${barLenPx}" y="-8" font-size="9.5" font-weight="600" text-anchor="end" fill="${pal.sub}">4m</text>
  </g>`;

  s += `</svg>`;
  _birdEyeCache.set(_beKey, s);
  return s;
}

// ===== 자체 내장 WebGL 3D 건축 뷰어 (오프라인/무의존성, 1인칭 내부 걷기 + 조감 회전) =====
window.__arch3D = (function(){
  const state = {
    inited: false,
    gl: null,
    isFallback2D: false,
    isSoftwareGl: false,
    prog: null,
    locs: {},
    textures: {},
    batches: [],
    glassBatch: null,
    glowBatch: null,
    mode: 'orbit',     // orbit | walk
    mood: 'day',       // day | sunset | night
    showRoof: true,
    activeFloor: 'all', // 'all' | 'B1' | '1F' | ...
    cutRatio: 1.0,
    explode: 0.0,
    dockCollapsed: false,
    dirtyGeom: true,
    // Camera orbit
    orbYaw: 0.68, orbPitch: 0.50, orbDist: 22,
    orbYawT: 0.68, orbPitchT: 0.50, orbDistT: 22,
    orbTarget: [0, 1.8, 0], orbTargetT: [0, 1.8, 0],
    // Camera walk (1st-person eye level)
    wx: 0, wy: 1.62, wz: 5.5,
    wYaw: 0, wPitch: -0.04,
    wxT: 0, wyT: 1.62, wzT: 5.5,
    wYawT: 0, wPitchT: -0.04,
    // Input state
    keys: {},
    drag: null,
    pinchDist: 0,
    frameId: 0,
    renderBusy: false,
    renderDirty: false,
    lastTs: 0,
    // Current building data
    data: null,
    waypoints: [],
    totalMaxY: 6.0,
  };

  const MOODS = {
    day:    { bg:[0.82,0.90,0.98], fog:[0.84,0.91,0.98], key:[1.00,0.97,0.91], sky:[0.62,0.75,0.92], gnd:[0.38,0.36,0.31], lDir:[0.58,0.72,0.42], glow:0.0 },
    sunset: { bg:[0.87,0.60,0.46], fog:[0.88,0.64,0.50], key:[1.00,0.72,0.46], sky:[0.56,0.44,0.60], gnd:[0.32,0.24,0.20], lDir:[-0.68,0.34,0.65], glow:0.85 },
    night:  { bg:[0.07,0.10,0.17], fog:[0.08,0.12,0.20], key:[0.42,0.52,0.78], sky:[0.16,0.22,0.36], gnd:[0.08,0.09,0.12], lDir:[0.35,0.78,0.52], glow:1.0 }
  };

  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;
    attribute vec3 aCol;
    uniform mat4 uMVP;
    varying vec3 vNorm;
    varying vec2 vUv;
    varying vec3 vCol;
    varying vec3 vWorld;
    void main(){
      vWorld = aPos;
      vNorm = aNorm;
      vUv = aUv;
      vCol = aCol;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }`;
  const FS_SRC = `
    precision mediump float;
    varying vec3 vNorm;
    varying vec2 vUv;
    varying vec3 vCol;
    varying vec3 vWorld;
    uniform sampler2D uTex;
    uniform float uUseTex;
    uniform vec3 uLightDir;
    uniform vec3 uKeyColor;
    uniform vec3 uSkyColor;
    uniform vec3 uGroundColor;
    uniform vec3 uFogColor;
    uniform vec3 uCamPos;
    uniform float uAlpha;
    uniform float uEmissive;
    uniform float uCutY;
    uniform float uClipOn;
    void main(){
      if(uClipOn > 0.5 && vWorld.y > uCutY) discard;
      vec3 base = vCol;
      if(uUseTex > 0.5){
        base *= texture2D(uTex, vUv).rgb;
      }
      vec3 n = normalize(vNorm);
      float ndl = max(dot(n, normalize(uLightDir)), 0.0);
      float hemi = n.y * 0.5 + 0.5;
      vec3 ambient = mix(uGroundColor, uSkyColor, hemi);
      vec3 lit = base * (ambient * 0.72 + uKeyColor * ndl * 0.88);
      if(uEmissive > 0.01){
        lit = mix(lit, base * 1.45 + vec3(0.32,0.22,0.06), uEmissive);
      }
      float dist = length(vWorld - uCamPos);
      float fogF = clamp((dist - 18.0) / 52.0, 0.0, 0.78);
      vec3 col = mix(lit, uFogColor, fogF);
      // ACES-inspired gentle highlight rolloff
      col = col / (col + vec3(0.55)) * 1.42;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), uAlpha);
    }`;

  // Simple column-major mat4 helpers
  function m4Persp(fov, aspect, near, far){
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
  }
  function m4LookAt(eye, tgt, up){
    let zx = eye[0]-tgt[0], zy = eye[1]-tgt[1], zz = eye[2]-tgt[2];
    let l = Math.hypot(zx,zy,zz)||1; zx/=l; zy/=l; zz/=l;
    let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
    l = Math.hypot(xx,xy,xz)||1; xx/=l; xy/=l; xz/=l;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    return new Float32Array([
      xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
      -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1
    ]);
  }
  function m4Mul(a, b){
    const o = new Float32Array(16);
    for(let c=0;c<4;c++) for(let r=0;r<4;r++){
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    }
    return o;
  }

  // Procedural Canvas textures (zero external files!)
  function makeTex(gl, drawFn){
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext('2d');
    drawFn(ctx, 256);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }
  function initTextures(gl){
    state.textures.oak = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#c89b6d'; ctx.fillRect(0,0,S,S);
      for(let row=0; row<8; row++){
        const y = row*(S/8);
        ctx.fillStyle = row%2===0 ? '#c99f72' : '#bc8f61';
        ctx.fillRect(0,y,S,S/8);
        for(let i=0;i<18;i++){
          ctx.fillStyle = i%2===0 ? 'rgba(90,52,22,0.06)' : 'rgba(255,240,210,0.05)';
          ctx.fillRect(0, y + Math.random()*(S/8), S, 2);
        }
        ctx.fillStyle = 'rgba(70,42,18,0.28)'; ctx.fillRect(0, y, S, 2);
        const sx = ((row * 97) % S);
        ctx.fillRect(sx, y, 2, S/8);
      }
    });
    state.textures.tile = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#eef2f6'; ctx.fillRect(0,0,S,S);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      for(let i=0;i<=4;i++){ const p=i*(S/4); ctx.beginPath(); ctx.moveTo(p,0); ctx.lineTo(p,S); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,p); ctx.lineTo(S,p); ctx.stroke(); }
    });
    state.textures.bath = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#cfe8f8'; ctx.fillRect(0,0,S,S);
      ctx.strokeStyle = '#94c0dc'; ctx.lineWidth = 3;
      for(let i=0;i<=6;i++){ const p=i*(S/6); ctx.beginPath(); ctx.moveTo(p,0); ctx.lineTo(p,S); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,p); ctx.lineTo(S,p); ctx.stroke(); }
    });
    state.textures.deck = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#b47d4e'; ctx.fillRect(0,0,S,S);
      for(let i=0;i<8;i++){
        const y = i*(S/8);
        ctx.fillStyle = i%2===0 ? '#b98253' : '#a87143'; ctx.fillRect(0,y,S,S/8);
        ctx.fillStyle = 'rgba(46,24,10,0.42)'; ctx.fillRect(0,y,S,3);
      }
    });
    state.textures.grass = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#7ba85e'; ctx.fillRect(0,0,S,S);
      for(let i=0;i<600;i++){
        ctx.fillStyle = i%2===0 ? 'rgba(60,100,40,0.14)' : 'rgba(170,210,120,0.12)';
        ctx.fillRect((i*73)%S, (i*139)%S, 6, 3);
      }
    });
    state.textures.wall = makeTex(gl, (ctx, S) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0,0,S,S);
      for(let i=0;i<400;i++){
        ctx.fillStyle = i%2===0 ? 'rgba(100,116,139,0.035)' : 'rgba(255,255,255,0.05)';
        ctx.fillRect((i*59)%S, (i*113)%S, 4, 4);
      }
    });
  }

  // Geometry builder bucket
  function createBucket(){ return { pos:[], norm:[], uv:[], col:[] }; }
  function pushQuad(b, p0, p1, p2, p3, n, u0, v0, u1, v1, col){
    const verts = [p0,p1,p2, p0,p2,p3];
    const uvs   = [[u0,v0],[u1,v0],[u1,v1], [u0,v0],[u1,v1],[u0,v1]];
    for(let i=0;i<6;i++){
      b.pos.push(verts[i][0], verts[i][1], verts[i][2]);
      b.norm.push(n[0], n[1], n[2]);
      b.uv.push(uvs[i][0], uvs[i][1]);
      b.col.push(col[0], col[1], col[2]);
    }
  }
  function pushBox(b, x0, y0, z0, x1, y1, z1, col, uvS = 0.5){
    if(x1 <= x0 || y1 <= y0 || z1 <= z0) return;
    const dx = (x1-x0)*uvS, dy = (y1-y0)*uvS, dz = (z1-z0)*uvS;
    pushQuad(b, [x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0], [0,1,0], 0,0,dx,dz, col);
    pushQuad(b, [x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1], [0,-1,0], 0,0,dx,dz, col);
    pushQuad(b, [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1], [0,0,1], 0,0,dx,dy, col);
    pushQuad(b, [x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0], [0,0,-1], 0,0,dx,dy, col);
    pushQuad(b, [x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1], [1,0,0], 0,0,dz,dy, col);
    pushQuad(b, [x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0], [-1,0,0], 0,0,dz,dy, col);
  }
  function uploadBucket(gl, texKey, b){
    if(!b.pos.length) return null;
    const mkBuf = arr => { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return buf; };
    return {
      texKey, count: b.pos.length / 3,
      pos: mkBuf(b.pos), norm: mkBuf(b.norm), uv: mkBuf(b.uv), col: mkBuf(b.col)
    };
  }
  function freeBatch(gl, bt){
    if(!bt) return;
    gl.deleteBuffer(bt.pos); gl.deleteBuffer(bt.norm); gl.deleteBuffer(bt.uv); gl.deleteBuffer(bt.col);
  }

  function buildScene(){
    const W = Math.max(1000, numOr('W', 10000));
    const D = Math.max(1000, numOr('D', 7000));
    const H = Math.max(2000, numOr('H', 2700));
    const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
    const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
    const F = Math.max(1, Math.round(numOr('fl', 1)));
    const BF = Math.max(0, Math.round(numOr('bfl', 0)));
    const deck = numOr('deck', 0);
    const Wm = W/1000, Dm = D/1000, Hm = H/1000, deckM = deck/1000;
    const toX = mm => (mm - W * 0.5) / 1000;
    const toZ = mm => (mm - D * 0.5) / 1000;
    state.data = { W, D, H, nR, nB, F, BF, deck, Wm, Dm, Hm, deckM };
    state.waypoints = [];

    const bSolid = createBucket(), bWall = createBucket(), bOak = createBucket();
    const bTile = createBucket(), bBath = createBucket(), bDeck = createBucket();
    const bGrass = createBucket(), bGlass = createBucket(), bGlow = createBucket();

    const explGap = state.explode * Math.max(2.6, Hm * 1.15);
    const fKeys = getFloorKeys(F, BF);
    const showOnly = state.activeFloor;

    // Update floor buttons in dock
    const fr = $('arch3dFloorsRow');
    if(fr){
      const allBtn = `<button type="button" class="arch3d-pill${showOnly==='all'?' on':''}" onclick="window.__arch3D.setFloor('all')">${isEN()?'All Floors':'전체 층'}</button>`;
      fr.innerHTML = allBtn + fKeys.map(k => `<button type="button" class="arch3d-pill${showOnly===k?' on':''}" onclick="window.__arch3D.setFloor('${k}')">${k}</button>`).join('');
    }

    // Site ground, driveway, stepping stones, trees
    pushBox(bGrass, -26, -0.25, -24, 26, 0, 26, [0.95, 0.98, 0.92], 0.35);
    pushBox(bSolid, -Wm*0.5-1.2, -0.06, -Dm*0.5-1.2, Wm*0.5+1.2, 0.02, Dm*0.5+deckM+1.2, [0.80,0.82,0.85], 0.5);
    // Driveway apron
    pushBox(bSolid, Wm*0.5+0.9, 0.01, -Dm*0.5+1.0, Wm*0.5+4.2, 0.04, Dm*0.5+deckM+5.2, [0.74,0.77,0.80], 0.5);
    // Timber front deck
    if(deckM > 0.1){
      pushBox(bDeck, -Wm*0.5, 0.02, Dm*0.5, Wm*0.5, 0.18, Dm*0.5+deckM, [0.96,0.92,0.86], 0.65);
      pushBox(bDeck, -Wm*0.5, 0.02, Dm*0.5+deckM, Wm*0.5, 0.09, Dm*0.5+deckM+0.36, [0.88,0.82,0.74], 0.65);
      // Deck edge posts
      for(let px = -Wm*0.5+0.3; px <= Wm*0.5-0.25; px += Math.max(2.0, Wm/3)){
        pushBox(bSolid, px-0.04, 0.18, Dm*0.5+deckM-0.08, px+0.04, 0.95, Dm*0.5+deckM-0.01, [0.28,0.32,0.38]);
      }
      pushBox(bGlass, -Wm*0.5+0.25, 0.22, Dm*0.5+deckM-0.06, Wm*0.5-0.25, 0.92, Dm*0.5+deckM-0.03, [0.68,0.88,0.98]);
    }
    // Stepping stones
    for(let i=0;i<5;i++){
      const sz = Dm*0.5+deckM+0.9+i*0.95;
      pushBox(bSolid, 0.15, 0.01, sz, 1.15, 0.05, sz+0.55, [0.88,0.89,0.91]);
    }
    // Perimeter hedge along back
    pushBox(bGrass, -Wm*0.5-5.0, 0, -Dm*0.5-4.0, Wm*0.5+5.0, 0.85, -Dm*0.5-3.4, [0.56,0.76,0.48], 0.8);
    // Multi-part stylized trees
    const trees = [[-Wm*0.5-3.2,-Dm*0.5-2.0,1.15],[Wm*0.5+3.4,-Dm*0.5-1.8,1.08],[-Wm*0.5-3.4,Dm*0.5+2.0,0.95],[0.2,-Dm*0.5-2.8,0.88]];
    trees.forEach(([tx,tz,s]) => {
      pushBox(bSolid, tx-0.16*s, 0, tz-0.16*s, tx+0.16*s, 1.7*s, tz+0.16*s, [0.42,0.29,0.19]);
      pushBox(bGrass, tx-1.1*s, 1.5*s, tz-1.0*s, tx+1.1*s, 2.7*s, tz+1.0*s, [0.52,0.74,0.46], 0.9);
      pushBox(bGrass, tx-0.78*s, 2.5*s, tz-0.75*s, tx+0.78*s, 3.4*s, tz+0.75*s, [0.64,0.84,0.52], 0.9);
      pushBox(bGrass, tx-0.42*s, 3.25*s, tz-0.40*s, tx+0.42*s, 3.85*s, tz+0.40*s, [0.74,0.90,0.58], 0.9);
    });

    // External viewpoint
    state.waypoints.push({ id:'ext', label: isEN()?'Exterior':'외부', x: Wm*0.55, y: 1.85, z: Dm*0.5+deckM+6.2, yaw: 0.35, pitch: -0.02, floor:'1F' });

    // Helper for wall segment with optional centered opening (door or window)
    const addWallZ = (x0, x1, z, y0, y1, t, op) => {
      if(!op){ pushBox(bWall, x0, y0, z-t/2, x1, y1, z+t/2, [0.97,0.97,0.98]); return; }
      const [ox0, ox1, oy0, oy1, kind] = op;
      if(ox0 > x0) pushBox(bWall, x0, y0, z-t/2, ox0, y1, z+t/2, [0.97,0.97,0.98]);
      if(ox1 < x1) pushBox(bWall, ox1, y0, z-t/2, x1, y1, z+t/2, [0.97,0.97,0.98]);
      if(oy1 < y1) pushBox(bWall, ox0, oy1, z-t/2, ox1, y1, z+t/2, [0.97,0.97,0.98]);
      if(oy0 > y0) pushBox(bWall, ox0, y0, z-t/2, ox1, oy0, z+t/2, [0.97,0.97,0.98]);
      // Frame / glazing
      if(kind === 'win'){
        pushBox(bSolid, ox0, oy0, z-t/2-0.02, ox1, oy0+0.05, z+t/2+0.02, [0.24,0.28,0.34]);
        pushBox(bGlass, ox0+0.04, oy0+0.05, z-0.02, ox1-0.04, oy1-0.04, z+0.02, [0.64,0.85,0.98]);
        pushBox(bSolid, (ox0+ox1)/2-0.025, oy0+0.04, z-0.03, (ox0+ox1)/2+0.025, oy1-0.04, z+0.03, [0.25,0.29,0.35]);
        pushBox(bGlow, ox0+0.08, oy0+0.10, z-0.01, ox1-0.08, oy1-0.10, z+0.01, [1.0,0.82,0.42]);
      } else if(kind === 'door'){
        // Open timber leaf swung inward for clear walkthrough
        pushBox(bSolid, ox0-0.03, oy0, z-t/2-0.02, ox0+0.03, oy1, z+t/2+0.02, [0.36,0.22,0.12]);
        pushBox(bSolid, ox1-0.03, oy0, z-t/2-0.02, ox1+0.03, oy1, z+t/2+0.02, [0.36,0.22,0.12]);
        pushBox(bDeck, ox0, oy0, z-0.85, ox0+0.06, oy1-0.04, z, [0.62,0.38,0.20]);
      }
    };
    const addWallX = (x, z0, z1, y0, y1, t, op) => {
      if(!op){ pushBox(bWall, x-t/2, y0, z0, x+t/2, y1, z1, [0.95,0.96,0.97]); return; }
      const [oz0, oz1, oy0, oy1, kind] = op;
      if(oz0 > z0) pushBox(bWall, x-t/2, y0, z0, x+t/2, y1, oz0, [0.95,0.96,0.97]);
      if(oz1 < z1) pushBox(bWall, x-t/2, y0, oz1, x+t/2, y1, z1, [0.95,0.96,0.97]);
      if(oy1 < y1) pushBox(bWall, x-t/2, oy1, oz0, x+t/2, y1, oz1, [0.95,0.96,0.97]);
      if(oy0 > y0) pushBox(bWall, x-t/2, y0, oz0, x+t/2, oy0, oz1, [0.95,0.96,0.97]);
      if(kind === 'win'){
        pushBox(bGlass, x-0.02, oy0+0.04, oz0+0.04, x+0.02, oy1-0.04, oz1-0.04, [0.64,0.85,0.98]);
        pushBox(bGlow, x-0.01, oy0+0.10, oz0+0.08, x+0.01, oy1-0.10, oz1-0.08, [1.0,0.82,0.42]);
      }
    };

    let maxTopY = 0;
    let addedRoomsFloor = null;
    fKeys.forEach(fk => {
      if(showOnly !== 'all' && showOnly !== fk) return;
      const fs = getFloorSpec(fk, W, D, H, nR, nB, F, BF);
      const isBase = fs.isBase;
      const fIdx = isBase ? -fs.levelNum : (fs.levelNum - 1);
      const yBase = isBase ? (-fs.levelNum * Hm - (fs.levelNum * explGap * 0.5)) : (fIdx * (Hm + explGap) + 0.18);
      const yF = yBase + 0.16;
      const yTop = yBase + Hm;
      maxTopY = Math.max(maxTopY, yTop);

      // Floor slab
      pushBox(bSolid, -Wm*0.5-0.06, yBase, -Dm*0.5-0.06, Wm*0.5+0.06, yF, Dm*0.5+0.06, [0.85,0.87,0.90], 0.4);

      if(isBase){
        pushBox(bWall, -Wm*0.5, yF, -Dm*0.5, Wm*0.5, yTop, -Dm*0.5+0.20, [0.76,0.78,0.82]);
        pushBox(bWall, -Wm*0.5, yF, -Dm*0.5, -Wm*0.5+0.20, yTop, Dm*0.5, [0.76,0.78,0.82]);
        pushBox(bWall, Wm*0.5-0.20, yF, -Dm*0.5, Wm*0.5, yTop, Dm*0.5, [0.76,0.78,0.82]);
        state.waypoints.push({ id:`wp_${fk}`, label: fk, x:0, y:yF+1.62, z:Dm*0.2, yaw:0, pitch:0, floor:fk });
        return;
      }

      const lp = planLayout(W, D, fs.nR, fs.nB, fs);
      // Textured floor zones synced 100% with planLayout
      const layFloor = (b, bucket, col) => {
        if(!b || b.w <= 0 || b.h <= 0) return;
        pushBox(bucket, toX(b.x), yF, toZ(b.y), toX(b.x+b.w), yF+0.03, toZ(b.y+b.h), col, 0.7);
      };
      layFloor(lp.livingBox, bOak, [1,0.96,0.90]);
      if(lp.livingBox && lp.livingBox.upperW && lp.livingBox.upperH){
        layFloor({x:lp.livingBox.upperX,y:lp.livingBox.y-lp.livingBox.upperH,w:lp.livingBox.upperW,h:lp.livingBox.upperH}, bOak, [1,0.96,0.90]);
      }
      layFloor(lp.kitchenBox, bTile, [0.98,0.98,0.99]);
      layFloor(lp.foyerBox, bTile, [0.85,0.87,0.90]);
      layFloor(lp.powderHallBox, bOak, [1,0.96,0.90]);
      (lp.suites||[]).forEach(st => { layFloor(st.sleepBox, bOak, [1,0.95,0.88]); layFloor(st.vestBox, bOak, [0.98,0.94,0.88]); layFloor(st.closetBox, bOak, [0.92,0.87,0.80]); });
      (lp.baths||[]).forEach(b => layFloor(b, bBath, [0.94,0.98,1.0]));
      layFloor(lp.stairCore, bTile, [0.84,0.86,0.89]);
      if(lp.terraceBox && lp.terraceBox.w > 0) layFloor(lp.terraceBox, bDeck, [0.95,0.90,0.84]);

      // Exterior walls with punched real openings
      const dXmm = lp.foyerBox && lp.foyerBox.doorX ? lp.foyerBox.doorX : W * 0.58;
      const eDoor = fs.hasEntrance ? [toX(dXmm-550), toX(dXmm+550), yF, yF+2.10, 'door'] : null;
      // Front (South) wall
      if(eDoor){
        const wx0 = -Wm*0.24, wx1 = Math.min(eDoor[0]-0.28, Wm*0.02);
        if(wx1 - wx0 > 1.0){
          addWallZ(-Wm*0.5, (wx1+eDoor[0])/2, Dm*0.5, yF, yTop, 0.20, [wx0, wx1, yF+0.55, yTop-0.38, 'win']);
          addWallZ((wx1+eDoor[0])/2, Wm*0.5, Dm*0.5, yF, yTop, 0.20, eDoor);
        } else {
          addWallZ(-Wm*0.5, Wm*0.5, Dm*0.5, yF, yTop, 0.20, eDoor);
        }
        // Entrance canopy overhang
        pushBox(bSolid, eDoor[0]-0.4, yF+2.25, Dm*0.5, eDoor[1]+0.4, yF+2.40, Dm*0.5+0.95, [0.22,0.26,0.32]);
      } else {
        addWallZ(-Wm*0.5, Wm*0.5, Dm*0.5, yF, yTop, 0.20, [-Wm*0.24, Wm*0.24, yF+0.55, yTop-0.38, 'win']);
      }
      // Back (North) wall
      addWallZ(-Wm*0.5, Wm*0.5, -Dm*0.5, yF, yTop, 0.20, [-Wm*0.18, Wm*0.18, yF+0.95, yTop-0.42, 'win']);
      // Left (West) wall
      addWallX(-Wm*0.5, -Dm*0.5, Dm*0.5, yF, yTop, 0.20, [-Dm*0.24, Dm*0.20, yF+0.82, yTop-0.42, 'win']);
      // Right (East) wall
      addWallX(Wm*0.5, -Dm*0.5, Dm*0.5, yF, yTop, 0.20, [-Dm*0.24, Dm*0.20, yF+0.82, yTop-0.42, 'win']);

      // Vertical wood louver feature accent next to south front corner
      for(let i=0;i<6;i++){
        const lx = -Wm*0.44 + i*0.18;
        pushBox(bDeck, lx, yF, Dm*0.5+0.09, lx+0.07, yTop-0.12, Dm*0.5+0.18, [0.58,0.36,0.20]);
      }

      // Interior partition walls + doorways + multi-part furniture
      (lp.suites||[]).forEach(st => {
        const isL = st.wing === 'left';
        const wx = toX(isL ? st.x1 : st.x0);
        const z0 = toZ(st.y0), z1 = toZ(st.y1);
        const dMid = toZ(st.vestBox ? (st.vestBox.y + st.vestBox.h*0.5) : (st.y0 + st.h*0.5));
        addWallX(wx, z0, z1, yF, yTop, 0.12, [Math.max(z0+0.15, dMid-0.44), Math.min(z1-0.15, dMid+0.44), yF, yF+2.08, 'open']);
        if(st.bath){
          const b = st.bath;
          addWallZ(toX(b.x), toX(b.x+b.w), toZ(b.y), yF, yTop, 0.10, null);
          addWallZ(toX(b.x), toX(b.x+b.w), toZ(b.y+b.h), yF, yTop, 0.10, null);
          // Bath fixtures: shower glass, tray, toilet, vanity + mirror
          const shX = b.outerWall==='left' ? toX(b.x+80) : toX(b.x+b.w-Math.min(820,b.w*0.38));
          const shW = Math.min(0.82, b.w*0.35/1000);
          pushBox(bSolid, shX, yF+0.03, toZ(b.y+80), shX+shW, yF+0.08, toZ(b.y+b.h-80), [0.90,0.95,0.99]);
          pushBox(bGlass, b.outerWall==='left'?shX+shW:shX, yF+0.08, toZ(b.y+100), (b.outerWall==='left'?shX+shW:shX)+0.02, yF+1.95, toZ(b.y+b.h-100), [0.68,0.88,0.98]);
          const wcX = toX(b.x + b.w*0.52), wcZ = toZ(b.y + b.h*0.5);
          pushBox(bSolid, wcX-0.18, yF+0.03, wcZ-0.24, wcX+0.18, yF+0.42, wcZ+0.18, [0.98,0.98,0.99]);
          pushBox(bSolid, wcX-0.18, yF+0.42, wcZ-0.24, wcX+0.18, yF+0.78, wcZ-0.06, [0.96,0.96,0.98]);
          const vx = b.outerWall==='left' ? toX(b.x+b.w-420) : toX(b.x+100);
          pushBox(bSolid, vx, yF+0.03, toZ(b.y+120), vx+0.34, yF+0.82, toZ(b.y+520), [0.95,0.95,0.97]);
          pushBox(bGlass, vx+0.02, yF+1.05, toZ(b.y+140), vx+0.04, yF+1.75, toZ(b.y+500), [0.80,0.92,0.99]);
        }
        // Bed + headboard + duvet + pillows + nightstand
        if(st.sleepBox && st.sleepBox.w > 1200 && st.sleepBox.h > 1200){
          const sb = st.sleepBox;
          const bw = Math.min(1.60, (sb.w-600)/1000), bh = Math.min(1.98, (sb.h-500)/1000);
          const bx = toX(sb.x + sb.w*0.5), bz = toZ(sb.y + sb.h*0.5);
          pushBox(bDeck, bx-bw/2, yF+0.03, bz-bh/2, bx+bw/2, yF+0.26, bz+bh/2, [0.55,0.36,0.22]);
          pushBox(bDeck, bx-bw/2, yF+0.26, bz-bh/2, bx+bw/2, yF+1.02, bz-bh/2+0.10, [0.46,0.29,0.18]);
          pushBox(bSolid, bx-bw/2+0.04, yF+0.26, bz-bh/2+0.10, bx+bw/2-0.04, yF+0.48, bz+bh/2-0.04, [0.97,0.97,0.98]);
          pushBox(bSolid, bx-bw/2+0.03, yF+0.48, bz-bh/2+bh*0.30, bx+bw/2-0.03, yF+0.55, bz+bh/2-0.02, st.isMaster?[0.24,0.38,0.58]:[0.36,0.56,0.72]);
          pushBox(bSolid, bx-bw*0.42, yF+0.48, bz-bh/2+0.16, bx-0.05, yF+0.60, bz-bh/2+0.48, [0.99,0.99,1.0]);
          pushBox(bSolid, bx+0.05, yF+0.48, bz-bh/2+0.16, bx+bw*0.42, yF+0.60, bz-bh/2+0.48, [0.99,0.99,1.0]);
          // Nightstand + warm glowing lamp
          pushBox(bDeck, bx+bw/2+0.08, yF+0.03, bz-bh/2+0.1, bx+bw/2+0.48, yF+0.52, bz-bh/2+0.5, [0.58,0.38,0.24]);
          pushBox(bGlow, bx+bw/2+0.20, yF+0.52, bz-bh/2+0.22, bx+bw/2+0.36, yF+0.78, bz-bh/2+0.38, [1.0,0.88,0.58]);
        }
      });

      // Living room furniture (sectional sofa, rug, coffee table, TV console + flatscreen)
      if(lp.livingBox && lp.livingBox.w > 1800 && lp.livingBox.h > 1500){
        const lv = lp.livingBox;
        const lcx = toX(lv.x + lv.w*0.5), lcz = toZ(lv.y + lv.h*0.5);
        const sw = Math.min(2.4, lv.w*0.62/1000);
        pushBox(bSolid, lcx-sw*0.62, yF+0.03, lcz-0.95, lcx+sw*0.62, yF+0.045, lcz+1.15, [0.85,0.82,0.77]); // rug
        pushBox(bSolid, lcx-sw/2, yF+0.05, lcz-0.45, lcx+sw/2, yF+0.46, lcz+0.38, [0.34,0.40,0.48]); // sofa seat
        pushBox(bSolid, lcx-sw/2, yF+0.46, lcz-0.45, lcx+sw/2, yF+0.88, lcz-0.23, [0.40,0.47,0.56]); // backrest
        pushBox(bSolid, lcx-sw/2-0.14, yF+0.05, lcz-0.45, lcx-sw/2, yF+0.68, lcz+0.38, [0.30,0.36,0.44]);
        pushBox(bSolid, lcx+sw/2, yF+0.05, lcz-0.45, lcx+sw/2+0.14, yF+0.68, lcz+0.38, [0.30,0.36,0.44]);
        pushBox(bDeck, lcx-0.58, yF+0.05, lcz+0.60, lcx+0.58, yF+0.42, lcz+1.08, [0.58,0.39,0.24]); // coffee table
        // TV console facing sofa
        const tvZ = toZ(lv.y + lv.h - 260);
        pushBox(bDeck, lcx-0.95, yF+0.03, tvZ-0.22, lcx+0.95, yF+0.48, tvZ+0.12, [0.38,0.27,0.20]);
        pushBox(bSolid, lcx-0.75, yF+0.70, tvZ-0.06, lcx+0.75, yF+1.55, tvZ+0.01, [0.09,0.11,0.14]);
        // Warm ceiling pendant light
        pushBox(bGlow, lcx-0.16, yTop-0.38, lcz-0.16, lcx+0.16, yTop-0.22, lcz+0.16, [1.0,0.92,0.72]);
      }

      // Kitchen cabinetry, quartz countertop, island, fridge
      if(lp.kitchenBox && lp.kitchenBox.w > 1200 && lp.kitchenBox.h > 1000){
        const kb = lp.kitchenBox;
        const kx0 = toX(kb.x+140), kx1 = toX(kb.x+kb.w-140), kz0 = toZ(kb.y+210);
        pushBox(bSolid, kx0, yF+0.03, kz0, kx1, yF+0.86, kz0+0.62, [0.95,0.96,0.97]);
        pushBox(bSolid, kx0, yF+0.86, kz0, kx1, yF+0.91, kz0+0.64, [0.22,0.25,0.30]);
        pushBox(bSolid, kx0, yF+1.45, kz0, kx1, yF+2.10, kz0+0.36, [0.91,0.92,0.94]);
        if(kx1 - kx0 > 2.2) pushBox(bSolid, kx1-0.72, yF+0.03, kz0, kx1, yF+1.90, kz0+0.70, [0.68,0.72,0.76]); // fridge
        if(kb.h > 2000){
          const iz = kz0 + 1.48;
          pushBox(bSolid, kx0+0.35, yF+0.03, iz, kx1-0.35, yF+0.88, iz+0.72, [0.92,0.93,0.95]);
          pushBox(bSolid, kx0+0.32, yF+0.88, iz-0.04, kx1-0.32, yF+0.93, iz+0.76, [0.24,0.27,0.32]);
        }
      }

      // Staircase 3D steps + handrail
      if(lp.stairCore){
        const st = lp.stairCore;
        const sx0 = toX(st.x+120), sx1 = toX(st.x+st.w-120), sz0 = toZ(st.y+120), sz1 = toZ(st.y+st.h-120);
        const steps = 9;
        for(let i=0;i<steps;i++){
          const f0 = i/steps, f1 = (i+1)/steps;
          pushBox(bDeck, sx0, yF + f0*Hm*0.72, sz0 + f0*(sz1-sz0), sx1, yF + f1*Hm*0.72, sz0 + f1*(sz1-sz0), [0.76,0.58,0.40]);
        }
        pushBox(bSolid, sx1-0.04, yF+0.15, sz0, sx1, yF+1.02, sz0+0.04, [0.22,0.26,0.32]);
        pushBox(bSolid, sx1-0.04, yF+0.85, sz1-0.04, sx1, yF+1.72, sz1, [0.22,0.26,0.32]);
      }

      // Room teleport waypoints (from 1F or selected single floor)
      if(!addedRoomsFloor && (showOnly === fk || (showOnly === 'all' && fk === '1F'))){
        addedRoomsFloor = fk;
        if(lp.foyerBox && lp.foyerBox.w > 0){
          state.waypoints.push({ id:'foyer', label: isEN()?'Foyer':'현관', x:toX(lp.foyerBox.x+lp.foyerBox.w*0.5), y:yF+1.62, z:toZ(lp.foyerBox.y+lp.foyerBox.h*0.5), yaw:0, pitch:0, floor:fk });
        }
        if(lp.livingBox){
          state.waypoints.push({ id:'living', label: isEN()?'Living':'거실', x:toX(lp.livingBox.x+lp.livingBox.w*0.5), y:yF+1.62, z:toZ(lp.livingBox.y+lp.livingBox.h*0.78), yaw:0, pitch:-0.05, floor:fk });
        }
        if(lp.kitchenBox){
          state.waypoints.push({ id:'kitchen', label: isEN()?'Kitchen':'주방', x:toX(lp.kitchenBox.x+lp.kitchenBox.w*0.5), y:yF+1.62, z:toZ(lp.kitchenBox.y+lp.kitchenBox.h*0.65), yaw:0, pitch:-0.06, floor:fk });
        }
        (lp.suites||[]).forEach((st, i) => {
          if(st.sleepBox){
            state.waypoints.push({ id:`r${i}`, label: st.isMaster ? (isEN()?'Master':'안방') : (isEN()?`Room ${st.idx+1}`:`침실${st.idx+1}`), x:toX(st.sleepBox.x+st.sleepBox.w*0.5), y:yF+1.62, z:toZ(st.sleepBox.y+st.sleepBox.h*0.75), yaw:0, pitch:-0.06, floor:fk });
          }
        });
        if(lp.baths && lp.baths[0]){
          const b = lp.baths[0];
          state.waypoints.push({ id:'bath', label: isEN()?'Bath':'욕실', x:toX(b.x+b.w*0.5), y:yF+1.62, z:toZ(b.y+b.h*0.72), yaw:0, pitch:-0.08, floor:fk });
        }
        if(lp.stairCore){
          const st = lp.stairCore;
          state.waypoints.push({ id:'stair', label: isEN()?'Stair':'계단', x:toX(st.x+st.w*0.5), y:yF+1.62, z:toZ(st.y+st.h*0.85), yaw:0, pitch:0.10, floor:fk });
        }
      }
    });

    // Roof assembly (if enabled and viewing all floors or top floor)
    if(state.showRoof && (showOnly === 'all' || showOnly === `${F}F`)){
      const ry = maxTopY;
      pushBox(bSolid, -Wm*0.5-0.10, ry, -Dm*0.5-0.10, Wm*0.5+0.10, ry+0.18, Dm*0.5+0.10, [0.58,0.62,0.68]);
      // Parapet rim
      pushBox(bSolid, -Wm*0.5-0.10, ry+0.18, -Dm*0.5-0.10, Wm*0.5+0.10, ry+0.55, -Dm*0.5+0.12, [0.88,0.90,0.92]);
      pushBox(bSolid, -Wm*0.5-0.10, ry+0.18, Dm*0.5-0.12, Wm*0.5+0.10, ry+0.55, Dm*0.5+0.10, [0.88,0.90,0.92]);
      pushBox(bSolid, -Wm*0.5-0.10, ry+0.18, -Dm*0.5+0.12, -Wm*0.5+0.12, ry+0.55, Dm*0.5-0.12, [0.88,0.90,0.92]);
      pushBox(bSolid, Wm*0.5-0.12, ry+0.18, -Dm*0.5+0.12, Wm*0.5+0.10, ry+0.55, Dm*0.5-0.12, [0.88,0.90,0.92]);
      // Solar panels & skylight
      for(let k=0;k<3;k++){
        const px = -Wm*0.32 + k*1.55;
        pushBox(bSolid, px, ry+0.20, -Dm*0.24, px+1.15, ry+0.34, Dm*0.14, [0.14,0.25,0.52]);
      }
      pushBox(bGlass, Wm*0.12, ry+0.18, -Dm*0.22, Wm*0.36, ry+0.36, Dm*0.08, [0.68,0.88,0.98]);
      pushBox(bSolid, Wm*0.22, ry+0.18, Dm*0.14, Wm*0.38, ry+0.78, Dm*0.30, [0.84,0.86,0.89]);
      state.waypoints.push({ id:'roof', label: isEN()?'Roof':'옥상', x:0, y:ry+1.75, z:Dm*0.30, yaw:0, pitch:-0.12, floor:`${F}F` });
    }
    state.totalMaxY = Math.max(3.2, maxTopY + 0.8);
    state.orbTargetT = [0, Math.min(state.totalMaxY * 0.44, 3.6), 0];

    // Update room teleport chips in dock
    const rr = $('arch3dRoomsRow');
    if(rr){
      rr.innerHTML = state.waypoints.map(w => `<button type="button" class="arch3d-pill" onclick="window.__arch3D.goWaypoint('${w.id}')">${w.label}</button>`).join('');
    }

    // Upload GPU buffers
    const gl = state.gl;
    if(gl){
      state.batches.forEach(bt => freeBatch(gl, bt));
      if(state.glassBatch) freeBatch(gl, state.glassBatch);
      if(state.glowBatch) freeBatch(gl, state.glowBatch);
      state.batches = [
        uploadBucket(gl, null, bSolid),
        uploadBucket(gl, 'wall', bWall),
        uploadBucket(gl, 'oak', bOak),
        uploadBucket(gl, 'tile', bTile),
        uploadBucket(gl, 'bath', bBath),
        uploadBucket(gl, 'deck', bDeck),
        uploadBucket(gl, 'grass', bGrass)
      ].filter(Boolean);
      state.glassBatch = uploadBucket(gl, null, bGlass);
      state.glowBatch = uploadBucket(gl, null, bGlow);
    }
    state.dirtyGeom = false;
    drawMinimap();
  }

  function drawMinimap(){
    const cv = $('arch3dMinimap');
    if(!cv || !state.data) return;
    const ctx = cv.getContext('2d');
    const { W, D, H, nR, nB, F, BF } = state.data;
    const fk = state.activeFloor === 'all' ? '1F' : state.activeFloor;
    const lbl = $('arch3dMinimapLbl'); if(lbl) lbl.textContent = fk;
    const cw = cv.width, ch = cv.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0,0,cw,ch);
    const pad = 8;
    const sc = Math.min((cw-pad*2)/W, (ch-pad*2)/D);
    const ox = (cw - W*sc)/2, oy = (ch - D*sc)/2;
    const fs = getFloorSpec(fk, W, D, H, nR, nB, F, BF);
    if(!fs.isBase){
      const lp = planLayout(W, D, fs.nR, fs.nB, fs);
      const r = (b, col) => { if(!b || b.w<=0) return; ctx.fillStyle=col; ctx.fillRect(ox+b.x*sc, oy+b.y*sc, b.w*sc, b.h*sc); ctx.strokeStyle='#64748b'; ctx.lineWidth=0.7; ctx.strokeRect(ox+b.x*sc, oy+b.y*sc, b.w*sc, b.h*sc); };
      r(lp.livingBox, '#fef3c7');
      r(lp.kitchenBox, '#e2e8f0');
      r(lp.foyerBox, '#cbd5e1');
      (lp.suites||[]).forEach(st => r(st.sleepBox, '#fde68a'));
      (lp.baths||[]).forEach(b => r(b, '#bae6fd'));
      r(lp.stairCore, '#cbd5e1');
    } else {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(ox, oy, W*sc, D*sc);
    }
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.strokeRect(ox, oy, W*sc, D*sc);

    // Draw camera position & direction cone
    const px = ox + (state.mode==='walk' ? state.wx : Math.sin(state.orbYaw)*state.orbDist*0.35 + W/2000)*1000*sc + (state.mode==='walk' ? W*sc*0.5 : 0);
    const py = oy + (state.mode==='walk' ? state.wz : Math.cos(state.orbYaw)*state.orbDist*0.35 + D/2000)*1000*sc + (state.mode==='walk' ? D*sc*0.5 : 0);
    const cx = Math.max(4, Math.min(cw-4, state.mode==='walk' ? ox + (state.wx + W/2000)*1000*sc : cw*0.5));
    const cy = Math.max(4, Math.min(ch-4, state.mode==='walk' ? oy + (state.wz + D/2000)*1000*sc : ch*0.5));
    if(state.mode === 'walk'){
      const yaw = state.wYaw;
      ctx.fillStyle = 'rgba(37,99,235,0.28)';
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 18, -yaw - Math.PI/2 - 0.45, -yaw - Math.PI/2 + 0.45);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.arc(cx, cy, 3.8, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  function initGL(){
    const cv = $('arch3dCanvas');
    if(!cv) return false;
    try {
      const gl = cv.getContext('webgl', { antialias:true, preserveDrawingBuffer:true, powerPreference:'high-performance' })
              || cv.getContext('experimental-webgl', { antialias:true, preserveDrawingBuffer:true });
      if(!gl) throw new Error('No WebGL');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      state.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      const mkSh = (t, src) => {
        const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh);
        if(!gl.getShaderParameter(sh, gl.COMPILE_STATUS)){ const log = gl.getShaderInfoLog(sh); gl.deleteShader(sh); throw new Error(log); }
        return sh;
      };
      const vs = mkSh(gl.VERTEX_SHADER, VS_SRC);
      const fs = mkSh(gl.FRAGMENT_SHADER, FS_SRC);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ const log = gl.getProgramInfoLog(prog); gl.deleteProgram(prog); throw new Error(log); }
      gl.useProgram(prog);

      state.gl = gl; state.prog = prog;
      ['aPos','aNorm','aUv','aCol'].forEach(n => state.locs[n] = gl.getAttribLocation(prog, n));
      ['uMVP','uTex','uUseTex','uLightDir','uKeyColor','uSkyColor','uGroundColor','uFogColor','uCamPos','uAlpha','uEmissive','uCutY','uClipOn'].forEach(n => state.locs[n] = gl.getUniformLocation(prog, n));
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      initTextures(gl);
      if(!cv._archGlLossBound){
        cv._archGlLossBound = true;
        cv.addEventListener('webglcontextlost', e => {
          e.preventDefault();
          if(state.frameId){ cancelAnimationFrame(state.frameId); state.frameId = 0; }
        });
        cv.addEventListener('webglcontextrestored', () => {
          state.batches = []; state.glassBatch = null; state.glowBatch = null; state.textures = {};
          state.dirtyGeom = true;
          if(initGL()) requestRender();
        });
      }
      return true;
    } catch (e) {
      console.warn('WebGL fallback:', e);
      state.isFallback2D = true;
      return false;
    }
  }

  function resize(){
    const cv = $('arch3dCanvas');
    if(!cv) return;
    const rect = cv.getBoundingClientRect();
    if(rect.width < 10 || rect.height < 10) return;
    const dpr = state.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    if(state.gl) state.gl.viewport(0, 0, w, h);
  }

  function drawBatch(gl, bt, alpha, emissive){
    if(!bt) return;
    const L = state.locs;
    gl.bindBuffer(gl.ARRAY_BUFFER, bt.pos);  gl.enableVertexAttribArray(L.aPos);  gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bt.norm); gl.enableVertexAttribArray(L.aNorm); gl.vertexAttribPointer(L.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bt.uv);   gl.enableVertexAttribArray(L.aUv);   gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bt.col);  gl.enableVertexAttribArray(L.aCol);  gl.vertexAttribPointer(L.aCol, 3, gl.FLOAT, false, 0, 0);
    if(bt.texKey && state.textures[bt.texKey]){
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, state.textures[bt.texKey]);
      gl.uniform1i(L.uTex, 0); gl.uniform1f(L.uUseTex, 1.0);
    } else {
      gl.uniform1f(L.uUseTex, 0.0);
    }
    gl.uniform1f(L.uAlpha, alpha);
    gl.uniform1f(L.uEmissive, emissive);
    gl.drawArrays(gl.TRIANGLES, 0, bt.count);
  }

  function renderFrame(){
    const cv = $('arch3dCanvas');
    if(!cv) return;
    resize();
    if(state.dirtyGeom) buildScene();
    if(state.isFallback2D){
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#e8f1fb'; ctx.fillRect(0,0,cv.width,cv.height);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(isEN()?'WebGL unavailable — use the 2D Aerial View above':'현재 브라우저에서 3D(WebGL)를 지원하지 않습니다. 상단 2D 조감도를 이용해 주세요.', cv.width/2, cv.height/2);
      return;
    }
    const gl = state.gl;
    if(!gl || cv.width < 4 || cv.height < 4) return;
    const M = MOODS[state.mood] || MOODS.day;
    gl.clearColor(M.bg[0], M.bg[1], M.bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    let eye, tgt;
    if(state.mode === 'walk'){
      eye = [state.wx, state.wy, state.wz];
      tgt = [state.wx + Math.sin(state.wYaw)*Math.cos(state.wPitch), state.wy + Math.sin(state.wPitch), state.wz - Math.cos(state.wYaw)*Math.cos(state.wPitch)];
    } else {
      const cp = Math.cos(state.orbPitch);
      tgt = state.orbTarget;
      eye = [tgt[0] + Math.sin(state.orbYaw)*cp*state.orbDist, tgt[1] + Math.sin(state.orbPitch)*state.orbDist, tgt[2] + Math.cos(state.orbYaw)*cp*state.orbDist];
    }
    const proj = m4Persp(state.mode==='walk' ? 1.06 : 0.78, cv.width/cv.height, 0.15, 140);
    const view = m4LookAt(eye, tgt, [0,1,0]);
    const mvp = m4Mul(proj, view);
    const L = state.locs;
    gl.useProgram(state.prog);
    gl.uniformMatrix4fv(L.uMVP, false, mvp);
    gl.uniform3fv(L.uLightDir, M.lDir);
    gl.uniform3fv(L.uKeyColor, M.key);
    gl.uniform3fv(L.uSkyColor, M.sky);
    gl.uniform3fv(L.uGroundColor, M.gnd);
    gl.uniform3fv(L.uFogColor, M.fog);
    gl.uniform3fv(L.uCamPos, eye);
    const clipOn = state.cutRatio < 0.99 ? 1.0 : 0.0;
    gl.uniform1f(L.uClipOn, clipOn);
    gl.uniform1f(L.uCutY, state.totalMaxY * state.cutRatio);

    gl.depthMask(true);
    state.batches.forEach(bt => drawBatch(gl, bt, 1.0, 0.0));
    if(state.glowBatch && M.glow > 0.02){
      drawBatch(gl, state.glowBatch, 1.0, M.glow);
    }
    gl.depthMask(false);
    if(state.glassBatch) drawBatch(gl, state.glassBatch, 0.36, 0.0);
    gl.depthMask(true);
  }

  function step(ts){
    state.frameId = 0;
    const dt = Math.min(0.05, Math.max(0.008, (ts - (state.lastTs || ts)) / 1000));
    state.lastTs = ts;
    let moving = false;

    // Keyboard / touch pad movement in walk mode
    if(state.mode === 'walk'){
      let fwd = 0, str = 0, vert = 0;
      if(state.keys.KeyW || state.keys.ArrowUp || state.keys.wk_f) fwd += 1;
      if(state.keys.KeyS || state.keys.ArrowDown || state.keys.wk_b) fwd -= 1;
      if(state.keys.KeyD || state.keys.ArrowRight || state.keys.wk_r) str += 1;
      if(state.keys.KeyA || state.keys.ArrowLeft || state.keys.wk_l) str -= 1;
      if(state.keys.KeyE || state.keys.wk_e) vert += 1;
      if(state.keys.KeyQ || state.keys.wk_q) vert -= 1;
      if(fwd || str || vert){
        const spd = 4.2 * dt;
        const sinY = Math.sin(state.wYawT), cosY = Math.cos(state.wYawT);
        state.wxT += (sinY * fwd + cosY * str) * spd;
        state.wzT += (-cosY * fwd + sinY * str) * spd;
        state.wyT = Math.max(1.2, Math.min(state.totalMaxY + 2.5, state.wyT + vert * 2.8 * dt));
        moving = true;
      }
      const k = 1 - Math.exp(-11 * dt);
      state.wx += (state.wxT - state.wx) * k;
      state.wy += (state.wyT - state.wy) * k;
      state.wz += (state.wzT - state.wz) * k;
      state.wYaw += (state.wYawT - state.wYaw) * k;
      state.wPitch += (state.wPitchT - state.wPitch) * k;
      if(Math.hypot(state.wxT-state.wx, state.wyT-state.wy, state.wzT-state.wz) > 0.008 || Math.abs(state.wYawT-state.wYaw) > 0.003 || Math.abs(state.wPitchT-state.wPitch) > 0.003) moving = true;
    } else {
      const k = state.isSoftwareGl ? 1 : (1 - Math.exp(-10 * dt));
      state.orbYaw += (state.orbYawT - state.orbYaw) * k;
      state.orbPitch += (state.orbPitchT - state.orbPitch) * k;
      state.orbDist += (state.orbDistT - state.orbDist) * k;
      for(let i=0;i<3;i++) state.orbTarget[i] += (state.orbTargetT[i] - state.orbTarget[i]) * k;
      if(Math.abs(state.orbYawT-state.orbYaw)+Math.abs(state.orbPitchT-state.orbPitch)+Math.abs(state.orbDistT-state.orbDist) > 0.005) moving = true;
    }

    renderFrame();
    if(state.mode === 'walk') drawMinimap();
    if(moving || state.renderDirty){
      state.renderDirty = false;
      if(!state.isSoftwareGl) state.frameId = requestAnimationFrame(step);
      else state.frameId = setTimeout(() => step(performance.now()), 65);
    }
  }

  function requestRender(){
    if(!state.inited) return;
    if(state.frameId){ state.renderDirty = true; return; }
    state.frameId = requestAnimationFrame(step);
  }

  function bindEvents(){
    const cv = $('arch3dCanvas');
    if(!cv) return;
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      state.drag = { id:e.pointerId, x:e.clientX, y:e.clientY, btn:e.button, shift:e.shiftKey };
    });
    cv.addEventListener('pointermove', e => {
      if(!state.drag || state.drag.id !== e.pointerId) return;
      const dx = e.clientX - state.drag.x, dy = e.clientY - state.drag.y;
      state.drag.x = e.clientX; state.drag.y = e.clientY;
      if(state.mode === 'walk'){
        state.wYawT += dx * 0.0055;
        state.wPitchT = Math.max(-0.95, Math.min(0.95, state.wPitchT - dy * 0.0048));
      } else if(state.drag.btn === 2 || state.drag.shift){
        const pan = state.orbDist * 0.0016;
        state.orbTargetT[0] -= Math.cos(state.orbYaw) * dx * pan;
        state.orbTargetT[2] += Math.sin(state.orbYaw) * dx * pan;
        state.orbTargetT[1] = Math.max(0.2, state.orbTargetT[1] + dy * pan);
      } else {
        state.orbYawT -= dx * 0.007;
        state.orbPitchT = Math.max(0.08, Math.min(1.42, state.orbPitchT + dy * 0.006));
      }
      requestRender();
    });
    const endDrag = () => { state.drag = null; };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      if(state.mode === 'walk'){
        const d = e.deltaY > 0 ? -0.9 : 0.9;
        state.wxT += Math.sin(state.wYawT) * d;
        state.wzT -= Math.cos(state.wYawT) * d;
      } else {
        state.orbDistT = Math.max(4.5, Math.min(48, state.orbDistT * (1 + e.deltaY * 0.0011)));
      }
      requestRender();
    }, { passive:false });
    cv.addEventListener('touchstart', e => {
      if(e.touches.length === 2){
        state.pinchDist = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
      }
    }, { passive:true });
    cv.addEventListener('touchmove', e => {
      if(e.touches.length === 2 && state.pinchDist > 0){
        const d = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
        if(state.mode === 'orbit'){
          state.orbDistT = Math.max(4.5, Math.min(48, state.orbDistT * (state.pinchDist / d)));
          requestRender();
        }
        state.pinchDist = d;
      }
    }, { passive:true });

    // Minimap click teleport
    const mm = $('arch3dMinimapWrap');
    if(mm){
      mm.addEventListener('click', e => {
        if(!state.data) return;
        const cvM = $('arch3dMinimap');
        const r = cvM.getBoundingClientRect();
        const { W, D, H } = state.data;
        const pad = 8, sc = Math.min((cvM.width-pad*2)/W, (cvM.height-pad*2)/D);
        const mx = (e.clientX - r.left) * (cvM.width / r.width);
        const my = (e.clientY - r.top) * (cvM.height / r.height);
        const ox = (cvM.width - W*sc)/2, oy = (cvM.height - D*sc)/2;
        const tx = ((mx - ox) / sc - W*0.5) / 1000;
        const tz = ((my - oy) / sc - D*0.5) / 1000;
        const fk = state.activeFloor === 'all' ? '1F' : state.activeFloor;
        const yBase = fk.startsWith('B') ? -parseInt(fk.slice(1)||'1',10)*H/1000 : (parseInt(fk,10)-1)*H/1000 + 0.34;
        state.mode = 'walk';
        updateModeUI();
        state.wxT = Math.max(-W/2000+0.4, Math.min(W/2000-0.4, tx));
        state.wzT = Math.max(-D/2000+0.4, Math.min(D/2000-0.4, tz));
        state.wyT = yBase + 1.62;
        requestRender();
      });
    }

    // Walkpad buttons
    document.querySelectorAll('#arch3dWalkpad button').forEach(btn => {
      const k = 'wk_' + btn.dataset.wk;
      const down = e => { e.preventDefault(); state.keys[k] = true; requestRender(); };
      const up = () => { state.keys[k] = false; };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    window.addEventListener('keydown', e => {
      if(!state.inited || state.mode !== 'walk') return;
      if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
      if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        state.keys[e.code] = true;
        requestRender();
      }
    });
    window.addEventListener('keyup', e => { state.keys[e.code] = false; });
    window.addEventListener('resize', () => { if(state.inited) requestRender(); });
  }

  function updateModeUI(){
    document.querySelectorAll('[data-3d-cam]').forEach(b => b.classList.toggle('on', b.dataset['3dCam'] === state.mode));
    const wp = $('arch3dWalkpad'); if(wp) wp.classList.toggle('show', state.mode === 'walk');
    const sub = $('arch3dBadgeSub');
    if(sub){
      sub.textContent = state.mode === 'walk'
        ? (isEN() ? 'Drag: Look 360° · WASD/Pad: Walk · Q/E: Floor' : '드래그: 둘러보기 · WASD/패드: 걷기 · Q/E: 층 이동')
        : (isEN() ? 'Drag: Orbit · Wheel/Pinch: Zoom · Shift+Drag: Pan' : '드래그: 회전 · 휠/핀치: 확대 · Shift+드래그: 이동');
    }
  }

  return {
    ensureInit(){
      if(!state.inited){
        initGL();
        bindEvents();
        state.inited = true;
        state.dirtyGeom = true;
        updateModeUI();
      }
      requestRender();
    },
    sync(){
      state.dirtyGeom = true;
      if(state.inited) requestRender();
    },
    setMode(m){ state.mode = m; updateModeUI(); if(m==='walk'){ const wp = state.waypoints.find(w=>w.id==='living') || state.waypoints[0]; if(wp) this.goWaypoint(wp.id); } requestRender(); },
    setMood(m){ state.mood = m; document.querySelectorAll('[data-3d-mood]').forEach(b => b.classList.toggle('on', b.dataset['3dMood'] === m)); requestRender(); },
    toggleRoof(){
      state.showRoof = !state.showRoof;
      const btn = $('arch3dRoofBtn');
      if(btn) btn.textContent = state.showRoof ? (isEN()?'Hide Roof':'지붕 숨김') : (isEN()?'Show Roof':'지붕 표시');
      state.dirtyGeom = true; requestRender();
    },
    setFloor(fk){
      state.activeFloor = fk;
      state.showRoof = fk === 'all';
      const btn = $('arch3dRoofBtn');
      if(btn) btn.textContent = state.showRoof ? (isEN()?'Hide Roof':'지붕 숨김') : (isEN()?'Show Roof':'지붕 표시');
      state.dirtyGeom = true; requestRender();
    },
    setCut(v){
      state.cutRatio = Math.max(0.4, Math.min(1.0, parseFloat(v)||1));
      const cv = $('arch3dCutVal'); if(cv) cv.textContent = Math.round(state.cutRatio * 100) + '%';
      requestRender();
    },
    setExplode(v){
      state.explode = Math.max(0, Math.min(1.0, parseFloat(v)||0));
      const ev = $('arch3dExpVal'); if(ev) ev.textContent = Math.round(state.explode * 100) + '%';
      state.dirtyGeom = true; requestRender();
    },
    goWaypoint(id){
      const w = state.waypoints.find(x => x.id === id);
      if(!w) return;
      state.mode = 'walk';
      if(id !== 'ext' && state.showRoof && state.activeFloor === 'all'){
        state.showRoof = false;
        const btn = $('arch3dRoofBtn'); if(btn) btn.textContent = isEN()?'Show Roof':'지붕 표시';
        state.dirtyGeom = true;
      }
      updateModeUI();
      state.wxT = w.x; state.wyT = w.y; state.wzT = w.z; state.wYawT = w.yaw; state.wPitchT = w.pitch;
      requestRender();
    },
    setPreset(p){
      state.mode = 'orbit'; updateModeUI();
      if(p === 'iso'){ state.orbYawT = 0.68; state.orbPitchT = 0.50; state.orbDistT = 22; }
      else if(p === 'front'){ state.orbYawT = 0.0; state.orbPitchT = 0.18; state.orbDistT = 18; }
      else if(p === 'top'){ state.orbYawT = 0.0; state.orbPitchT = 1.40; state.orbDistT = 24; }
      requestRender();
    },
    resetView(){
      state.activeFloor = 'all'; state.showRoof = true; state.cutRatio = 1; state.explode = 0;
      const c = $('arch3dCut'); if(c) c.value = '1';
      const cv = $('arch3dCutVal'); if(cv) cv.textContent = '100%';
      const ex = $('arch3dExp'); if(ex) ex.value = '0';
      const ev = $('arch3dExpVal'); if(ev) ev.textContent = '0%';
      const btn = $('arch3dRoofBtn'); if(btn) btn.textContent = isEN()?'Hide Roof':'지붕 숨김';
      state.orbTargetT = [0, 1.8, 0];
      state.dirtyGeom = true;
      this.setPreset('iso');
    },
    toggleDock(){
      state.dockCollapsed = !state.dockCollapsed;
      const anc = $('arch3dDockAnchor'), tog = $('arch3dDockToggle');
      if(anc) anc.classList.toggle('collapsed', state.dockCollapsed);
      if(tog) tog.textContent = state.dockCollapsed ? (isEN()?'▴ Expand':'▴ 펼치기') : (isEN()?'▾ Collapse':'▾ 접기');
      setTimeout(() => requestRender(), 30);
    },
    toggleFullscreen(){
      const fr = $('arch3dFrame') || $('arch3dShell');
      if(!fr) return;
      try {
        if(document.fullscreenElement){
          if(document.exitFullscreen) Promise.resolve(document.exitFullscreen()).catch(()=>{});
        } else if(fr.requestFullscreen){
          Promise.resolve(fr.requestFullscreen()).catch(()=>{});
        }
      } catch(_e){}
    },
    snapshot(){
      const cv = $('arch3dCanvas'); if(!cv) return;
      renderFrame();
      cv.toBlob(b => { if(b) triggerDownload(b, OUT(`3D_투시도_${state.mode}_${state.mood}`,'png')); }, 'image/png');
    },
    _state: state
  };
})();

// 축척 & 내보내기
function scaleDen(){ return parseInt(($('scale') && $('scale').value) || '50', 10) || 50; }
function applyScale(str, den){ return str.replace(/SCALE : 1\/\d+/g, 'SCALE : 1/' + den); }
function vbSize(svg){ const m = /viewBox="([^"]+)"/.exec(svg); if(!m) return null; const p = m[1].trim().split(/[\s,]+/).map(Number); return {w:p[2], h:p[3]}; }
function denOf(scaleStr){ const m = /1\/(\d+)/.exec(scaleStr || ''); return m ? +m[1] : 50; }
function isNTS(scaleStr){ return !scaleStr || scaleStr === '1/N' || scaleStr === 'NTS'; }
function paperText(svg, scaleStr){
  if(isNTS(scaleStr)) return isEN() ? 'NTS (Fit to sheet)' : '비축척 (용지맞춤)';
  const v = vbSize(svg);
  return v ? (isEN() ? `Print ~${fq(v.w/denOf(scaleStr))} × ${fq(v.h/denOf(scaleStr))} mm` : `출력 약 ${fq(v.w/denOf(scaleStr))} × ${fq(v.h/denOf(scaleStr))} mm`) : '';
}
function sized(svg, scaleStr){
  if(isNTS(scaleStr)) return svg.replace('<svg ', `<svg style="width:100%;max-width:270mm;height:auto" `);
  const v = vbSize(svg);
  return v ? svg.replace('<svg ', `<svg style="width:${(v.w/denOf(scaleStr)).toFixed(1)}mm;max-width:100%;height:auto" `) : svg;
}

function sheetIndexHTML(sheets){
  const en = isEN();
  const pn = escHtml((($('pname') && $('pname').value) || '').trim() || (en ? 'Architectural Project' : '건축공사'));
  const cl = escHtml((($('client') && $('client').value) || '').trim() || '-');
  const ds = escHtml((($('designer') && $('designer').value) || '').trim() || '-');
  const dt = escHtml((($('ddate') && $('ddate').value) || '').trim() || new Date().toISOString().slice(0, 10));
  return en
    ? `<div class="cover"><h2>${pn}</h2><p>Client: ${cl} · Designer: ${ds} · Date: ${dt}</p></div>` +
      tbl(['Sheet No.','Title','Scale','Size','Remarks'], sheets.map(s=>[s.no,s.title,s.scale||'-',s.size||'A3',s.note||'Drawing']))
    : `<div class="cover"><h2>${pn}</h2><p>발주처: ${cl} · 설계: ${ds} · 설계일자: ${dt}</p></div>` +
      tbl(['도면번호','도면명','축척','용지','비고'], sheets.map(s=>[s.no,s.title,s.scale||'-',s.size||'A3',s.note||'도면']));
}
function sheetsScreenHTML(sheets){
  const en = isEN();
  const counts = {};
  sheets.forEach(s => { const p = sheetPartOf(s); counts[p] = (counts[p] || 0) + 1; });
  const usedParts = EXPORT_PARTS.filter(p => counts[p.key]);
  const cur = (activeSheetFilter === 'all' || counts[activeSheetFilter]) ? activeSheetFilter : 'all';
  activeSheetFilter = cur;
  const chips = [
    `<button type="button" class="sf-btn${cur==='all'?' on':''}" data-sf="all" onclick="setSheetFilter('all')">${en?'All':'전체'} (${sheets.length})</button>`,
    ...usedParts.map(p => `<button type="button" class="sf-btn${cur===p.key?' on':''}" data-sf="${p.key}" onclick="setSheetFilter('${p.key}')">${en?p.shortEn:p.shortKo} (${counts[p.key]})</button>`)
  ].join('');
  const actLabel = cur === 'all' ? (en ? 'All' : '전체') : (en ? (EXPORT_PARTS.find(p=>p.key===cur)?.shortEn||cur) : (EXPORT_PARTS.find(p=>p.key===cur)?.shortKo||cur));
  const bar = `<div class="sheet-filter-bar">${chips}<div class="sf-act"><button type="button" class="ghost" onclick="printCurrentSheetFilter()">${en?`Print ${actLabel}`:`${actLabel} 인쇄`}</button><button type="button" class="ghost" onclick="downloadCurrentSheetFilterHtml()">${en?'Save HTML':'HTML 저장'}</button><button type="button" class="ghost" onclick="downloadCurrentSheetFilterDxf()">DXF</button></div></div>`;
  const blocks = sheets.map(s => {
    const pk = sheetPartOf(s);
    const hidden = (cur !== 'all' && cur !== pk) ? ' hidden-sf' : '';
    return `<div class="sheet-block${hidden}" data-sheet-part="${pk}" style="margin-top:16px"><h3>${s.no} ${s.title}${s.scale ? ' · '+s.scale : ''}${s.svg ? ' · '+paperText(s.svg,s.scale) : ''}</h3>${
      s.svg ? `<div class="drawing${(s.scale==='1/10'||s.scale==='1/20')?' small':''}">${s.svg}</div>` : s.html
    }</div>`;
  }).join('');
  return bar + blocks;
}

const PKG_CSS = `
:root{
  --bg:#f4f6f9;--card:#ffffff;--subtle:#edf1f6;--ink:#0f172a;--ink-2:#475569;--muted:#64748b;
  --line:#dce3ed;--accent:#0a2c5a;--accent-soft:#e8eef7;--r:14px;--r-sm:10px;
  --font-display:"Plus Jakarta Sans","Noto Sans KR","Malgun Gothic",-apple-system,sans-serif;
  --font-body:"Noto Sans KR","Plus Jakarta Sans","Malgun Gothic",system-ui,-apple-system,sans-serif;
  --font-mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
}
[data-theme="dark"]{
  --bg:#0b1119;--card:#121a26;--subtle:#1a2433;--ink:#edf2f7;--ink-2:#b6c2d2;--muted:#8a9bb2;
  --line:#243145;--accent:#3b82f6;--accent-soft:#17263f;
}
*{box-sizing:border-box}
html,body{
  margin:0;padding:0;width:100%;max-width:100%;overflow-x:hidden;
  background:var(--bg);color:var(--ink);font-family:var(--font-body);
  font-size:13.5px;line-height:1.55;-webkit-font-smoothing:antialiased;
  -webkit-text-size-adjust:100%;text-size-adjust:100%;
}
.pkg-bar{
  position:sticky;top:0;z-index:30;width:100%;max-width:100%;
  background:var(--card);border-bottom:1px solid var(--line);
}
.pkg-head{
  max-width:1248px;margin:0 auto;height:56px;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:0 max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));
}
.pkg-brand{display:flex;align-items:center;gap:8px;min-width:0;flex:1 1 auto}
.pkg-brand-mark{
  width:32px;height:32px;border-radius:9px;background:#0a2c5a;color:#fff;
  display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex:none;
}
.pkg-brand-mark svg{width:32px;height:32px;display:block}
.pkg-title{
  font-family:var(--font-display);font-weight:700;font-size:15px;letter-spacing:-0.02em;
  color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;
}
.pkg-sub{
  font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;
}
.pkg-actions{display:flex;align-items:center;gap:6px;flex:none}
.pkg-ctrl-btn{
  height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line);
  background:var(--card);color:var(--ink-2);font-family:var(--font-body);
  font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;
}
.pkg-ctrl-btn:hover{background:var(--subtle);color:var(--ink)}
.pkg-icon-btn{
  width:36px;height:36px;padding:0;border-radius:8px;border:1px solid var(--line);
  background:var(--card);color:var(--ink-2);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none;
}
.pkg-icon-btn:hover{background:var(--subtle);color:var(--ink)}
.pkg-primary-btn{
  height:36px;padding:0 12px;border-radius:8px;border:none;
  background:var(--accent);color:#fff;font-family:var(--font-body);
  font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;
}
.pkg-primary-btn:hover{filter:brightness(1.08)}
.pkg-strip{
  border-top:1px solid var(--line);background:var(--subtle);width:100%;max-width:100%;
}
.pkg-strip-in{
  max-width:1248px;margin:0 auto;
  padding:7px max(12px,env(safe-area-inset-right)) 7px max(12px,env(safe-area-inset-left));
  display:flex;flex-direction:column;gap:6px;
}
.pkg-strip-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.pkg-meta{
  font-family:var(--font-mono);font-size:11.5px;line-height:1.38;color:var(--ink-2);
  font-variant-numeric:tabular-nums;display:flex;flex-wrap:wrap;gap:2px 8px;min-width:0;
  white-space:normal;word-break:keep-all;overflow-wrap:anywhere;max-width:100%;
}
.pkg-meta .pkg-price{font-weight:700;color:var(--accent)}
.pkg-pill{
  flex:none;height:28px;padding:0 9px;border-radius:7px;border:1px solid var(--line);
  background:var(--card);color:var(--accent);font-family:var(--font-body);
  font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;
}
.pkg-pill:hover{background:var(--accent-soft)}
.pkg-nav{
  display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;width:100%;min-width:0;max-width:100%;
}
.pkg-nav a{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;height:30px;padding:0 4px;
  border-radius:7px;color:var(--ink-2);font-size:11.5px;font-weight:500;text-decoration:none;white-space:nowrap;
}
.pkg-nav a:hover{background:var(--card);color:var(--ink)}
.pkg-wrap{
  width:100%;max-width:1200px;margin:0 auto;min-width:0;
  padding:16px max(12px,env(safe-area-inset-right)) max(96px,calc(env(safe-area-inset-bottom) + 84px)) max(12px,env(safe-area-inset-left));
  display:grid;grid-template-columns:minmax(0,1fr);gap:14px;
}
.pkg-wrap>*{min-width:0;max-width:100%}
section.pkg-sec{
  width:100%;max-width:100%;min-width:0;overflow:hidden;
  background:var(--card);border:1px solid var(--line);border-radius:var(--r);
  padding:16px 18px;scroll-margin-top:128px;
}
h2.sec{
  display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;
  font-family:var(--font-display);font-size:16px;font-weight:700;letter-spacing:-0.015em;
  color:var(--ink);margin:0 0 12px;padding-bottom:9px;border-bottom:1px solid var(--line);
}
h2.sec .sec-meta{font-family:var(--font-mono);font-size:11.5px;font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}
h3{font-size:13px;font-weight:600;color:var(--ink-2);margin:14px 0 8px;padding-bottom:5px;border-bottom:1px solid var(--line)}
.cover{
  margin-bottom:12px;padding:16px 18px;border-radius:var(--r-sm);
  background:var(--subtle);border:1px solid var(--line);
}
.cover h2{font-family:var(--font-display);font-size:19px;margin:0 0 4px;color:var(--ink);letter-spacing:-0.02em}
.cover p{margin:0;font-size:12.5px;color:var(--muted)}
.info{font-size:12.5px;color:var(--muted);margin:8px 0 0;line-height:1.55;word-break:keep-all}
.dwg{
  margin-top:4px;padding:12px;border-radius:var(--r-sm);width:100%;max-width:100%;min-width:0;
  border:1px solid var(--line);background:#ffffff;text-align:center;overflow-x:auto;-webkit-overflow-scrolling:touch;
}
.dwg svg{width:100%;max-width:100%;height:auto;display:block;margin:0 auto}
body.cad .dwg{background:#0b1220;border-color:#243145}
body.cad .dwg svg{filter:invert(0.92) hue-rotate(180deg) contrast(1.12) saturate(1.25)}
body.cad .dwg svg image{filter:invert(1) hue-rotate(180deg)}
.sheet-foot{
  display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
  margin-top:10px;padding-top:8px;border-top:1px dashed var(--line);
  font-family:var(--font-mono);font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums;
}
.table-wrap{width:100%;max-width:100%;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:var(--r-sm);border:1px solid var(--line);margin-top:8px}
table.dl{width:100%;border-collapse:collapse;font-size:12.5px;margin:0;font-variant-numeric:tabular-nums}
table.dl th,table.dl td{border-bottom:1px solid var(--line);border-right:1px solid var(--line);padding:7px 9px;text-align:left;color:var(--ink);vertical-align:middle}
table.dl th:last-child,table.dl td:last-child{border-right:none}
table.dl tbody tr:last-child td{border-bottom:none}
table.dl th{background:var(--subtle);font-weight:600;color:var(--ink-2);white-space:nowrap}
table.dl tfoot td{background:var(--subtle);border-top:1px solid var(--line);border-bottom:none;font-family:var(--font-mono);font-variant-numeric:tabular-nums}
table.dl tr.grp td{background:var(--subtle);font-weight:600;color:var(--ink)}
table.dl tr.todo td{color:var(--muted)}
.pkg-kv{
  width:100%;min-width:0;
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px;margin-top:4px;
}
.pkg-kv-item{
  padding:8px 10px;border-radius:var(--r-sm);background:var(--subtle);border:1px solid var(--line);min-width:0;
}
.pkg-kv-item dt{margin:0 0 2px;font-size:11px;font-weight:500;color:var(--muted)}
.pkg-kv-item dd{margin:0;font-family:var(--font-mono);font-size:12.5px;font-weight:600;color:var(--ink);word-break:break-word;overflow-wrap:anywhere}
@media (min-width:768px){
  .pkg-head{padding:0 24px}
  .pkg-strip-in{flex-direction:row;align-items:center;justify-content:space-between;padding:8px 24px}
  .pkg-strip-top{flex:1 1 auto}
  .pkg-nav{display:flex;width:auto;flex:none;gap:4px}
  .pkg-nav a{padding:0 10px}
}
@media (max-width:640px){
  .pkg-wrap{
    padding:12px max(10px,env(safe-area-inset-right)) max(92px,calc(env(safe-area-inset-bottom) + 80px)) max(10px,env(safe-area-inset-left));
    gap:12px;
  }
  section.pkg-sec{padding:13px 12px;scroll-margin-top:138px}
  .pkg-kv{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
}
@media (max-width:359px){
  .pkg-head{padding:0 8px;gap:5px}
  .pkg-title{font-size:14px}
  .pkg-ctrl-btn{padding:0 7px;font-size:11px}
  .pkg-primary-btn{padding:0 9px;font-size:11.5px}
  .pkg-nav a{font-size:11px;padding:0 2px}
}
@media (max-height:520px) and (orientation:landscape){
  .pkg-head{
    height:44px;
    padding:0 max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));
  }
  .pkg-strip-in{
    flex-direction:row;align-items:center;justify-content:space-between;
    padding:5px max(12px,env(safe-area-inset-right)) 5px max(12px,env(safe-area-inset-left));
  }
  .pkg-nav{display:flex;width:auto;flex:none;gap:4px}
  .pkg-nav a{padding:0 8px}
  .pkg-wrap{
    padding:10px max(12px,env(safe-area-inset-right)) max(62px,calc(env(safe-area-inset-bottom) + 54px)) max(12px,env(safe-area-inset-left));
    gap:10px;
  }
  section.pkg-sec{padding:11px 12px}
  .pkg-kv{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
  .pkg-bottom-nav{
    height:calc(46px + env(safe-area-inset-bottom));
    padding-left:env(safe-area-inset-left);
    padding-right:env(safe-area-inset-right);
  }
  .pkg-bottom-nav a{flex-direction:row;gap:6px;font-size:12px;min-height:40px}
  .pkg-bottom-nav a svg{width:16px;height:16px}
}
.pkg-bottom-nav{
  position:fixed;left:0;right:0;bottom:0;z-index:40;width:100%;max-width:100%;
  border-top:1px solid var(--line);
  background:rgba(255,255,255,.95);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
  height:calc(64px + env(safe-area-inset-bottom));
}
[data-theme="dark"] .pkg-bottom-nav{background:rgba(18,26,38,.95)}
.pkg-bottom-nav a{
  position:relative;min-height:44px;padding:6px 4px;text-decoration:none;
  color:var(--muted);font-size:11px;font-weight:600;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
  transition:color .15s;
}
.pkg-bottom-nav a svg{stroke-width:1.75}
.pkg-bottom-nav a:hover{color:var(--ink)}
.pkg-bottom-nav a.on{color:var(--accent)}
.pkg-bottom-nav a.on svg{stroke-width:2.2}
.pkg-bottom-nav a.on::before{
  content:"";position:absolute;top:0;left:25%;right:25%;height:2px;
  border-radius:0 0 999px 999px;background:var(--accent);
}
@media (min-width:768px){
  .pkg-bottom-nav{display:none}
  .pkg-wrap{padding:20px 16px 48px}
}
@page{size:A3 landscape;margin:10mm}
@media print{
  html,body{background:#fff !important;color:#0f172a !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pkg-bar,.pkg-bottom-nav,.pkg-readonly-hint{display:none !important}
  .pkg-wrap{max-width:none !important;padding:0 !important;gap:0 !important;display:block !important}
  section.pkg-sec{
    background:#fff !important;border:1px solid #cbd5e1 !important;border-radius:10px !important;
    padding:12mm 14mm !important;margin:0 !important;
    break-inside:avoid;page-break-inside:avoid;
  }
  section.pkg-sec.pb{page-break-before:always;break-before:page}
  h2.sec{color:#0a2c5a !important;border-bottom-color:#cbd5e1 !important;font-size:15pt !important}
  h2.sec .sec-meta,.sheet-foot,.info,.cover p{color:#475569 !important}
  .cover{background:#edf1f6 !important;border-color:#cbd5e1 !important}
  .cover h2{color:#0f172a !important}
  .dwg{border-color:#cbd5e1 !important;padding:6px !important;overflow:visible !important}
  .dwg svg{max-height:225mm !important;width:auto !important;max-width:100% !important}
  body.cad .dwg{background:#0b1220 !important;border-color:#243145 !important}
  .table-wrap{overflow:visible !important;border-color:#cbd5e1 !important}
  table.dl{font-size:9.5pt !important}
  table.dl th{background:#edf1f6 !important;color:#0f172a !important}
  table.dl td{color:#0f172a !important}
  table.dl tr{break-inside:avoid;page-break-inside:avoid}
  table.dl tr.grp td,table.dl tfoot td{background:#edf1f6 !important;color:#0f172a !important}
  .cost-actions{display:none !important}
  .cost-kpi-grid{grid-template-columns:repeat(4,1fr) !important}
  .cost-kpi,.cost-kpi.primary{background:#f8fafc !important;border-color:#cbd5e1 !important}
  .cost-kpi-val,.cost-kpi.primary .cost-kpi-val{color:#0f172a !important}
  table.dl tr.cost-grand-row td{background:#e2e8f0 !important;color:#0f172a !important}
  table.dl tr.cost-total-row td{background:#edf1f6 !important;color:#0f172a !important;border-top:2px solid #334155 !important}
}
.cost-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px}
@media (max-width:720px){.cost-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cost-kpi{background:var(--subtle);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.cost-kpi.primary{background:var(--accent-soft);border-color:var(--accent)}
.cost-kpi-lbl{font-size:11px;color:var(--muted);font-weight:500}
.cost-kpi-val{font-size:15px;font-weight:700;color:var(--ink);font-family:var(--font-mono);margin-top:2px}
.cost-kpi.primary .cost-kpi-val{color:var(--accent)}
.cost-kpi-sub{font-size:11px;color:var(--ink-2);margin-top:2px}
table.dl th.num,table.dl td.num{text-align:right;font-family:var(--font-mono);white-space:nowrap}
table.dl th.center,table.dl td.center{text-align:center}
table.dl tr.cost-sub-row td{background:var(--subtle);font-weight:600;color:var(--ink)}
table.dl tr.cost-total-row td{background:var(--accent-soft);font-weight:700;color:var(--accent);border-top:2px solid var(--accent)}
table.dl tr.cost-grand-row td{background:var(--accent);color:#fff;font-weight:700}
.cost-sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 4px}
.cost-sec-head h3{margin:0}
.pkg-part-bar{border-top:1px solid var(--line);background:var(--card);padding:6px 12px}
.pkg-part-bar-in{max-width:1200px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.pkg-part-lbl{font-size:11px;font-weight:700;color:var(--muted);margin-right:2px}
.pkg-part-btn{min-height:26px;height:26px;padding:0 9px;border-radius:6px;border:1px solid var(--line);background:var(--subtle);color:var(--ink-2);font-size:11.5px;font-weight:600;cursor:pointer;font-family:inherit}
.pkg-part-btn.on{border-color:var(--accent);background:var(--accent);color:#fff}
.pkg-part-btn:hover:not(.on){border-color:var(--accent);color:var(--accent)}
.pkg-part-count{margin-left:auto;font-size:11px;color:var(--muted);font-family:var(--font-mono)}
section.pkg-sec.pkg-part-hidden{display:none !important}
@media print{.pkg-part-bar{display:none !important}section.pkg-sec.pkg-part-hidden{display:none !important}section.pkg-sec.pkg-first-visible{page-break-before:auto !important;break-before:auto !important}}
`;

// ===== 파트별 인쇄 · 내보내기 정의 =====
const EXPORT_PARTS = [
  { key:'summary', ko:'표지 · 개요 · 목차', shortKo:'개요·목차', en:'Cover & Index', shortEn:'Index', slug:'개요목차', slugEn:'index' },
  { key:'arch', ko:'건축 도면', shortKo:'건축', en:'Architectural Dwgs', shortEn:'Arch', slug:'건축도면', slugEn:'arch' },
  { key:'birdeye', ko:'2D 조감도', shortKo:'조감도', en:'2D Aerial Views', shortEn:'Aerial', slug:'조감도', slugEn:'aerial' },
  { key:'struct', ko:'구조 도면', shortKo:'구조', en:'Structural Dwgs', shortEn:'Struct', slug:'구조도면', slugEn:'struct' },
  { key:'elec', ko:'전기 도면 · 부하표', shortKo:'전기', en:'Electrical Dwgs', shortEn:'Elec', slug:'전기도면', slugEn:'elec' },
  { key:'comm', ko:'통신 도면 · 계통도', shortKo:'통신', en:'Telecom Dwgs', shortEn:'Comm', slug:'통신도면', slugEn:'comm' },
  { key:'mech', ko:'기계설비 도면', shortKo:'기계', en:'Mechanical Dwgs', shortEn:'Mech', slug:'기계설비', slugEn:'mech' },
  { key:'docs', ko:'시방서 · 창호 · 계산서', shortKo:'문서·시방', en:'Specs, Doors & Calcs', shortEn:'Docs', slug:'문서시방', slugEn:'docs' },
  { key:'cost', ko:'원가 · 집계표 · 세부내역', shortKo:'원가·내역', en:'Cost Summary & BOQ', shortEn:'Cost', slug:'원가내역', slugEn:'cost' }
];
let activeSheetFilter = 'all';
let partSelectedKeys = new Set(EXPORT_PARTS.map(p => p.key));
let partSelectedItems = null; // null = selected parts' all items; Set<string> = explicit item ids

function sheetPartOf(s){
  const no = String((s && s.no) || '').toUpperCase();
  if(no === 'A-001' || no === 'A-002' || no === 'A-003' || no === 'A-004') return 'summary';
  if(no === 'A-050' || no === 'A-051') return 'birdeye';
  if(no === 'A-401') return 'docs';
  if(no.startsWith('S-')) return 'struct';
  if(no.startsWith('E-')) return 'elec';
  if(no.startsWith('T-')) return 'comm';
  if(no.startsWith('M-')) return 'mech';
  return 'arch';
}
function extraDocItems(){
  const en = isEN();
  return [
    { id:'pkg-input', part:'summary', code:'INP', title: en ? 'Project Inputs Summary' : '설계 조건 · 입력 요약', kind:'doc' },
    { id:'pkg-index', part:'summary', code:'IDX', title: en ? 'Cover & Drawing Index' : '표지 및 도면목록', kind:'doc' },
    { id:'pkg-spec',  part:'docs',    code:'SPEC', title: en ? 'Specifications' : '시방서 (초안)', kind:'doc' },
    { id:'pkg-calc',  part:'docs',    code:'CALC', title: en ? 'Structural Calculation' : '구조계산서 (개략)', kind:'doc' },
    { id:'pkg-proc',  part:'docs',    code:'PROC', title: en ? 'DPWH Procurement Checklist' : '조달청 발주기준 점검', kind:'doc' },
    { id:'pkg-abc',   part:'cost',    code:'ABC',  title: en ? 'Construction Cost Summary (ABC)' : '공사금액 집계표', kind:'cost' },
    { id:'pkg-boq',   part:'cost',    code:'BOQ',  title: en ? 'Detailed Cost Breakdown (BOQ)' : '공사금액 세부내역서', kind:'cost' },
    { id:'pkg-dupa',  part:'cost',    code:'DUPA', title: en ? 'Detailed Unit Price Analysis (DUPA)' : '일위대가표', kind:'cost' },
    { id:'pkg-basis', part:'cost',    code:'BAS',  title: en ? 'Quantity Takeoff Basis' : '물량 산출근거서', kind:'cost' }
  ];
}
function getExportCatalog(){
  const en = isEN();
  const sheets = window.SHEETS || [];
  const items = [];
  extraDocItems().forEach(d => {
    if(d.id === 'pkg-input' || d.id === 'pkg-index') items.push(d);
  });
  sheets.forEach(s => {
    items.push({
      id: `sheet:${s.no}`,
      part: sheetPartOf(s),
      code: s.no,
      title: s.title,
      scale: s.scale || '',
      kind: s.svg ? 'dwg' : 'doc'
    });
  });
  extraDocItems().forEach(d => {
    if(d.id !== 'pkg-input' && d.id !== 'pkg-index') items.push(d);
  });
  const parts = EXPORT_PARTS.map(p => {
    const pItems = items.filter(it => it.part === p.key);
    return {
      key: p.key,
      label: en ? p.en : p.ko,
      shortLabel: en ? p.shortEn : p.shortKo,
      slug: en ? p.slugEn : p.slug,
      count: pItems.length,
      dwgCount: pItems.filter(it => it.kind === 'dwg').length,
      docCount: pItems.filter(it => it.kind !== 'dwg').length,
      items: pItems
    };
  });
  return { parts, items, lang: LANG };
}
function normalizeSelection(sel){
  if(sel && sel.itemIds instanceof Set && sel.partKeys instanceof Set) return sel;
  const cat = getExportCatalog();
  if(!sel || sel === 'all'){
    return { isAll: true, itemIds: new Set(cat.items.map(i => i.id)), partKeys: new Set(EXPORT_PARTS.map(p => p.key)), label: isEN() ? 'Full Package' : '전체 패키지', slug: isEN() ? 'full' : '전체' };
  }
  const partArr = Array.isArray(sel.parts) ? sel.parts : (typeof sel === 'string' ? [sel] : []);
  const itemArr = Array.isArray(sel.items) ? sel.items : [];
  const itemIds = new Set();
  if(itemArr.length){
    const valid = new Set(cat.items.map(i => i.id));
    itemArr.forEach(id => { if(valid.has(id)) itemIds.add(id); });
  }
  if(partArr.length){
    const pSet = new Set(partArr);
    cat.items.forEach(it => { if(pSet.has(it.part)) itemIds.add(it.id); });
  }
  if(!itemIds.size && !itemArr.length && !partArr.length){
    cat.items.forEach(it => itemIds.add(it.id));
  }
  const activeParts = new Set();
  cat.items.forEach(it => { if(itemIds.has(it.id)) activeParts.add(it.part); });
  const isAll = itemIds.size === cat.items.length && cat.items.length > 0;
  let label = isEN() ? 'Full Package' : '전체 패키지';
  let slug = isEN() ? 'full' : '전체';
  if(!isAll){
    if(itemArr.length === 1 && !partArr.length){
      const single = cat.items.find(i => i.id === itemArr[0]);
      label = single ? `${single.code} ${single.title}` : itemArr[0];
      slug = (single ? single.code : 'part').replace(/[^A-Za-z0-9가-힣_-]+/g, '_');
    } else if(activeParts.size <= 2){
      const ps = EXPORT_PARTS.filter(p => activeParts.has(p.key));
      label = ps.map(p => isEN() ? p.shortEn : p.shortKo).join(' · ');
      slug = ps.map(p => isEN() ? p.slugEn : p.slug).join('_');
    } else {
      label = isEN() ? `${activeParts.size} Parts (${itemIds.size} items)` : `${activeParts.size}개 파트 (${itemIds.size}건)`;
      slug = isEN() ? `custom_${itemIds.size}` : `선택파트_${itemIds.size}건`;
    }
  }
  return { isAll, itemIds, partKeys: activeParts, label, slug };
}

let lastPkgArgs = null;
function packageHTML2(W, D, H, nR, nB, deck, c, sheets, filterSel = null){
  if(!filterSel) lastPkgArgs = [W, D, H, nR, nB, deck, c, sheets];
  const norm = filterSel ? normalizeSelection(filterSel) : null;
  const keepId = (id) => !norm || norm.isAll || norm.itemIds.has(id);
  const en = isEN();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const isCad = $('dwgStyle') && $('dwgStyle').value === 'cad';
  const F = Math.max(1, Math.round(c.F || 1));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const areaSqm = (W * D * (F + BF) / 1e6).toFixed(1);
  const incSheets = sheets.filter(s => keepId(`sheet:${s.no}`));
  const dwgCount = incSheets.filter(s => s.svg).length;
  const cm = costModel(W, D, H, nR, nB, c);
  const estStr = isPH() ? `ABC ₱${fmt(cm.total)}` : `${Math.round(cm.total / 10000).toLocaleString('ko-KR')}만원`;
  const estFull = isPH() ? `ABC ₱${fmt(cm.total)}` : `${fmt(cm.total)}원`;
  const pn = escHtml(($('pname') && $('pname').value) || (en ? 'Architectural Design Package' : '설계도서 패키지'));
  const scopeTitle = (norm && !norm.isAll) ? ` · ${escHtml(norm.label)}` : '';
  const basisShort = isPH() ? 'DPWH 2026 (PHP)' : '조달청 2026 (KRW)';
  const basisMini = isPH() ? 'DPWH 2026' : '조달청 2026';

  let emittedFirst = false;
  const sec = (id, part, t, b, meta = '') => {
    const first = !emittedFirst;
    emittedFirst = true;
    return `<section id="${id}" data-part="${part}" class="pkg-sec${first ? ' pkg-first-visible' : ' pb'}"><h2 class="sec"><span>${t}</span>${meta ? `<span class="sec-meta">${meta}</span>` : ''}</h2>${b}</section>`;
  };

  const getTxt = (id, fb = '-') => escHtml(($(`${id}`) && $(`${id}`).value && $(`${id}`).value.trim()) || fb);
  const excVal = Math.round(numOr('excD', 1500));
  const lyArr = [
    $('lyE')?.checked !== false ? (en ? 'Elec' : '전기') : '',
    $('lyC')?.checked !== false ? (en ? 'Comm' : '통신') : '',
    $('lyM')?.checked !== false ? (en ? 'Mech' : '기계') : ''
  ].filter(Boolean).join(' · ') || '-';
  const kv = (k, v) => `<div class="pkg-kv-item"><dt>${k}</dt><dd>${v}</dd></div>`;
  const inputSummary = `<dl class="pkg-kv">
    ${kv(en ? 'Project' : '공사명', getTxt('pname', en ? 'Architectural Project' : '건축공사'))}
    ${kv(en ? 'Client' : '발주처', getTxt('client', '-'))}
    ${kv(en ? 'Designer' : '설계자', getTxt('designer', '-'))}
    ${kv(en ? 'Date' : '설계일자', getTxt('ddate', new Date().toISOString().slice(0, 10)))}
    ${kv(en ? 'Width × Depth' : '가로 × 세로', `${fmt(W)} × ${fmt(D)} mm`)}
    ${kv(en ? 'Floor Height' : '층고', `${fmt(H)} mm`)}
    ${kv(en ? 'Floors / GFA' : '층수 / 연면적', `${en ? `${BF>0?`B${BF}/`:''}${F}F` : `${BF>0?`지하${BF}층/`:''}지상${F}층`} · ${areaSqm}${en?'m²':'㎡'}`)}
    ${kv(en ? 'Rooms / Baths' : '방 / 화장실', `${nR} / ${nB}`)}
    ${kv(en ? 'Deck Width' : '데크 폭', `${fmt(deck)} mm`)}
    ${kv(en ? 'Excavation' : '터파기 깊이', `${fmt(excVal)} mm`)}
    ${kv(en ? 'Scale / Style' : '축척 / 스타일', `1/${scaleDen()} · ${isCad ? 'AutoCAD' : (en ? 'Standard' : '기본 도면')}`)}
    ${kv(en ? 'MEP Layers' : '설비 레이어', lyArr)}
    ${kv(en ? 'Concrete / Rebar' : '콘크리트 / 철근', `${numOr('fck', 24)} / ${numOr('fy', 400)} MPa`)}
    ${kv(en ? 'Pricing Basis' : '단가 기준', `${basisShort} · ${estFull}`)}
  </dl>`;

  const reportHint = `<p class="info pkg-readonly-hint">${en ? 'Read-only print/preview summary. Use the part filter bar above to print specific disciplines.' : '※ 이 화면은 인쇄·미리보기용 요약입니다. 상단 파트 필터 버튼으로 원하는 파트만 골라 인쇄할 수 있습니다.'}</p>`;
  const parts = [];
  if(keepId('pkg-input')){
    parts.push(sec('pkg-input', 'summary', en ? 'Project Inputs Summary' : '설계 조건 · 입력 요약', inputSummary + reportHint, `1/${scaleDen()} · ${basisShort}`));
  }
  if(keepId('pkg-index') && incSheets.length){
    parts.push(sec('pkg-index', 'summary', en ? 'Cover & Drawing Index' : '표지 및 도면목록', sheetIndexHTML(incSheets), `${incSheets.length} sheets`));
  }
  incSheets.forEach((s, idx) => {
    const sid = `pkg-s-${idx}`;
    const pTxt = s.svg ? paperText(s.svg, s.scale) : '';
    const meta = [s.scale, pTxt].filter(Boolean).join(' · ');
    const foot = s.svg
      ? `<div class="sheet-foot"><span>${s.no} · ${s.title}</span><span>${[s.scale ? `SCALE ${s.scale}` : '', s.size || 'A3', basisShort].filter(Boolean).join(' · ')}</span></div>`
      : '';
    const body = s.svg ? `<div class="dwg">${sized(s.svg, s.scale)}</div>${foot}` : s.html;
    parts.push(sec(sid, sheetPartOf(s), `${s.no} ${s.title}`, body, meta));
  });

  if(en){
    if(keepId('pkg-spec'))  parts.push(sec('pkg-spec', 'docs', 'Specifications', cachedFrag('spec', () => specHTML(c)), 'Draft'));
    if(keepId('pkg-abc'))   parts.push(sec('pkg-abc', 'cost', 'Construction Cost Summary (ABC)', cachedFrag('abc_pkg', () => costSheetHTML(W,D,H,nR,nB,c,true)), estStr));
    if(keepId('pkg-boq'))   parts.push(sec('pkg-boq', 'cost', 'Detailed Cost Breakdown (BOQ)', cachedFrag('boq_pkg', () => estimateHTMLv3(W,D,H,nR,nB,c,true)), basisShort));
    if(keepId('pkg-dupa'))  parts.push(sec('pkg-dupa', 'cost', 'Detailed Unit Price Analysis (DUPA)', cachedFrag('unitp', () => unitPriceHTML(W,D,H,nR,nB,c)), basisShort));
    if(keepId('pkg-basis')) parts.push(sec('pkg-basis', 'cost', 'Quantity Takeoff Basis', cachedFrag('basis', () => basisHTML(W,D,H,nR,nB,c))));
    if(keepId('pkg-calc'))  parts.push(sec('pkg-calc', 'docs', 'Structural Calculation', cachedFrag('calc', () => calcHTML(c))));
    if(keepId('pkg-proc'))  parts.push(sec('pkg-proc', 'docs', 'DPWH Procurement Checklist', cachedFrag('proc', () => procCheck())));
  } else {
    if(keepId('pkg-spec'))  parts.push(sec('pkg-spec', 'docs', '시방서 (초안)', cachedFrag('spec', () => specHTML(c))));
    if(keepId('pkg-abc'))   parts.push(sec('pkg-abc', 'cost', '공사금액 집계표', cachedFrag('abc_pkg', () => costSheetHTML(W,D,H,nR,nB,c,true)), estStr));
    if(keepId('pkg-boq'))   parts.push(sec('pkg-boq', 'cost', '공사금액 세부내역서', cachedFrag('boq_pkg', () => estimateHTMLv3(W,D,H,nR,nB,c,true)), basisShort));
    if(keepId('pkg-dupa'))  parts.push(sec('pkg-dupa', 'cost', '일위대가표', cachedFrag('unitp', () => unitPriceHTML(W,D,H,nR,nB,c)), basisShort));
    if(keepId('pkg-basis')) parts.push(sec('pkg-basis', 'cost', '물량 산출근거서', cachedFrag('basis', () => basisHTML(W,D,H,nR,nB,c))));
    if(keepId('pkg-calc'))  parts.push(sec('pkg-calc', 'docs', '구조계산서 (개략)', cachedFrag('calc', () => calcHTML(c))));
    if(keepId('pkg-proc'))  parts.push(sec('pkg-proc', 'docs', '조달청 발주기준 점검', cachedFrag('proc', () => procCheck())));
  }

  const emittedCount = parts.length;
  const partCounts = {};
  parts.forEach(p => {
    const m = p.match(/data-part="([^"]+)"/);
    if(m) partCounts[m[1]] = (partCounts[m[1]] || 0) + 1;
  });
  const availParts = EXPORT_PARTS.filter(p => partCounts[p.key]);
  const docCount = Math.max(0, emittedCount - dwgCount);
  const metaPrimary = en
    ? `${BF>0 ? `B${BF}/` : ''}${F}F · ${areaSqm}m² · ${dwgCount} Dwgs · ${docCount} Docs`
    : `${BF>0 ? `지하${BF}층/` : ''}지상${F}층 · ${areaSqm}㎡ · 도면 ${dwgCount}매 · 문서 ${docCount}종`;
  const metaPrice = `${basisMini} · ${estStr}`;

  const brandIcon = '<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="108" fill="#0a2c5a"/><g fill="none" stroke="#93c5fd" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" opacity="0.6"><path d="M126 142 L264 388 L126 320 Z"/><path d="M226 196 L360 132 L404 196 L404 328 L292 380 L226 336 Z"/></g><g fill="none" stroke="#ffffff" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"><path d="M138 148 L272 374 L138 310 Z"/><path d="M168 232 L168 288 L206 306 Z" stroke-width="11"/><path d="M244 204 L344 148 L384 202 L384 316 L296 360 L244 326 Z"/><path d="M244 204 L296 244 L384 202" stroke-width="12"/><path d="M296 244 L296 360" stroke-width="12"/></g></svg>';
  const sunIco = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonIco = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const dlFileName = (norm && !norm.isAll)
    ? (en ? OUT(`arch_report_${norm.slug}`,'html') : OUT(`설계도서_${norm.slug}`,'html'))
    : (en ? OUT('arch_package_DPWH_2026','html') : OUT('설계도서_패키지_조달청2026','html'));

  const firstIdOf = (part) => {
    const found = parts.find(p => p.includes(`data-part="${part}"`));
    const m = found && found.match(/id="([^"]+)"/);
    return m ? m[1] : '';
  };
  const partBarHTML = availParts.length > 1
    ? `<div class="pkg-part-bar"><div class="pkg-part-bar-in"><span class="pkg-part-lbl">${en?'Print Filter':'파트 필터'}</span><button type="button" class="pkg-part-btn on" data-pf="all" onclick="window.__pkgFilter&&window.__pkgFilter('all')">${en?'All':'전체'} (${emittedCount})</button>${availParts.map(p => `<button type="button" class="pkg-part-btn" data-pf="${p.key}" onclick="window.__pkgFilter&&window.__pkgFilter('${p.key}')">${en?p.shortEn:p.shortKo} (${partCounts[p.key]})</button>`).join('')}<span class="pkg-part-count" id="pkgVisCount">${emittedCount} / ${emittedCount}</span></div></div>`
    : '';
  const navLinks = [
    firstIdOf('summary') ? `<a href="#${firstIdOf('summary')}">${en ? 'Index' : '개요'}</a>` : '',
    firstIdOf('arch') ? `<a href="#${firstIdOf('arch')}">${en ? 'Arch' : '건축'}</a>` : '',
    firstIdOf('struct') ? `<a href="#${firstIdOf('struct')}">${en ? 'Struct' : '구조'}</a>` : '',
    firstIdOf('elec') ? `<a href="#${firstIdOf('elec')}">${en ? 'Elec' : '전기'}</a>` : '',
    firstIdOf('comm') ? `<a href="#${firstIdOf('comm')}">${en ? 'Comm' : '통신'}</a>` : '',
    firstIdOf('docs') ? `<a href="#${firstIdOf('docs')}">${en ? 'Docs' : '문서'}</a>` : '',
    firstIdOf('cost') ? `<a href="#${firstIdOf('cost')}">${en ? 'Cost' : '원가'}</a>` : ''
  ].filter(Boolean).join('');

  const bar = `<header class="pkg-bar">
    <div class="pkg-head">
      <div class="pkg-brand">
        <span class="pkg-brand-mark">${brandIcon}</span>
        <div style="min-width:0">
          <div class="pkg-title">${en ? 'ArchDraw' : '건축도면'}${scopeTitle}</div>
          <div class="pkg-sub">${pn}</div>
        </div>
      </div>
      <div class="pkg-actions">
        <button type="button" class="pkg-ctrl-btn" onclick="document.body.classList.toggle('cad');this.textContent=document.body.classList.contains('cad')?'${en?'Std':'기본'}':'CAD'">${isCad ? (en ? 'Std' : '기본') : 'CAD'}</button>
        <button type="button" class="pkg-icon-btn" id="pkgThemeBtn" aria-label="${en?'Toggle theme':'테마 전환'}" onclick="window.__pkgToggleTheme&&window.__pkgToggleTheme(this)">${isDark ? sunIco : moonIco}</button>
        <button type="button" class="pkg-primary-btn" onclick="window.print()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>
          <span>${en ? 'Print' : '인쇄'}</span>
        </button>
      </div>
    </div>
    <div class="pkg-strip">
      <div class="pkg-strip-in">
        <div class="pkg-strip-top">
          <div class="pkg-meta"><span>${metaPrimary}</span><span class="pkg-price">${metaPrice}</span></div>
          <button type="button" class="pkg-pill" onclick="window.__pkgSaveSelf&&window.__pkgSaveSelf()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>${en ? 'Save HTML' : 'HTML 저장'}</span>
          </button>
        </div>
        ${navLinks ? `<nav class="pkg-nav">${navLinks}</nav>` : ''}
      </div>
    </div>
    ${partBarHTML}
  </header>`;

  const bottomNav = availParts.length > 1 ? `<nav class="pkg-bottom-nav" aria-label="${en ? 'Bottom Navigation' : '하단 작업 영역 탭'}">
    <a href="#${firstIdOf('summary')||firstIdOf(availParts[0].key)}" class="on" data-pkg-t="summary">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/></svg>
      <span>${en ? 'Index' : '개요'}</span>
    </a>
    <a href="#${firstIdOf('arch')||firstIdOf('struct')||firstIdOf(availParts[0].key)}" data-pkg-t="arch">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v3"/><path d="M7 20l4-10"/><path d="M17 20l-4-10"/><path d="M6 15h12"/></svg>
      <span>${en ? 'Dwgs' : '도면'}</span>
    </a>
    <a href="#${firstIdOf('docs')||firstIdOf(availParts[0].key)}" data-pkg-t="docs">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      <span>${en ? 'Docs' : '문서'}</span>
    </a>
    <a href="#${firstIdOf('cost')||firstIdOf(availParts[0].key)}" data-pkg-t="cost">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/><line x1="8" y1="19" x2="10" y2="19"/><line x1="14" y1="19" x2="16" y2="19"/></svg>
      <span>${en ? 'Cost' : '원가'}</span>
    </a>
  </nav>` : '';
  const navScript = `<script>(function(){var sun=${JSON.stringify(sunIco)},moon=${JSON.stringify(moonIco)},fn=${JSON.stringify(dlFileName)};window.__pkgToggleTheme=function(btn){var r=document.documentElement;var d=r.getAttribute('data-theme')!=='dark';r.setAttribute('data-theme',d?'dark':'light');if(btn)btn.innerHTML=d?sun:moon;};window.__pkgSaveSelf=function(){var b=new Blob(['<!DOCTYPE html>\\n'+document.documentElement.outerHTML],{type:'text/html;charset=utf-8'});var u=URL.createObjectURL(b);var a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u);},1500);};window.__pkgFilter=function(key){var secs=document.querySelectorAll('section.pkg-sec');var vis=0,first=true;secs.forEach(function(s){var show=(key==='all'||s.getAttribute('data-part')===key);s.classList.toggle('pkg-part-hidden',!show);s.classList.toggle('pkg-first-visible',show&&first);if(show){first=false;vis++;}});document.querySelectorAll('.pkg-part-btn').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-pf')===key);});var c=document.getElementById('pkgVisCount');if(c)c.textContent=vis+' / '+secs.length;window.scrollTo({top:0,behavior:'smooth'});};var links=document.querySelectorAll('.pkg-bottom-nav a');links.forEach(function(a){a.addEventListener('click',function(){links.forEach(function(x){x.classList.toggle('on',x===a);});});});})();<\/script>`;

  return `<!DOCTYPE html><html lang="${en?'en':'ko'}" data-theme="${isDark?'dark':'light'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${pn}${scopeTitle} — ${basisShort}</title><style>${PKG_CSS}</style></head><body class="${isCad?'cad':''}">${bar}<main class="pkg-wrap">${parts.join('')}</main>${bottomNav}${navScript}</body></html>`;
}
let pkgDirty = true;
function rebuildPackage(force = false){
  if(lastPkgArgs && (force || pkgDirty || !window.PKG)){
    window.PKG = packageHTML2(...lastPkgArgs);
    pkgDirty = false;
  }
}
function buildPartPackage(sel){
  if(!lastPkgArgs) return { html:'', count:0, dwgCount:0, docCount:0, label:'', slug:'part', sheets:[] };
  const norm = normalizeSelection(sel);
  const sheets = lastPkgArgs[7] || [];
  const incSheets = sheets.filter(s => norm.isAll || norm.itemIds.has(`sheet:${s.no}`));
  const dwgCount = incSheets.filter(s => s.svg).length;
  const html = norm.isAll ? (rebuildPackage(), window.PKG) : packageHTML2(...lastPkgArgs, norm);
  return {
    html,
    count: norm.itemIds.size,
    dwgCount,
    docCount: Math.max(0, norm.itemIds.size - dwgCount),
    label: norm.label,
    slug: norm.slug,
    isAll: norm.isAll,
    sheets: incSheets
  };
}
function triggerDownload(blob, filename){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}
function downloadStaticReport(){
  rebuildPackage();
  if(!window.PKG) return;
  const blob = new Blob([window.PKG], {type:'text/html;charset=utf-8'});
  triggerDownload(blob, isEN() ? OUT('arch_report_DPWH_2026','html') : OUT('설계도서_보고서_인쇄용','html'));
  showToast(isEN() ? 'Saved printable report HTML.' : '인쇄용 설계도서 보고서 HTML을 저장했습니다.');
}
function downloadReportPart(sel){
  const pack = buildPartPackage(sel);
  if(!pack.html || !pack.count){
    showToast(isEN() ? 'Select at least one part to export.' : '내보낼 파트를 하나 이상 선택해 주세요.');
    return;
  }
  const fname = pack.isAll
    ? (isEN() ? OUT('arch_report_DPWH_2026','html') : OUT('설계도서_보고서_인쇄용','html'))
    : (isEN() ? OUT(`arch_report_${pack.slug}_2026`,'html') : OUT(`설계도서_${pack.slug}_2026`,'html'));
  triggerDownload(new Blob([pack.html], {type:'text/html;charset=utf-8'}), fname);
  showToast(isEN() ? `Saved HTML: ${pack.label}` : `[${pack.label}] HTML 보고서를 저장했습니다.`);
}
function downloadPkg(){
  downloadStandaloneApp();
}
function printHtmlString(htmlStr){
  if(!htmlStr) return;
  try {
    const old = document.getElementById('printFrame');
    if(old) old.remove();
    const iframe = document.createElement('iframe');
    iframe.id = 'printFrame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);
    const runPrint = () => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (e) {
        console.error(e);
      }
    };
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(htmlStr);
    doc.close();
    if(iframe.contentWindow.document.fonts && iframe.contentWindow.document.fonts.ready){
      iframe.contentWindow.document.fonts.ready.then(() => setTimeout(runPrint, 120));
    } else {
      setTimeout(runPrint, 320);
    }
  } catch (err) {
    console.error(err);
    showToast(isEN() ? 'Unable to open print dialog. Please download HTML and print.' : '인쇄 창을 열 수 없습니다. HTML 다운로드 후 인쇄해 주세요.');
  }
}
function printPkg(){
  rebuildPackage();
  printHtmlString(window.PKG);
}
function printPart(sel){
  const pack = buildPartPackage(sel);
  if(!pack.html || !pack.count){
    showToast(isEN() ? 'Select at least one part to print.' : '인쇄할 파트를 하나 이상 선택해 주세요.');
    return;
  }
  printHtmlString(pack.html);
}
function downloadXlsxPart(sel){
  const pack = buildPartPackage(sel);
  if(!pack.html || !pack.count){
    showToast(isEN() ? 'Select at least one part to export.' : '내보낼 파트를 하나 이상 선택해 주세요.');
    return;
  }
  const sheets = pkgToSheets(pack.html);
  if(!sheets.length){
    showToast(isEN() ? 'Selected parts contain no tabular sheets.' : '선택한 파트에 엑셀로 변환할 표·문서가 없습니다.');
    return;
  }
  const used = new Set(), names = sheets.map((s,i)=>{ let n=s.name.replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,28)||`시트${i+1}`; const b=n; let k=2; while(used.has(n)) n=`${b}_${k++}`; used.add(n); return n; });
  const enc = new TextEncoder(), files = [{name:OUT('[Content_Types]','xml'),data:enc.encode(contentTypes(sheets.length))},{name:'_rels/.rels',data:enc.encode(ROOT_RELS)},{name:OUT('xl/workbook','xml'),data:enc.encode(workbookXML(names))},{name:'xl/_rels/workbook.xml.rels',data:enc.encode(wbRels(sheets.length))},{name:OUT('xl/styles','xml'),data:enc.encode(STYLES_XML)}];
  sheets.forEach((s,i)=>files.push({name:OUT(`xl/worksheets/sheet${i+1}`,'xml'),data:enc.encode(sheetXML(s.rows))}));
  const fname = pack.isAll
    ? (isEN() ? OUT('ArchDraw_Package_DPWH_2026','xlsx') : OUT('설계도서_조달청2026','xlsx'))
    : (isEN() ? OUT(`ArchDraw_${pack.slug}_2026`,'xlsx') : OUT(`설계도서_${pack.slug}_2026`,'xlsx'));
  triggerDownload(makeZip(files), fname);
  showToast(isEN() ? `Downloading Excel: ${pack.label}` : `[${pack.label}] 엑셀(.xlsx) 다운로드를 시작했습니다.`);
}
function downloadDXFPart(sel){
  const norm = normalizeSelection(sel);
  const allSheets = window.SHEETS || [];
  const target = allSheets.filter(s => s.svg && (norm.isAll || norm.itemIds.has(`sheet:${s.no}`)));
  if(!target.length){
    showToast(isEN() ? 'Selected parts contain no vector drawings for DXF.' : '선택한 파트에 DXF로 저장할 도면(SVG)이 없습니다.');
    return;
  }
  const fname = norm.isAll
    ? (isEN() ? OUT('ArchDraw_Drawings_2026','dxf') : OUT('설계도면_2026','dxf'))
    : (isEN() ? OUT(`ArchDraw_${norm.slug}_2026`,'dxf') : OUT(`설계도면_${norm.slug}_2026`,'dxf'));
  triggerDownload(new Blob([buildDXF(target)], {type:'application/dxf'}), fname);
  showToast(isEN() ? `Downloading DXF (${target.length} sheets)...` : `[${norm.label}] AutoCAD DXF(${target.length}매)를 저장합니다.`);
}
function setSheetFilter(key){
  activeSheetFilter = key || 'all';
  document.querySelectorAll('.sheet-filter-bar .sf-btn').forEach(b => b.classList.toggle('on', b.dataset.sf === activeSheetFilter));
  document.querySelectorAll('#sheets .sheet-block').forEach(el => {
    const show = activeSheetFilter === 'all' || el.dataset.sheetPart === activeSheetFilter;
    el.classList.toggle('hidden-sf', !show);
  });
  const en = isEN();
  const actLabel = activeSheetFilter === 'all' ? (en ? 'All' : '전체') : (en ? (EXPORT_PARTS.find(p=>p.key===activeSheetFilter)?.shortEn||activeSheetFilter) : (EXPORT_PARTS.find(p=>p.key===activeSheetFilter)?.shortKo||activeSheetFilter));
  const pb = document.querySelector('#sheets .sf-act button');
  if(pb) pb.textContent = en ? `Print ${actLabel}` : `${actLabel} 인쇄`;
}
function printCurrentSheetFilter(){
  if(activeSheetFilter === 'all') printPart({ parts: ['arch','birdeye','struct','elec','comm','mech'] });
  else printPart({ parts: [activeSheetFilter] });
}
function downloadCurrentSheetFilterHtml(){
  if(activeSheetFilter === 'all') downloadReportPart({ parts: ['arch','birdeye','struct','elec','comm','mech'] });
  else downloadReportPart({ parts: [activeSheetFilter] });
}
function downloadCurrentSheetFilterDxf(){
  if(activeSheetFilter === 'all') downloadDXFPart('all');
  else downloadDXFPart({ parts: [activeSheetFilter] });
}
function currentUiSelection(){
  if(partSelectedItems && partSelectedItems.size > 0){
    return { items: Array.from(partSelectedItems) };
  }
  return { parts: Array.from(partSelectedKeys) };
}
function setPartPreset(preset){
  partSelectedItems = null;
  if(preset === 'all') partSelectedKeys = new Set(EXPORT_PARTS.map(p => p.key));
  else if(preset === 'none') partSelectedKeys = new Set();
  else if(preset === 'dwgs') partSelectedKeys = new Set(['arch','birdeye','struct','elec','comm','mech']);
  else if(preset === 'mep') partSelectedKeys = new Set(['elec','comm','mech']);
  else partSelectedKeys = new Set([preset]);
  renderPartExportUI();
}
function togglePartKey(key, checked){
  partSelectedItems = null;
  if(checked) partSelectedKeys.add(key);
  else partSelectedKeys.delete(key);
  renderPartExportUI();
}
function togglePartItem(id, checked){
  const cat = getExportCatalog();
  if(!partSelectedItems){
    partSelectedItems = new Set();
    cat.items.forEach(it => { if(partSelectedKeys.has(it.part)) partSelectedItems.add(it.id); });
  }
  if(checked) partSelectedItems.add(id);
  else partSelectedItems.delete(id);
  // Sync part keys to parts that have at least one checked item
  partSelectedKeys = new Set();
  cat.items.forEach(it => { if(partSelectedItems.has(it.id)) partSelectedKeys.add(it.part); });
  renderPartExportUI();
}
function renderPartExportUI(){
  const box = $('partExportBox');
  if(!box || !lastPkgArgs) return;
  const en = isEN();
  const cat = getExportCatalog();
  const selIds = new Set();
  if(partSelectedItems){
    partSelectedItems.forEach(id => selIds.add(id));
  } else {
    cat.items.forEach(it => { if(partSelectedKeys.has(it.part)) selIds.add(it.id); });
  }
  const selCount = selIds.size;
  const selDwgs = cat.items.filter(it => selIds.has(it.id) && it.kind === 'dwg').length;
  const selDocs = Math.max(0, selCount - selDwgs);
  const presets = [
    ['all', en?'All':'전체'],
    ['dwgs', en?'All Dwgs':'도면 전체'],
    ['arch', en?'Arch':'건축'],
    ['struct', en?'Struct':'구조'],
    ['mep', en?'MEP':'설비·전기·통신'],
    ['elec', en?'Elec':'전기'],
    ['comm', en?'Comm':'통신'],
    ['docs', en?'Docs':'시방·문서'],
    ['cost', en?'Cost':'원가·내역'],
    ['none', en?'Clear':'해제']
  ];
  const partCards = cat.parts.map(p => {
    const cnt = p.items.filter(it => selIds.has(it.id)).length;
    const on = cnt > 0;
    const metaTxt = en ? `${p.dwgCount ? p.dwgCount+'D ' : ''}${p.docCount ? p.docCount+'T' : ''}`.trim() : `${p.dwgCount ? '도면 '+p.dwgCount : ''}${p.dwgCount&&p.docCount?' · ':''}${p.docCount ? '문서 '+p.docCount : ''}`;
    return `<label class="part-chk${on?' on':''}"><input type="checkbox" ${on?'checked':''} onchange="togglePartKey('${p.key}',this.checked)"><span class="part-chk-meta">${escHtml(p.label)}<span>${metaTxt}${cnt>0&&cnt<p.count?` (${cnt}/${p.count})`:''}</span></span></label>`;
  }).join('');
  const detailOpen = box.querySelector('details.part-detail-details')?.open ? ' open' : '';
  const detailGroups = cat.parts.filter(p => p.items.length).map(p => {
    const rows = p.items.map(it => {
      const chk = selIds.has(it.id);
      return `<label class="part-item-chk${chk?' on':''}"><input type="checkbox" ${chk?'checked':''} onchange="togglePartItem('${it.id}',this.checked)"><b>${escHtml(it.code)}</b><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(it.title)}</span></label>`;
    }).join('');
    return `<div><div class="part-item-grp-t">${escHtml(p.label)} (${p.count})</div><div class="part-item-grid">${rows}</div></div>`;
  }).join('');
  const _nextPartHtml = `<div class="part-export-head">
      <div class="part-export-title">${en ? 'Print / Export by Part' : '파트별 선택 인쇄 · 내보내기'}</div>
      <span class="part-export-badge">${en ? `${selCount} selected (${selDwgs} dwg · ${selDocs} doc)` : `선택 ${selCount}건 (도면 ${selDwgs} · 문서 ${selDocs})`}</span>
    </div>
    <div class="part-preset-row">${presets.map(([k, lbl]) => `<button type="button" class="part-preset-btn" onclick="setPartPreset('${k}')">${lbl}</button>`).join('')}</div>
    <div class="part-grid">${partCards}</div>
    <details class="part-detail-details"${detailOpen}>
      <summary><span>${en ? 'Select individual sheets & documents' : '개별 도면 · 문서 단위 세부 선택'}</span><span>${selCount} / ${cat.items.length}</span></summary>
      <div class="part-item-groups">${detailGroups}</div>
    </details>
    <div class="part-actions">
      <button type="button" ${selCount?'':'disabled'} onclick="printPart(currentUiSelection())">${en ? 'Print / PDF Selected' : '선택 파트 인쇄 / PDF'}</button>
      <button type="button" class="ghost" ${selCount?'':'disabled'} onclick="downloadReportPart(currentUiSelection())">${en ? 'Save Selected HTML' : '선택 HTML 저장'}</button>
      <button type="button" class="ghost" ${selDocs||selCount?'':'disabled'} onclick="downloadXlsxPart(currentUiSelection())">${en ? 'Save Selected .xlsx' : '선택 엑셀(.xlsx)'}</button>
      <button type="button" class="ghost" ${selDwgs?'':'disabled'} onclick="downloadDXFPart(currentUiSelection())">${en ? 'Save Selected DXF' : '선택 DXF 저장'}</button>
    </div>`;
  if(_lastPartBoxHtml !== _nextPartHtml || box.childNodes.length === 0){
    _lastPartBoxHtml = _nextPartHtml;
    box.innerHTML = _nextPartHtml;
  }
}
function cardExportBar(labelKo, labelEn, selExpr, opts = {}){
  const en = isEN();
  const lbl = en ? labelEn : labelKo;
  const xBtn = opts.xlsx ? `<button type="button" class="ghost" onclick="downloadXlsxPart(${selExpr})">${en ? 'Excel (.xlsx)' : '엑셀(.xlsx)'}</button>` : '';
  const dBtn = opts.dxf ? `<button type="button" class="ghost" onclick="downloadDXFPart(${selExpr})">DXF</button>` : '';
  return `<div class="card-export-bar"><span class="card-exp-lbl">${lbl}</span><button type="button" class="ghost" onclick="printPart(${selExpr})">${en ? 'Print / PDF' : '인쇄 / PDF'}</button><button type="button" class="ghost" onclick="downloadReportPart(${selExpr})">${en ? 'HTML' : 'HTML 저장'}</button>${xBtn}${dBtn}</div>`;
}
window.__archDownloadPkg = downloadPkg;
window.__archDownloadApp = downloadStandaloneApp;
window.__archDownloadReport = downloadStaticReport;
window.__archGetEditableApp = buildEditableAppHTML;
window.__archPrintPkg = printPkg;
window.__archGetPkg = () => { rebuildPackage(); return window.PKG || ''; };
window.__archDownloadXlsx = () => downloadXlsx();
window.__archDownloadDXF = () => downloadDXF();
window.__archGetExportCatalog = getExportCatalog;
window.__archGetPartPkg = (sel) => buildPartPackage(sel).html;
window.__archPrintPart = printPart;
window.__archDownloadReportPart = downloadReportPart;
window.__archDownloadXlsxPart = downloadXlsxPart;
window.__archDownloadDXFPart = downloadDXFPart;

// 엑셀(.xlsx) 내보내기
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const xesc = s => String(s ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ROOT_RELS = XML_HEAD + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
const STYLES_XML = XML_HEAD + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Malgun Gothic"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>';
const CRC_T = (()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); t[n]=c>>>0; } return t; })();
function crc32(u8){ let c=0xFFFFFFFF; for(let i=0;i<u8.length;i++) c=CRC_T[(c^u8[i])&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function makeZip(files){
  const chunks=[], central=[]; let offset=0; const enc=new TextEncoder();
  files.forEach(f=>{
    const nameB=enc.encode(f.name), data=f.data, crc=crc32(data);
    const lh=new DataView(new ArrayBuffer(30)); lh.setUint32(0,0x04034b50,true); lh.setUint16(4,20,true); lh.setUint16(12,0x21,true); lh.setUint32(14,crc,true); lh.setUint32(18,data.length,true); lh.setUint32(22,data.length,true); lh.setUint16(26,nameB.length,true);
    chunks.push(new Uint8Array(lh.buffer),nameB,data);
    const ch=new DataView(new ArrayBuffer(46)); ch.setUint32(0,0x02014b50,true); ch.setUint16(4,20,true); ch.setUint16(6,20,true); ch.setUint16(14,0x21,true); ch.setUint32(16,crc,true); ch.setUint32(20,data.length,true); ch.setUint32(24,data.length,true); ch.setUint16(28,nameB.length,true); ch.setUint32(42,offset,true);
    central.push(new Uint8Array(ch.buffer),nameB); offset+=30+nameB.length+data.length;
  });
  let cdSize=0; central.forEach(x=>cdSize+=x.length);
  const end=new DataView(new ArrayBuffer(22)); end.setUint32(0,0x06054b50,true); end.setUint16(8,files.length,true); end.setUint16(10,files.length,true); end.setUint32(12,cdSize,true); end.setUint32(16,offset,true);
  return new Blob([...chunks,...central,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function colName(i){ let s='', n=i+1; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; }
function sheetXML(rows){
  let x=XML_HEAD+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="12" width="18" customWidth="1"/></cols><sheetData>';
  rows.forEach((row,r)=>{ x+=`<row r="${r+1}">`; row.forEach((val,ci)=>{ if(val===null||val===undefined||val==='') return; const ref=colName(ci)+(r+1); x+=(typeof val==='number'&&Number.isFinite(val))?`<c r="${ref}"><v>${val}</v></c>`:`<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(val)}</t></is></c>`; }); x+='</row>'; });
  return x+'</sheetData></worksheet>';
}
function contentTypes(n){ let o=XML_HEAD+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'; for(let i=1;i<=n;i++) o+=`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`; return o+'</Types>'; }
function workbookXML(names){ return XML_HEAD+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+names.map((n,i)=>`<sheet name="${xesc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+'</sheets></workbook>'; }
function wbRels(n){ let o=XML_HEAD+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'; for(let i=1;i<=n;i++) o+=`<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`; return o+`<Relationship Id="rId${n+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`; }
function numOrText(s){ const t=s.replace(/,/g,''); return (s!==''&&/^-?\d+(\.\d+)?$/.test(t))?Number(t):s; }
function pkgToSheets(html){
  const doc=new DOMParser().parseFromString(html,'text/html'), out=[];
  doc.querySelectorAll('section').forEach(sec=>{
    const h=sec.querySelector('h2.sec');
    const tSpan=h&&h.querySelector('span');
    const title=(tSpan?tSpan.textContent:h?h.textContent:'시트').trim()||'시트';
    const rows=[[title],[]];
    sec.querySelectorAll('table, h3, p, div.info, .cover h2, .cover p').forEach(el=>{
      if(el.tagName!=='TABLE'&&el.closest('table')) return;
      if(el.tagName==='TABLE'){
        el.querySelectorAll('tr').forEach(tr=>{
          const r=[];
          Array.from(tr.children).forEach(td=>{
            const span=Math.max(1,parseInt(td.getAttribute('colspan')||'1',10));
            r.push(numOrText(td.textContent.trim()));
            for(let k=1;k<span;k++) r.push('');
          });
          rows.push(r);
        });
        rows.push([]);
      }
      else { const t=el.textContent.trim(); if(t) rows.push([t]); }
    });
    if(rows.length>2) out.push({name:title,rows});
  });
  return out;
}
function downloadXlsx(){
  rebuildPackage();
  if(!window.PKG) return;
  const sheets=pkgToSheets(window.PKG); if(!sheets.length) return;
  const used=new Set(), names=sheets.map((s,i)=>{ let n=s.name.replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,28)||`시트${i+1}`; const b=n; let k=2; while(used.has(n)) n=`${b}_${k++}`; used.add(n); return n; });
  const enc=new TextEncoder(), files=[{name:OUT('[Content_Types]','xml'),data:enc.encode(contentTypes(sheets.length))},{name:'_rels/.rels',data:enc.encode(ROOT_RELS)},{name:OUT('xl/workbook','xml'),data:enc.encode(workbookXML(names))},{name:'xl/_rels/workbook.xml.rels',data:enc.encode(wbRels(sheets.length))},{name:OUT('xl/styles','xml'),data:enc.encode(STYLES_XML)}];
  sheets.forEach((s,i)=>files.push({name:OUT(`xl/worksheets/sheet${i+1}`,'xml'),data:enc.encode(sheetXML(s.rows))}));
  triggerDownload(makeZip(files), isEN() ? OUT('ArchDraw_Package_DPWH_2026','xlsx') : OUT('설계도서_조달청2026','xlsx'));
  showToast(isEN() ? 'Downloading Excel (.xlsx)...' : '엑셀(.xlsx) 파일 다운로드를 시작했습니다.');
}

// DXF 내보내기
function dxfLayerOf(stroke){
  const map={'#000':'A-WALL','#2563eb':'A-WINDOW','#222':'A-DIM','#555':'A-DOOR','#666':'A-DIM','#333':'A-DETAIL','#c8c2b8':'A-DETAIL','#fde68a':'A-DETAIL','#d97706':'E-LIGHT','#059669':'T-COMM','#7c3aed':'M-DUCT','#dc2626':'M-PIPE','#c2410c':'S-GRID','#888':'S-GRID','#9ca3af':'S-BEAM','#111':'S-COLUMN','#b45309':'S-EXC','#92400e':'S-EXC'};
  return map[(stroke||'').toLowerCase()]||'A-MISC';
}
const DXF_COLOR={'A-WALL':7,'A-WINDOW':5,'A-DIM':3,'A-DOOR':8,'A-DETAIL':9,'A-TEXT':7,'A-MISC':7,'E-LIGHT':2,'T-COMM':3,'M-DUCT':6,'M-PIPE':1,'S-GRID':30,'S-BEAM':8,'S-COLUMN':7,'S-EXC':30,'0':7};
function dxfEsc(s){ return String(s ?? '').replace(/\r?\n/g,' ').replace(/[\x00-\x1F\x7F]/g,'').replace(/[^\x20-\x7E]/g,ch=>'\\U+'+ch.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')); }
function buildDXF(sheets){
  const ents=[], layers=new Set(['0']);
  const fmtV=v=>typeof v==='number'?(Number.isFinite(v)?(Number.isInteger(v)?String(v):v.toFixed(3)):'0'):String(v);
  const push=(...a)=>a.forEach(v=>ents.push(fmtV(v)));
  const poly=(layer,pts,closed)=>{
    if(pts.length<2) return;
    push('0','POLYLINE','8',layer,'66',1,'70',closed?1:0,'10',0,'20',0,'30',0);
    pts.forEach(([x,y])=>push('0','VERTEX','8',layer,'10',x,'20',y,'30',0));
    push('0','SEQEND','8',layer);
  };
  const parsePts=(str,P)=>(str||'').trim().split(/\s+/).map(pair=>{
    const [px,py]=pair.split(',').map(Number);
    return (Number.isFinite(px)&&Number.isFinite(py)) ? P(px,py) : null;
  }).filter(Boolean);
  const walk=(node,tx,ty,ox,oy)=>{
    if(!node||!node.children) return;
    Array.from(node.children).forEach(ch=>{
      const tag=ch.localName;
      if(['defs','pattern','image','clipPath','style','title'].includes(tag)) return;
      if(tag==='g'){ const m=/translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/.exec(ch.getAttribute('transform')||''); walk(ch,tx+(m?+m[1]:0),ty+(m?+m[2]:0),ox,oy); return; }
      const P=(x,y)=>[x+tx+ox,-(y+ty)+oy], A=n=>{ const v=+ch.getAttribute(n); return Number.isFinite(v)?v:0; };
      if(tag==='text'){ const c=(ch.textContent||'').replace(/\s+/g,' ').trim(); if(!c) return; const [X,Y]=P(A('x'),A('y')); layers.add('A-TEXT'); push('0','TEXT','8','A-TEXT','10',X,'20',Y,'30',0,'40',Math.max(1,A('font-size')||200),'1',dxfEsc(c)); return; }
      const stroke=ch.getAttribute('stroke'); if(!stroke||stroke==='none') return;
      const layer=dxfLayerOf(stroke); layers.add(layer);
      if(tag==='line'){ const [x1,y1]=P(A('x1'),A('y1')), [x2,y2]=P(A('x2'),A('y2')); push('0','LINE','8',layer,'10',x1,'20',y1,'30',0,'11',x2,'21',y2,'31',0); }
      else if(tag==='circle'){ const r=A('r'); if(r<=0) return; const [X,Y]=P(A('cx'),A('cy')); push('0','CIRCLE','8',layer,'10',X,'20',Y,'30',0,'40',r); }
      else if(tag==='rect'){ const x=A('x'),y=A('y'),w=A('width'),h=A('height'); if(w<=0||h<=0) return; poly(layer,[P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],true); }
      else if(tag==='polygon'){ const pts=parsePts(ch.getAttribute('points'),P); if(pts.length>=3) poly(layer,pts,true); }
      else if(tag==='polyline'){ const pts=parsePts(ch.getAttribute('points'),P); if(pts.length>=2) poly(layer,pts,false); }
    });
  };
  (Array.isArray(sheets)?sheets:[]).forEach((sh,idx)=>{ if(!sh||!sh.svg) return; const doc=new DOMParser().parseFromString(sh.svg,'image/svg+xml'); walk(doc.documentElement,0,0,(idx%3)*70000,-Math.floor(idx/3)*60000); });
  const head=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','0','ENDSEC'];
  const tables=['0','SECTION','2','TABLES','0','TABLE','2','LAYER','70',layers.size];
  layers.forEach(n=>tables.push('0','LAYER','2',n,'70',0,'62',DXF_COLOR[n]||7,'6','CONTINUOUS'));
  tables.push('0','ENDTAB','0','ENDSEC');
  return [...head,...tables,'0','SECTION','2','ENTITIES',...ents,'0','ENDSEC','0','EOF'].join('\n');
}
function downloadDXF(){
  if(!window.SHEETS||!window.SHEETS.length) return;
  triggerDownload(new Blob([buildDXF(window.SHEETS)],{type:'application/dxf'}), isEN() ? OUT('ArchDraw_Drawings_2026','dxf') : OUT('설계도면_2026','dxf'));
  showToast(isEN() ? 'Downloading AutoCAD DXF...' : 'AutoCAD DXF 파일 다운로드를 시작했습니다.');
}

// UI 향상 및 모든 스마트폰 해상도 자동 맞춤
function getViewportSize(){
  const vv = window.visualViewport;
  const w = Math.round(Math.min(
    vv && vv.width ? vv.width : Infinity,
    window.innerWidth || Infinity,
    document.documentElement.clientWidth || Infinity
  ) || 360);
  const h = Math.round(Math.min(
    vv && vv.height ? vv.height : Infinity,
    window.innerHeight || Infinity,
    document.documentElement.clientHeight || Infinity
  ) || 640);
  return { w: Number.isFinite(w) ? w : 360, h: Number.isFinite(h) ? h : 640 };
}
function calcAutoZoom(){
  const { w, h } = getViewportSize();
  // 가로모드 휴대폰(낮은 높이)에서는 전체 도면이 한눈에 보이도록 100%로 맞춤
  if(w > h && h <= 520) return 100;
  if(w >= 720) return 100;
  const raw = 100 + (720 - w) * 0.34;
  return Math.max(100, Math.min(260, Math.round(raw / 10) * 10));
}
function applyAutoViewport(){
  const { w, h } = getViewportSize();
  const orient = w > h ? 'landscape' : 'portrait';
  const root = document.documentElement;
  root.style.setProperty('--vw', w + 'px');
  root.style.setProperty('--vh', h + 'px');
  root.setAttribute('data-screen', w < 360 ? 'xs' : w < 480 ? 'sm' : w < 768 ? 'md' : 'lg');
  root.setAttribute('data-orient', orient);
  return orient;
}

let renderTimer = null;
let excDManual = false;
const INPUT_STORAGE_KEY = 'arch-inputs-v2';
const INPUT_IDS = ['W','D','H','fl','bfl','rooms','baths','deck','excD','stairType','stairPos','pname','client','designer','ddate','fck','fy','qa','ll','dlf','org','cost','op'];
const CHECK_IDS = ['lyE','lyC','lyM'];
const DEFAULT_INPUTS = {
  W:'10000', D:'7000', H:'2700', fl:'1', bfl:'0', rooms:'3', baths:'4', deck:'2000', excD:'1500',
  stairType:'auto', stairPos:'center-n',
  pname:'', client:'', designer:'', ddate:'', fck:'24', fy:'400', qa:'150', ll:'2', dlf:'1',
  org:'state', cost:'20', op:'40', lyE:true, lyC:true, lyM:true
};
const INPUT_PRESETS = {
  small20:  { W:10000, D:6600, H:2700, fl:1, bfl:0, rooms:2, baths:3, deck:1800, ll:2, cost:15, ko:'소형 20평', en:'Compact 66m²' },
  house30:  { W:12000, D:8300, H:2800, fl:1, bfl:0, rooms:3, baths:4, deck:2000, ll:2, cost:22, ko:'단독 30평', en:'House 100m²' },
  twoStory: { W:10000, D:7000, H:2800, fl:2, bfl:0, rooms:4, baths:5, deck:2000, ll:2, cost:35, ko:'2층 주택', en:'2-Story House' },
  withB1:   { W:10000, D:8000, H:2800, fl:1, bfl:1, rooms:3, baths:4, deck:1500, ll:2, cost:38, ko:'지하1층 포함', en:'With Basement' },
  mixed3:   { W:12000, D:8000, H:3000, fl:3, bfl:0, rooms:3, baths:4, deck:0,    ll:3, cost:55, ko:'상가주택 3층', en:'3F Mixed-Use' }
};

function clearActivePreset(){
  document.querySelectorAll('#presetRow .preset-chip').forEach(b => b.classList.remove('on'));
}
function autoExcDepth(force = false){
  const el = $('excD');
  if(!el) return;
  if(!force && excDManual) return;
  const H = Math.max(2000, numOr('H', 2700));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  el.value = String(BF > 0 ? BF * H + 600 : 1500);
  if(force){
    excDManual = false;
    saveInputsLocal(true);
    render();
    showToast(isEN() ? `Auto excavation depth: ${el.value} mm` : `터파기 깊이를 ${el.value}mm로 자동 설정했습니다.`);
  }
}
function onManualExcD(){
  excDManual = true;
  clearActivePreset();
  scheduleRender(true);
}
function onDimInput(syncExc = false, immediate = false){
  clearActivePreset();
  if(syncExc && !excDManual) autoExcDepth(false);
  if(immediate){
    saveInputsLocal(true);
    render();
  } else {
    scheduleRender(true);
  }
}
function stepInput(id, delta, min, max, isDecimal = false){
  const el = $(id);
  if(!el) return;
  const cur = parseFloat(el.value);
  const base = isFinite(cur) ? cur : min;
  const raw = Math.min(max, Math.max(min, base + delta));
  const next = isDecimal ? Math.round(raw * 10) / 10 : Math.round(raw);
  el.value = String(next);
  clearActivePreset();
  if((id === 'bfl' || id === 'H') && !excDManual) autoExcDepth(false);
  if(id === 'excD') excDManual = true;
  syncMiniChips();
  saveInputsLocal(true);
  render();
}

let lastPadField = 'W';
let padBuffer = '';
const PAD_FIELDS = {
  W:    { ko:'가로',     en:'Width',      unit:'mm',     min:1000, max:50000, dec:false },
  D:    { ko:'세로',     en:'Depth',      unit:'mm',     min:1000, max:50000, dec:false },
  H:    { ko:'층고',     en:'Height',     unit:'mm',     min:2000, max:8000,  dec:false },
  deck: { ko:'데크 폭',  en:'Deck',       unit:'mm',     min:0,    max:10000, dec:false },
  excD: { ko:'터파기',   en:'Excav.',     unit:'mm',     min:500,  max:20000, dec:false },
  fl:   { ko:'지상층',   en:'Floors',     unit:'F',      min:1,    max:10,    dec:false },
  bfl:  { ko:'지하층',   en:'Basements',  unit:'BF',     min:0,    max:5,     dec:false },
  rooms:{ ko:'방',       en:'Rooms',      unit:'ea',     min:1,    max:6,     dec:false },
  baths:{ ko:'화장실',   en:'Baths',      unit:'ea',     min:1,    max:7,     dec:false },
  fck:  { ko:'f_ck',     en:"f'c",        unit:'MPa',    min:10,   max:60,    dec:false },
  fy:   { ko:'f_y',      en:'fy',         unit:'MPa',    min:200,  max:700,   dec:false },
  qa:   { ko:'q_a',      en:'qa',         unit:'kN/m²',  min:10,   max:1000,  dec:false },
  ll:   { ko:'LL',       en:'LL',         unit:'kN/m²',  min:0,    max:20,    dec:true  },
  dlf:  { ko:'고정하중', en:'DL',         unit:'kN/m²',  min:0,    max:20,    dec:true  },
  cost: { ko:'공사비',   en:'Budget',     unit:'억',     min:0,    max:5000,  dec:false }
};
const PAD_QUICK_TABS = ['W','D','H','deck','excD','fck','fy','qa','ll','dlf','cost'];

function renderNumPadHeader(){
  const en = isEN();
  const meta = PAD_FIELDS[lastPadField] || PAD_FIELDS.W;
  const titleEl = $('numPadTitle');
  const valEl = $('numPadVal');
  const unitEl = $('numPadUnit');
  const tabsEl = $('numPadTabs');
  if(titleEl) titleEl.textContent = en ? `${meta.en} Keypad` : `${meta.ko} 숫자 입력`;
  if(valEl) valEl.textContent = padBuffer === '' ? '0' : padBuffer;
  if(unitEl) unitEl.textContent = meta.unit;
  if(tabsEl){
    tabsEl.innerHTML = PAD_QUICK_TABS.map(id => {
      const m = PAD_FIELDS[id];
      return `<button type="button" class="numpad-tab${id === lastPadField ? ' on' : ''}" onclick="openNumPad('${id}')">${en ? m.en : m.ko}</button>`;
    }).join('');
  }
}
function openNumPad(fieldId){
  const id = PAD_FIELDS[fieldId] ? fieldId : 'W';
  lastPadField = id;
  const el = $(id);
  padBuffer = el && el.value !== '' ? String(el.value) : '';
  const pad = $('numPad');
  if(!pad) return;
  renderNumPadHeader();
  pad.classList.add('open');
}
function closeNumPad(){
  const pad = $('numPad');
  if(pad) pad.classList.remove('open');
}
function padKey(k){
  const meta = PAD_FIELDS[lastPadField] || PAD_FIELDS.W;
  if(k === 'C'){
    padBuffer = '';
  } else if(k === 'BK'){
    padBuffer = padBuffer.slice(0, -1);
  } else if(k === '.'){
    if(meta.dec && !padBuffer.includes('.')){
      padBuffer = (padBuffer === '' ? '0' : padBuffer) + '.';
    }
  } else if(k === '00'){
    if(padBuffer !== '' && padBuffer !== '0' && padBuffer.length < 7) padBuffer += '00';
  } else {
    if(padBuffer === '0') padBuffer = k;
    else if(padBuffer.length < 8) padBuffer += k;
  }
  const valEl = $('numPadVal');
  if(valEl) valEl.textContent = padBuffer === '' ? '0' : padBuffer;
}
function padConfirm(){
  const meta = PAD_FIELDS[lastPadField] || PAD_FIELDS.W;
  const el = $(lastPadField);
  if(el){
    let v = parseFloat(padBuffer);
    if(!isFinite(v)) v = meta.min;
    v = Math.min(meta.max, Math.max(meta.min, v));
    if(!meta.dec) v = Math.round(v);
    else v = Math.round(v * 10) / 10;
    el.value = String(v);
    clearActivePreset();
    if(lastPadField === 'excD') excDManual = true;
    if((lastPadField === 'bfl' || lastPadField === 'H') && !excDManual) autoExcDepth(false);
    syncMiniChips();
    saveInputsLocal(true);
    render();
    showToast(isEN() ? `${meta.en}: ${v} ${meta.unit}` : `${meta.ko} 값을 ${v}${meta.unit}(으)로 입력했습니다.`);
  }
  closeNumPad();
}
function setFieldVal(id, val){
  const el = $(id);
  if(!el) return;
  el.value = String(val);
  lastPadField = id;
  clearActivePreset();
  if((id === 'bfl' || id === 'H') && !excDManual) autoExcDepth(false);
  if(id === 'excD') excDManual = true;
  syncMiniChips();
  saveInputsLocal(true);
  render();
}
function syncMiniChips(){
  document.querySelectorAll('.mini-chip[data-f]').forEach(btn => {
    const el = $(btn.dataset.f);
    const active = el && parseFloat(el.value) === parseFloat(btn.dataset.v);
    btn.classList.toggle('on', !!active);
  });
}
function applyInputPreset(key){
  const p = INPUT_PRESETS[key];
  if(!p) return;
  ['W','D','H','fl','bfl','rooms','baths','deck','ll','cost'].forEach(k => {
    const el = $(k);
    if(el && p[k] !== undefined) el.value = String(p[k]);
  });
  excDManual = false;
  floorConfigs = {};
  activeCfgFloor = '1F';
  activeViewFloor = '1F';
  autoExcDepth(false);
  document.querySelectorAll('#presetRow .preset-chip').forEach(b => b.classList.toggle('on', b.dataset.preset === key));
  syncMiniChips();
  saveInputsLocal(true);
  render();
  showToast(isEN() ? `Applied preset: ${p.en}` : `${p.ko} 프리셋을 적용했습니다.`);
}

// ===== 층별 배치 · 계단실 UI 컨트롤러 =====
function setActiveCfgFloor(key){
  activeCfgFloor = key;
  saveInputsLocal(true);
  render();
}
function setActiveViewFloor(key){
  activeViewFloor = key;
  saveInputsLocal(true);
  render();
}
function onStairGlobalChange(){
  clearRenderCaches();
  saveInputsLocal(true);
  render();
}
function updateFloorCfgField(key, field, val){
  if(!floorConfigs || typeof floorConfigs !== 'object') floorConfigs = {};
  if(!floorConfigs[key]) floorConfigs[key] = {};
  if(field === 'rooms' || field === 'baths'){
    const min = 1, max = field === 'rooms' ? 6 : 7;
    floorConfigs[key][field] = Math.max(min, Math.min(max, Math.round(Number(val) || min)));
  } else {
    floorConfigs[key][field] = val;
  }
  clearRenderCaches();
  saveInputsLocal(true);
  render();
}
function autoRecommendFloors(){
  const F = Math.max(1, Math.round(numOr('fl', 1)));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
  const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
  floorConfigs = {};
  for(let b = 1; b <= BF; b++){
    floorConfigs[`B${b}`] = { type:'utility', rooms:1, baths:1, stairType:'inherit', stairPos:'inherit' };
  }
  for(let f = 1; f <= F; f++){
    if(f === 1){
      floorConfigs['1F'] = { type:'ldk', rooms:nR, baths:nB, stairType:'inherit', stairPos:'inherit' };
    } else if(F >= 3 && f === F){
      floorConfigs[`${f}F`] = { type:'terrace', rooms:Math.max(1, Math.min(2, nR)), baths:Math.max(1, Math.min(2, nR)), stairType:'inherit', stairPos:'inherit' };
    } else {
      floorConfigs[`${f}F`] = { type:'bedrooms', rooms:nR, baths:Math.max(1, Math.min(7, nR)), stairType:'inherit', stairPos:'inherit' };
    }
  }
  saveInputsLocal(true);
  render();
  showToast(isEN() ? 'Auto-recommended layouts applied per floor.' : '층별 추천 배치(지하·1층·상층·테라스)를 적용했습니다.');
}
function copy1FToActiveFloor(){
  if(!activeCfgFloor || activeCfgFloor === '1F'){
    showToast(isEN() ? 'Select a floor other than 1F first.' : '복사할 대상 층(2층 또는 지하층)을 먼저 선택하세요.');
    return;
  }
  const W = Math.max(1000, numOr('W', 10000)), D = Math.max(1000, numOr('D', 7000)), H = Math.max(2000, numOr('H', 2700));
  const F = Math.max(1, Math.round(numOr('fl', 1))), BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
  const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
  const src = getFloorSpec('1F', W, D, H, nR, nB, F, BF);
  const srcCfg = (floorConfigs && floorConfigs['1F']) || {};
  floorConfigs[activeCfgFloor] = {
    type: src.type,
    rooms: src.nR,
    baths: src.nB,
    stairType: srcCfg.stairType || 'inherit',
    stairPos: srcCfg.stairPos || 'inherit'
  };
  saveInputsLocal(true);
  render();
  showToast(isEN() ? `Copied 1F layout to ${activeCfgFloor}.` : `1층 배치를 ${activeCfgFloor}에 복사했습니다.`);
}
function syncAllFloorsSame(){
  const F = Math.max(1, Math.round(numOr('fl', 1)));
  const BF = Math.max(0, Math.round(numOr('bfl', 0)));
  const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
  const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
  floorConfigs = {};
  getFloorKeys(F, BF).forEach(k => {
    floorConfigs[k] = {
      type: k.startsWith('B') ? 'utility' : 'ldk',
      rooms: k.startsWith('B') ? 1 : nR,
      baths: k.startsWith('B') ? 1 : nB,
      stairType: 'inherit',
      stairPos: 'inherit'
    };
  });
  saveInputsLocal(true);
  render();
  showToast(isEN() ? 'All floors synced to identical layout & stairwell.' : '전 층을 동일 배치·계단실로 맞췄습니다.');
}
function renderFloorCfgUI(W, D, H, nR, nB, F, BF){
  const tabsEl = $('floorCfgTabs');
  const bodyEl = $('floorCfgBody');
  const warnEl = $('floorAlignWarn');
  if(!tabsEl || !bodyEl) return;
  const en = isEN();
  const keys = getFloorKeys(F, BF);
  if(!keys.includes(activeCfgFloor)) activeCfgFloor = keys.includes('1F') ? '1F' : keys[0];

  tabsEl.innerHTML = keys.map(k => {
    const fs = getFloorSpec(k, W, D, H, nR, nB, F, BF);
    const shortType = fs.isBase ? (en ? 'Util' : '기계') : (fs.type === 'terrace' ? (en ? 'Terr' : '테라스') : (fs.type === 'bedrooms' ? (en ? 'Beds' : '침실') : (fs.type === 'studio' ? (en ? 'Stud' : '스튜') : (fs.type === 'parking' ? (en ? 'Park' : '주차') : 'LDK'))));
    return `<button type="button" class="floor-cfg-tab${k === activeCfgFloor ? ' on' : ''}" onclick="setActiveCfgFloor('${k}')">${k} · ${shortType}</button>`;
  }).join('');

  const fs = getFloorSpec(activeCfgFloor, W, D, H, nR, nB, F, BF);
  const raw = (floorConfigs && floorConfigs[activeCfgFloor]) || {};
  const curST = raw.stairType || 'inherit';
  const curSP = raw.stairPos || 'inherit';
  const typeDict = en ? FLOOR_TYPES_EN : FLOOR_TYPES_KO;
  const typeOpts = (fs.isBase ? ['utility'] : ['ldk','bedrooms','studio','terrace','parking'])
    .map(t => `<option value="${t}"${fs.type === t ? ' selected' : ''}>${typeDict[t]}</option>`).join('');
  const stOpts = [
    ['inherit', en ? 'Follow default' : '기본 설정 따름'],
    ['u', en ? 'U-Turn Stair' : 'ㄷ자형 계단'],
    ['l', en ? 'L-Turn Stair' : 'ㄱ자형 계단'],
    ['straight', en ? 'Straight Stair' : '일자형 계단'],
    ['none', en ? 'No Stairwell' : '계단실 없음']
  ].map(([v, lbl]) => `<option value="${v}"${curST === v ? ' selected' : ''}>${lbl}</option>`).join('');
  const spOpts = [
    ['inherit', en ? 'Follow default' : '기본 설정 따름'],
    ['center-n', en ? 'Center North Core' : '중앙 북측 (코어)'],
    ['left-n', en ? 'NW Corner' : '좌측 북측 코너'],
    ['right-n', en ? 'NE Corner' : '우측 북측 코너'],
    ['left-s', en ? 'SW Corner' : '좌측 남측 코너'],
    ['right-s', en ? 'SE Corner' : '우측 남측 코너']
  ].map(([v, lbl]) => `<option value="${v}"${curSP === v ? ' selected' : ''}>${lbl}</option>`).join('');

  bodyEl.innerHTML = `<div class="form">
    <label><span>${fs.labelKo} ${en ? 'Purpose' : '평면 용도'}</span>
      <select onchange="updateFloorCfgField('${activeCfgFloor}','type',this.value)">${typeOpts}</select>
    </label>
    ${fs.isBase ? `<div class="info" style="margin:0;align-self:end">${en ? 'Basement uses mechanical/sump/parking layout.' : '지하층은 기계실·집수정·주차·창고 구획이 자동 배치됩니다.'}</div>` : `
    <label><span>${en ? 'Bedrooms on ' : ''}${activeCfgFloor} ${en ? '' : '방 수'}</span>
      <div class="stepper">
        <button type="button" class="step-btn" onclick="updateFloorCfgField('${activeCfgFloor}','rooms',${fs.nR - 1})">-</button>
        <input type="text" readonly value="${fs.nR}">
        <button type="button" class="step-btn" onclick="updateFloorCfgField('${activeCfgFloor}','rooms',${fs.nR + 1})">+</button>
      </div>
    </label>
    <label><span>${en ? 'Baths on ' : ''}${activeCfgFloor} ${en ? '' : '화장실 수'}</span>
      <div class="stepper">
        <button type="button" class="step-btn" onclick="updateFloorCfgField('${activeCfgFloor}','baths',${fs.nB - 1})">-</button>
        <input type="text" readonly value="${fs.nB}">
        <button type="button" class="step-btn" onclick="updateFloorCfgField('${activeCfgFloor}','baths',${fs.nB + 1})">+</button>
      </div>
    </label>`}
    <label><span>${activeCfgFloor} ${en ? 'Stair Type' : '계단실 유형 (개별)'}</span>
      <select onchange="updateFloorCfgField('${activeCfgFloor}','stairType',this.value)">${stOpts}</select>
    </label>
    <label><span>${activeCfgFloor} ${en ? 'Stair Position' : '계단실 위치 (개별)'}</span>
      <select onchange="updateFloorCfgField('${activeCfgFloor}','stairPos',this.value)">${spOpts}</select>
    </label>
  </div>`;

  if(warnEl){
    const misaligned = keys.filter(k => !getFloorSpec(k, W, D, H, nR, nB, F, BF).isAlignedStair);
    warnEl.innerHTML = misaligned.length > 0
      ? `<div class="floor-align-warn">${en
          ? `Note: ${misaligned.join(', ')} override the default stairwell position/type. Verify vertical shaft alignment.`
          : `주의: ${misaligned.join(', ')} 층의 계단실 유형/위치가 기본값과 다릅니다. 수직 동선 정렬을 확인하세요.`}</div>`
      : '';
  }
}
function renderPreviewFloorTabs(F, BF){
  const keys = getFloorKeys(F, BF);
  if(!keys.includes(activeViewFloor)) activeViewFloor = keys.includes('1F') ? '1F' : keys[0];
  const html = keys.length <= 1 ? '' : keys.map(k =>
    `<button type="button" class="pft-btn${k === activeViewFloor ? ' on' : ''}" onclick="setActiveViewFloor('${k}')">${k}</button>`
  ).join('');
  ['planFloorTabs','equipFloorTabs','structFloorTabs'].forEach(id => {
    const el = $(id);
    if(el) el.innerHTML = html;
  });
}

function collectAppState(){
  const inputs = {};
  INPUT_IDS.forEach(id => { const el = $(id); if(el) inputs[id] = el.value; });
  ['scale','dwgStyle'].forEach(id => { const el = $(id); if(el) inputs[id] = el.value; });
  const checks = {};
  CHECK_IDS.forEach(id => { const el = $(id); if(el) checks[id] = !!el.checked; });
  return {
    bakedAt: Date.now(),
    lang: LANG,
    theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    excDManual,
    floorConfigs: JSON.parse(JSON.stringify(floorConfigs || {})),
    activeCfgFloor,
    activeViewFloor,
    inputs,
    checks
  };
}
function applyAppState(data){
  if(!data || typeof data !== 'object') return false;
  const srcInputs = data.inputs && typeof data.inputs === 'object' ? data.inputs : data;
  const srcChecks = data.checks && typeof data.checks === 'object' ? data.checks : data;
  INPUT_IDS.forEach(id => { const el = $(id); if(el && srcInputs[id] !== undefined) el.value = String(srcInputs[id]); });
  ['scale','dwgStyle'].forEach(id => { const el = $(id); if(el && srcInputs[id] !== undefined) el.value = String(srcInputs[id]); });
  CHECK_IDS.forEach(id => { const el = $(id); if(el && typeof srcChecks[id] === 'boolean') el.checked = srcChecks[id]; });
  excDManual = !!data.excDManual;
  floorConfigs = (data.floorConfigs && typeof data.floorConfigs === 'object') ? JSON.parse(JSON.stringify(data.floorConfigs)) : {};
  if(typeof data.activeCfgFloor === 'string') activeCfgFloor = data.activeCfgFloor;
  if(typeof data.activeViewFloor === 'string') activeViewFloor = data.activeViewFloor;
  syncMiniChips();
  return true;
}
function saveInputsLocal(silent = false){
  try {
    const state = collectAppState();
    const data = {
      excDManual: state.excDManual,
      floorConfigs: state.floorConfigs,
      activeCfgFloor: state.activeCfgFloor,
      activeViewFloor: state.activeViewFloor,
      savedAt: Date.now()
    };
    INPUT_IDS.forEach(id => { if(state.inputs[id] !== undefined) data[id] = state.inputs[id]; });
    CHECK_IDS.forEach(id => { if(typeof state.checks[id] === 'boolean') data[id] = state.checks[id]; });
    localStorage.setItem(INPUT_STORAGE_KEY, JSON.stringify(data));
    if(!silent) showToast(isEN() ? 'Design inputs saved on this device.' : '설계 조건을 기기에 저장했습니다.');
  } catch {
    if(!silent) showToast(isEN() ? 'Storage is unavailable.' : '브라우저 저장공간을 사용할 수 없습니다.');
  }
}
function loadInputsLocal(silent = true){
  try {
    const baked = window.__ARCH_BAKED_STATE;
    const raw = localStorage.getItem(INPUT_STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if(baked && typeof baked === 'object'){
      const bakedAt = Number(baked.bakedAt || 0);
      const savedAt = saved && Number(saved.savedAt || 0);
      if(saved && savedAt > bakedAt){
        return applyAppState(saved);
      }
      applyAppState(baked);
      return true;
    }
    if(!saved || typeof saved !== 'object') return false;
    applyAppState(saved);
    if(!silent) showToast(isEN() ? 'Loaded saved design inputs.' : '저장된 설계 조건을 불러왔습니다.');
    return true;
  } catch {
    return false;
  }
}
function resetInputsDefault(){
  Object.keys(DEFAULT_INPUTS).forEach(k => {
    const el = $(k);
    if(!el) return;
    if(CHECK_IDS.includes(k)) el.checked = !!DEFAULT_INPUTS[k];
    else el.value = String(DEFAULT_INPUTS[k]);
  });
  excDManual = false;
  clearActivePreset();
  syncMiniChips();
  try { localStorage.removeItem(INPUT_STORAGE_KEY); } catch {}
  render();
  showToast(isEN() ? 'Reset inputs to defaults.' : '설계 조건을 기본값으로 초기화했습니다.');
}
function updateInputLiveBar(areaSqm, F, BF, nR, nB, estTotal){
  const el = $('inputLiveMetrics');
  if(!el) return;
  const en = isEN();
  const py = (parseFloat(areaSqm) / 3.305785).toFixed(1);
  const flTxt = en ? `${BF > 0 ? `B${BF}/` : ''}${F}F` : `${BF > 0 ? `지하${BF}층/` : ''}지상${F}층`;
  const priceTxt = estTotal
    ? (isPH() ? `ABC ₱${fmt(estTotal)}` : `약 ${Math.round(estTotal / 10000).toLocaleString('ko-KR')}만원`)
    : '';
  setHTMLFast('inputLiveMetrics', en
    ? `<strong>${areaSqm} m²</strong><span>${flTxt} · ${nR}R/${nB}B${priceTxt ? ' · ' + priceTxt : ''}</span>`
    : `<strong>${areaSqm}㎡ (${py}평)</strong><span>${flTxt} · 방${nR} · 욕실${nB}${priceTxt ? ' · ' + priceTxt : ''}</span>`);
  syncMiniChips();
}

function scheduleRender(persist = false){
  clearTimeout(renderTimer);
  renderTimer = setTimeout(() => {
    renderTimer = null;
    if(persist) saveInputsLocal(true);
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(render);
    else render();
  }, 120);
}

function setTheme(dark){
  const root = document.documentElement;
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  root.classList.toggle('dark', dark);
  try { localStorage.setItem('arch-theme', dark ? 'dark' : 'light'); } catch {}
  const sw = $('themeSw');
  if(sw) sw.checked = dark;
  syncStandaloneChrome();
  pkgDirty = true;
  window.dispatchEvent(new CustomEvent('arch:theme', { detail: { dark } }));
}
window.__archSetTheme = setTheme;

function syncStandaloneChrome(){
  const en = isEN();
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const t = $('saTitle'); if(t) t.textContent = en ? 'ArchDraw' : '건축도면';
  const sl = $('saSaveLabel'); if(sl) sl.textContent = en ? 'Save' : '저장';
  const lKo = $('saLangKo'); if(lKo) lKo.classList.toggle('on', !en);
  const lEn = $('saLangEn'); if(lEn) lEn.classList.toggle('on', en);
  const tb = $('saThemeBtn');
  if(tb){
    tb.innerHTML = dark
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }
  const bApp = $('saBtnAppHtmlLabel'); if(bApp) bApp.textContent = en ? 'App HTML' : '원본 HTML';
  const bPrev = $('saBtnPreviewLabel'); if(bPrev) bPrev.textContent = en ? 'View' : '미리보기';
  const bp = $('saBtnPrintLabel'); if(bp) bp.textContent = en ? 'Print' : '인쇄';
  const bn = $('saBtnNotesLabel'); if(bn) bn.textContent = en ? 'Notes' : '내역';
  const bc = $('saBtnCodeLabel'); if(bc) bc.textContent = en ? 'Code' : '코드';
  const bcp = $('saBtnCopyLabel'); if(bcp) bcp.textContent = en ? 'Copy' : '복사';
  const nList = $('saNotesList');
  if(nList){
    nList.innerHTML = en
      ? '<li>Auto-applies 2026 Philippines DPWH CMPD, DOLE NCR labor rates &amp; D.O. 30 s. 2025 indirect costs (PHP)</li><li>Switching to Korean (한) loads 2026 Korea PPS unit prices &amp; rates (KRW)</li><li>Includes 1-tap presets, steppers, built-in keypad, and auto portrait/landscape layout</li><li>Exports HTML, PDF (A3 landscape), Excel (.xlsx), and AutoCAD DXF</li>'
      : '<li>2026 대한민국 참고 노임단가, 자재 참고가 및 건축 제비율 자동 적용 (KRW · 원문 대조 필요)</li><li>영문 전환(EN) 시 2026년 필리핀 정부공사(DPWH CMPD · DOLE NCR · D.O. 30 s. 2025 · VAT 12%) 자동 전환 (PHP)</li><li>설계조건 스텝퍼·원터치 프리셋·내장 숫자 키패드 지원 및 가로·세로 자동 화면 맞춤</li><li>HTML / PDF(A3 가로) / 엑셀(.xlsx) / AutoCAD DXF 자동 내보내기</li>';
  }
  document.querySelectorAll('[data-sa-g]').forEach(btn => {
    const g = btn.dataset.saG;
    const label = en ? (GROUP_EN_LABELS[g] || g) : g;
    const span = btn.querySelector('span');
    if(span) span.textContent = label;
    else btn.textContent = label;
  });
  const sm = $('saMetrics');
  const st = window.__archStats;
  if(sm && st){
    const fl = en ? `${st.BF > 0 ? `B${st.BF}/` : ''}${st.F}F` : `${st.BF > 0 ? `지하${st.BF}층/` : ''}지상${st.F}층`;
    const price = st.estTotal
      ? (en || st.currency === 'PHP'
          ? `DPWH 2026 · ₱${fmt(st.estTotal)}`
          : `조달청 2026 · ${Math.round(st.estTotal / 10000).toLocaleString('ko-KR')}만원`)
      : (en ? 'DPWH 2026 (PHP)' : '조달청 2026 (KRW)');
    sm.innerHTML = en
      ? `<span>${fl} · ${st.areaSqm}m² · ${st.dwgCount} Dwgs · ${st.docCount} Docs</span><span class="sa-price">${price}</span>`
      : `<span>${fl} · ${st.areaSqm}㎡ · 도면 ${st.dwgCount}매 · 문서 ${st.docCount}종</span><span class="sa-price">${price}</span>`;
  }
}

let saCodeTab = 'app';
let __pristineStandaloneHtml = '';
const BAKED_ID = 'arch-baked-state';
function buildEditableAppHTML(){
  const base = window.__archRawAppHtml || __pristineStandaloneHtml || (document.documentElement.outerHTML ? '<!DOCTYPE html>\n' + document.documentElement.outerHTML : '');
  const startTag = '<' + 'script id="' + BAKED_ID + '">';
  const endTag = '</' + 'script>';
  let cleaned = base;
  while(true){
    const oldStart = cleaned.indexOf(startTag);
    if(oldStart === -1) break;
    const oldEnd = cleaned.indexOf(endTag, oldStart);
    if(oldEnd === -1) break;
    let cutEnd = oldEnd + endTag.length;
    if(cleaned[cutEnd] === '\r') cutEnd++;
    if(cleaned[cutEnd] === '\n') cutEnd++;
    cleaned = cleaned.slice(0, oldStart) + cleaned.slice(cutEnd);
  }
  const stateJson = JSON.stringify(collectAppState())
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const tag = startTag + 'window.__ARCH_BAKED_STATE=' + stateJson + ';' + endTag + '\n';
  const mainScriptMarker = '<' + 'script>\nconst $';
  const mainScriptIdx = cleaned.indexOf(mainScriptMarker);
  if(mainScriptIdx !== -1){
    return cleaned.slice(0, mainScriptIdx) + tag + cleaned.slice(mainScriptIdx);
  }
  const headCloseIdx = cleaned.toLowerCase().indexOf('</head>');
  if(headCloseIdx !== -1){
    return cleaned.slice(0, headCloseIdx) + tag + cleaned.slice(headCloseIdx);
  }
  const insertIdx = cleaned.toLowerCase().lastIndexOf('</body>');
  if(insertIdx !== -1){
    return cleaned.slice(0, insertIdx) + tag + cleaned.slice(insertIdx);
  }
  return tag + cleaned;
}
function downloadStandaloneApp(){
  const html = buildEditableAppHTML();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, isEN() ? OUT('ArchDraw_v2_Standalone_2026','html') : OUT('건축도면_단일앱_v2_2026','html'));
  showToast(isEN() ? 'Saved standalone single HTML with current inputs.' : '현재 설계조건이 포함된 단일 HTML 앱을 저장했습니다.');
}
function openSaPreview(){
  rebuildPackage();
  const modal = $('saPreviewModal');
  const frame = $('saPreviewFrame');
  if(!modal || !frame || !window.PKG) return;
  frame.srcdoc = window.PKG;
  modal.classList.add('open');
}
function closeSaPreview(){
  const modal = $('saPreviewModal');
  if(modal) modal.classList.remove('open');
}
function toggleSaNotes(){
  const panel = $('saNotesPanel');
  if(panel) panel.classList.toggle('open');
}
function openSaCode(){
  rebuildPackage();
  const modal = $('saCodeModal');
  if(!modal) return;
  switchSaCodeTab('app');
  modal.classList.add('open');
}
function closeSaCode(){
  const modal = $('saCodeModal');
  if(modal) modal.classList.remove('open');
}
function switchSaCodeTab(tab){
  saCodeTab = tab;
  const area = $('saCodeArea');
  const tPkg = $('saCodeTabPkg');
  const tApp = $('saCodeTabApp');
  if(tPkg) tPkg.classList.toggle('on', tab === 'pkg');
  if(tApp) tApp.classList.toggle('on', tab === 'app');
  if(area){
    area.value = tab === 'pkg'
      ? (window.PKG || '')
      : buildEditableAppHTML();
  }
}
function saCopyText(text, msg){
  const done = () => showToast(msg);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove(); done();
    });
  } else {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove(); done();
  }
}
function copySaPkg(){
  rebuildPackage();
  if(!window.PKG) return;
  saCopyText(window.PKG, isEN() ? 'Copied package HTML.' : '설계도서 HTML을 복사했습니다.');
}
function copySaCode(){
  const area = $('saCodeArea');
  if(!area) return;
  saCopyText(area.value, isEN() ? 'Copied source code.' : '코드를 복사했습니다.');
}
function saveSaCode(){
  if(saCodeTab === 'pkg') downloadStaticReport();
  else downloadStandaloneApp();
}

function enhanceUI(){
  const tb = $('themeBtn');
  if(tb){
    const lab = document.createElement('label');
    lab.className = 'switch';
    lab.innerHTML = '<span>다크 모드</span><input type="checkbox" id="themeSw">';
    tb.replaceWith(lab);
    const sw = $('themeSw');
    sw.checked = document.documentElement.getAttribute('data-theme') === 'dark';
    sw.addEventListener('change', () => setTheme(sw.checked));
  }

  let touched = false;
  let lastOrient = null;
  let vpRaf = null;
  const z = $('zoom');
  const syncViewport = (forceZoom = false) => {
    const orient = applyAutoViewport();
    const orientChanged = lastOrient !== null && lastOrient !== orient;
    lastOrient = orient;
    if(orientChanged) touched = false;
    if(z && (forceZoom || orientChanged || !touched)){
      z.value = calcAutoZoom();
      setZoom();
    }
  };
  const onViewportChange = () => {
    if(vpRaf) cancelAnimationFrame(vpRaf);
    vpRaf = requestAnimationFrame(() => {
      vpRaf = null;
      syncViewport(false);
    });
  };
  const onOrientationFlip = () => {
    setTimeout(() => syncViewport(false), 100);
    setTimeout(() => syncViewport(false), 320);
  };
  window.addEventListener('resize', onViewportChange, { passive: true });
  window.addEventListener('orientationchange', onOrientationFlip);
  if(window.screen && window.screen.orientation && window.screen.orientation.addEventListener){
    window.screen.orientation.addEventListener('change', onOrientationFlip);
  }
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', onViewportChange, { passive: true });
  }
  syncViewport(true);

  if(z){
    z.addEventListener('input', () => { touched = true; });

    let fit = $('fitBtn');
    if(!fit){
      fit = document.createElement('button');
      fit.id = 'fitBtn';
      fit.type = 'button';
      fit.className = 'ghost ctrl-fit-btn';
      fit.textContent = '맞춤';
      const target = z.closest('.ctrl-zoom-row') || z.closest('.btns');
      if(target) target.appendChild(fit);
    }
    fit.onclick = () => {
      touched = false;
      syncViewport(true);
      const { w, h } = getViewportSize();
      showToast(isEN() ? `Auto-fitted to ${w}×${h} (${z.value}%)` : `${w}×${h} 해상도에 맞게 ${z.value}%로 조정했습니다.`);
    };
  }

  document.querySelectorAll('.card > h2').forEach(h => {
    h.addEventListener('click', () => h.parentElement.classList.toggle('collapsed'));
  });
}

const CARD_EN_TITLES = {
  '치수 입력': 'Project Inputs',
  '전체 설계도서 패키지 (자동 생성)': 'Full Design Package (Auto-Generated)',
  '평면도 (PLAN)': 'Floor Plan (PLAN)',
  '설비 도면 (E.P.)': 'MEP Plan (E.P.)',
  '정면도 (ELEVATION)': 'Front Elevation (ELEVATION)',
  '단면도 A-A (SECTION)': 'Section A-A (SECTION)',
  '구조 평면도 (S-101)': 'Structural Framing Plan (S-101)',
  '구조 상세도 (S-201)': 'Structural Details (S-201)',
  '전체 도면세트 (A-001 ~ S-201)': 'Full Drawing Set (A-001 ~ S-201)',
  '표지 및 도면목록': 'Cover & Drawing Index',
  '건축 일반사항 (A-001)': 'General Notes (A-001)',
  '창호 일람표 (A-401)': 'Door & Window Schedule (A-401)',
  '시방서 (초안)': 'Specifications (Draft)',
  '구조계산서 (개략)': 'Structural Calculation (Est.)',
  '조달청 발주기준 점검': 'Procurement Checklist (DPWH)',
  '단가 · 제비율 설정': 'Unit Prices & Rates (2026 DPWH)',
  '일위대가표': 'Unit Price Analysis (DUPA)',
  '물량 내역서': 'Bill of Quantities (BOQ)',
  '공사금액 세부내역서': 'Detailed Cost Breakdown (BOQ)',
  '물량 산출근거서': 'Quantity Takeoff Basis',
  '원가계산서': 'Cost Summary (ABC)',
  '공사금액 집계표': 'Construction Cost Summary (ABC)',
  '2D 조감도 (A-050)': '2D Aerial Perspective (A-050)',
  '3D 내부 투어 · 워크스루': 'Interactive 3D Walkthrough'
};
const GROUP_EN_LABELS = { '입력': 'Inputs', '도면': 'Drawings', '문서': 'Documents', '원가': 'Cost', '3D·조감': '3D View' };

const STATIC_LABEL_MAP = [
  ['가로 (mm)', 'Width (mm)'],
  ['세로 (mm)', 'Depth (mm)'],
  ['층고 (mm)', 'Floor Height (mm)'],
  ['지상층 수', 'Above-Ground Floors'],
  ['방 개수', 'Bedrooms'],
  ['화장실 개수', 'Bathrooms'],
  ['데크 폭 (mm, 0=없음)', 'Deck Width (mm, 0=none)'],
  ['지하층 수 (0=없음)', 'Basement Floors (0=none)'],
  ['터파기 깊이 (mm)', 'Excavation Depth (mm)'],
  ['전기 (주황)', 'Electrical (Orange)'],
  ['통신 (초록)', 'Telecom (Green)'],
  ['기계설비 (보라)', 'Mechanical (Purple)'],
  ['평면 사진 불러오기', 'Load Floor Plan Image'],
  ['밑그림 투명도 (%)', 'Underlay Opacity (%)'],
  ['공사명', 'Project Name'],
  ['발주처', 'Client / Implementing Office'],
  ['설계자', 'Designer / Architect'],
  ['설계일자', 'Design Date'],
  ['콘크리트 f_ck (MPa)', "Concrete f'c (MPa)"],
  ['철근 f_y (MPa)', 'Rebar fy (MPa)'],
  ['허용지내력 q_a (kN/m²)', 'Bearing Capacity qa (kN/m²)'],
  ['활하중 LL (kN/m²)', 'Live Load LL (kN/m²)'],
  ['마감 고정하중 (kN/m²)', 'Superimposed DL (kN/m²)'],
  ['발주기관 구분', 'Agency Type'],
  ['추정 공사비 (억원)', 'Est. Budget (100M KRW)'],
  ['설비 레이어 표시', 'MEP Layer Visibility'],
  ['사진 밑그림 (선택)', 'Photo Underlay (Optional)'],
  ['프로젝트 정보', 'Project Information'],
  ['구조 설계 조건', 'Structural Design Criteria'],
  ['발주기준 점검 입력', 'Procurement Check Inputs'],
  ['HTML 패키지 저장', 'Save HTML Package'],
  ['PDF 내보내기', 'Export PDF'],
  ['엑셀(.xlsx) 저장', 'Save Excel (.xlsx)'],
  ['AutoCAD DXF 저장', 'Save AutoCAD DXF'],
  ['전체 PDF 내보내기', 'Export Full PDF'],
  ['전체 엑셀(.xlsx) 저장', 'Save Full Excel (.xlsx)'],
  ['전체 AutoCAD DXF 저장', 'Save Full AutoCAD DXF'],
  ['밑그림 지우기', 'Clear Underlay'],
  ['화면에 맞춤', 'Fit Screen'],
  ['맞춤', 'Fit'],
  ['SVG 저장', 'Save SVG'],
  ['기본 도면', 'Standard'],
  ['AutoCAD 스타일', 'AutoCAD Dark'],
  ['국가기관', 'National Gov.'],
  ['지방자치단체·기타', 'Local Gov. / Other'],
  ['다크 모드', 'Dark Mode'],
  ['축척', 'Scale'],
  ['도면 스타일', 'Style'],
  ['확대', 'Zoom']
];

function applyStaticTranslations(){
  const en = isEN();
  const lb = $('langBtn');
  if(lb) lb.textContent = en ? '한국어 · KRW' : 'EN · PHP';
  const wrap = document.querySelector('.wrap');
  if(wrap){
    const h1 = wrap.querySelector(':scope > h1');
    if(h1) h1.textContent = en ? 'Architectural Drawing Generator v2 (DPWH 2026)' : '건축도면 자동 생성기 v2';
    wrap.querySelectorAll('.card > h2').forEach(h => {
      if(!h.dataset.koTitle) h.dataset.koTitle = h.textContent.trim();
      h.textContent = en ? (CARD_EN_TITLES[h.dataset.koTitle] || h.dataset.koTitle) : h.dataset.koTitle;
    });
    const ctrlInfo = wrap.querySelector('.controls .info');
    if(ctrlInfo) ctrlInfo.textContent = en
      ? 'Pinch or use the slider to zoom drawings.'
      : '슬라이더나 두 손가락으로 도면을 확대·축소할 수 있습니다.';
  }
  const mapObj = new Map(STATIC_LABEL_MAP.map(([k, e]) => [k, e]));
  const revObj = new Map(STATIC_LABEL_MAP.map(([k, e]) => [e, k]));
  document.querySelectorAll('.wrap h3, .wrap button, .wrap option, .wrap .controls label, .wrap .card .form label, .wrap .card .chk label').forEach(el => {
    if(el.id === 'langBtn') return;
    const targetNode = Array.from(el.childNodes).find(n => n.nodeType === 3 && n.nodeValue.trim().length > 0);
    if(!targetNode) return;
    const raw = targetNode.nodeValue.trim();
    if(en && mapObj.has(raw)){
      targetNode.nodeValue = targetNode.nodeValue.replace(raw, mapObj.get(raw));
    } else if(!en && revObj.has(raw)){
      targetNode.nodeValue = targetNode.nodeValue.replace(raw, revObj.get(raw));
    }
  });
  document.querySelectorAll('[data-ko][data-en]').forEach(el => {
    el.textContent = en ? el.dataset.en : el.dataset.ko;
  });
  document.querySelectorAll('#presetRow .preset-chip[data-ko-label]').forEach(btn => {
    const meta = btn.querySelector('span');
    const metaHtml = meta ? ` <span>${meta.textContent}</span>` : '';
    btn.innerHTML = (en ? btn.dataset.enLabel : btn.dataset.koLabel) + metaHtml;
  });
  const hint = $('inputHint');
  if(hint){
    hint.innerHTML = en
      ? '※ Photo underlay is for reference only; walls are not auto-detected. Enter dimensions directly.<br>※ Default layout and symbols are preliminary examples. Licensed review is required before construction or permitting.'
      : '※ 사진은 밑그림으로만 깔리며, 벽을 자동으로 인식하지 않습니다. 사진을 보면서 치수를 직접 입력해 주세요.<br>※ 기본 배치와 기호는 예시입니다. 실제 시공·인허가 전에는 건축사 등 전문가의 검토가 필요합니다.';
  }
  document.querySelectorAll('.chips.tabs button').forEach(b => {
    const g = b.dataset.g;
    if(g) b.textContent = en ? (GROUP_EN_LABELS[g] || g) : g;
  });
  syncStandaloneChrome();
}

let refreshSubChipsFn = null;
function setLang(lang, silent = false){
  const next = lang === 'en' ? 'en' : 'ko';
  LANG = next;
  try { localStorage.setItem('arch-lang', next); } catch {}
  document.documentElement.setAttribute('lang', next);
  applyPricingPreset(next === 'en' ? 'PH' : 'KR', { silent: true });
  applyStaticTranslations();
  if(refreshSubChipsFn) refreshSubChipsFn();
  buildSettings();
  render();
  window.dispatchEvent(new CustomEvent('arch:lang', {
    detail: { lang: next, pricingMode: PRICING_MODE, currency: CURR(), presetLabel: isPH() ? PRESET_PH_2026.label : PRESET_KR_2026.label }
  }));
  if(!silent){
    showToast(next === 'en'
      ? 'Switched to English · Applied Philippines DPWH 2026 rates (PHP)'
      : '한국어 전환 · 2026 참고 기준 단가 자동 적용 (KRW · 원문 대조 필요)');
  }
}
window.__archSetLang = (lang) => setLang(lang, false);
window.__archGetLang = () => LANG;

function enhanceTabs(){
  const wrap = document.querySelector('.wrap');
  const ctrl = document.querySelector('.controls');
  if(!wrap || !ctrl) return;
  const pkgCard = [...wrap.children].find(el => el.classList.contains('card') && el.querySelector(':scope > h2') && /패키지|Package/.test(el.querySelector(':scope > h2').textContent));
  const inputCard = [...wrap.children].find(el => el.classList.contains('card') && !el.classList.contains('controls') && !el.querySelector(':scope > h2'));
  if(inputCard){
    const h = document.createElement('h2'); h.textContent = '치수 입력';
    inputCard.prepend(h);
    if(pkgCard) pkgCard.before(inputCard);
  }
  const cards = [...wrap.children].filter(el => el.classList.contains('card') && !el.classList.contains('controls') && el.querySelector(':scope > h2'));
  const groupOf = t => /치수 입력|Project Inputs/.test(t) ? '입력'
    : /2D 조감도|3D 내부|Aerial|Walkthrough|3D/.test(t) ? '3D·조감'
    : /단가|일위대가|원가|내역서|산출근거|Unit|BOQ|Cost|Quantity/.test(t) ? '원가'
    : /시방서|창호|구조계산|발주기준|패키지|일반사항|도면목록|Spec|Door|Calc|Procure|Package|General|Cover/.test(t) ? '문서' : '도면';
  cards.forEach(c => {
    const h = c.querySelector(':scope > h2');
    h.dataset.koTitle = h.dataset.koTitle || h.textContent.trim();
    c.dataset.group = groupOf(h.dataset.koTitle);
    c.classList.remove('collapsed');
  });

  const nav = document.createElement('nav'); nav.className = 'chips tabs sa-standalone-hide';
  const sub = document.createElement('nav'); sub.className = 'chips sub';
  ['입력', '도면', '문서', '원가', '3D·조감'].forEach(g => {
    const b = document.createElement('button'); b.type = 'button';
    b.textContent = isEN() ? GROUP_EN_LABELS[g] : g;
    b.dataset.g = g;
    b.onclick = () => showGroup(g);
    nav.appendChild(b);
  });
  ctrl.after(nav); nav.after(sub);

  let currentGroup = '입력', currentCard = null;
  function showGroup(g, card = null){
    currentGroup = g; currentCard = card;
    nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.g === g));
    document.querySelectorAll('[data-sa-g]').forEach(b => b.classList.toggle('on', b.dataset.saG === g));
    const inG = cards.filter(c => c.dataset.group === g);
    cards.forEach(c => c.style.display = 'none');
    sub.innerHTML = '';
    sub.style.display = inG.length <= 1 ? 'none' : '';
    if(inG.length > 1){
      const all = document.createElement('button');
      all.type = 'button';
      all.textContent = isEN() ? 'All' : '전체'; if(!card) all.classList.add('on');
      all.onclick = () => showGroup(g);
      sub.appendChild(all);
    }
    inG.forEach(c => {
      if(inG.length > 1){
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = c.querySelector(':scope > h2').textContent.replace(/\s*\(.*\)\s*$/, '').slice(0, 16);
        if(c === card) b.classList.add('on');
        b.onclick = () => showGroup(g, c);
        sub.appendChild(b);
      }
      c.style.display = (!card || c === card) ? '' : 'none';
    });
    window.dispatchEvent(new CustomEvent('arch:group', { detail: { group: g } }));
    if(g === '3D·조감'){
      updateBirdEyeView();
      setTimeout(() => { window.__arch3D && window.__arch3D.ensureInit(); }, 40);
    }
  }
  refreshSubChipsFn = () => showGroup(currentGroup, currentCard);
  window.__archShowGroup = (g) => {
    showGroup(g);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  showGroup('입력');
}

function computeRenderSig(){
  const gv = id => { const e = $(id); return e ? (e.type === 'checkbox' ? (e.checked ? '1' : '0') : e.value) : ''; };
  return [
    gv('W'), gv('D'), gv('H'), gv('rooms'), gv('baths'), gv('deck'), gv('fl'), gv('bfl'), gv('excD'),
    gv('lyE'), gv('lyC'), gv('lyM'), gv('op'), gv('scale'), gv('dwgStyle'),
    gv('stairType'), gv('stairPos'),
    gv('pname'), gv('client'), gv('designer'), gv('ddate'),
    gv('fck'), gv('fy'), gv('qa'), gv('ll'), gv('dlf'), gv('org'), gv('cost'),
    LANG, PRICING_MODE, activeCfgFloor, activeViewFloor, activeSheetFilter,
    _beOpt.mode, _beOpt.mood, _beOpt.angle,
    photoData ? photoData.length : 0,
    JSON.stringify(floorConfigs),
    JSON.stringify(PRICE),
    JSON.stringify(CFG)
  ].join('|');
}

function render(force = false){
  try {
    const _rSig = computeRenderSig();
    if(!force && _rSig === _lastRenderSig && window.SHEETS && window.SHEETS.length){
      return;
    }
    clearRenderCaches();
    _lastRenderSig = _rSig;
    const W = Math.max(1000, numOr('W', 10000)), D = Math.max(1000, numOr('D', 7000)), H = Math.max(2000, numOr('H', 2700));
    const nR = Math.min(6, Math.max(1, Math.round(numOr('rooms', 3))));
    const nB = Math.min(7, Math.max(1, Math.round(numOr('baths', 4))));
    const deck = numOr('deck', 0);
    const BF = Math.max(0, Math.round(numOr('bfl', 0)));
    const layers = {
      elec: $('lyE') ? $('lyE').checked : true,
      comm: $('lyC') ? $('lyC').checked : true,
      mech: $('lyM') ? $('lyM').checked : true
    };
    const opacity = numOr('op', 40) / 100;
    const c = structCalc(W, D, nR, nB, H);
    const F = Math.max(1, Math.round(c.F || 1));

    const cm = costModel(W, D, H, nR, nB, c);
    window.__archStats = Object.assign(window.__archStats || {}, { estTotal: cm.total, estDirect: cm.D });

    const DEN = scaleDen();
    const isCad = $('dwgStyle') && $('dwgStyle').value === 'cad';
    const floorKeys = getFloorKeys(F, BF);
    if(!floorKeys.includes(activeCfgFloor)) activeCfgFloor = floorKeys.includes('1F') ? '1F' : floorKeys[0];
    if(!floorKeys.includes(activeViewFloor)) activeViewFloor = floorKeys.includes('1F') ? '1F' : floorKeys[0];
    renderFloorCfgUI(W, D, H, nR, nB, F, BF);
    renderPreviewFloorTabs(F, BF);

    const viewSpec = getFloorSpec(activeViewFloor, W, D, H, nR, nB, F, BF);
    if(viewSpec.isBase){
      setHTMLFast('plan',  applyScale(basementPlan(W, D, viewSpec.nR, viewSpec.levelNum, viewSpec.nB, viewSpec, {layers}), DEN));
      setHTMLFast('equip', applyScale(basementPlan(W, D, viewSpec.nR, viewSpec.levelNum, viewSpec.nB, viewSpec, {equip: true}), DEN));
    } else {
      const viewDeck = activeViewFloor === '1F' ? deck : 0;
      const viewPhoto = activeViewFloor === '1F' ? photoData : null;
      setHTMLFast('plan',  applyScale(plan(W, D, viewSpec.nR, viewSpec.nB, {layers, photo: viewPhoto, opacity, deck: viewDeck, floorSpec: viewSpec}), DEN));
      setHTMLFast('equip', applyScale(plan(W, D, viewSpec.nR, viewSpec.nB, {equip: true, deck: 0, floorSpec: viewSpec}), DEN));
    }
    setHTMLFast('elev',      applyScale(cachedFrag('elev_south', () => elev(W, H, F, BF, 'south', D, nR, nB)), DEN));
    setHTMLFast('sect',      applyScale(cachedFrag('sect_aa', () => sect(W, H, F, BF, D, nR, nB)), DEN));
    setHTMLFast('list',      cardExportBar('표지 · 개요 · 도면목록','Cover & Index',"{parts:['summary']}",{xlsx:true}) + drawingList(W, D, H, nR, nB, deck));
    setHTMLFast('gen',       cardExportBar('건축 일반사항 (A-001)','General Notes (A-001)',"{items:['sheet:A-001']}") + cachedFrag('gen', () => generalNotes(W, D, H, nR, nB, deck)));
    setHTMLFast('door',      cardExportBar('창호 일람표 (A-401)','Door & Window Schedule (A-401)',"{items:['sheet:A-401']}",{xlsx:true}) + cachedFrag('door', () => doorSchedule(W, D, nR, nB, F, BF, H)));
    setHTMLFast('struct',    applyScale(structPlan(W, D, viewSpec.nR, viewSpec.nB, viewSpec), DEN));
    setHTMLFast('proc',      cardExportBar('발주기준 점검','Procurement Checklist',"{items:['pkg-proc']}",{xlsx:true}) + cachedFrag('proc', () => procCheck()));
    setHTMLFast('calc',      cardExportBar('구조계산서 (개략)','Structural Calculation',"{items:['pkg-calc']}",{xlsx:true}) + cachedFrag('calc', () => calcHTML(c)));
    setHTMLFast('detail',    cardExportBar('구조 상세도 (S-201)','Structural Details (S-201)',"{items:['sheet:S-201']}") + cachedFrag('detail', () => detailHTML(c)));
    setHTMLFast('spec',      cardExportBar('시방서 (초안)','Specifications (Draft)',"{items:['pkg-spec']}",{xlsx:true}) + cachedFrag('spec', () => specHTML(c)));
    setHTMLFast('est',       cardExportBar('공사금액 세부내역서 (BOQ)','Detailed Cost Breakdown (BOQ)',"{items:['pkg-boq']}",{xlsx:true}) + estimateHTMLv3(W, D, H, nR, nB, c));
    setHTMLFast('basis',     cardExportBar('물량 산출근거서','Quantity Takeoff Basis',"{items:['pkg-basis']}",{xlsx:true}) + cachedFrag('basis', () => basisHTML(W, D, H, nR, nB, c)));
    setHTMLFast('unitp',     cardExportBar('일위대가표 (DUPA)','Unit Price Analysis (DUPA)',"{items:['pkg-dupa']}",{xlsx:true}) + cachedFrag('unitp', () => unitPriceHTML(W, D, H, nR, nB, c)));
    setHTMLFast('costsheet', costSheetHTML(W, D, H, nR, nB, c));
    setHTMLFast('birdEye',   birdEyeSVG(W, D, H, nR, nB, F, BF, deck, _beOpt));
    if(window.__arch3D) window.__arch3D.sync();

    const sheets = sheetList(W, D, H, nR, nB, deck, layers, opacity, c).concat(archExtra(W, D, H, nR, nB, deck, c)).sort(sheetSort);
    sheets.forEach(s => { if(s.svg && s.scale === '1/50'){ s.svg = applyScale(s.svg, DEN); s.scale = '1/' + DEN; } });
    window.SHEETS = sheets;
    setHTMLFast('sheets', sheetIndexHTML(sheets) + sheetsScreenHTML(sheets));
    document.querySelectorAll('.drawing').forEach(d => d.classList.toggle('cad', !!isCad));
    lastPkgArgs = [W, D, H, nR, nB, deck, c, sheets];
    pkgDirty = true;
    window.PKG = '';
    renderPartExportUI();
    const dwgCount = sheets.filter(s=>s.svg).length;
    const docCount = sheets.filter(s=>s.html).length + 4;
    const areaSqm = (W*D*(F+BF)/1e6).toFixed(1);
    const updatedAt = new Date().toLocaleTimeString(isEN() ? 'en-PH' : 'ko-KR');
    const estFmt = isPH() ? `₱${fmt(cm.total)}` : `${fmt(cm.total)}원`;
    $('pkgInfo').textContent = isEN()
      ? `Auto-generated (${BF>0 ? `B${BF}/` : ''}${F}F) · ${dwgCount} drawings + ${docCount} docs · Est. ABC ${estFmt} (DPWH 2026) · ${updatedAt}`
      : `자동 생성 완료 (${BF>0 ? `지하${BF}층/` : ''}지상${F}층) · 도면 ${dwgCount}매 + 문서 ${docCount}종 · 개략 공사비 ${estFmt} (조달청 2026) · 갱신 ${updatedAt}`;
    $('summary').textContent = isEN()
      ? `${BF>0 ? `B${BF}/` : ''}${F}F · GFA approx. ${areaSqm} m² · ${nR} Room(s) · ${nB} Bath(s) · Deck ${deck} mm · Pricing: DPWH 2026 (PHP) · Underlay: ${photoData ? 'Active' : 'None'}`
      : `${BF>0 ? `지하${BF}층/` : ''}지상${F}층 · 전체 연면적 약 ${areaSqm}㎡ · 방 ${nR}개 · 화장실 ${nB}개 · 데크 폭 ${deck}mm · 단가: 조달청 2026 (KRW) · 사진 밑그림 ${photoData ? '사용 중' : '없음'}`;
    window.__archStats = {
      areaSqm, F, BF, nR, nB, deck, dwgCount, docCount, updatedAt,
      estTotal: cm.total, estDirect: cm.D, currency: CURR(), pricingMode: PRICING_MODE, lang: LANG
    };
    updateInputLiveBar(areaSqm, F, BF, nR, nB, cm.total);
    syncStandaloneChrome();
    window.dispatchEvent(new CustomEvent('arch:stats', { detail: window.__archStats }));
  } catch (err) {
    console.error('렌더링 오류:', err);
    showToast(isEN() ? 'Input error. Please check numeric values.' : '입력값 처리 중 오류가 발생했습니다. 숫자를 확인해 주세요.');
  }
}

function clearPhoto(){
  photoData = null;
  const el = $('photo');
  if(el) el.value = '';
  render();
  showToast(isEN() ? 'Cleared photo underlay.' : '사진 밑그림을 지웠습니다.');
}

function dl(id, name){
  const svg = document.querySelector(`#${id} svg`); if(!svg) return;
  triggerDownload(new Blob([svg.outerHTML], {type:'image/svg+xml'}), name);
}
function toggleTheme(){
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  setTheme(!dark);
}
let __lastZoomVal = '';
function setZoom(){
  const z = $('zoom');
  if(!z) return;
  if(z.value === __lastZoomVal) return;
  __lastZoomVal = z.value;
  document.documentElement.style.setProperty('--zoom', z.value);
  const zv = $('zoomVal');
  if(zv) zv.textContent = z.value + '%';
}
function applyDwgStyle(){
  const el = $('dwgStyle');
  const isCad = el && el.value === 'cad';
  document.querySelectorAll('.drawing').forEach(d => d.classList.toggle('cad', isCad));
  pkgDirty = true;
}

function initArchApp(){
  if(window.__archInitDone) return;
  window.__archInitDone = true;
  if(!document.getElementById('arch-root') && !__pristineStandaloneHtml){
    __pristineStandaloneHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  }
  try {
    const baked = window.__ARCH_BAKED_STATE;
    let savedTheme = null;
    let savedLang = null;
    try {
      savedTheme = localStorage.getItem('arch-theme');
      savedLang = localStorage.getItem('arch-lang');
    } catch {}
    if(baked && (baked.theme === 'dark' || baked.theme === 'light')){
      setTheme(baked.theme === 'dark');
    } else if(savedTheme === 'dark' || savedTheme === 'light'){
      setTheme(savedTheme === 'dark');
    } else if(document.documentElement.getAttribute('data-theme') !== 'dark'){
      setTheme(false);
    }
    LANG = (baked && (baked.lang === 'en' || baked.lang === 'ko'))
      ? baked.lang
      : (savedLang === 'en' ? 'en' : 'ko');
    applyPricingPreset(LANG === 'en' ? 'PH' : 'KR', { silent: true });

    const photoEl = $('photo');
    if(photoEl){
      photoEl.addEventListener('change', e => {
        const f = e.target.files[0]; if(!f) return;
        const r = new FileReader();
        r.onload = () => { photoData = r.result; render(); showToast(isEN() ? 'Loaded photo underlay.' : '사진 밑그림을 불러왔습니다.'); };
        r.readAsDataURL(f);
      });
    }
    const z = $('zoom');
    if(z) z.value = calcAutoZoom();
    loadInputsLocal(true);
    buildSettings();
    setZoom();
    enhanceUI();
    enhanceTabs();
    applyStaticTranslations();
    if(refreshSubChipsFn) refreshSubChipsFn();
    render();
    window.dispatchEvent(new CustomEvent('arch:lang', {
      detail: { lang: LANG, pricingMode: PRICING_MODE, currency: CURR(), presetLabel: isPH() ? PRESET_PH_2026.label : PRESET_KR_2026.label }
    }));
  } catch (err) {
    console.error('초기화 오류:', err);
    showToast(isEN() ? 'Initialization error.' : '초기화 중 오류가 발생했습니다.');
  }
}

if(document.readyState === 'loading'){
  window.addEventListener('DOMContentLoaded', initArchApp);
} else {
  initArchApp();
}
