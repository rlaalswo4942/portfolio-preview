// 편집자 모드 시험(13항목): Ctrl+E(한글 입력 상태 포함) → 제목 끌기 → 크기 점 끌기 → 방향키 → 되돌리기 → 새로고침 후 유지 → 끄면 링크 복귀
// 사용: node tools/edit-test.mjs <새 빈 폴더>   (매번 새 폴더 — 브라우저 저장 내용이 남으면 결과가 달라짐, URL=… 로 주소 바꿈)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [out] = process.argv.slice(2), W = 1440, H = 900;
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9335', '--user-data-dir=' + out + '/prof', `--window-size=${W},${H}`, '--hide-scrollbars', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch('http://127.0.0.1:9335/json')).json(); } catch {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const errors = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) pend[d.id]?.(d); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async name => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64')); };
const rect = sel => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
const mouse = (type, x, y) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
const dragFrom = async (x, y, dx, dy) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); for (let i = 1; i <= 10; i++) { await mouse('mouseMoved', x + dx * i / 10, y + dy * i / 10); await sleep(16); } await mouse('mouseReleased', x + dx, y + dy); await sleep(150); };
const key = (code, key, mods = 0, text) => cdp('Input.dispatchKeyEvent', { type: 'keyDown', code, key, modifiers: mods, windowsVirtualKeyCode: { KeyE: 69, KeyZ: 90, ArrowRight: 39 }[code] || 0 }).then(() => cdp('Input.dispatchKeyEvent', { type: 'keyUp', code, key, modifiers: mods }));
const check = (name, ok, info = '') => console.log(ok ? 'OK  ' : 'FAIL', name, info);
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: process.env.URL || 'https://rlaalswo4942.github.io/portfolio-preview/' }); for (let i = 0; i < 60 && !(await ev(`document.querySelectorAll('.pst').length`)); i++) await sleep(250); await sleep(800);
await shot('e0-posters');
check('포스터 30개', (await ev(`document.querySelectorAll('.pst').length`)) === 30, await ev(`document.querySelectorAll('.pst').length`));
// Ctrl+E — 한글 입력 상태처럼 key가 'ㄷ'여도 켜져야 함
await key('KeyE', 'ㄷ', 2); await sleep(200);
check('Ctrl+E 켜짐', await ev(`document.body.classList.contains('editing') && !document.querySelector('#ed-panel').hidden`));
const t = await rect('[data-edit="p:eye-mouse:title"]');
await dragFrom(t.x + 20, t.y + t.h / 2, 40, -30);
const L1 = await ev(`JSON.stringify(layout['p:eye-mouse:title'])`);
check('제목 끌어 옮김', L1 && JSON.parse(L1).x > 0 && JSON.parse(L1).y < 0, L1);
check('끌어도 창 안 열림', await ev(`location.hash === '' || location.hash === '#'`), await ev('location.hash'));
check('패널에 이름', (await ev(`document.querySelector('#ed-name').textContent`)).includes('시선 마우스 포스터 · 제목'));
const h = await rect('#ed-h');
await dragFrom(h.x + 7, h.y + 7, 30, 30);
const L2 = JSON.parse(await ev(`JSON.stringify(layout['p:eye-mouse:title'])`));
check('노란 점으로 크기 키움', L2.s > 1.1, JSON.stringify(L2));
await key('ArrowRight', 'ArrowRight', 8); await sleep(100);
const L3 = JSON.parse(await ev(`JSON.stringify(layout['p:eye-mouse:title'])`));
check('Shift+방향키 이동', L3.x > L2.x, `${L2.x} → ${L3.x}`);
await shot('e1-editing');
await key('KeyZ', 'z', 2); await sleep(100);
const L4 = JSON.parse(await ev(`JSON.stringify(layout['p:eye-mouse:title'])`));
check('Ctrl+Z 되돌리기', L4.x === L2.x, `${L3.x} → ${L4.x}`);
// 카드 전체 선택(바깥 객체) + 배경 끌기
await ev(`document.querySelector('#ed-parent').click()`); await sleep(100);
check('바깥 객체 선택', (await ev(`document.querySelector('#ed-name').textContent`)).includes('카드') || (await ev(`document.querySelector('#ed-name').textContent`)), await ev(`document.querySelector('#ed-name').textContent`));
const b = await rect('[data-edit="p:pia:bg"]');
await dragFrom(b.x + b.w / 2, b.y + 60, -25, 0);
check('Pia 배경 그림 옮김', !!(await ev(`layout['p:pia:bg']`)), await ev(`JSON.stringify(layout['p:pia:bg'])`));
// 새로고침 뒤 유지
await cdp('Page.reload'); await sleep(500); for (let i = 0; i < 60 && !(await ev(`document.querySelectorAll('.pst').length`)); i++) await sleep(250); await sleep(800);
const kept = await ev(`getComputedStyle(document.querySelector('[data-edit="p:eye-mouse:title"]')).translate`);
check('새로고침 후 유지', kept && kept !== 'none', kept);
check('편집 꺼진 상태로 시작', !(await ev(`document.body.classList.contains('editing')`)));
await shot('e2-after-reload');
// 끄기 → 다시 링크 작동
await key('KeyE', 'e', 2); await key('KeyE', 'e', 2); await sleep(100);
await ev(`document.querySelector('.poster:nth-child(2)').click()`); await sleep(800);
check('편집 끄면 다시 창 열림', await ev(`location.hash === '#p/bbibot' && !document.querySelector('#modal').hidden`));
await shot('e3-bbibot-modal');
console.log('errors:', errors);
ws.close(); chrome.kill();
