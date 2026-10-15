export default {
   async login(data: { username: string; password: string }) {
      const req = {
         username: data.username,
         password: data.password,
      };
      const options = {
         method: "POST",
         url: `/auth/login`,
         body: req,
         showToastError: false,
      };
      return await fetchApi(options);
   },
   // Signs the visitor in as the shared demo account so the site can be viewed without a login.
   async enterDemo() {
      const options = {
         method: "POST",
         url: `/auth/demo`,
         showToastError: false,
      };
      return await fetchApi(options);
   },
   async register(data: { username: string; password: string; confirmPassword: string; firstname: string; lastname: string }) {
      const options = {
         method: "POST",
         url: `/auth/register`,
         body: data,
         showToastError: false,
      };
      return await fetchApi(options);
   },
   async logout() {
      const options = {
         method: "PUT",
         url: `/auth/logout`,
      };
      return await fetchApi(options);
   },
   async fetchProfileInfo() {
      const options = {
         method: "GET",
         url: `/account/profile`,
      };
      return await fetchApi(options);
   },
   async fetchRolesListFirst(tokenTemp: string) {
      const options = {
         method: "GET",
         url: `/account/role`,
         tokenTemp,
      };
      return await fetchApi(options);
   },
   async changePasswordFirst(data: { password: string; confirmPassword: string; tokenTemp: string }) {
      const req = {
         password: data.password,
         confirmPassword: data.confirmPassword,
      };
      const options = {
         method: "POST",
         url: `/account/setFirstTime`,
         body: req,
         tokenTemp: data.tokenTemp,
      };
      return await fetchApi(options);
   },
   async updateRoleFirst(data: { roleId: number; tokenTemp: string }) {
      const options = {
         method: "PUT",
         url: `/account/role?roleId=${data.roleId}`,
         tokenTemp: data.tokenTemp,
      };
      return await fetchApi(options);
   },
   async fetchPermissionMenu() {
      const options = {
         method: "GET",
         url: `/account/permission`,
      };
      return await fetchApi(options);
   },
};
