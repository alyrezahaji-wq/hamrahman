import { register, start, navigate } from './router.js';
import { load, save, me, setSess, profiles, setProfiles, users, setUsers, sess } from './database.js';
import { esc, rid } from './helpers.js';
import * as auth from './auth.js';
import { fieldsOf } from './config.js';

import { homePage } from './views/home.js';
import { authPage, resetPage } from './views/login.js';
import { dashboardPage, pickTypePage } from './views/dashboard.js';
import { profileFormPage } from './views/form.js';
import { qrPage, drawQR, qrDownloadPng, qrDownloadSvg, qrRedrawBase } from './views/qrcode.js';
import { scanPage, toggleLang } from './views/scan.js';

const app = document.getElementById('app');
let flash = '';
const say = (m, e) => { flash = `<div class="msg ${e ? 'e' : ''}">${esc(m)}</div>` };
const take = () => { const f = flash; flash = ''; return f; };

function renderNav() {
  document.getElementById('nav').innerHTML = me()
    ? `<a class="btn o s" href="#dash">داشبورد</a><button class="btn s" data-a="new">+ پروفایل جدید</button><button class="btn r s" data-a="out">خروج</button>`
    : `<a class="btn o s" href="#login">ورود</a><a class="btn s" href="#register">ثبت‌نام</a>`;
}

async function ask(msg) {
  return new Promise(resolve => {
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="card"><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn o" data-r="0">انصراف</button><button class="btn r" data-r="1">تأیید</button></div></div>`;
    document.getElementById('modal-root').appendChild(d);
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-r]');
      if (b) { d.remove(); resolve(b.dataset.r === '1'); }
    });
  });
}

// ------------------ Router Registration ------------------
register('home', () => { app.innerHTML = homePage(); scrollTo(0,0); });
register('login', () => { app.innerHTML = authPage(0); scrollTo(0,0); });
register('register', () => { app.innerHTML = authPage(1); scrollTo(0,0); });
register('reset', () => { app.innerHTML = resetPage(); scrollTo(0,0); });

register('dash', () => {
  if (!me()) return navigate('login');
  app.innerHTML = dashboardPage(); scrollTo(0,0);
});

register('new', () => {
  if (!me()) return navigate('login');
  app.innerHTML = pickTypePage(); scrollTo(0,0);
});

register('new-:type', (params) => {
  if (!me()) return navigate('login');
  app.innerHTML = profileFormPage(params.type); scrollTo(0,0);
});

register('edit-:id', (params) => {
  if (!me()) return navigate('login');
  const p = profiles.find(x => x.id === params.id && x.owner === sess);
  app.innerHTML = p ? profileFormPage(p.type, p) : '<div class="card">یافت نشد</div>';
  scrollTo(0,0);
});

register('qr-:id', (params) => {
  if (!me()) return navigate('login');
  const p = profiles.find(x => x.id === params.id && x.owner === sess);
  if (!p) { app.innerHTML = '<div class="card">یافت نشد</div>'; return; }
  app.innerHTML = qrPage(p);
  drawQR(p);
  scrollTo(0,0);
});

register('scan-:token', (params) => {
  const p = profiles.find(x => x.token === params.token);
  app.innerHTML = scanPage(p);
  scrollTo(0,0);
});

// ------------------ Global Click Handler ------------------
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;

  if (a === 'new') navigate('new');
  if (a === 'out') { setSess(null); say('خارج شدید.'); navigate('home'); }
  
  if (a === 'tog') {
    const p = profiles.find(x => x.id === id);
    if (p) {
      p.active = !p.active;
      setProfiles([...profiles]);
      navigate('dash'); 
    }
  }
  
  if (a === 'del') {
    if (await ask('این پروفایل و QR آن حذف شود؟')) {
      setProfiles(profiles.filter(x => x.id !== id));
      say('پروفایل حذف شد.'); navigate('dash');
    }
  }
  
  if (a === 'delacc') {
    if (await ask('حساب و همه پروفایل‌ها برای همیشه حذف شود؟')) {
      setProfiles(profiles.filter(x => x.owner !== sess));
      setUsers(users.filter(x => x.email !== sess));
      setSess(null);
      navigate('home');
    }
  }
  
  if (a === 'export') {
    const u = me();
    const data = JSON.stringify({ user: { name: u.name, email: u.email }, profiles: profiles.filter(p => p.owner === sess) }, null, 2);
    const url = 'data:application/json;charset=utf-8,' + encodeURIComponent(data);
    const link = document.createElement('a');
    link.href = url; link.download = 'hamrahman-backup.json';
    link.click();
  }

  if (a === 'png') qrDownloadPng();
  if (a === 'svg') qrDownloadSvg();
  if (a === 'print') print();
  if (a === 'base') qrRedrawBase();
  if (a === 'lang') { toggleLang(); navigate('dash'); }
  if (a === 'emg') document.getElementById('emg').hidden = false;
});

// ------------------ Global Submit Handler ------------------
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f);

  try {
    if (f.id === 'reg') {
      await auth.register(d.get('name'), d.get('email'), d.get('pw'));
      say('حساب ساخته شد 🎉'); navigate('dash');
    }
    if (f.id === 'log') {
      await auth.login(d.get('email'), d.get('pw'));
      navigate('dash');
    }
    if (f.id === 'rst') {
      await auth.resetPassword(d.get('email'), d.get('pw'));
      say('رمز تغییر کرد؛ وارد شوید.'); navigate('login');
    }
    if (f.id === 'pf') {
      const type = f.dataset.type, fields = {}, vis = {};
      fieldsOf(type).forEach(([k, , kind]) => {
        fields[k] = (d.get('f_' + k) || '').trim();
        vis[k] = d.get('v_' + k);
      });
      const diseases = [...d.getAll('dis'), ...((d.get('custom') || '').split(/[,،]/).map(s => s.trim()).filter(Boolean))];
      const nameVal = (d.get('name') || '').trim();
      if (!nameVal) throw new Error('نام الزامی است.');

      if (f.dataset.id) {
        const p = profiles.find(x => x.id === f.dataset.id);
        if (p) Object.assign(p, { name: nameVal, fields, vis, diseases, updated: Date.now() });
      } else {
        profiles.push({ id: rid(), token: rid(), owner: sess, type, name: nameVal, fields, vis, diseases, active: true, created: Date.now() });
      }
      setProfiles([...profiles]);
      say('پروفایل ذخیره شد ✅'); navigate('dash');
    }
  } catch (err) {
    say(err.message, 1);
    const msgBox = document.createElement('div');
    msgBox.innerHTML = take();
    f.prepend(msgBox);
  }
});

// Initialize App
renderNav();
start(() => { app.innerHTML = homePage(); });