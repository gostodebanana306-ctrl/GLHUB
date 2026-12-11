#!/usr/bin/env node
// Ajustes finais do site estático para o GitHub Pages (rodado por `npm run build:pages`).
// - .nojekyll: o Pages não deve processar a pasta _next com o Jekyll.
// - O Pages serve arquivos sem extensão como application/octet-stream, e as redes sociais
//   ignoram imagens assim. As imagens de compartilhamento viram opengraph-image.png.
import fs from 'node:fs'
import path from 'node:path'

const out = path.resolve('out')
if (!fs.existsSync(out)) {
  console.error('pasta out/ não encontrada — rode o build estático antes')
  process.exit(1)
}
fs.writeFileSync(path.join(out, '.nojekyll'), '')

let images = 0
const projects = path.join(out, 'p')
for (const slug of fs.existsSync(projects) ? fs.readdirSync(projects) : []) {
  const img = path.join(projects, slug, 'opengraph-image')
  if (fs.existsSync(img) && fs.statSync(img).isFile()) {
    fs.renameSync(img, img + '.png')
    images++
  }
}

// Atualiza as referências nas páginas (HTML e dados de navegação).
const ref = /\/opengraph-image(\?[0-9a-z]+)?(?=["'\\\s<])/g
let files = 0
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name !== '_next') walk(f)
    } else if (/\.(html|txt)$/.test(e.name)) {
      const s = fs.readFileSync(f, 'utf8')
      const t = s.replace(ref, '/opengraph-image.png')
      if (t !== s) {
        fs.writeFileSync(f, t)
        files++
      }
    }
  }
}
walk(out)
console.log(`✓ site estático pronto em out/ (${images} imagens de compartilhamento, ${files} páginas ajustadas)`)
