import type { PersonnelEmergencyBody } from "~/models/personnelEmergencyContact";

export default {
    async fetchPersonnelEmergency(id: string) {
       const options = {
          method: "GET",
          url: `/personnel/${id}/emergency/list`,
       };
       return await fetchApi(options);
    },

    async addUpdatePersonnelEmergency(personnelId: string, body: PersonnelEmergencyBody) {
       const options = {
          method: "POST",
          url: `/personnel/${personnelId}/emergency/`,
          body,
       };
       return await fetchApi(options);
    },

    async deletePersonnelEmergency(personnelId: string, emergencyId: string) {
        const options = {
           method: "DELETE",
           url: `/personnel/${personnelId}/emergency/${emergencyId}`
        };
        return await fetchApi(options);
     },
 };
 