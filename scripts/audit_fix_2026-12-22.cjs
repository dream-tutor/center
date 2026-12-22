#!/usr/bin/env node
// 2026-12-22 점검 보고서에서 고친 것(번호는 보고서 번호). 사장님 12-22 "내가 판단해야 할 일 말고 다른 문제들은 모두 고쳐줘".
//  [19] 학교 페이지 45장: 연결된 지점의 시·군·구를 학교 주소처럼 적던 문장을 지점 위치로 바꾼다('매원고는 경기 용인시에 위치한 …' →
//       '매원고 학생은 와와학습코칭센터 흥덕점(경기 용인시 영덕동)에서 …'). 상담 창 첫 줄의 (시군구)를 지점 뒤로 옮기고, JSON-LD School 의
//       description·address 를 뺀다. 학교의 실제 주소는 새로 적지 않는다(이름만 같은 다른 학교가 있다). 대상은 아래 SCHOOLS 표뿐이다.
//  [20] 시군구 28장: BreadcrumbList 셋째 이름이 '천안시'(생성기 본보기 페이지)로 남은 것을 화면 길 안내의 시군구 이름으로. 날짜는 그대로.
//  [21] 서수원점 '오현초호매실중' → 초등 오현초 + 중등 호매실중: 지점 1장·호매실동 6장, branches.js·assets/branches.json 사본.
//  [114] 옛 신현동 국어 주소의 이동 안내가 곧바로 서해구 신현동 안내로.
//  [115] 지운 옛 주소 94개에 이동 안내 페이지(noindex, 사이트맵·사이트 안 링크에 없음). 틀은 다른 이동 안내와 같다.
//  [116] 이름이 같은 구 10장·동 4장의 h1 앞에 시도(동은 시·도시) 이름. title·주소는 그대로.
// 날짜(data-iso·최종 업데이트·sitemap lastmod)는 보이는 글이 바뀐 19·21·116번 장만 TODAY 로 올린다. 다른 날 다시 돌릴 땐 TODAY 를 그날로.
// 다시 돌려도 같은 결과. 줄끝은 파일마다 원래대로 둔다. 자리가 예상과 다르면 아무것도 쓰지 않고 멈춘다.
// 사용: node scripts/audit_fix_2026-12-22.cjs [--write]   (--write 가 없으면 모의)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');
const TODAY = '2026-12-22';
const DOMAIN = 'https://wcoachingcenter.com';

const fail = (m) => { throw new Error(m); };
const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => fs.readFileSync(abs(rel), 'utf8');
const writes = new Map();
const cur = (rel) => (writes.has(rel) ? writes.get(rel) : read(rel));
const stage = (rel, h) => { if (!fs.existsSync(abs(rel)) || read(rel) !== h) writes.set(rel, h); };
const dated = new Set(); // 날짜를 올릴 페이지(슬래시로 끝나는 경로)
const count = {};
const tick = (k) => { count[k] = (count[k] || 0) + 1; };
function one(h, re, fn, what) {
  let n = 0; const r = h.replace(re, (...a) => { n++; return fn(...a); });
  if (n !== 1) fail(`${what}: ${n}곳`);
  return r;
}
function bumpDate(h, what) {
  h = one(h, /(<div class="page-updated" data-iso=")\d{4}-\d{2}-\d{2}(")/g, (x, a, z) => a + TODAY + z, 'data-iso ' + what);
  return one(h, /📅 최종 업데이트: \d{4}\.\d{2}\.\d{2}/g, () => `📅 최종 업데이트: ${TODAY.replace(/-/g, '.')}`, '최종 업데이트 ' + what);
}
function editPage(p, key, fn) { // 보이는 글이 바뀌는 장
  const rel = p + 'index.html', h = cur(rel), n = fn(h);
  if (n === h) return;
  stage(rel, bumpDate(n, p)); dated.add(p); tick(key);
}

// ── [19]
const SCHOOLS = {
  'busan/dongnae': ['내성고'],
  'daegu/bukgu': ['청구고'],
  'daegu/donggu': ['동원중', '복현중', '성화여고', '성화중'],
  'daegu/junggu': ['경북예고', '달성초', '대구고'],
  'daejeon/daedeok': ['대전여고', '명석고', '우송고'],
  'daejeon/junggu': ['버드내중'],
  'daejeon/seogu': ['봉명중', '유성중', '흥도초'],
  'gwangju/namgu': ['주월초'],
  'gyeongbuk/gyeongsan': ['사월초'],
  'gyeonggi/hanam': ['강일고'],
  'gyeonggi/seongnam': ['문현고', '송례중', '송례초', '위례고', '위례초'],
  'gyeonggi/suwon': ['서천고', '서천중'],
  'gyeonggi/yongin': ['광교호수중', '매원고', '매원초', '이의고'],
  'jeonbuk/wanju': ['만성중', '양현고', '양현중'],
  'seoul/gangbuk': ['길음중', '길음초'],
  'seoul/gwangjin': ['단대부고'],
  'seoul/mapo': ['덕은한강중', '배문고', '숭실고', '예일여고', '우이초', '한성고'],
  'seoul/nowon': ['태릉중'],
  'seoul/yangcheon': ['한광고'],
  'ulsan/bukgu': ['울산공고'],
};
for (const [area, names] of Object.entries(SCHOOLS)) for (const s of names) {
  const p = `${area}/school/${s}/`;
  editPage(p, '[19] 학교', (h) => {
    if (!h.includes(`<strong>${s}</strong>는 `) && !h.includes(`<strong>${s}</strong>은 `)) {
      if (h.includes(`<p><strong>${s}</strong> 학생은 와와학습코칭센터 `)) return h;
      fail('위치 문장이 없음 ' + p);
    }
    // 지점 카드: '경기 용인시 · 영덕동' + '🏢 흥덕점' — 한 곳이어야 한다
    const cards = [...h.matchAll(/margin-bottom:6px;">([가-힣]+) ([가-힣]+) · ([가-힣0-9]+)<\/div>\s*<div style="font-size:18px;[^"]*">🏢 ([^<]+)<\/div>/g)];
    if (cards.length !== 1) fail(`지점 카드 ${cards.length}개 ${p}`);
    const [, sido, sgg, dong, branch] = cards[0];
    h = one(h, new RegExp(`<p><strong>${s}</strong>[은는] ${sido} ${sgg}에 위치한 (?:초등|중|고등)학교입니다\\. ${s} 학생이라면 와와학습코칭센터의 ${sgg} 지점\\(1곳\\)에서 등록받고 있으며, `, 'g'),
      () => `<p><strong>${s}</strong> 학생은 와와학습코칭센터 ${branch}(${sido} ${sgg} ${dong})에서 등록받고 있으며, `, '위치 문장 ' + p);
    h = one(h, new RegExp(`<strong>${s} \\(${sgg}\\)</strong> · 신청 지점: <strong>${branch.replace(/[()+]/g, '\\$&')}</strong>`, 'g'),
      () => `<strong>${s}</strong> · 신청 지점: <strong>${branch} (${sgg})</strong>`, '상담 창 첫 줄 ' + p);
    return one(h, new RegExp(`("@type": "School",\\r?\\n\\s*"name": "${s}"),\\r?\\n\\s*"description": "${sido} ${sgg} 소재 [가-힣]+",\\r?\\n\\s*"address": \\{[^{}]*\\}`, 'g'),
      (x, a) => a, 'JSON-LD School ' + p);
  });
}

// ── [20]
for (const a of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!a.isDirectory() || !/^[a-z]+$/.test(a.name) || a.name === 'assets' || a.name === 'scripts') continue;
  for (const b of fs.readdirSync(abs(a.name), { withFileTypes: true })) {
    const p = `${a.name}/${b.name}/`, rel = p + 'index.html';
    if (!b.isDirectory() || p === 'chungnam/cheonan/' || !fs.existsSync(abs(rel))) continue;
    const h = cur(rel);
    if (!/"name":\s*"천안시"/.test(h)) continue;
    const nav = h.match(/<nav class="breadcrumb">[\s\S]*?› <span>([가-힣]+)<\/span>/) || fail('화면 길 안내가 없음 ' + p);
    stage(rel, one(h, new RegExp(`("name":\\s*")천안시(",\\s*"item":\\s*"${DOMAIN}/${p}")`, 'g'), (x, q, z) => q + nav[1] + z, '천안시 ' + p));
    tick('[20] 시군구 길 안내');
  }
}

// ── [21]
const GLUED = '오현초호매실중';
editPage('gyeonggi/suwon/seosuwon/', '[21] 서수원점', (h) => {
  if (!h.includes(GLUED)) return h;
  h = one(h, /<span class="school-list">능실초, 금호초<\/span>/g, () => '<span class="school-list">능실초, 금호초, 오현초</span>', '서수원점 초등');
  h = one(h, new RegExp(`<span class="school-list">${GLUED}, `, 'g'), () => '<span class="school-list">호매실중, ', '서수원점 중등');
  return one(h, new RegExp(`가까운 학교는 능실초, 금호초, ${GLUED}, 능실중 등입니다`, 'g'), () => '가까운 학교는 능실초, 금호초, 호매실중, 능실중 등입니다', '서수원점 소개');
});
for (const sub of ['', 'english/', 'korean/', 'math/', 'science/', 'social/']) editPage(`gyeonggi/suwon/dong/호매실동/${sub}`, '[21] 호매실동', (h) => {
  if (!h.includes(GLUED)) return h;
  h = one(h, /<span class="school-list">금호초, 능실초<\/span>/g, () => '<span class="school-list">금호초, 능실초, 오현초</span>', '호매실동 초등 ' + sub);
  return one(h, new RegExp(`<span class="school-list">고색중, 능실중, 영신중, ${GLUED}</span>`, 'g'), () => '<span class="school-list">고색중, 능실중, 영신중, 호매실중</span>', '호매실동 중등 ' + sub);
});
{
  let s = cur('branches.js');
  if (s.includes(GLUED)) { stage('branches.js', one(s, new RegExp(`"school_elem": "능실초, 금호초", "school_mid": "${GLUED}, `, 'g'), () => '"school_elem": "능실초, 금호초, 오현초", "school_mid": "호매실중, ', 'branches.js')); tick('[21] 자료 사본'); }
  s = cur('assets/branches.json');
  if (s.includes(GLUED)) {
    stage('assets/branches.json', one(s, new RegExp(`("능실초",(\\r?\\n\\s*)"금호초")(\\r?\\n\\s*\\],\\r?\\n\\s*"schools_mid": \\[\\r?\\n\\s*")${GLUED}"`, 'g'), (x, a, nl, b) => `${a},${nl}"오현초"${b}호매실중"`, 'assets/branches.json'));
    tick('[21] 자료 사본');
  }
}

// ── [114]·[115] 이동 안내
const isStub = (h) => h.slice(0, 1200).includes('name="robots" content="noindex"') && h.slice(0, 1200).includes('http-equiv="refresh"');
const stubPage = (to) => { const t = DOMAIN + encodeURI('/' + to); return `<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<title>페이지 이동 안내</title>\n<meta name="robots" content="noindex">\n<link rel="canonical" href="${t}">\n<meta http-equiv="refresh" content="0; url=${t}">\n<script>location.replace("${t}"+location.search+location.hash);</script>\n</head>\n<body>\n<p>페이지 주소가 변경되었습니다. <a href="${t}">이동하기</a></p>\n</body>\n</html>\n`; };
function stub(from, to, key) {
  if (!fs.existsSync(abs(to + 'index.html')) || isStub(read(to + 'index.html'))) fail(`이동할 곳이 없거나 이동 안내임 ${from} → ${to}`);
  const rel = from + 'index.html', want = stubPage(to);
  if (fs.existsSync(abs(rel))) { const h = read(rel); if (!isStub(h)) fail('옛 주소에 페이지가 있음 ' + from); if (h.replace(/\r\n/g, '\n') === want) return; }
  stage(rel, want); tick(key);
}
stub('incheon/seogu/dong/신현동/korean/', 'incheon/seohae/dong/신현동/', '[114] 이동 안내');

// 시군구 주소 꼬리(-ulsan·-busan)가 붙어 있던 옛 주소 62개: 꼬리만 뗀다(인천 서구는 지금 이름 서해구로)
const TAILS = {
  'busan/bukgu-ulsan': ['', 'hwamyeong', 'dong/화명동'],
  'daegu/bukgu-ulsan': ['', 'boghyeon', 'chilgog', 'chimsan', 'daegudonam', 'dong/도남동', 'dong/동천동', 'dong/복현동', 'dong/침산동'],
  'daegu/donggu-ulsan': ['', 'isiapolliseu', 'yulha', 'dong/봉무동', 'dong/율하동'],
  'daegu/junggu-ulsan': ['', 'banwoldang', 'daeguyeog', 'daeguyeog2hogwan', 'dong/봉산동', 'dong/수창동'],
  'daejeon/junggu-ulsan': ['', 'taepyeong', 'dong/태평동'],
  'daejeon/seogu-busan': ['', 'doan', 'dunsan', 'dunsan-wplus', 'gwanjeo', 'dong/관저동', 'dong/도안동', 'dong/둔산동'],
  'gwangju/namgu-ulsan': ['', 'jinwol', 'dong/진월동'],
  'gwangju/seogu-busan': ['', 'chipyeong', 'dong/치평동'],
  'incheon/seogu-busan': ['', 'cheongla', 'luwonsiti', 'dong/신현동', 'dong/청라동'],
  'seoul/gangseo-busan': ['', 'naebalsan', 'sinbanghwa', 'yeomchang', 'dong/마곡동', 'dong/염창동'],
  'ulsan/bukgu-ulsan': ['', 'songjeong', 'dong/송정동'],
  'ulsan/junggu-ulsan': ['', 'bogsan', 'namoe', 'dong/남외동', 'dong/복산동'],
  'ulsan/namgu-ulsan': ['', 'samsan', 'dong/삼산동'],
};
for (const [area, subs] of Object.entries(TAILS)) for (const s of subs) {
  const tail = s ? s + '/' : '';
  stub(`${area}/${tail}`, (area === 'incheon/seogu-busan' ? 'incheon/seohae' : area.replace(/-(ulsan|busan)$/, '')) + '/' + tail, '[115] 이동 안내');
}
// 없앤 동×과목 17개 → 그 동 안내
const SUBJECTS = {
  'chungbuk/cheongju/dong/개신동': ['science'], 'daegu/donggu/dong/봉무동': ['social'], 'gyeongbuk/pohang/dong/두호동': ['korean', 'science', 'social'],
  'gyeonggi/gimpo/dong/운양동': ['social'], 'gyeonggi/gimpo/dong/장기동': ['korean', 'science'], 'gyeonggi/goyang/dong/주엽동': ['science'],
  'gyeonggi/gwangmyeong/dong/소하동': ['korean'], 'gyeonggi/hwaseong/dong/영천동': ['korean'], 'gyeonggi/namyangju/dong/평내동': ['science'],
  'gyeonggi/pyeongtaek/dong/이충동': ['science'], 'jeju/jeju-si/dong/노형동': ['korean', 'science', 'social'], 'ulsan/bukgu/dong/송정동': ['social'],
};
for (const [dong, subs] of Object.entries(SUBJECTS)) for (const s of subs) stub(`${dong}/${s}/`, `${dong}/`, '[115] 이동 안내');
// 학교 14개 → 그 학교의 지금 페이지(이름이 같은 다른 학교: 흥덕고는 용인, 다산중은 수원, 대성고는 서울 은평구), 그리고 종암동
const MOVED = {
  'daegu/donggu/school/경상고': 'daegu/bukgu/school/경상고', 'daegu/donggu/school/성광중': 'daegu/bukgu/school/성광중', 'daegu/donggu/school/영진고': 'daegu/bukgu/school/영진고',
  'daegu/junggu/school/칠성고': 'daegu/bukgu/school/칠성고', 'daejeon/seogu/school/유성고': 'daejeon/yuseong/school/유성고',
  'gyeongbuk/pohang/school/포고': 'gyeongbuk/pohang/school/포항고', 'gyeongbuk/pohang/school/포여고': 'gyeongbuk/pohang/school/포항여고',
  'gyeonggi/namyangju/school/퇴계원고': 'gyeonggi/namyangju/school/퇴계원고등학교', 'gyeonggi/suwon/school/흥덕고': 'gyeonggi/yongin/school/흥덕고',
  'gyeonggi/suwon/school/흥덕중': 'gyeonggi/yongin/school/흥덕중', 'gyeonggi/yongin/school/다산중': 'gyeonggi/suwon/school/다산중',
  'incheon/yeonsu/school/대건고': 'incheon/yeonsu/school/대건고등학교', 'seoul/mapo/school/가재울고': 'seoul/seodaemun/school/가재울고',
  'seoul/mapo/school/대성고': 'seoul/eunpyeong/school/대성고', 'seoul/seongbuk/dong/종앙점': 'seoul/seongbuk/dong/종암동',
};
for (const [a, b] of Object.entries(MOVED)) stub(a + '/', b + '/', '[115] 이동 안내');

// ── [116]
const H1 = {
  'busan/bukgu/': '부산 북구', 'daegu/bukgu/': '대구 북구', 'ulsan/bukgu/': '울산 북구',
  'daegu/junggu/': '대구 중구', 'daejeon/junggu/': '대전 중구', 'ulsan/junggu/': '울산 중구',
  'daejeon/seogu/': '대전 서구', 'gwangju/seogu/': '광주 서구', 'gwangju/namgu/': '광주 남구', 'ulsan/namgu/': '울산 남구',
  'gyeonggi/bucheon/dong/중동/': '부천 중동', 'gyeonggi/yongin/dong/중동/': '용인 중동',
  'incheon/bupyeong/dong/삼산동/': '인천 삼산동', 'ulsan/namgu/dong/삼산동/': '울산 삼산동',
};
for (const [p, name] of Object.entries(H1)) editPage(p, '[116] 큰 제목', (h) => {
  if (h.includes(`<h1>${name} <span>와와학습코칭센터</span>`)) return h;
  return one(h, new RegExp(`<h1>${name.split(' ')[1]} (?=<span>와와학습코칭센터</span>)`, 'g'), () => `<h1>${name} `, 'h1 ' + p);
});

// ── 사이트맵 lastmod
if (dated.size) {
  let x = cur('sitemap.xml');
  for (const p of dated) {
    const loc = `<loc>${DOMAIN}/${p.split('/').map(encodeURIComponent).join('/')}</loc>`;
    const i = x.indexOf(loc); if (i < 0 || x.indexOf(loc, i + 1) >= 0) fail('사이트맵 줄 ' + p);
    const j = x.indexOf('<lastmod>', i); if (j < 0 || j - i - loc.length > 20) fail('lastmod ' + p);
    x = x.slice(0, j + 9) + TODAY + x.slice(j + 19);
  }
  stage('sitemap.xml', x);
}

console.log(JSON.stringify(count, null, 1), `\n날짜를 올린 장 ${dated.size} · 바뀐 파일 ${writes.size}`);
if (WRITE) { for (const [rel, h] of writes) { fs.mkdirSync(path.dirname(abs(rel)), { recursive: true }); fs.writeFileSync(abs(rel), h, 'utf8'); } console.log('썼습니다.'); }
else console.log('--write 를 붙이면 씁니다.');
