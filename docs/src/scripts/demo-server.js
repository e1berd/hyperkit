// A tiny in-browser "server" so the docs can show htmx 4 talking to hyperkit
// without a backend. htmx 4 lets you swap the fetch of a request in htmx:config:request.
// HTTP headers are ByteStrings: non-ASCII (Cyrillic) must be \u-escaped inside HX-Trigger JSON
const asciiJson = (v) => JSON.stringify(v).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const html = (body, headers = {}) =>
  new Response(body, { status: 200, headers: { 'Content-Type': 'text/html', ...headers } })

const routes = {
  'GET /demo/profile': async () => {
    await wait(600)
    return html(`
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt class="text-zinc-500">Имя</dt><dd class="font-medium">Ада Лавлейс</dd>
        <dt class="text-zinc-500">Роль</dt><dd>Аналитик машин</dd>
        <dt class="text-zinc-500">Загружено</dt><dd>${new Date().toLocaleTimeString('ru')}</dd>
      </dl>`)
  },
  'GET /demo/tab/activity': async () => {
    await wait(500)
    const rows = ['Создан отчёт', 'Комментарий в #42', 'Выкатили v0.1.0']
      .map((t, i) => `<li class="flex justify-between py-2"><span>${t}</span><span class="text-zinc-400">${i + 1} ч назад</span></li>`)
      .join('')
    return html(`<ul class="divide-y divide-zinc-200 dark:divide-zinc-800">${rows}</ul>`)
  },
  'POST /demo/settings': async ({ body }) => {
    await wait(300)
    const on = body?.get('notifications') === 'true'
    return new Response(null, {
      status: 204,
      headers: {
        'HX-Trigger': asciiJson({
          'hk:toast': {
            title: on ? 'Уведомления включены' : 'Уведомления выключены',
            description: 'Ответ сервера пришёл в заголовке HX-Trigger',
            variant: on ? 'success' : 'default',
          },
        }),
      },
    })
  },
}

document.addEventListener('htmx:config:request', (evt) => {
  const req = evt.detail.ctx.request
  const path = new URL(req.action, location.href).pathname
  const handler = routes[`${req.method.toUpperCase()} ${path}`]
  if (handler) evt.detail.ctx.fetch = () => handler(req)
})
