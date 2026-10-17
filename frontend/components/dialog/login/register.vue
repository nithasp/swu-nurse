<template>
   <UModal
      :modelValue="isOpen"
      :ui="{
         container: 'items-center',
         width: 'w-[95%] md:min-w-[600px]',
         rounded: 'rounded-3xl',
      }"
      :initialFocus="removeAutoFocus"
   >
      <div class="p-6">
         <p class="text-primary-500 text-xl">{{ $t("login.register") }}</p>
         <div class="h-[1px] bg-primary-500 mt-2 mb-8"></div>
         <form class="grid grid-cols-1 sm:grid-cols-none justify-center gap-y-3 sm:gap-2" @submit.prevent="submitForm">
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">{{ $t("login.registerForm.email") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('login.registerForm.emailPlaceholder')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.username"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.username?.showMessage, message: validator.username?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'username' })"
                  @keypress="inputNoSpace($event)"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">{{ $t("login.registerForm.firstname") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('login.registerForm.firstname')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.firstname"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.firstname?.showMessage, message: validator.firstname?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'firstname' })"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">{{ $t("login.registerForm.lastname") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('login.registerForm.lastname')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.lastname"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.lastname?.showMessage, message: validator.lastname?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'lastname' })"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">{{ $t("login.registerForm.password") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  type="password"
                  :placeholder="$t('login.registerForm.passwordPlaceholder')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.password"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.password?.showMessage, message: validator.password?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'password' })"
                  @keypress="inputNoSpace($event)"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">{{ $t("login.registerForm.confirmPassword") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  type="password"
                  :placeholder="$t('login.registerForm.confirmPassword')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.confirmPassword"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.confirmPassword?.showMessage, message: validator.confirmPassword?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'confirmPassword' })"
                  @keypress="inputNoSpace($event)"
               />
            </div>
            <div class="bg-red-100 py-2 px-4 flex justify-between items-center rounded-md mt-3" v-if="messageError">
               <p class="text-sm text-red-600">{{ messageError }}</p>
               <div class="py-1 flex" @click="messageError = ''">
                  <UIcon name="i-heroicons-x-mark" class="text-red-600 w-5 h-5 cursor-pointer" />
               </div>
            </div>
            <div :class="[messageError ? 'mt-3' : 'mt-8', 'flex flex-wrap gap-2 justify-center']">
               <UButton size="xl" color="primary" variant="solid" :label="$t('login.register')" block class="rounded-lg w-full h-10 sm:w-[128px] text-sm" type="submit" />
               <ButtonCancel @click="setDialog(false)" ref="removeAutoFocus" />
            </div>
         </form>
      </div>
   </UModal>
   <Loading v-if="isLoading" />
</template>
<script setup>
import Input from "~/components/form/input";
import Loading from "~/components/loading";
import ButtonCancel from "~/components/button/cancel";
import useAuthAPI from "~/service/api/auth";
const { register } = useAuthAPI;
const { t } = useI18n();

const props = defineProps({
   isOpen: Boolean,
   setDialog: Function,
   onRegistered: Function,
});

const removeAutoFocus = ref(null);

const emptyForm = () => ({
   username: "",
   firstname: "",
   lastname: "",
   password: "",
   confirmPassword: "",
});

const form = ref(emptyForm());
const validator = ref({});

watch(
   () => props.isOpen,
   (newData) => {
      if (newData == true) {
         form.value = emptyForm();
         messageError.value = "";
         validator.value = {
            username: { showMessage: false, message: "validation.incomplete" },
            firstname: { showMessage: false, message: "validation.incomplete" },
            lastname: { showMessage: false, message: "validation.incomplete" },
            password: { showMessage: false, message: "validation.incomplete" },
            confirmPassword: { showMessage: false, message: "validation.incomplete" },
         };
      }
   }
);

const messageError = ref("");
const isLoading = ref(false);
const submitForm = async () => {
   const fail = validatorForm(form.value, validator.value);
   if (fail.length > 0) {
      return;
   }
   if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(form.value.username)) {
      messageError.value = t("validation.invalidEmail");
      return;
   }
   if (form.value.password.length < 8) {
      messageError.value = t("validation.passwordMin");
      return;
   }
   if (form.value.password !== form.value.confirmPassword) {
      messageError.value = t("validation.passwordMismatch");
      return;
   }
   isLoading.value = true;
   messageError.value = "";
   const res = await register(form.value);
   if (res?.code == 20000) {
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      props.setDialog(false);
      if (props.onRegistered) {
         props.onRegistered(form.value.username);
      }
   } else {
      messageError.value = res?.message || t("login.registerForm.failed");
   }
   isLoading.value = false;
};

const clearRequireOnChange = (options) => {
   if (validator.value[options.key]) {
      validator.value[options.key].showMessage = options.value ? false : null;
   }
};
</script>
