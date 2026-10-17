import type { MasterForm, MasterListFilters, MasterUpdateForm } from "~/models/masterData";

export default {
   //สาขาวิชา
   async fetchMasterEducationBranchList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/educationBranch/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchEducationBranch(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/educationBranch/${id}`,
      };
      return await fetchApi(options);
   },
   async createEducationBranch(data: MasterForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/educationBranch/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updateEducationBranch(data: MasterUpdateForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/educationBranch/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deleteEducationBranch(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/educationBranch/${id}`,
      };
      return await fetchApi(options);
   },
};
