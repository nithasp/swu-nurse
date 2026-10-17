import type { MasterListFilters, PrefixForm, PrefixUpdateForm } from "~/models/masterData";

export default {
   //คำนำหน้าชื่อ
   async fetchMasterPrefixList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/prefix/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchPrefix(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/prefix/${id}`,
      };
      return await fetchApi(options);
   },
   async createPrefix(data: PrefixForm) {
      const req = {
         nameTh: data.nameTh,
         nameEn: data.nameEn,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/prefix/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updatePrefix(data: PrefixUpdateForm) {
      const req = {
         nameTh: data.nameTh,
         nameEn: data.nameEn,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/prefix/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deletePrefix(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/prefix/${id}`,
      };
      return await fetchApi(options);
   },
};
