export function hubUrl(path = '/') {
  const base = (process.env.HUB_URL ?? 'http://localhost:3000').replace(/\/$/, '')
  return base + path
}
