// For views showing API data the backend translates (permission names, durations, dashboard labels):
// fetch it again, without a loading screen, when the user switches language.
export const useLocaleRefresh = (refresh: () => unknown) => {
   const { locale } = useI18n();
   watch(locale, () => {
      refresh();
   });
};
