// 시안 화면 확인용: 상태별(첫 화면·마우스 올림·창 열기/닫기·목록) 8장면을 PNG로 찍는다.
// 사용: node tools/shots.mjs <출력 폴더> <가로> <세로>   (URL=… 로 주소 바꿈, 로컬 파일은 file:///…/index.html)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [out, W = 1440, H = 900] = process.argv.slice(2);
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + out + '/prof', `--window-size=${W},${H}`, '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch('http://127.0.0.1:9333/json')).json(); } catch {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const errors = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) pend[d.id]?.(d); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(JSON.stringify(d.params.args.map(a => a.value))); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async name => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('saved', name); };
const hover = async sel => { const b = await ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b[0], y: b[1] }); };
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: W < 800 });
await cdp('Page.navigate', { url: process.env.URL || 'https://rlaalswo4942.github.io/portfolio-preview/' }); for (let i = 0; i < 60 && !(await ev(`document.querySelectorAll('.pst').length`)); i++) await sleep(250); await sleep(800);
await shot('1-first');
await hover('.poster:nth-child(3)'); await sleep(900); await shot('2-hover-escape');
await hover('.poster:nth-child(2)'); await sleep(900); await shot('3-hover-bbibot');
await ev(`document.querySelector('.poster:nth-child(1)').click()`); await sleep(200); await shot('4-opening');
await sleep(2500); await shot('5-modal-pia');
await ev(`document.querySelector('#modal').scrollTop=900`); await sleep(400); await shot('6-modal-pia-body');
await ev(`document.querySelector('.m-close').click()`); await sleep(600);
await ev(`location.hash='#p/bbibot'`); await sleep(1500); await shot('7-modal-bbibot');
await ev(`document.querySelector('.m-close').click()`); await sleep(600);
console.log('hash after close:', await ev('location.hash'), 'modal hidden:', await ev(`document.querySelector('#modal').hidden`));
await ev(`scrollTo(0, document.querySelector('#cats').offsetTop - 60)`); await sleep(500);
await hover('.tile:nth-child(2)'); await sleep(600); await shot('8-categories');
console.log('errors:', errors);
ws.close(); chrome.kill();
