// Visitors are signed in to the shared demo account automatically. After an explicit logout the
// flag below keeps the login page visible for the rest of the tab's life; closing the tab clears
// sessionStorage, so the next visit enters the demo again.
const SKIP_DEMO_KEY = "swuNurseSkipDemo";

export const shouldSkipDemo = () => {
   if (!import.meta.client) return true;
   try {
      return window.sessionStorage.getItem(SKIP_DEMO_KEY) === "1";
   } catch (e) {
      return false;
   }
};

export const setSkipDemo = (skip: boolean) => {
   if (!import.meta.client) return;
   try {
      if (skip) {
         window.sessionStorage.setItem(SKIP_DEMO_KEY, "1");
      } else {
         window.sessionStorage.removeItem(SKIP_DEMO_KEY);
      }
   } catch (e) {
      // sessionStorage can be unavailable in private windows; the demo then simply asks for a login
   }
};

// The page a signed-in user lands on (also where the demo visitor is sent).
export const HOME_PATH = "/dashboard/personal";
