# hyperkit

Headless UI-компоненты на **_hyperscript 0.9.9x** (расширение `component`), для **htmx 4** и **Tailwind CSS v4**.
В разметке — только `data-script`, никаких `_`.

```
packages/hyperkit/
  src/core._hs              общие функции hk.* (uid, roving focus, relay, anchor, dismiss…)
  src/components/*._hs      по файлу на компонент: tabs, accordion, dialog, menu, switch, tooltip, toaster
  src/install.js            install(): регистрирует <hk-*>, мост data-script, событие hk:mount
  src/tailwind.css          варианты state-*, toast-*, утилиты anchor-*
  scripts/build.mjs         встраивает ._hs в dist/hyperkit.js (ESM) и dist/hyperkit.iife.js
docs/                       Astro 7 + Starlight, живые демо (src/demos/*.html)
```

```sh
npm install
npm run dev        # собрать пакет и поднять доки
npm run build      # пакет + статический сайт в docs/dist
npm run watch:kit  # пересобирать пакет при правке ._hs
```

Подключение: htmx → `hyperscript.org` → `hyperscript.org/ext/component.js` → `install()` из `hyperkit`.
