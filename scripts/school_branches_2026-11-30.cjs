#!/usr/bin/env node
// 2026-11-30 — 학교 페이지 7장의 지점 구성을 기준본 주요 학교 목록대로 (사장님 11-30 "네, 고쳐줘" — 11-27 "학교 목록은 시트대로").
//   11-27 반영(data_2026-11-27.cjs)은 남는 학교 페이지의 지점 카드 구성을 그대로 두었다(카드 수가 바뀌면 상담 폼 꼴과 교습비 줄까지 바뀌어 따로 보려고).
//   다른 여섯 사이트는 자료에서 다시 만들어 맞춰졌고, 11-30 독립 검토가 center 만 남았다고 짚었다.
//   태원고·돌마고·송림고 + 야탑점, 화접중 + 별내점 / 덕송초·한별초·퇴계원고등학교 − 별내점.
// 꼴은 생성기(쌍둥이 와와 저장소 scripts/build_extra_pages.py school_page_html, git 밖)와 같다 — fee_disclosure.py·form_privacy.py 출력을 옮겨 썼고,
//   지금 지점 목록으로 다시 만들어 페이지와 글자까지 같은지 먼저 본다(다르면 멈춘다).
// 무엇을:
//   - 지점 카드: 새로 든 지점은 기존 카드 뒤에 붙인다(대표 지점과 본문은 기존 첫 지점 그대로 — 성남 세 장은 학교에서 가까운 이매점: 돌마고 이매점 500m · 야탑점 2.6km.
//     화접중은 원래부터 별가람점이 첫 카드다(가장 가까운 곳은 별내중앙점(모두) 0.56km — 순서는 손대지 않았다).
//     생성기는 자료 순서(야탑점·별내점이 앞)로 만들므로 페이지를 다시 만들면 대표가 바뀐다 — 그때 이 스크립트는 '목표가 표와 다름'으로 멈춘다:
//     카드 순서를 PAGES.expect 대로 되돌릴지(대표 문장·숨은 동까지) 정하고 돌린다.
//     빠진 지점 카드는 뺀다. 카드 '📚 가능 과목'은 그 지점이 이 학교급에서 여는 과목(school_text_2026-11-25.cjs ③ 기준).
//   - 'N개 지점'(설명문·og 설명문·첫 화면)과 안내 글 '지점(N곳)'의 수.
//   - 대표 지점이 빠진 페이지(덕송초·한별초·퇴계원고등학교)는 본문 변주 문장의 대표 지점·대표 동 이름을 새 대표(남는 첫 지점)로 —
//     생성기가 같은 씨앗(학교 이름)으로 만들면 나오는 글과 같다(문장 틀은 그대로, 이름만). 스크립트 안(GR 등)은 건드리지 않는다.
//   - '○○ 학생, 이 과목들로 수업 가능합니다' 동×과목 단추: 생성기 규칙(지점 순서대로 그 지점이 여는 합집합 과목, 같은 주소는 한 번,
//     지점 하나를 다 넣은 뒤 6개 이상이면 멈춤). 학교급으로 거르는 일은 뒤의 school_text ④.
//   - 수강료: 교습비 표·등록 명칭 줄(fee_disclosure.py fee_section 과 같은 출력).
//   - 상담 창: 안내 줄('신청 지점'), 숨은 지점 칸 ↔ '희망 지점' 고르기 칸, 숨은 동 칸(대표 지점 동), 희망 과목 단추(카드 지점 과목 합집합, 폼 순서).
//     학년·과목 끄기 자료(GR)와 묶음 합집합은 이 스크립트 뒤에 form_grade_filter_2026-11-25.cjs·form_brand_group_2026-11-27.cjs 를 다시 돌려 넣는다.
//   - 바뀐 페이지는 page-updated(data-iso·최종 업데이트)를 TODAY 로. 사이트맵 lastmod 는 따로(scripts/_README.md).
//   과목 낱말(설명문·본문의 과목 목록·'전 과목'·'수능')은 뒤에 school_text_2026-11-25.cjs 를 다시 돌려 맞춘다.
//   다시 돌리면: 이미 맞은 페이지는 0장(카드 지점이 목표와 같으면 건너뛴다). 줄 끝(CRLF/LF)은 파일마다 원래대로.
// 사용: node scripts/school_branches_2026-11-30.cjs [--write]   (작업 폴더 밖에서 돌릴 땐 CENTER_ROOT, 기준본은 BRANCH_SRC)
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = process.env.CENTER_ROOT || path.resolve(__dirname, '..');
const GROUP = path.resolve(ROOT, '..');
const BASE = process.env.BRANCH_SRC || path.join(GROUP, 'wstudycenter.com', 'data', 'branches.json');
const WRITE = process.argv.includes('--write');
const TODAY = '2026-11-30';

const base = Object.values(JSON.parse(fs.readFileSync(BASE, 'utf8').replace(/^﻿/, '')));
const byName = Object.fromEntries(base.map((b) => [b.name, b]));
const bySlug = {}; for (const b of base) bySlug[`${b.region_slug}/${b.district_slug}/${b.branch_slug}`] = b;

// 고칠 페이지와 목표(기준본에서 다시 세어 이 표와 다르면 멈춘다 — 표는 확인용)
const PAGES = [
  { dir: 'gyeonggi/seongnam', school: '태원고', expect: ['이매점', '야탑점'] },
  { dir: 'gyeonggi/seongnam', school: '돌마고', expect: ['이매점', '야탑점'] },
  { dir: 'gyeonggi/seongnam', school: '송림고', expect: ['이매점', '야탑점'] },
  { dir: 'gyeonggi/namyangju', school: '화접중', expect: ['별가람점', '별내중앙점(모두)', '별내점'] },
  { dir: 'gyeonggi/namyangju', school: '덕송초', expect: ['별가람점'] },
  { dir: 'gyeonggi/namyangju', school: '한별초', expect: ['별내중앙점(모두)'] },
  { dir: 'gyeonggi/namyangju', school: '퇴계원고등학교', expect: ['퇴계원점'] },
];

const SUBJ = ['국어', '영어', '수학', '과학', '사회'];
const FORM_ORDER = ['국어', '영어', '수학', '사회', '과학'];
const SLUG = { 국어: 'korean', 영어: 'english', 수학: 'math', 과학: 'science', 사회: 'social' };
const EMOJI = { 국어: '📖', 영어: '🔤', 수학: '🧮', 과학: '🔬', 사회: '🌏' };
const LEVEL_OF_GRADE = (g) => (g[0] === '초' ? 'elem' : g[0] === '중' ? 'mid' : 'high');
const schoolLevel = (n) => (/(초|초등학교)$/.test(n) ? 'elem' : /(중|여중|중학교)$/.test(n) ? 'mid' : /(고|여고|고등학교)$/.test(n) ? 'high' : null);
const schoolKey = (n) => String(n).replace(/\s/g, '').replace(/(초|중|고)(등학교|학교)$/, '$1'); // 퇴계원고등학교 = 퇴계원고 (생성기 짝과 같음)
const gradesOf = (b, s) => ((b.grades_by_subject || {})[s] || '').split(',').map((x) => x.trim()).filter(Boolean);
const atLevel = (b, lv) => (b.subjects || []).filter((s) => SUBJ.includes(s) && gradesOf(b, s).some((g) => LEVEL_OF_GRADE(g) === lv)); // 지점 자료의 과목 순서(생성기·school_text ③ 와 같게)

// ---- fee_disclosure.py 옮김 ----
const FEE_LABEL = { elem: '초등', mid: '중등', high: '고등' };
const TIERS = { A: { elem: [160000, 230000, 370000], mid: [172000, 247000, 397000], high: [195000, 280000, 450000] }, B: { elem: [140000, 200000, 320000], mid: [152000, 217000, 347000], high: [175000, 250000, 400000] } };
const FEE_BASE = '교육청 등록 기준 공시 금액(학년·주당 수업 횟수별 월 교습비, 원)';
const LINK_STYLE = 'color:#0369A1;font-weight:700;text-decoration:none;';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const won = (n) => Number(n).toLocaleString('en-US');
const tierOf = (b) => (/A/.test(b.fee_type || '') ? 'A' : 'B');
const minutes = (v) => { const m = String(v == null ? '' : v).match(/\d+/); const n = m ? parseInt(m[0], 10) : 0; return n > 20 ? n : 0; };
function timeText(b, levels) {
  const ok = [], ng = [];
  for (const k of levels) { const n = minutes(b['time_' + k]); if (n) ok.push(`${FEE_LABEL[k]} ${n}분`); else ng.push(FEE_LABEL[k]); }
  if (!ok.length) return '상담 시 안내';
  return ok.join(', ') + (ng.length ? ` (${ng.join('·')}은 상담 시 안내)` : '');
}
function tableHtml(tier, levels) {
  const rows = levels.map((k) => { const p = TIERS[tier][k]; return `<tr><td>${FEE_LABEL[k]}</td><td>${won(p[0])}</td><td>${won(p[1])}</td><td>${won(p[2])}</td></tr>`; });
  return '<table class="fee-table fee-table-compact">\n    <thead><tr><th>학년</th><th>주2회</th><th>주3회</th><th>주5회</th></tr></thead>\n    <tbody>\n      ' + rows.join('\n      ') + '\n    </tbody>\n  </table>';
}
function relHref(from, b) {
  const to = [b.region_slug, b.district_slug, b.branch_slug];
  let i = 0; while (i < from.length && i < to.length && from[i] === to[i]) i++;
  return '../'.repeat(from.length - i) + to.slice(i).join('/') + '/';
}
function legalHtml(b, levels, from) {
  const doc = b.fee_link ? `<a class="fee-doc-link" href="${esc(b.fee_link)}" target="_blank" rel="noopener" style="${LINK_STYLE}">교습비 공시 자료</a> · ` : '';
  return `<div class="fee-legal"><span><b>${esc(b.name)}</b> ${esc(b.office)}(${esc(b.reg)})</span><span>1회 수업 시간: ${esc(timeText(b, levels))}</span><span>${doc}<a href="${relHref(from, b)}#fee" style="${LINK_STYLE}">${esc(b.name)} 수강료 안내</a></span></div>`;
}
function feeSection(title, bs, levels, from) {
  const groups = [];
  for (const b of bs) { const t = tierOf(b); let g = groups.find((x) => x.tier === t); if (!g) { g = { tier: t, items: [] }; groups.push(g); } g.items.push(b); }
  const disc = bs.length === 1 ? `${FEE_BASE}입니다. 자세한 시간, 횟수는 상담 시 조율합니다.`
    : groups.length === 1 ? `${FEE_BASE}입니다. 아래 지점들은 등록 금액이 같습니다. 1회 수업 시간은 지점별로 적었습니다.`
      : `${FEE_BASE}입니다. 지점마다 등록 금액이 달라 지점별로 나눠 적었습니다.`;
  let body = '';
  for (const g of groups) {
    if (groups.length > 1) body += `<div class="fee-mini-label" style="margin-top:14px;">${esc(g.items.map((b) => b.name).join('·'))}</div>`;
    body += tableHtml(g.tier, levels) + g.items.map((b) => legalHtml(b, levels, from)).join('');
  }
  return `<section class="fee-mini-section" id="fee"><div class="fee-mini-inner"><h3 class="fee-mini-title">${esc(title)}</h3><p class="fee-disclaimer">${disc}</p>${body}</div></section>`;
}

// ---- build_extra_pages.py · form_privacy.py 옮김 ----
function cardHtml(b, lv) {
  return `
    <a href="../../${b.branch_slug}/" style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:20px;text-decoration:none;color:inherit;box-shadow:0 2px 8px rgba(0,0,0,0.04);display:block;">
      <div style="font-size:11px;color:#0369A1;font-weight:700;margin-bottom:6px;">${b.region} ${b.district} · ${b.dong || ''}</div>
      <div style="font-size:18px;font-weight:900;color:#1E293B;margin-bottom:8px;">🏢 ${b.name}</div>
      <div style="font-size:13px;color:#64748B;line-height:1.6;margin-bottom:10px;">📌 ${b.nearby_text || b.address || ''}</div>
      <div style="font-size:12px;color:#475569;margin-bottom:8px;"><strong>📚 가능 과목:</strong> ${atLevel(b, lv).join(' · ')}</div>
      <div style="margin-top:12px;color:#0369A1;font-weight:700;font-size:13px;">→ ${b.name} 자세히 보기</div>
    </a>`;
}
const BTN_STYLE = 'display:inline-block;padding:10px 20px;background:#fff;border:2px solid #0369A1;color:#0369A1;border-radius:50px;text-decoration:none;font-weight:700;font-size:14px;';
function dongButtons(bs) {
  const union = SUBJ.filter((s) => bs.some((b) => (b.subjects || []).includes(s)));
  const out = [], seen = new Set();
  for (const b of bs) {
    if (!b.dong) continue;
    for (const s of union.filter((x) => (b.subjects || []).includes(x))) {
      const link = `../../dong/${b.dong}/${SLUG[s]}/`;
      if (seen.has(link)) continue;
      seen.add(link);
      out.push(`<a href="${link}" style="${BTN_STYLE}">${EMOJI[s]} ${b.dong} ${s}학원</a>`);
    }
    if (out.length >= 6) break;
  }
  return out;
}
function branchSelect(bs, i = '      ') {
  if (bs.length < 2) return '';
  const opts = bs.map((b) => `${i}    <option value="${esc(b.name)}" data-sido="${esc(b.region)}" data-sgg="${esc(b.district || b.region)}" data-dong="${esc(b.dong)}">${esc([b.district, b.dong].filter(Boolean).join(' '))} · ${esc(b.name)}</option>`);
  return [`${i}<div class="form-group">`, `${i}  <label class="form-label">희망 지점 <span style="color:red">*</span></label>`, `${i}  <select class="form-select" id="fs-branch" name="지점" required>`, `${i}    <option value="">지점 선택</option>`, ...opts, `${i}  </select>`, `${i}</div>`].join('\n') + '\n';
}

// ---- 도우미 ----
function one(h, re, fn, what) { let n = 0; const r = h.replace(re, (...a) => { n++; return fn(...a); }); if (n !== 1) throw new Error(`${what}: ${n}곳`); return r; }
function subjectChecks(h, subjects, what) { // data_2026-11-27.cjs 와 같은 셈(지금 꼴을 지키고 빠진 과목은 빼고 생긴 과목은 폼 순서 자리에)
  return one(h, /<div class="subject-checks">([\s\S]*?)<\/div>/, (m, inner) => {
    const found = [...inner.matchAll(/<label( class="checked")?><input type="checkbox" name="과목" value="([^"]+)"( checked)?>([^<]*)<\/label>/g)];
    if (!found.length) throw new Error('희망 과목 label 없음 ' + what);
    const have = new Map(found.map((x) => [x[2], x[0]]));
    const lab = (s) => have.get(s) || `<label><input type="checkbox" name="과목" value="${s}">${s}</label>`;
    const order = FORM_ORDER.filter((s) => subjects.includes(s));
    if (inner.includes('\n')) { const ind = (inner.match(/\n([ \t]*)<label/) || [])[1] || '          '; const tail = (inner.match(/\n([ \t]*)$/) || [])[1] || '        '; return '<div class="subject-checks">' + order.map((s) => '\n' + ind + lab(s)).join('') + '\n' + tail + '</div>'; }
    const sep = /<\/label>\s+<label/.test(inner) ? ' ' : '';
    return '<div class="subject-checks">' + inner.match(/^\s*/)[0] + order.map(lab).join(sep) + inner.match(/\s*$/)[0] + '</div>';
  }, '희망 과목 ' + what);
}
// 스크립트 밖 글자만 바꾼다(GR 같은 자료를 건드리지 않게)
function replaceOutsideScripts(h, from, to) {
  let n = 0;
  const parts = h.split(/(<script[\s\S]*?<\/script>)/);
  for (let i = 0; i < parts.length; i += 2) { const c = parts[i].split(from).length - 1; if (c) { n += c; parts[i] = parts[i].split(from).join(to); } }
  return [parts.join(''), n];
}
const CARD_RE = /\n    <a href="\.\.\/\.\.\/([a-z0-9-]+)\/" style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;[^"]*">[\s\S]*?<\/a>/g;
const GRID_OPEN = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">';

const stat = { edited: [], skipped: [], notes: [] };
for (const P of PAGES) {
  const rel = `${P.dir}/school/${P.school}/index.html`;
  const f = path.join(ROOT, rel);
  const raw = fs.readFileSync(f, 'utf8');
  const crlf = raw.includes('\r\n');
  const orig = crlf ? raw.replace(/\r\n/g, '\n') : raw;
  const [rs, ds] = P.dir.split('/');
  const lv = schoolLevel(P.school);
  if (!lv) throw new Error('학교급을 모름 ' + rel);
  const from = [rs, ds, 'school', P.school];

  // 지금 카드 지점
  const cards = [...orig.matchAll(CARD_RE)];
  const cur = cards.map((m) => bySlug[`${rs}/${ds}/${m[1]}`]);
  if (!cur.length || cur.some((b) => !b)) throw new Error('카드 지점 매칭 실패 ' + rel);
  // 목표: 이 시군구에서 이 학교를 주요 학교로 적은 지점(기존 카드 순서 + 새로 든 지점은 기준본 순서로 뒤에)
  const key = schoolKey(P.school);
  const listing = base.filter((b) => b.region_slug === rs && b.district_slug === ds && (b[`schools_${lv}`] || []).some((n) => schoolKey(n) === key));
  // 다른 시군구에서 같은 이름 학교를 적은 지점(다른 학교일 수 있다 — 생성기는 경우에 따라 합쳐 온다). 있으면 알리기만 한다
  const elsewhere = base.filter((b) => !(b.region_slug === rs && b.district_slug === ds) && (b[`schools_${lv}`] || []).some((n) => schoolKey(n) === key));
  if (elsewhere.length) stat.notes.push(`${rel}: 다른 시군구에도 같은 이름 학교를 적은 지점 — ${elsewhere.map((b) => `${b.name}(${b.region} ${b.district})`).join(', ')} (카드에 넣지 않음)`);
  const want = [...cur.filter((b) => listing.includes(b)), ...listing.filter((b) => !cur.includes(b))];
  if (want.map((b) => b.name).join('|') !== P.expect.join('|')) throw new Error(`목표가 표와 다름 ${rel}: 셈 ${want.map((b) => b.name).join(',')} · 표 ${P.expect.join(',')}`);
  if (cur.map((b) => b.name).join('|') === want.map((b) => b.name).join('|')) { stat.skipped.push(rel + ' (이미 목표대로)'); continue; }

  // 1) 꼴 확인 — 지금 지점 목록으로 다시 만들어 페이지와 같은지
  for (let i = 0; i < cards.length; i++) if (cards[i][0] !== cardHtml(cur[i], lv)) throw new Error(`카드 꼴이 생성기 꼴과 다름 ${rel} ${cur[i].name}`);
  const feeRe = /<section class="fee-mini-section" id="fee">[\s\S]*?<\/section>/;
  const feeNow = (orig.match(feeRe) || [])[0];
  if (feeNow !== feeSection(`${P.school} 수강료 안내`, cur, [lv], from)) throw new Error('수강료 칸이 생성기 꼴과 다름 ' + rel);
  const BTN_RE = /(<h2 class="section-title" style="margin-bottom:6px;">[^<]*학생, 이 과목들로 수업 가능합니다<\/h2><\/div><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">)((?:<a href="\.\.\/\.\.\/dong\/[^"]+" style="[^"]*">[^<]*<\/a>)*)(<\/div>)/;
  const btnNow = orig.match(BTN_RE);
  if (!btnNow) throw new Error('과목 단추 칸 없음 ' + rel);
  const btnCurGen = dongButtons(cur).join('');
  if (btnNow[2] !== btnCurGen) stat.notes.push(`${rel}: 지금 과목 단추가 생성기 셈과 다름(뒤 스크립트가 거른 것) — 지금 ${[...btnNow[2].matchAll(/dong\/([^/]+)\/([a-z]+)\//g)].map((m) => m[1] + '/' + m[2]).join(',')}`);
  const selNow = (orig.match(/      <div class="form-group">\n        <label class="form-label">희망 지점 <span style="color:red">\*<\/span><\/label>\n        <select class="form-select" id="fs-branch" name="지점" required>\n[\s\S]*?\n        <\/select>\n      <\/div>\n/) || [])[0] || '';
  if (selNow !== branchSelect(cur)) throw new Error('희망 지점 칸이 생성기 꼴과 다름 ' + rel);
  const hidNow = (orig.match(/<form id="consultForm" autocomplete="off">\n      <input type="hidden" name="지점" value="([^"]*)">\n/) || [])[1];
  if ((cur.length === 1) !== Boolean(hidNow)) throw new Error('숨은 지점 칸과 카드 수가 안 맞음 ' + rel);

  // 2) 고치기
  let h = orig;
  const oldN = cur.length, newN = want.length;
  // 카드
  const start = cards[0].index, last = cards[cards.length - 1]; const end = last.index + last[0].length;
  if (h.slice(start - GRID_OPEN.length - 1, start).indexOf(GRID_OPEN) < 0) throw new Error('카드 칸 시작이 예상과 다름 ' + rel);
  h = h.slice(0, start) + want.map((b) => (cur.includes(b) ? cards[cur.indexOf(b)][0] : cardHtml(b, lv))).join('') + h.slice(end);
  // 수
  let nCount = 0;
  h = h.replace(/와와학습코칭센터 (<strong>)?(\d+)개 지점/g, (m, s, n) => { if (+n !== oldN) throw new Error(`지점 수 ${n} ≠ ${oldN} ${rel}`); nCount++; return `와와학습코칭센터 ${s || ''}${newN}개 지점`; });
  h = one(h, /(와와학습코칭센터의 [^<(]* 지점\()(\d+)(곳\))/, (m, a, n, z) => { if (+n !== oldN) throw new Error(`지점(N곳) ${n} ≠ ${oldN} ${rel}`); return a + newN + z; }, '지점(N곳) ' + rel);
  if (!nCount) throw new Error('N개 지점 없음 ' + rel);
  // 과목 단추
  h = one(h, BTN_RE, (m, a, b, z) => a + dongButtons(want).join('') + z, '과목 단추 ' + rel);
  // 수강료
  h = one(h, feeRe, () => feeSection(`${P.school} 수강료 안내`, want, [lv], from), '수강료 ' + rel);
  // 상담 창 — 안내 줄·숨은 지점·숨은 동·희망 지점 칸·희망 과목
  h = one(h, /(<div style="font-size:13px;color:#64748B;margin-bottom:14px;">📍 학교: <strong>[^<]*<\/strong>)(?: · 신청 지점: <strong>[^<]*<\/strong>)?(<\/div>)/, (m, a, z) => a + (newN === 1 ? ` · 신청 지점: <strong>${esc(want[0].name)}</strong>` : '') + z, '안내 줄 ' + rel);
  h = one(h, /(<form id="consultForm" autocomplete="off">\n)(?:      <input type="hidden" name="지점" value="[^"]*">\n)?/, (m, a) => a + (newN === 1 ? `      <input type="hidden" name="지점" value="${esc(want[0].name)}">\n` : ''), '숨은 지점 ' + rel);
  h = one(h, /(      <input type="hidden" name="동" value=")([^"]*)(">\n)(?:      <div class="form-group">\n        <label class="form-label">희망 지점 [\s\S]*?\n        <\/select>\n      <\/div>\n)?/, (m, a, d, z) => a + esc(want[0].dong) + z + branchSelect(want), '숨은 동·희망 지점 ' + rel);
  h = subjectChecks(h, SUBJ.filter((s) => want.some((b) => (b.subjects || []).includes(s))), rel);
  // 대표 지점이 빠졌으면 본문 대표 지점·동 이름(스크립트 밖)
  const lead0 = cur[0], lead1 = want[0];
  const swaps = [];
  if (lead0 !== lead1) {
    // 이름이 다른 지점 이름·동 이름 안에 들어 있으면(중동점 ⊂ 신중동점 등) 글자 바꾸기가 엉뚱한 곳을 건드린다 — 손으로 본다
    for (const x of base) if (x !== lead0 && x.name.includes(lead0.name)) throw new Error(`대표 지점 이름 ${lead0.name} 이 ${x.name} 안에 있다 — 손으로 볼 것 ${rel}`);
    if (base.some((x) => x.dong !== lead0.dong && String(x.dong || '').includes(lead0.dong))) throw new Error(`대표 동 ${lead0.dong} 이 다른 동 이름 안에 있다 — 손으로 볼 것 ${rel}`);
    let n1; [h, n1] = replaceOutsideScripts(h, lead0.name, lead1.name); swaps.push(`${lead0.name} → ${lead1.name} ${n1}곳`);
    if (lead0.dong !== lead1.dong) {
      const stay = want.some((b) => b.dong === lead0.dong);
      if (!stay) { let n2; [h, n2] = replaceOutsideScripts(h, lead0.dong, lead1.dong); swaps.push(`${lead0.dong} → ${lead1.dong} ${n2}곳`); }
    }
  }
  // 빠진 지점이 스크립트 밖에 남았으면 멈춘다
  for (const b of cur) if (!want.includes(b)) { const left = h.split(/<script[\s\S]*?<\/script>/).join(' ').split(b.name).length - 1; if (left) throw new Error(`빠진 ${b.name} 이 본문에 ${left}곳 남음 ${rel}`); }
  // 날짜
  h = one(h, /(<div class="page-updated" data-iso=")\d{4}-\d{2}-\d{2}(")/, (m, a, z) => a + TODAY + z, 'data-iso ' + rel);
  h = one(h, /📅 최종 업데이트: \d{4}\.\d{2}\.\d{2}/, () => `📅 최종 업데이트: ${TODAY.replace(/-/g, '.')}`, '최종 업데이트 ' + rel);

  stat.edited.push(`${rel}: ${cur.map((b) => b.name).join('·')} → ${want.map((b) => b.name).join('·')} · 지점 수 ${oldN}→${newN}(${nCount + 1}곳) · 단추 ${dongButtons(cur).length}→${dongButtons(want).length}${swaps.length ? ' · 대표 ' + swaps.join(', ') : ''}`);
  if (WRITE) fs.writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h, 'utf8');
}
console.log(`바꿈 ${stat.edited.length} · 건너뜀 ${stat.skipped.length}`);
for (const x of stat.edited) console.log('  ✎ ' + x);
for (const x of stat.skipped) console.log('  = ' + x);
for (const x of stat.notes) console.log('  ※ ' + x);
console.log(WRITE ? '썼다 — 이어서 form_grade_filter_2026-11-25.cjs → form_brand_group_2026-11-27.cjs → school_text_2026-11-25.cjs (모의로 본 뒤 --write)' : '(모의 — --write 로 씀)');
