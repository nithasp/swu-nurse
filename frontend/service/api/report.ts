import type { ChangePasswordBody, PersonnelBody, PersonnelListFilters, PersonnelShortFilters, PersonnelUpdateBody } from "~/models/report";

const toast = useToast();
export default {
   async fetchPersonnelList(filters: PersonnelListFilters) {
      const { keyword, offset, max, agencyIds, personnelStatusIds, dateStartedAtSwuA, dateStartedAtSwuB } = filters;

      const options = {
         method: "GET",
         url: `/personnel/list?offset=${offset}&max=${max}`,
      };

      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      if (agencyIds) {
         options.url += `&agencyIds=${agencyIds}`;
      }
      if (personnelStatusIds) {
         options.url += `&personnelStatusIds=${personnelStatusIds}`;
      }
      if (dateStartedAtSwuA) {
         options.url += `&dateStartedAtSwuA=${encodeURIComponent(
            genTextDate({
               date: dateStartedAtSwuA,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY",
               isBuddhistYear: true,
            })
         )}`;
      }
      if (dateStartedAtSwuB) {
         options.url += `&dateStartedAtSwuB=${encodeURIComponent(
            genTextDate({
               date: dateStartedAtSwuB,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY",
               isBuddhistYear: true,
            })
         )}`;
      }

      return await fetchApi(options);
   },
   async fetchPersonnelDetail(id: string) {
      const options = {
         method: "GET",
         url: `/personnel/${id}`,
      };
      return await fetchApi(options);
   },
   async fetchPersonnelShort(filters: PersonnelShortFilters) {
      const { keyword, offset, max } = filters;
      const options = {
         method: "GET",
         url: `/personnel/short?offset=${offset}&max=${max}`,
      };
      if (keyword) {
         options.url += `&keyword=${keyword}`;
      }
      return await fetchApi(options);
   },
   async addPersonnel(body: PersonnelBody) {
      body = {
         ...body,
         enabled: body.enabled === 1 ? true : false,
         info: {
            ...body.info,
            dateStarted: genTextDate({
               date: body.info.dateStarted,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateStartedGov: genTextDate({
               date: body.info.dateStartedGov,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateOfRetirement: genTextDate({
               date: body.info.dateOfRetirement,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateStartedAtSwu: genTextDate({
               date: body.info.dateStartedAtSwu,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateReportToWork: genTextDate({
               date: body.info.dateReportToWork,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateNursingMembershipExpired: genTextDate({
               date: body.info.dateNursingMembershipExpired,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            nursingAssociationExpireType: body.info.nursingAssociationExpireType ? 2 : 1,
            dateNursingAssociationExpired: !body.info.nursingAssociationExpireType
               ? genTextDate({
                    date: body.info.dateNursingAssociationExpired,
                    format: "YYYY-MM-DDTHH:mm:ssZ",
                    oldFormat: "DD-MM-YYYY HH:mm",
                    isBuddhistYear: true,
                 })
               : "",
         },
      };
      const options = {
         method: "POST",
         url: `/personnel/add`,
         body,
      };
      return await fetchApi(options);
   },
   async updatePersonnel(id: string, body: PersonnelUpdateBody) {
      body = {
         ...body,
         enabled: body.enabled === 1 ? true : false,
         info: {
            ...body.info,
            dateStarted: genTextDate({
               date: body.info.dateStarted,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateStartedGov: genTextDate({
               date: body.info.dateStartedGov,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateOfRetirement: genTextDate({
               date: body.info.dateOfRetirement,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateStartedAtSwu: genTextDate({
               date: body.info.dateStartedAtSwu,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateReportToWork: genTextDate({
               date: body.info.dateReportToWork,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            dateNursingMembershipExpired: genTextDate({
               date: body.info.dateNursingMembershipExpired,
               format: "YYYY-MM-DDTHH:mm:ssZ",
               oldFormat: "DD-MM-YYYY HH:mm",
               isBuddhistYear: true,
            }),
            nursingAssociationExpireType: body.info.nursingAssociationExpireType ? 2 : 1,
            dateNursingAssociationExpired: !body.info.nursingAssociationExpireType
               ? genTextDate({
                    date: body.info.dateNursingAssociationExpired,
                    format: "YYYY-MM-DDTHH:mm:ssZ",
                    oldFormat: "DD-MM-YYYY HH:mm",
                    isBuddhistYear: true,
                 })
               : "",
         },
      };
      delete body.password;

      const options = {
         method: "POST",
         url: `/personnel/${id}`,
         body,
      };
      return await fetchApi(options);
   },
   async deletePersonnel(personnelId: string) {
      const options = {
         method: "DELETE",
         url: `/personnel/${personnelId}`,
      };
      return await fetchApi(options);
   },
   async changePersonnelPassword(id: string, body: ChangePasswordBody) {
      const options = {
         method: "POST",
         url: `/personnel/${id}/changePassword`,
         body,
      };
      return await fetchApi(options);
   },
   async uploadPersonnelImage(file: any) {
      const token = useCookie("swuNurseAccessToken");
      const { $i18n } = useNuxtApp();
      const headers = {
         Authorization: `Bearer ${token.value}`,
         "Accept-Language": $i18n.locale.value,
      };

      const types = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (types.includes(file.type)) {
         const size = file.size / 1024 / 1000;
         if (size > 20) {
            toast.add({ title: $i18n.t("message.maxFileSize"), color: "red" });
            return;
         }
         const formData = new FormData();
         formData.append("file", file);

         const config = useRuntimeConfig();
         try {
            const res: any = await $fetch("/fileupload", {
               baseURL: config.public.apiBaseUrl,
               method: "POST",
               body: formData,
               headers,
            });
            if (res?.code === 20000) {
               return res;
            } else {
               toast.add({ title: res?.message, color: "red" });
            }
         } catch (error) {
            toast.add({ title: $i18n.t("message.unexpectedError"), color: "red" });
            return null;
         }
      } else {
         toast.add({ title: $i18n.t("message.invalidFileType"), color: "red" });
      }
   },

   //Saral
   async fetchDownloadPersonnelTemplate() {
      const options = {
         method: "GET",
         url: `/personnel/template`,
      };
      return await fetchApi(options);
   },
};
