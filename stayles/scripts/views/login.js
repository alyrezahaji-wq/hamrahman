export function authPage(reg) {
  return `
    <div class="card f">
      <h2 style="margin-top:0">${reg ? 'ثبت‌نام' : 'ورود'}</h2>
      <form id="${reg ? 'reg' : 'log'}" novalidate>
        ${reg ? '<label>نام</label><input name="name" required autocomplete="name">' : ''}
        <label>ایمیل</label><input name="email" type="email" required autocomplete="email">
        <label>رمز عبور</label><input name="pw" type="password" minlength="6" required autocomplete="${reg ? 'new-password' : 'current-password'}">
        <div class="hint">${reg ? 'حداقل ۶ کاراکتر' : ' '}</div><br>
        <button class="btn">${reg ? 'ایجاد حساب' : 'ورود'}</button>
        ${reg ? '<a href="#login">حساب دارید؟</a>' : '<a href="#register">ثبت‌نام</a> · <a href="#reset">فراموشی رمز</a>'}
      </form>
    </div>
  `;
}
export function resetPage() {
  return `
    <div class="card f">
      <h2 style="margin-top:0">بازیابی رمز عبور</h2>
      <form id="rst">
        <label>ایمیل</label><input name="email" type="email" required autocomplete="email">
        <label>رمز جدید</label><input name="pw" type="password" minlength="6" required autocomplete="new-password"><br><br>
        <button class="btn">تغییر رمز</button>
      </form>
    </div>
  `;
}