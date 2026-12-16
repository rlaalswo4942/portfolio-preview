// 잃어버린 조각 상세 창 영상: 실제 게임(빌드된 dist)을 헤드리스 크롬에 띄워 S01~S05가 한 바퀴씩 도는 프레임을 찍고 이어 붙인다.
// 사용: node tools/escape-spin.mjs <게임 dist 폴더> <프레임 폴더> [--test|--join]   (--test: 방마다 8각도만 찍고 영상은 안 만듦, --join: 찍어 둔 프레임으로 영상만 다시 만듦)
// 시점은 게임 기본값 그대로(높이각 35.264°, 시작 45°). 게임 파일은 읽기만 한다.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
const [dist, out] = process.argv.slice(2), test = process.argv.includes('--test');
const W = 1280, H = 720, FPS = 30, TURN = 12, FADE = 0.5;   // 한 방에 12초 = 초당 30°
const TOP = 0.03, BOTTOM = 0.13, SIDE = 0.03;               // 화면 여백 비율. 아래는 상세 창 제목이 겹치는 자리
const STAGES = ['S01', 'S02', 'S03', 'S04', 'S05'];

if (!process.argv.includes('--join')) {
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm' };
const srv = createServer(async (q, s) => {
  try {
    const p = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[\\/]+/, '') || 'index.html';
    const b = await readFile(join(dist, p)); s.writeHead(200, { 'content-type': mime[extname(p)] || 'application/octet-stream' }); s.end(b);
  } catch { s.writeHead(404); s.end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
mkdirSync(out, { recursive: true });
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9336', '--user-data-dir=' + join(out, 'prof'), `--window-size=${W},${H}`, '--use-angle=d3d11', '--enable-gpu', '--mute-audio', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch('http://127.0.0.1:9336/json')).json(); } catch {} }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {};
  const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id]?.(d); delete pend[d.id]; } };
  const ev = async e => { const r = (await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false });   // 2배로 그려 줄인다

  for (const st of STAGES) {
    await cdp('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/?stage=${st}` });
    for (let i = 0; ; i++) { await sleep(500); if (await ev(`!!window.__escape?.game?.ready && window.__escape.game.stage && location.search.includes('${st}')`).catch(() => false)) break; if (i > 120) throw new Error(st + ' 로딩 실패'); }
    await sleep(1000);
    console.log(st, await ev(`(() => {
      const g = window.__escape.game, cam = g.cam, c = cam.camera;
      g.renderer.setAnimationLoop(null);
      // 한 바퀴 도는 동안 방이 차지하는 범위(NDC). 카메라 쪽 벽 윗부분은 숨겨지므로 뺀다(게임 fitOrbit과 같은 기준)
      let x = 0, y0 = 9, y1 = -9; const v = c.position.clone();
      for (let a = 0; a < 360; a += 3) {
        cam.setYaw(a, true); cam.update(1);
        for (const p of cam.corners) {
          if (p.y >= cam.topY - .01 && (p.x - cam.focus.x) * Math.sin(cam.yaw) + (p.z - cam.focus.z) * Math.cos(cam.yaw) > 0) continue;
          v.copy(p).project(c); x = Math.max(x, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
      }
      const s = Math.max(x / (1 - 2 * ${SIDE}), (y1 - y0) / 2 / (1 - ${TOP} - ${BOTTOM}));   // 원래 화면 대비 잘라 볼 크기
      const top = (1 - y1) / 2 - ${TOP} * s;
      // 남는 세로 공간은 위아래로 나눈다
      const slack = s * (1 - ${TOP} - ${BOTTOM}) - (y1 - y0) / 2;
      c.setViewOffset(${W}, ${H}, (1 - s) / 2 * ${W}, (top - slack / 2) * ${H}, s * ${W}, s * ${H});
      window.__shot = (deg, dt) => {
        cam.setYaw(deg, true); cam.update(dt); g.stage.walls.update(cam.viewDir(), dt);
        // 게임은 숨은 벽의 출구 문을 반투명으로 남기지만(조작용), 영상에서는 얼룩처럼 보여 벽과 함께 숨긴다
        for (const w of g.stage.walls.groups) for (const m of w.ghosts) { m.material.opacity = w.opacity * (m.material.userData.baseOpacity ?? 1); m.material.visible = w.opacity > .02; }
        g.atmosphere?.update(dt === 1 ? 0 : dt, g.renderer.getPixelRatio(), 26 / s);
        g.renderer.info.reset(); g.composer.render(dt);
        return g.renderer.domElement.toDataURL('image/jpeg', .95).split(',')[1];
      };
      window.__shot(45, 1);
      return JSON.stringify({ s: +s.toFixed(3), x: +x.toFixed(3), y: [+y0.toFixed(3), +y1.toFixed(3)], px: [g.renderer.domElement.width, g.renderer.domElement.height] });
    })()`));
    const n = test ? 8 : (TURN + FADE) * FPS;
    for (let i = 0; i < n; i++) {
      const b = await ev(test ? `__shot(${45 + i * 45}, 1)` : `__shot(${45 + i * 360 / (TURN * FPS)}, ${1 / FPS})`);
      writeFileSync(join(out, `${st}_${String(i).padStart(4, '0')}.jpg`), Buffer.from(b, 'base64'));
    }
  }
  ws.close();
} finally { chrome.kill(); srv.close(); }
}

if (!test) {
  // JPEG(전체 범위·bt601) → 영상 표준(tv 범위·bt709)으로 바꿔야 브라우저에서 색이 원래대로 보인다
  // 겹쳐 넘기기. 마지막에 S01을 한 번 더 이어 앞 0.5초를 잘라 내면 끝→처음도 끊기지 않는다
  const list = [...STAGES, STAGES[0]];
  let f = list.map((_, i) => `[${i}]scale=${W}:${H}:flags=lanczos:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,settb=1/${FPS}[v${i}]`).join(';'), prev = 'v0';
  for (let i = 1; i < list.length; i++) { f += `;[${prev}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${TURN * i}[x${i}]`; prev = `x${i}`; }
  f += `;[${prev}]trim=start=${FADE}:duration=${TURN * STAGES.length},setpts=PTS-STARTPTS[o]`;
  const mp4 = 'escape-room-spin.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...list.flatMap(s => ['-framerate', FPS, '-i', join(out, s + '_%04d.jpg')]), '-filter_complex', f, '-map', '[o]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', mp4], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-frames:v', '1', '-quality', '82', 'escape-room-spin-poster.webp'], { stdio: 'inherit' });
}
