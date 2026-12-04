import { TYPES } from '../config.js';
import { me, profiles, logs } from '../database.js';
import { esc } from '../helpers.js';

export function dashboardPage() {
  const u = me();
  const ps = profiles.filter(p => p.owner === u.email);
  return `
    <h2>سلام ${esc(u.name)} 👋</h2>
    <div class="row np" style="margin-bottom:12px">
      <button class="btn g" data-a="new">+ پروفایل جدید</button>
      <button class="btn o" data-a="export">دانلود نسخه پشتیبان</button>
      <button class="btn r s" data-a="delacc">حذف حساب</button>
    </div>
    ${ps.length ? `<div class="grid">${ps.map(p => `
      <div class="card">
        <div class="ic">${TYPES[p.type].ico}</div>
        <b>${esc(p.name)}</b>
        <span class="tag ${p.active ? 'ok' : 'off'}">${p.active ? 'QR فعال' : 'QR غیرفعال'}</span>
        <div style="color:var(--mu);font-size:14px">${TYPES[p.type].label} · ${logs[p.token] || 0} اسکن</div>
        <div class="row" style="margin-top:10px">
          <a class="btn s" href="#qr-${p.id}">QR</a>
          <a class="btn o s" href="#edit-${p.id}">ویرایش</a>
          <button class="btn o s" data-a="tog" data-id="${p.id}">${p.active ? 'غیرفعال' : 'فعال'}</button>
          <button class="btn r s" data-a="del" data-id="${p.id}">حذف</button>
        </div>
      </div>
    `).join('')}</div>` : '<div class="card">هنوز پروفایلی نساخته‌اید.</div>'}
  `;
}

export function pickTypePage() {
  return `
    <h2>نوع پروفایل را انتخاب کنید</h2>
    <div class="grid">
      ${Object.entries(TYPES).map(([k, t]) => `
        <a class="card" href="#new-${k}" style="color:inherit">
          <div class="ic">${t.ico}</div><b>${t.label}</b>
        </a>
      `).join('')}
    </div>
  `;
}