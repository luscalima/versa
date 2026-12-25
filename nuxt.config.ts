export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@nuxt/eslint',
    '@nuxt/test-utils/module',
    '@nuxt/icon/module',
    '@nuxt/fonts',
  ],
  fonts: {
    families: [
      { name: 'Playfair Display', provider: 'google', weights: [500, 600], subsets: ['latin'] },
      { name: 'Raleway', provider: 'google', weights: [400, 500, 600], subsets: ['latin'] },
      { name: 'Red Hat Mono', provider: 'google', weights: [500], subsets: ['latin'] },
    ],
  },
  shadcn: {
    prefix: 'App',
    componentDir: '@/components/ui',
  },
  icon: {
    mode: 'svg',
    serverBundle: {
      collections: ['ph'],
    },
  },
  runtimeConfig: {
    appUrl: process.env.APP_URL,
    database: {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      name: process.env.DB_NAME,
    },
    mail: {
      from: process.env.MAIL_FROM,
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      user: process.env.MAIL_USER,
      password: process.env.MAIL_PASSWORD,
    },
  },
})
