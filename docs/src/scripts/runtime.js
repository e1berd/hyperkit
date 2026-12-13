// Order matters: htmx → _hyperscript → component extension → hyperkit.
import 'htmx.org'
import 'hyperscript.org'
import 'hyperscript.org/ext/component.js'
import { install } from 'hyperkit'
import './demo-server.js'

install(window._hyperscript)
