import type { MasterForm, MasterListFilters, MasterUpdateForm } from "~/models/masterData";

export default {
   //สถานะบุคลากร
   async fetchMasterPersonnelStatusList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/personnelStatus/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchPersonnelStatus(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/personnelStatus/${id}`,
      };
      return await fetchApi(options);
   },
   async createPersonnelStatus(data: MasterForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/personnelStatus/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updatePersonnelStatus(data: MasterUpdateForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/personnelStatus/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deletePersonnelStatus(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/personnelStatus/${id}`,
      };
      return await fetchApi(options);
   },
};
