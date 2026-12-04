const routes = [];
export function register(pattern, handler) {
  const keys = [];
  const regex = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '(\\w+)'; }) + '$');
  routes.push({ regex, keys, handler });
}
export function navigate(path) { location.hash = path; }
export function currentRoute() { return location.hash.slice(1) || 'home'; }

export async function resolve() {
  const path = currentRoute();
  for (const { regex, keys, handler } of routes) {
    const m = path.match(regex);
    if (m) {
      const params = {};
      keys.forEach((k, i) => params[k] = m[i + 1]);
      return handler(params);
    }
  }
  return null;
}
export function start(fallback) {
  const run = async () => { const result = await resolve(); if (result !== null) return; fallback(); };
  addEventListener('hashchange', run); run();
}
