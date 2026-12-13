// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  integrations: [
    starlight({
      title: 'hyperkit',
      description: 'Headless UI-компоненты на _hyperscript, дружащие с htmx 4 и Tailwind CSS v4',
      defaultLocale: 'root',
      locales: { root: { label: 'Русский', lang: 'ru' } },
      customCss: ['./src/styles/global.css'],
      components: {
        // loads htmx 4 + _hyperscript + hyperkit on every page
        Head: './src/components/Head.astro',
      },
      sidebar: [
        {
          label: 'Начало',
          items: [
            { label: 'Введение', slug: 'index' },
            { label: 'Установка', slug: 'getting-started' },
            { label: 'Стилизация (Tailwind v4)', slug: 'styling' },
            { label: 'htmx 4', slug: 'htmx' },
            { label: 'Свои компоненты', slug: 'authoring' },
          ],
        },
        { label: 'Компоненты', items: [{ autogenerate: { directory: 'components' } }] },
      ],
    }),
  ],
  vite: { plugins: [tailwindcss()] },
})
