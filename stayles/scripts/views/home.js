import { TYPES } from '../config.js';
import { me } from '../database.js';

export function homePage() {
  const loggedIn = !!me();
  return `
    <section class="hero">
      <h1>هویت و اطلاعات ضروری شما، با یک اسکن</h1>
      <p>برای خود، کودک، سالمند، حیوان خانگی یا وسایلتان QR اختصاصی بسازید. QR فقط یک لینک با شناسه تصادفی است.</p>
      <a class="btn g" href="#${loggedIn ? 'new' : 'register'}">ساخت QR رایگان</a>
    </section>
    <h2>دسته‌بندی پروفایل‌ها</h2>
    <div class="grid">
      ${Object.entries(TYPES).map(([k, t]) => `
        <a class="card" href="#${loggedIn ? 'new-' + k : 'register'}" style="color:inherit">
          <div class="ic">${t.ico}</div><b>${t.label}</b><div style="color:var(--mu)">${t.desc}</div>
        </a>
      `).join('')}
    </div>
    <h2>نحوه کار</h2>
    <div class="grid">
      <div class="card"><div class="ic">1️⃣</div>ثبت‌نام و ساخت پروفایل</div>
      <div class="card"><div class="ic">2️⃣</div>تعیین سطح دسترسی هر فیلد</div>
      <div class="card"><div class="ic">3️⃣</div>دانلود و چاپ QR</div>
      <div class="card"><div class="ic">4️⃣</div>اسکن بدون ثبت‌نام</div>
    </div>
    <h2>پرسش‌های متداول</h2>
    <details><summary>آیا اطلاعات خصوصی در اسکن دیده می‌شود؟</summary>خیر. فقط فیلدهای عمومی و اضطراری نمایش داده می‌شوند.</details>
    <details><summary>با ویرایش اطلاعات QR عوض می‌شود؟</summary>خیر، QR دائمی است.</details>
    <details><summary>می‌توانم QR را غیرفعال کنم؟</summary>بله، از داشبورد.</details>
  `;
}