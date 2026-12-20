// 편집자 모드 시험: Ctrl+E(한글 입력 상태 포함) · 같은 줄 함께 · 카드 크기 = 칸 크기(겹침 없음·안쪽 비례) · 가로·세로 따로 · 빈 곳 끌어 여러 개 · Enter 저장 ·
// 되돌리기 · 새로고침 유지 · 저장 안 하고 끌 때 물음 · 화면 폭(1440·960·390)이 달라도 같은 비율 · 끄면 링크 복귀
// 사용: node tools/edit-test.mjs <새 빈 폴더>   (매번 새 폴더 — 브라우저 저장 내용이 남으면 결과가 달라짐, URL=… 로 주소 바꿈)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [out] = process.argv.slice(2);
const URL = process.env.URL || 'https://rlaalswo4942.github.io/portfolio-preview/';
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9335', '--user-data-dir=' + out + '/prof', '--window-size=1440,900', '--hide-scrollbars', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch('http://127.0.0.1:9335/json')).json(); } catch {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0, dialogs = 0, fails = 0; const pend = {}, errors = [];
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = m => {
  const d = JSON.parse(m.data); if (d.id) pend[d.id]?.(d);
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Page.javascriptDialogOpening') { dialogs++; cdp('Page.handleJavaScriptDialog', { accept: true }); }
};
const ev = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async name => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64')); };
const rect = sel => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
const mouse = (type, x, y) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
const dragFrom = async (x, y, dx, dy) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); for (let i = 1; i <= 10; i++) { await mouse('mouseMoved', x + dx * i / 10, y + dy * i / 10); await sleep(16); } await mouse('mouseReleased', x + dx, y + dy); await sleep(200); };
const VK = { KeyE: 69, KeyZ: 90, ArrowRight: 39, Enter: 13 };
const key = async (code, key, mods = 0) => { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', code, key, modifiers: mods, windowsVirtualKeyCode: VK[code] || 0 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', code, key, modifiers: mods }); await sleep(120); };
const check = (name, ok, info = '') => { if (!ok) fails++; console.log(ok ? 'OK  ' : 'FAIL', name, info); };
const L = k => ev(`JSON.stringify(layout[${JSON.stringify(k)}] || null)`).then(JSON.parse);
const size = async w => { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.round(w * 0.625), deviceScaleFactor: 1, mobile: w < 800 }); await sleep(500); };
const waitPage = async () => { for (let i = 0; i < 60 && !(await ev(`document.querySelectorAll('.pst').length`)); i++) await sleep(250); await sleep(800); };

await cdp('Runtime.enable'); await cdp('Page.enable');
await size(1440);
await cdp('Page.navigate', { url: URL }); await waitPage();
check('패널 5개(라인업) + 목록 55줄', (await ev(`document.querySelectorAll('.pst').length`)) === 5 && (await ev(`document.querySelectorAll('.tile').length`)) === 55);

await key('KeyE', 'ㄷ', 2);
check('Ctrl+E 켜짐(한글 입력 상태)', await ev(`document.body.classList.contains('editing')`));

// 같은 줄 함께: Pia 제목을 끌면(오른쪽 패널들은 편집 창에 가려질 수 있음) 라인업 5개 제목이 같이 움직이고, 아래 목록 제목은 그대로
const t = await rect('[data-edit="p:pia:title"]');
await dragFrom(t.x + 20, t.y + t.h / 2, 30, -20);
const gt = await L('g:lineup:title');
check('함께: 라인업 제목 묶음에 저장', gt && gt.x > 0 && gt.y < 0, JSON.stringify(gt));
const tr = await ev(`[...document.querySelectorAll('.lineup [data-group="g:lineup:title"]')].map(e=>e.style.translate)`);
check('함께: 라인업 제목 5개 같이 이동', tr.length === 5 && tr.every(v => v && v === tr[0]), tr[0]);
check('함께: 아래 목록 제목은 그대로', (await ev(`document.querySelector('.t-text h3').style.translate`)) === '');
check('Enter 전에는 저장 안 됨', (await ev(`localStorage.getItem('pp-layout-2')`)) === null && (await ev(`document.querySelector('#ed-status').textContent`)).includes('저장 안 됨'));
await key('Enter', 'Enter');
check('Enter로 저장', (await ev(`localStorage.getItem('pp-layout-2')`) || '').includes('g:lineup:title'));

// 카드 크기 = 칸 크기: 카드 전체를 골라 노란 점을 끌면 5개가 같이 바뀌고 겹치지 않으며 안쪽 글씨도 같은 비율
await ev(`document.querySelector('#ed-parent').click()`); await sleep(150);   // 노란 점이 새 객체 자리로 옮겨 그려질 때까지
check('바깥 객체 = 라인업 카드 묶음', (await ev(`document.querySelector('#ed-name').textContent`)).includes('라인업 패널 5개'));
const w0 = (await rect('.lineup .poster')).w, f0 = await ev(`parseFloat(getComputedStyle(document.querySelector('.lineup .pst h3')).fontSize)`);
const h = await rect('#ed-h');
await dragFrom(h.x + 7, h.y + 7, -40, -40);
const gc = await L('g:lineup-card');
const ws5 = await ev(`[...document.querySelectorAll('.lineup .poster')].map(p=>{const r=p.getBoundingClientRect();return [r.left,r.right,r.width]})`);
check('카드 묶음 크기 줄임', gc && gc.s < 1, JSON.stringify(gc));
check('5개 같은 크기', ws5.every(r => Math.abs(r[2] - ws5[0][2]) < 0.5), ws5.map(r => r[2].toFixed(1)).join(','));
check('칸이 다시 배치(겹침 없음)', ws5.every((r, i) => i === 0 || r[0] >= ws5[i - 1][1] - 0.5));
const f1 = await ev(`parseFloat(getComputedStyle(document.querySelector('.lineup .pst h3')).fontSize)`);
check('안쪽 글씨도 같은 비율로 줄어듦', Math.abs(f1 / f0 - ws5[0][2] / w0) < 0.02, `폭 ${(ws5[0][2] / w0).toFixed(3)} · 글씨 ${(f1 / f0).toFixed(3)}`);
await shot('t1-group');

// 같은 줄 끄고 한 개만: Pia 배경
await ev(`document.querySelector('#ed-group').click()`);
const b = await rect('[data-edit="p:pia:bg"]');
await dragFrom(b.x + b.w / 2, b.y + 60, -20, 0);
check('함께 끄면 하나만 바뀜', !!(await L('p:pia:bg')) && !(await L('g:lineup:bg')));
const pb = await L('p:pia:bg');
await key('ArrowRight', 'ArrowRight', 8);
const pb2 = await L('p:pia:bg');
check('Shift+방향키', pb2.x > pb.x, `${pb.x} → ${pb2.x}`);
await key('KeyZ', 'z', 2);
check('Ctrl+Z', (await L('p:pia:bg')).x === pb.x);

// 가로·세로 따로(흰 점): 부품(글자)·배경·버튼·카드 하나·카드 묶음. 시험 뒤 배치를 되돌려 아래 시험에 영향이 없게 한다
const keep = await ev(`JSON.stringify(layout)`);
const pick = async (sel, grp) => { await ev(`(()=>{document.querySelector('#ed-group').checked=${grp};const el=document.querySelector(${JSON.stringify(sel)});el.scrollIntoView({block:'center'});select(el)})()`); await sleep(120); };
const pull = async (h, dx, dy) => { const q = await rect(h); await dragFrom(q.x + q.w / 2, q.y + q.h / 2, dx, dy); };
for (const [name, q, grp] of [['제목', '[data-edit="p:pia:title"]', false], ['배경 그림', '[data-edit="p:pia:bg"]', false], ['패널 하나', '.poster:nth-child(2)', false], ['목록 정보 칸', '.t-info', false], ['목록 한 줄', '.tile', false], ['라인업 카드 묶음', '.poster:nth-child(1)', true], ['목록 줄 묶음', '.tile', true]]) {
  await pick(q, grp);
  const a = await rect(q); await pull('#ed-w', -24, 0); const b1 = await rect(q);
  check(`가로만: ${name}`, b1.w < a.w - 10 && Math.abs(b1.h - a.h) < 1.5, `폭 ${a.w.toFixed(0)}→${b1.w.toFixed(0)} · 높이 ${a.h.toFixed(0)}→${b1.h.toFixed(0)}`);
  await pick(q, grp);
  const a2 = await rect(q); await pull('#ed-v', 0, 24); const c = await rect(q);
  check(`세로만: ${name}`, c.h > a2.h + 10 && Math.abs(c.w - a2.w) < 1.5, `폭 ${a2.w.toFixed(0)}→${c.w.toFixed(0)} · 높이 ${a2.h.toFixed(0)}→${c.h.toFixed(0)}`);
}
check('패널에 가로·세로 %', (await ev(`+document.querySelector('#ed-sw').value < 100 && +document.querySelector('#ed-sh').value > 100`)));
await ev(`(()=>{const i=document.querySelector('#ed-sw');i.value=120;i.dispatchEvent(new Event('change'))})()`);
check('가로 120% 입력', (await L('g:tile-card')).w === 1.2);
check('목록 줄 안 겹침', await ev(`(()=>{const t=[...document.querySelectorAll('.tiles')].map(g=>[...g.children].map(e=>e.getBoundingClientRect()));return t.every(g=>g.every((r,i)=>!i||r.left>=g[i-1].right-.5||r.top>=g[i-1].bottom-.5))})()`));
await ev(`scrollTo(0,0)`); await sleep(200); await shot('t1b-wh');
await ev(`(()=>{layout=JSON.parse(${JSON.stringify(keep)});applyLayout();select(null);scrollTo(0,0)})()`);

// 빈 곳 끌어 여러 개 선택 → 같은 비율로 함께
await ev(`document.querySelector('#ed-group').checked=true`);   // 켜져 있어도 고른 것만 바뀌어야 한다
const many = () => ev(`multi.map(m=>m.dataset.edit)`);
const rs = sels => Promise.all(sels.map(rect));
const same3 = (a, b, fx, fy) => a.every((r, i) => Math.abs(b[i].w - r.w * fx) < 2 && Math.abs(b[i].h - r.h * fy) < 2 && Math.abs((b[i].x - b[0].x) - (r.x - a[0].x) * fx) < 2 && Math.abs((b[i].y - b[0].y) - (r.y - a[0].y) * fy) < 2);
const P = [1, 2, 3].map(n => `.poster:nth-child(${n})`), p3 = await rect(P[2]), p4 = await rect('.poster:nth-child(4)');
await dragFrom(20, p3.y + p3.h + 8, p3.x + p3.w + 6 - 20, -(p3.h + 16));
check('빈 곳 끌기: 포스터 3개만 선택(안쪽 부품 제외)', (await many()).join() === 'card:pia,card:bbibot,card:escape-room', (await many()).join());
await shot('t1c-multi');
const m0 = await rs(P); await pull('#ed-h', -60, -30); const m1 = await rs(P), f = m1[0].w / m0[0].w;
check('함께: 크기·간격 같은 비율', f < .95 && same3(m0, m1, f, f), `비율 ${m1.map((r, i) => (r.w / m0[i].w).toFixed(3)).join(',')}`);
check('함께: 안 고른 포스터는 그대로', Math.abs((await rect('.poster:nth-child(4)')).w - p4.w) < .5 && !(await L('g:lineup-card') || {}).w);
await key('KeyZ', 'z', 2);
check('함께: Ctrl+Z', same3(m0, await rs(P), 1, 1) && (await many()).length === 3);
await pull('#ed-w', -80, 0); const m2 = await rs(P), fw = m2[0].w / m0[0].w;
check('함께: 가로만', fw < .95 && same3(m0, m2, fw, 1), `가로 ${fw.toFixed(3)}`);
await key('KeyZ', 'z', 2); await pull('#ed-v', 0, -40); const m3 = await rs(P), fh = m3[0].h / m0[0].h;
check('함께: 세로만', fh < .95 && same3(m0, m3, 1, fh), `세로 ${fh.toFixed(3)}`);
await key('KeyZ', 'z', 2); await mouse('mouseMoved', m0[1].x + 40, m0[1].y + 60); await sleep(700);   // 올린 작품으로 제목 판 글이 바뀐 뒤부터 잰다
const m5 = await rs(P); await dragFrom(m0[1].x + 40, m0[1].y + 60, 25, 15); const m4 = await rs(P);
check('함께: 끌어서 이동', m4.every((r, i) => Math.abs(r.x - m5[i].x - 25) < 1 && Math.abs(r.y - m5[i].y - 15) < 1), m4.map((r, i) => `${(r.x - m5[i].x).toFixed(1)},${(r.y - m5[i].y).toFixed(1)}`).join(' '));
await ev(`(()=>{const i=document.querySelector('#ed-s');i.focus();i.value=80;i.blur();i.dispatchEvent(new Event('change'))})()`);
check('함께: 전체 80% 입력', same3(m4, await rs(P), .8, .8) && (await ev(`document.querySelector('#ed-s').value`)) === '100');
// 크기가 서로 다른 객체: 제목 판과 양옆 글을 아래 빈 곳에서 한꺼번에
await ev(`layout=JSON.parse(${JSON.stringify(keep)});applyLayout();select(null)`);
const B = ['[data-edit="front:left"]', '.plaque', '[data-edit="front:right"]'], pq = await rect('.plaque');
await dragFrom(60, pq.y + pq.h + 12, 1320, -(pq.h + 24));
check('빈 곳 끌기: 제목 판과 양옆 글 3개', (await many()).sort().join() === 'front:left,front:plaque,front:right', (await many()).join());
const t0 = await rs(B); await pull('#ed-h', -80, -50); const t1 = await rs(B), ft = t1[0].w / t0[0].w;
check('함께: 다른 종류도 크기·간격 같은 비율', ft < .95 && same3(t0, t1, ft, ft), `비율 ${t1.map((r, i) => (r.w / t0[i].w).toFixed(3)).join(',')}`);
await key('Delete', 'Delete');
check('함께: Delete 원래대로', same3(t0, await rs(B), 1, 1));
await mouse('mousePressed', 20, 400); await mouse('mouseReleased', 20, 400); await sleep(150);
check('빈 곳 누르면 선택 해제', (await ev(`multi.length === 0 && sel === null`)));
await ev(`(()=>{layout=JSON.parse(${JSON.stringify(keep)});applyLayout();select(null);document.querySelector('#ed-group').checked=false})()`);

// 저장 안 하고 끄면 물어봄(테스트는 '확인' = 저장)
await key('KeyE', 'e', 2);
check('저장 안 하고 끌 때 물음', dialogs === 1 && (await ev(`localStorage.getItem('pp-layout-2')`)).includes('p:pia:bg'));

// 새로고침 후 유지
await cdp('Page.reload'); await sleep(500); await waitPage();
check('새로고침 후 유지', !!(await ev(`document.querySelector('[data-edit="p:pia:title"]').style.translate`)) && (await ev(`getComputedStyle(document.documentElement).getPropertyValue('--lineup-s')`)).trim() === String(gc.s));

// 화면 폭이 달라도 같은 비율
const ratio = async () => ev(`(()=>{const W=document.documentElement.clientWidth,p=document.querySelector('.lineup .poster:nth-child(3)').getBoundingClientRect(),t=document.querySelector('[data-edit="p:pia:title"]').getBoundingClientRect(),b=document.querySelector('.plaque').getBoundingClientRect();return [p.left/W,p.top/W,p.width/W,t.left/W,t.top/W,b.left/W,b.top/W]})()`);
await sleep(300); const r1440 = await ratio(); await shot('t2-1440');
await size(960); const r960 = await ratio(); await shot('t3-960');
await size(390); const r390 = await ratio(); await shot('t4-390');
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.004);
check('1440·960 같은 비율', same(r1440, r960), r960.map(v => v.toFixed(3)).join(','));
check('1440·390(휴대폰) 같은 비율', same(r1440, r390), r390.map(v => v.toFixed(3)).join(','));
await size(1440);

// 끄면 다시 창 열림
await ev(`document.querySelector('.poster:nth-child(2)').click()`); await sleep(800);
check('편집 꺼진 상태에선 창 열림', await ev(`location.hash === '#p/bbibot' && !document.querySelector('#modal').hidden`));
console.log(fails ? `실패 ${fails}개` : '전부 통과', 'errors:', errors);
ws.close(); chrome.kill();
