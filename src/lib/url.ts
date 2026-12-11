/** URL pública do hub. Detecta automaticamente Render e Railway quando HUB_URL não está definida. */
export function baseUrl() {
  const env = process.env
  const raw =
    env.HUB_URL ||
    env.RENDER_EXTERNAL_URL ||
    (env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : '') ||
    'http://localhost:3000'
  return raw.replace(/\/$/, '')
}

export function hubUrl(path = '/') {
  return baseUrl() + path
}
