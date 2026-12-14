// 시연 영상 녹화: 시안을 실제로 조작하며(가짜 커서 포함) 프레임과 list.txt를 만든다. 약 23초.
// 사용: node tools/record.mjs <프레임 폴더>  → 영상 만들기는 AGENTS.md '시연 영상' 참고
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const URL = process.env.URL || 'https://rlaalswo4942.github.io/portfolio-preview/';
const W = 1920, H = 1080;
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9334', '--user-data-dir=' + out + '/../prof-rec', `--window-size=${W},${H}`, '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch('http://127.0.0.1:9334/json')).json(); } catch {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const frames = []; const errors = [];
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.id) pend[d.id]?.(d);
  if (d.method === 'Page.screencastFrame') {
    const n = frames.length, f = `${out}/f${String(n).padStart(5, '0')}.jpg`;
    writeFileSync(f, Buffer.from(d.params.data, 'base64')); frames.push([f, d.params.metadata.timestamp]);
    cdp('Page.screencastFrameAck', { sessionId: d.params.sessionId });
  }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description);
};
const ev = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const center = sel => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);

// 화면에 보이는 가짜 커서(헤드리스는 커서를 그리지 않음)
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('DOMContentLoaded',()=>{
  const c=document.createElement('div');c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(-200px,-200px)';
  c.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.appendChild(c);
  addEventListener('mousemove',e=>c.style.transform='translate('+(e.clientX-3)+'px,'+(e.clientY-2)+'px)',true);
  addEventListener('mousedown',e=>{const r=document.createElement('div');r.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #fff;left:'+e.clientX+'px;top:'+e.clientY+'px;transition:transform .45s,opacity .45s';document.body.appendChild(r);requestAnimationFrame(()=>{r.style.transform='scale(1.6)';r.style.opacity='0'});setTimeout(()=>r.remove(),500)},true);
});` });

let mx = W / 2, my = H / 2;
const move = async (x, y, ms = 700) => {
  const sx = mx, sy = my, n = Math.max(1, Math.round(ms / 20));
  for (let i = 1; i <= n; i++) { const t = i / n, e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    mx = sx + (x - sx) * e; my = sy + (y - sy) * e;
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my }); await sleep(4); }
};
const moveTo = async (sel, ms) => { const [x, y] = await center(sel); await move(x, y, ms); };
const click = async () => { for (const type of ['mousePressed', 'mouseReleased']) { await cdp('Input.dispatchMouseEvent', { type, x: mx, y: my, button: 'left', clickCount: 1 }); await sleep(60); } };
const wheel = async (total, ms) => { const n = Math.round(ms / 30); for (let i = 0; i < n; i++) { await cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mx, y: my, deltaX: 0, deltaY: total / n }); await sleep(12); } };
const closeModal = async () => { await wheel(-6000, 300); await sleep(150); await moveTo('.m-close', 400); await sleep(120); await click(); await sleep(550); };

await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: URL }); await sleep(4000);
await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
await cdp('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
await sleep(700);
// 약 20초: 포스터 훑기 → Pia 열기(영상+상세) → 방탈출 열기(사진 넘김) → 아래 목록
for (const n of [1, 2, 3, 4, 5]) { await moveTo(`.poster:nth-child(${n})`, 380); await sleep(520); }
await moveTo('.poster:nth-child(1)', 550); await sleep(200); await click(); await sleep(3000);
await move(W / 2, H * 0.6, 300); await wheel(1300, 1300); await sleep(700);
await closeModal();
await moveTo('.poster:nth-child(3)', 450); await sleep(250); await click(); await sleep(3000);
await closeModal();
await move(W * 0.45, H * 0.55, 350); await wheel(1300, 1300); await sleep(200);
await moveTo('#cat-ai .tile:nth-child(2)', 400); await sleep(900);
await cdp('Page.stopScreencast'); await sleep(300);
const list = frames.map(([f, t], i) => `file '${f}'\nduration ${((frames[i + 1]?.[1] ?? t + 1) - t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1)[0]}'\n`;
writeFileSync(`${out}/list.txt`, list);
console.log('frames', frames.length, 'seconds', (frames.at(-1)[1] - frames[0][1]).toFixed(1), 'errors', errors);
ws.close(); chrome.kill();
