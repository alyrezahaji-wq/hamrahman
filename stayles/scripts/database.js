const mem = {};
export const load = (k, d) => { try { const v = localStorage.getItem('hm_' + k); return v ? JSON.parse(v) : d; } catch(e) { return k in mem ? mem[k] : d; } };
export const save = (k, v) => { mem[k] = v; try { localStorage.setItem('hm_' + k, JSON.stringify(v)); } catch(e) {} };

export let users    = load('users', []);
export let profiles = load('profiles', []);
export let logs     = load('logs', {});
export let sess     = load('sess', null);
export let lang     = load('lang', 'fa');

export const setUsers    = v => { users = v; save('users', v); };
export const setProfiles = v => { profiles = v; save('profiles', v); };
export const setLogs     = v => { logs = v; save('logs', v); };
export const setSess     = v => { sess = v; save('sess', v); };
export const setLang     = v => { lang = v; save('lang', v); };
export const me = () => users.find(u => u.email === sess);