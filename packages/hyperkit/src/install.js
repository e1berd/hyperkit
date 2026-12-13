// hyperkit runtime installer.
// The build step replaces the two placeholders below with the _hyperscript sources
// from src/core._hs and src/components/*._hs.

const CORE = /*__CORE__*/ ''
const COMPONENTS = /*__COMPONENTS__*/ {}

// A headless component renders nothing of its own: the template is just a slot,
// so your markup (and your Tailwind classes) is what ends up on the page.
const TEMPLATE = '<slot/>'

const TEMPLATE_SELECTOR = 'script[type="text/hyperscript-template"][component]'
let installed = null

/**
 * Teach the _hyperscript component extension to read `data-script`
 * (it only knows `_` on component templates).
 */
function bridgeDataScript(hs) {
  hs.addBeforeProcessHook((elt) => {
    if (!elt || !elt.querySelectorAll) return
    const list = Array.from(elt.querySelectorAll(TEMPLATE_SELECTOR + '[data-script]'))
    if (elt.matches && elt.matches(TEMPLATE_SELECTOR + '[data-script]')) list.push(elt)
    for (const tmpl of list) {
      tmpl._componentScript = tmpl.getAttribute('data-script')
      tmpl.removeAttribute('data-script')
    }
  })
}

/**
 * The extension stamps a component's children in a microtask after its script is installed,
 * so `init` would see an empty element. hyperkit sends `hk:mount` once the children are in.
 */
function mountEvents(hs, tags) {
  hs.addAfterProcessHook((elt) => {
    if (!elt || !tags.has(elt.localName) || elt.__hkPending) return
    elt.__hkPending = true
    setTimeout(() => {
      elt.__hkPending = false
      if (elt.isConnected) elt.dispatchEvent(new CustomEvent('hk:mount'))
    })
  })
}

/**
 * Install hyperkit into a _hyperscript instance.
 * Load order: htmx (optional) → _hyperscript → hyperscript.org/ext/component.js → hyperkit.
 *
 * @param {object} [hs] the _hyperscript function (defaults to window._hyperscript)
 * @param {{prefix?: string, only?: string[]}} [options]
 *   prefix — tag prefix, `hk` gives <hk-tabs>; only — register just these components, e.g. ['tabs']
 */
export function install(hs = globalThis._hyperscript, options = {}) {
  if (installed) return installed
  if (!hs) throw new Error('hyperkit: load _hyperscript before hyperkit')
  const prefix = options.prefix || 'hk'
  const names = Object.keys(COMPONENTS).filter((n) => !options.only || options.only.includes(n))
  const tags = new Set(names.map((n) => prefix + '-' + n))

  hs(CORE)
  bridgeDataScript(hs)
  mountEvents(hs, tags)

  const host = document.createElement('div')
  host.hidden = true
  host.setAttribute('data-hyperkit', '')
  for (const name of names) {
    const tag = prefix + '-' + name
    if (customElements.get(tag)) continue
    const tmpl = document.createElement('script')
    tmpl.type = 'text/hyperscript-template'
    tmpl.setAttribute('component', tag)
    tmpl.textContent = TEMPLATE
    tmpl._componentScript = COMPONENTS[name]
    host.append(tmpl)
  }
  ;(document.head || document.documentElement).append(host)
  hs.process(host)

  const missing = [...tags].filter((t) => !customElements.get(t))
  if (missing.length) {
    console.error(
      'hyperkit: ' + missing.join(', ') + ' not defined. ' +
      'Load hyperscript.org/ext/component.js after _hyperscript and before hyperkit.'
    )
  }
  installed = { prefix, tags: [...tags] }
  return installed
}

export const sources = { core: CORE, components: COMPONENTS }
export default install

// <script src=".../hyperkit.iife.js"> picks up the global _hyperscript by itself
if (typeof window !== 'undefined' && window._hyperscript && window.__HYPERKIT_AUTO__) install(window._hyperscript)
