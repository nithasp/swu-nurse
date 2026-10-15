import useAuthAPI from "~/service/api/auth";
import { useProfileStore } from "@/stores/index";

export default defineNuxtRouteMiddleware(async (to) => {
   const token = useCookie("swuNurseAccessToken");

   // A tab without a token enters the demo automatically, unless the user just logged out.
   if (!token.value && !shouldSkipDemo()) {
      const { enterDemo } = useAuthAPI;
      const res = await enterDemo();
      if (res?.code == 20000) {
         token.value = res.responseObject.token;
         useProfileStore().setProfile(res.responseObject.profile);
         if (to.name == "login") {
            return navigateTo(HOME_PATH);
         }
         return;
      }
   }

   if (token.value && to.name == "login") {
      return navigateTo(HOME_PATH);
   }

   if (!token.value && to.name != "login") {
      return navigateTo("/login");
   }
});
