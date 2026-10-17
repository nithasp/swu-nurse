import type { PersonnelHistoryBody } from "~/models/personnelHistory";

export default {
   async fetchPersonnelHistoryDetail(id: string) {
      const options = {
         method: "GET",
         url: `/personnel/${id}/history`,
      };
      return await fetchApi(options);
   },
   async updatePersonnelHistoryDetail(id: string, body: PersonnelHistoryBody) {
      body = {
         ...body,
         personnelHistory: {
            ...body.personnelHistory,
            orderInSibling: body.personnelHistory.orderInSibling ? Math.floor(body.personnelHistory.orderInSibling) : 0,
            numberOfSibling: body.personnelHistory.numberOfSibling ? Math.floor(body.personnelHistory.numberOfSibling) : 0,
            dateOfBirth: genTextDate({
               date: body.personnelHistory.dateOfBirth,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateOfRetirement: genTextDate({
               date: body.personnelHistory.dateOfRetirement,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
         },
      };
      const options = {
         method: "POST",
         url: `/personnel/${id}/history`,
         body,
      };
      return await fetchApi(options);
   },
};
