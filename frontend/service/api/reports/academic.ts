import type { AcademicReportFilters } from "~/models/reports/academic";

export default {
   async fetchAcademicList(filters: AcademicReportFilters) {
      const { keyword, offset, max, educationYear } = filters;
      const options = {
         method: "GET",
         url: `/academic/report/list?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      if (educationYear.length) {
         const ids = educationYear.map((item) => item.id);
         options.url += `&educationYear=${ids}`;
      }
      return await fetchApi(options);
   },
};
