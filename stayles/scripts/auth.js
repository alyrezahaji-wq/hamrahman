import { users, setUsers, setSess, me } from './database.js';
import { rid, sha } from './helpers.js';

export async function register(name, email, pw) {
  const em = email.trim().toLowerCase();
  if (name.trim().length < 2) throw new Error('نام معتبر وارد کنید.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) throw new Error('ایمیل معتبر نیست.');
  if (pw.length < 6) throw new Error('رمز حداقل ۶ کاراکتر.');
  if (users.some(u => u.email === em)) throw new Error('این ایمیل قبلاً ثبت شده.');
  const salt = rid();
  const hash = await sha(pw, salt);
  setUsers([...users, { name: name.trim(), email: em, salt, hash }]);
  setSess(em);
}
export async function login(email, pw) {
  const em = email.trim().toLowerCase();
  const u = users.find(x => x.email === em);
  if (!u || u.hash !== await sha(pw, u.salt)) throw new Error('ایمیل یا رمز اشتباه است.');
  setSess(em);
}
export async function resetPassword(email, pw) {
  const em = email.trim().toLowerCase();
  const u = users.find(x => x.email === em);
  if (!u) throw new Error('حسابی با این ایمیل نیست.');
  if (pw.length < 6) throw new Error('رمز حداقل ۶ کاراکتر.');
  u.salt = rid(); u.hash = await sha(pw, u.salt);
  setUsers([...users]);
}
export { me };