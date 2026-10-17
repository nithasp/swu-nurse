<template>
   <div class="flex items-center rounded-[60px] bg-white p-1 text-xs" role="group" :aria-label="$t('layout.language')">
      <button
         v-for="item in locales"
         :key="item.code"
         type="button"
         :title="item.name"
         :aria-pressed="locale == item.code"
         :class="[locale == item.code ? 'bg-primary-500 text-white' : 'text-gray-500 hover:text-primary-500', 'rounded-[60px] px-2.5 py-1 transition-colors']"
         @click="setLocale(item.code)"
      >
         {{ item.code.toUpperCase() }}
      </button>
   </div>
</template>
<script setup>
const { locale, locales, setLocale } = useI18n();
</script>
