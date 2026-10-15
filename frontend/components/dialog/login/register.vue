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
         <p class="text-primary-500 text-xl">สมัครสมาชิก</p>
         <div class="h-[1px] bg-primary-500 mt-2 mb-8"></div>
         <form class="grid grid-cols-1 sm:grid-cols-none justify-center gap-y-3 sm:gap-2" @submit.prevent="submitForm">
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">อีเมล<span class="text-red-500"> *</span> :</p>
               <Input
                  placeholder="อีเมล (ใช้เป็นชื่อผู้ใช้งาน)"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.username"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.username?.showMessage, message: validator.username?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'username' })"
                  @keypress="inputNoSpace($event)"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">ชื่อ<span class="text-red-500"> *</span> :</p>
               <Input
                  placeholder="ชื่อ"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.firstname"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.firstname?.showMessage, message: validator.firstname?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'firstname' })"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">นามสกุล<span class="text-red-500"> *</span> :</p>
               <Input
                  placeholder="นามสกุล"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.lastname"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.lastname?.showMessage, message: validator.lastname?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'lastname' })"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">รหัสผ่าน<span class="text-red-500"> *</span> :</p>
               <Input
                  type="password"
                  placeholder="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.password"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.password?.showMessage, message: validator.password?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'password' })"
                  @keypress="inputNoSpace($event)"
               />
            </div>
            <div class="grid items-center sm:items-start sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-0 sm:mt-2">ยืนยันรหัสผ่าน<span class="text-red-500"> *</span> :</p>
               <Input
                  type="password"
                  placeholder="ยืนยันรหัสผ่าน"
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
               <UButton size="xl" color="primary" variant="solid" label="สมัครสมาชิก" block class="rounded-lg w-full h-10 sm:w-[128px] text-sm" type="submit" />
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
            username: { showMessage: false, message: "กรอกข้อมูลไม่ครบถ้วน" },
            firstname: { showMessage: false, message: "กรอกข้อมูลไม่ครบถ้วน" },
            lastname: { showMessage: false, message: "กรอกข้อมูลไม่ครบถ้วน" },
            password: { showMessage: false, message: "กรอกข้อมูลไม่ครบถ้วน" },
            confirmPassword: { showMessage: false, message: "กรอกข้อมูลไม่ครบถ้วน" },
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
      messageError.value = "รูปแบบอีเมลไม่ถูกต้อง";
      return;
   }
   if (form.value.password.length < 8) {
      messageError.value = "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
      return;
   }
   if (form.value.password !== form.value.confirmPassword) {
      messageError.value = "รหัสผ่านไม่ตรงกัน";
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
      messageError.value = res?.message || "ไม่สามารถสมัครสมาชิกได้";
   }
   isLoading.value = false;
};

const clearRequireOnChange = (options) => {
   if (validator.value[options.key]) {
      validator.value[options.key].showMessage = options.value ? false : null;
   }
};
</script>
