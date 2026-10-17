import type { MasterForm, MasterListFilters, MasterUpdateForm } from "~/models/masterData";

export default {
   //ประเภทการฝึกอบรม
   async fetchMasterTrainingTypeList(filters: MasterListFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/masterManagement/trainingType/?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async fetchTrainingType(id: string) {
      const options = {
         method: "GET",
         url: `/masterManagement/trainingType/${id}`,
      };
      return await fetchApi(options);
   },
   async createTrainingType(data: MasterForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/trainingType/`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async updateTrainingType(data: MasterUpdateForm) {
      const req = {
         nameTh: data.nameTh,
      };
      const options = {
         method: "POST",
         url: `/masterManagement/trainingType/${data.id}`,
         body: req,
         showToastError: true,
      };
      return await fetchApi(options);
   },
   async deleteTrainingType(id: number) {
      const options = {
         method: "DELETE",
         url: `/masterManagement/trainingType/${id}`,
      };
      return await fetchApi(options);
   },
};
