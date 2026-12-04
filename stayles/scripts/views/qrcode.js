import { load, save } from '../database.js';
import { esc, download } from '../helpers.js';

let cur = null;

export function qrPage(p) {
  const base = load('base', location.href.split('#')[0]);
  return `
    <div class="card f qr">
      <h2 style="margin-top:0">QR ${esc(p.name)}</h2>
      <canvas id="cv"></canvas>
      <div id="url" style="direction:ltr;font-size:12px;color:var(--mu);word-break:break-all"></div>
      <div class="row np" style="justify-content:center;margin:12px 0">
        <button class="btn s" data-a="png">دانلود PNG</button>
        <button class="btn s" data-a="svg">دانلود SVG</button>
        <button class="btn s g" data-a="print">چاپ کارت</button>
        <a class="btn o s" href="#scan-${p.token}">پیش‌نمایش</a>
      </div>
      <div class="np" style="text-align:right">
        <label>آدرس پایه سایت (برای QR)</label>
        <div class="row">
          <input id="base" style="flex:1;direction:ltr" value="${esc(base)}">
          <button class="btn s" data-a="base">اعمال</button>
        </div>
      </div>
    </div>
  `;
}

export function drawQR(p) {
  cur = p;
  const url = load('base', location.href.split('#')[0]) + '#scan-' + p.token;
  const urlEl = document.getElementById('url');
  if (urlEl) urlEl.textContent = url;
  try {
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), s = 8, c = document.getElementById('cv');
    if (!c) return;
    c.width = c.height = (n + 2) * s;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#10243e';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 1) * s, (r + 1) * s, s, s);
  } catch (e) { console.error('QR failed', e); }
}

export function qrDownloadPng() {
  if (cur) download('qr-' + cur.token + '.png', document.getElementById('cv').toDataURL('image/png'));
}

export function qrDownloadSvg() {
  if (!cur) return;
  const q = qrcode(0, 'M'); q.addData(document.getElementById('url').textContent); q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d += `M${k + 1} ${r + 1}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2} ${n + 2}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#10243e"/></svg>`;
  download('qr-' + cur.token + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}

export function qrRedrawBase() {
  const baseInput = document.getElementById('base');
  if (baseInput) { save('base', baseInput.value.trim()); if (cur) drawQR(cur); }
}