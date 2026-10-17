import type { MasterForm, MasterListFilters, MasterUpdateForm } from "~/models/masterData";

export default {
   //หัวข้อรายงานการศึกษาต่อ
   async fetchMasterReportTopicList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/reportTopic/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchReportTopic(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/reportTopic/${id}`,
      };
      return await fetchApi(options);
   },
   async createReportTopic(data: MasterForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/reportTopic/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updateReportTopic(data: MasterUpdateForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/reportTopic/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deleteReportTopic(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/reportTopic/${id}`,
      };
      return await fetchApi(options);
   },
};
