<template>
   <NuxtLoadingIndicator />
   <NuxtLayout>
      <NuxtPage />
   </NuxtLayout>
   <UNotifications />
</template>
<script setup>
const { locale } = useI18n();
useHead({ htmlAttrs: { lang: locale } });
</script>
