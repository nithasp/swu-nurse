import type {
   DashboardAcademicBudgetSourceFilters,
   DashboardAcademicOwnerFilters,
   DashboardAcademicYearFilters,
   DashboardPersonnelFilters,
} from "~/models/dashboard/academic";

export default {
   async fetchDashboardPersonnelList(filters: DashboardPersonnelFilters) {
      const { agencyIds } = filters;

      const options = {
         method: "GET",
         url: `/personnel/list?offset=0&max=-1`,
      };

      if (agencyIds) {
         options.url += `&agencyIds=${agencyIds}`;
      }

      return await fetchApi(options);
   },
   async fetchDashboardAcademicOwnerSummary(filters: DashboardAcademicOwnerFilters) {
      const { ownerIds, yearType, year, yearPrevCount } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/academic/owner/summary?yearType=${yearType}&year=${year}&yearPrevCount=${yearPrevCount}`,
      };
      if (ownerIds.length) {
         const ids = ownerIds.map((item) => item.id);
         options.url += `&ownerIds=${ids}`;
      }
      return await fetchApi(options);
   },
   async fetchDashboardAcademicBudgetsourceSummary(filters: DashboardAcademicBudgetSourceFilters) {
      const { year, yearPrevCount } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/academic/budgetSource/summary?year=${year}&yearPrevCount=${yearPrevCount}`,
      };
      return await fetchApi(options);
   },
   async fetchDashboardAcademicBudgetsourceAmountSummary(filters: DashboardAcademicYearFilters) {
      const { yearType, year, yearPrevCount } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/academic/budgetSource/amountSummary?year=${year}&yearPrevCount=${yearPrevCount}&yearType=${yearType}`,
      };
      return await fetchApi(options);
   },
};
