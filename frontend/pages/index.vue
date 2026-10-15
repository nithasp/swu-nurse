<template></template>
<script setup>
onMounted(() => {
   const token = useCookie("swuNurseAccessToken");
   if (token.value) {
      navigateTo(HOME_PATH);
   } else {
      navigateTo("/login");
   }
});
</script>
