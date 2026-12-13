// Builds dist/: an ES module, a classic script and a copy-paste HTML bundle.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const dist = join(root, 'dist')
mkdirSync(dist, { recursive: true })

const core = readFileSync(join(src, 'core._hs'), 'utf8')
const components = {}
for (const file of readdirSync(join(src, 'components')).sort()) {
  if (!file.endsWith('._hs')) continue
  components[file.replace('._hs', '')] = readFileSync(join(src, 'components', file), 'utf8')
}

const installer = readFileSync(join(src, 'install.js'), 'utf8')
  .replace("/*__CORE__*/ ''", JSON.stringify(core))
  .replace('/*__COMPONENTS__*/ {}', JSON.stringify(components, null, 2))

// ES module
writeFileSync(join(dist, 'hyperkit.js'), installer)

// classic <script>: installs itself into window._hyperscript
const iife = installer
  .replace(/^export function install/m, 'function install')
  .replace(/^export const sources.*$/m, '')
  .replace(/^export default install$/m, '')
  .replace('window.__HYPERKIT_AUTO__', 'true')
writeFileSync(join(dist, 'hyperkit.iife.js'), `;(function () {\n${iife}\nwindow.hyperkit = { install }\n})();\n`)

// plain _hyperscript bundle: core helpers only, for <script type="text/hyperscript" src>
writeFileSync(join(dist, 'hyperkit._hs'), core)

console.log('hyperkit: built', Object.keys(components).length, 'components →', dist)
