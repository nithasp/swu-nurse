export const useProfileStore = defineStore("profile", () => {
   const profileUser = ref({
      firstname: "",
      lastname: "",
      email: "",
      selectedRoleId: 0,
      roleName: "",
      isDemo: false,
   });
   const setProfile = (data: { firstname?: string; lastname?: string; email?: string; selectedRoleId?: number; roleName?: string; isDemo?: boolean }) => {
      const { firstname, lastname, email, selectedRoleId, roleName, isDemo } = data || {};
      profileUser.value.firstname = firstname || "";
      profileUser.value.lastname = lastname || "";
      profileUser.value.email = email || "";
      profileUser.value.selectedRoleId = selectedRoleId || 0;
      profileUser.value.roleName = roleName || "";
      profileUser.value.isDemo = isDemo || false;
   };
   return { profileUser, setProfile };
});
