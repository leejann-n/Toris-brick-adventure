// 빌드 결과(JS, CSS, 글꼴)를 파일 하나로 합쳐 더블클릭으로 열리는 HTML을 만든다.
import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const tmp = 'dist-single'
rmSync(tmp, { recursive: true, force: true })
execSync(`npx vite build --base ./ --outDir ${tmp}`, { stdio: 'inherit' })

const assets = join(tmp, 'assets')
const files = readdirSync(assets)
const js = readFileSync(join(assets, files.find((f) => f.endsWith('.js'))), 'utf8')
let css = readFileSync(join(assets, files.find((f) => f.endsWith('.css'))), 'utf8')
const font = readFileSync(join(tmp, 'fonts', 'PressStart2P-Regular.ttf')).toString('base64')
css = css.replace(/url\(["']?[^)"']*PressStart2P-Regular\.ttf["']?\)/, `url(data:font/ttf;base64,${font})`)

let html = readFileSync(join(tmp, 'index.html'), 'utf8')
html = html
  .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>\s*/g, '')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>\s*/g, '')
  .replace(/<link[^>]*rel="modulepreload"[^>]*>\s*/g, '')
  .replace('</head>', () => `<style>${css}</style>\n</head>`)
  .replace('</body>', () => `<script type="module">${js.replace(/<\/script/gi, '<\/script')}</script>\n</body>`)

mkdirSync('release', { recursive: true })
writeFileSync('release/block-breaker.html', html)
rmSync(tmp, { recursive: true, force: true })
console.log(`release/block-breaker.html (${Math.round(html.length / 1024)} KB)`)
