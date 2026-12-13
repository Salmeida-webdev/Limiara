import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Next can generate a default layout when the app layout is missing.
for (const [page, selector] of Object.entries({
  index: '.lpHero',
  login: '.signinForm',
  painel: '.shell',
})) {
  const html = readFileSync(join('.next/server/app', page + '.html'), 'utf8')
  const css = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="\/_next\/(static\/[^"?]+\.css)(?:\?[^"]*)?"/g)]
    .map(([, path]) => readFileSync(join('.next', path), 'utf8'))
    .join('\n')
  if (!css.includes(selector) || !css.includes('/fonts/body.ttf')) {
    throw new Error('Estilos ausentes na página ' + page + '. Confira app/layout.tsx e as importações de CSS.')
  }
}
console.log('CSS verificado em início, login e painel.')
