// https://nuxt.com/docs/api/configuration/nuxt-config
const i18nModules = ["academic-services", "dashboard", "history", "login", "master", "personal-work", "profile", "reports", "research-work", "role"];
const localeFiles = (code: string) => [`${code}.json`, ...i18nModules.map((module) => `${module}/${code}.json`)];

export default defineNuxtConfig({
   ssr: false,
   app: {
      head: {
         title: "SWU Nurse",
      },
   },
   devtools: { enabled: true },
   components: false,
   css: ["~/assets/css/main.scss"],
   modules: ["@nuxt/ui", "@pinia/nuxt", "@nuxtjs/i18n"],
   i18n: {
      strategy: "no_prefix",
      defaultLocale: "th",
      locales: [
         { code: "th", language: "th-TH", name: "ไทย", files: localeFiles("th") },
         { code: "en", language: "en-US", name: "English", files: localeFiles("en") },
      ],
      detectBrowserLanguage: {
         useCookie: true,
         cookieKey: "swuNurseLocale",
         fallbackLocale: "th",
      },
   },
   runtimeConfig: {
      public: {
         apiBaseUrl: process.env.API_URL,
         version: "0.4.14",
      },
   },
   devServer: {
      host: "0.0.0.0",
   },
   tailwindcss: {
      viewer: false,
   },
   colorMode: {
      preference: "light",
   },
});
