import type {
   DashboardResearchAgencyFilters,
   DashboardResearchLeaderFilters,
   DashboardResearchPercentFilters,
   DashboardResearchYearFilters,
} from "~/models/dashboard/research";

export default {
   async fetchDashboardResearchesPercent(filters: DashboardResearchPercentFilters) {
      const { yearType, year, numberOfYears } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/researches/percent?yearType=${yearType}&year=${year}&numberOfYears=${numberOfYears}`,
      };
      return await fetchApi(options);
   },
   async fetchDashboardYear(filters: DashboardResearchLeaderFilters) {
      const { researches, agency, leader, yearType, year, numberOfYear } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/researches/year?agency=${agency}&yearType=${yearType}&year=${year}&numberOfYear=${numberOfYear}`,
      };
      if (researches.length) {
         const ids = researches.map((item) => item.id);
         options.url += `&researches=${ids}`;
      }
      if (leader.length) {
         const ids = leader.map((item) => item.id);
         options.url += `&leader=${ids}`;
      }
      return await fetchApi(options);
   },
   async fetchDashboardAgency(filters: DashboardResearchAgencyFilters) {
      const { researches, yearType, year, numberOfYear } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/researches/agency?yearType=${yearType}&year=${year}&numberOfYear=${numberOfYear}`,
      };
      if (researches.length) {
         const ids = researches.map((item) => item.id);
         options.url += `&researches=${ids}`;
      }
      return await fetchApi(options);
   },
   async fetchDashboardFunding(filters: DashboardResearchYearFilters) {
      const { yearType, year, numberOfYear } = filters;
      const options = {
         method: "GET",
         url: `/dashboard/researches/funding?yearType=${yearType}&year=${year}&numberOfYear=${numberOfYear}`,
      };
      return await fetchApi(options);
   },
};
