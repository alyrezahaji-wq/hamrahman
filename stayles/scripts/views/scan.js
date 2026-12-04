import { TYPES, fieldsOf } from '../config.js';
import { logs, setLogs, lang, setLang } from '../database.js';
import { esc } from '../helpers.js';

const scanned = new Set();

export function scanPage(p) {
  const T = {
    fa: ['ضروری', 'تماس اضطراری', 'نمایش اطلاعات اضطراری', 'QR غیرفعال است', 'QR یافت نشد'],
    en: ['Emergency info', 'Call emergency contact', 'Show emergency details', 'This QR is disabled', 'QR not found']
  }[lang];

  if (!p) return `<div class="card f"><div class="alert">${T[4]}</div></div>`;
  if (!p.active) return `<div class="card f"><div class="alert">${T[3]}</div></div>`;

  if (!scanned.has(p.token)) {
    setLogs({ ...logs, [p.token]: (logs[p.token] || 0) + 1 });
    scanned.add(p.token);
  }

  const rows = vis => fieldsOf(p.type).filter(([k]) => (p.vis[k] || 'private') === vis && p.fields[k]).map(([k, l]) => `<div class="kv"><b>${l}</b><span>${esc(p.fields[k])}</span></div>`).join('');
  const dis = (p.diseases && p.diseases.length) ? `<div class="kv"><b>بیماری‌ها</b><span>${p.diseases.map(esc).join('، ')}</span></div>` : '';
  const tel = p.fields.ec_phone || p.fields.phone;

  return `
    <div class="f">
      <div class="row np" style="justify-content:flex-end">
        <button class="btn o s" data-a="lang">${lang === 'fa' ? 'English' : 'فارسی'}</button>
      </div>
      <div class="alert">${TYPES[p.type].ico} ${esc(p.name)}<br><small>${T[0]}</small></div>
      ${tel ? `<p><a class="btn r" style="display:block;text-align:center;font-size:18px" href="tel:${esc(tel)}">📞 ${T[1]}: ${esc(tel)}</a></p>` : ''}
      <div class="card">${rows('public') || '—'}</div>
      <p><button class="btn o" data-a="emg" style="width:100%">${T[2]}</button></p>
      <div class="card" id="emg" hidden>${dis}${rows('emergency') || (dis ? '' : '—')}</div>
    </div>
  `;
}

export function toggleLang() {
  setLang(lang === 'fa' ? 'en' : 'fa');
}