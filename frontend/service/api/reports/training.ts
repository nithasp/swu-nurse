import type { TrainingReportFilters } from "~/models/reports/training";

export default {
   async fetchPersonnelTrainingReport(filters: TrainingReportFilters) {
      const { offset, max, agencyId, trainingTypeId, yearType, year, numberOfYears } = filters;
      const options = {
         method: "GET",
         url: `/personnel/training/report/list?offset=${offset}&max=${max}`,
      };
      if (agencyId.length) {
         const ids = agencyId.map((item) => item.id);
         options.url += `&agencyId=${ids}`;
      }
      if (trainingTypeId.length) {
         const ids = trainingTypeId.map((item) => item.id);
         options.url += `&trainingTypeId=${ids}`;
      }
      if (yearType) {
         options.url += `&yearType=${yearType}`;
      }
      if (year) {
         options.url += `&year=${year}`;
      }
      if (numberOfYears) {
         options.url += `&numberOfYears=${numberOfYears}`;
      }
      return await fetchApi(options);
   },
};
