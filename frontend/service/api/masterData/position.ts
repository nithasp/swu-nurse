import type { MasterForm, MasterListFilters, MasterUpdateForm } from "~/models/masterData";

export default {
   //ตำแหน่งงาน
   async fetchMasterPositionList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/position/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchPosition(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/position/${id}`,
      };
      return await fetchApi(options);
   },
   async createPosition(data: MasterForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/position/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updatePosition(data: MasterUpdateForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/position/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deletePosition(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/position/${id}`,
      };
      return await fetchApi(options);
   },
};
