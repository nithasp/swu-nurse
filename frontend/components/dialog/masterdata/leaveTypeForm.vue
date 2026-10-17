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
         <p class="text-primary-500 text-xl first-letter:uppercase">{{ $t(actionMode == "edit" ? "common.formTitle.edit" : actionMode == "create" ? "common.formTitle.create" : "common.formTitle.view", { name: $t("master.leaveType.formName") }) }}</p>
         <div class="h-[1px] bg-primary-500 mt-2 mb-8"></div>
         <div class="grid grid-cols-1 sm:grid-cols-none justify-center gap-y-3 sm:gap-2">
            <div class="grid sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-2">{{ $t("master.leaveType.label") }}<span class="text-red-500"> *</span> :</p>
               <Select
                  class="w-[260px]"
                  v-model="form.parent"
                  :options="leaveList"
                  attributeValue="value"
                  attributeOption="name"
                  :searchable="false"
                  :requireInput="{ showMessage: validator.parent?.showMessage, message: validator.parent?.message }"
                  :disabled="actionMode == 'view'"
               />
            </div>
            <div class="grid sm:grid-cols-[150px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm sm:text-right mt-2">{{ $t("master.leaveType.details") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('master.leaveType.details')"
                  class="flex flex-col sm:w-[260px]"
                  v-model="form.nameTh"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.nameTh?.showMessage, message: validator.nameTh?.message }"
                  @change="(event) => clearRequireOnChange({ value: event.target.value, key: 'nameTh' })"
                  :disabled="actionMode == 'view'"
               />
            </div>

            <BadgeError v-if="messageError" :action="() => (messageError = '')" :message="messageError" />

            <div class="mt-8 flex flex-wrap gap-2 justify-center">
               <ButtonEdit type="button" v-if="actionMode == 'view'" @click="btnOpenForm('edit')" />
               <ButtonSave type="button" v-else @click="submitForm" />
               <ButtonCancel @click="setDialog(false)" ref="removeAutoFocus" />
            </div>
         </div>
      </div>
   </UModal>
   <DialogConfirm
      :isOpen="isOpenConfirm"
      :setDialog="setDialogConfirm"
      :title="$t('common.saveRecord')"
      :desc="$t('common.confirmSave')"
      icon="success"
      :btnAction="fnSave"
   />
</template>
<script setup>
import Input from "~/components/form/input";
import ButtonSave from "~/components/button/save";
import ButtonEdit from "~/components/button/edit";
import ButtonCancel from "~/components/button/cancel";
import BadgeError from "~/components/badge/error";
import DialogConfirm from "~/components/dialog/confirm";
import Select from "~/components/form/select";

import useMasterLeaveTypeAPI from "~/service/api/masterData/leaveType";
const { fetchLeaveType, createLeaveType, updateLeaveType } = useMasterLeaveTypeAPI;
const { t } = useI18n();

const props = defineProps({
   isOpen: Boolean,
   setDialog: Function,
   actionMode: String,
   id: Number,
   setLoadingPage: Function,
   getListTable: Function,
   btnOpenForm: Function,
});

const form = ref({
   nameTh: "",
   parent: "",
});

const leaveList = computed(() => [
   {
      value: "educationalLeave",
      name: t("master.leaveType.studyLeave"),
   },
   {
      value: "annualLeave",
      name: t("master.leaveType.annualLeave"),
   },
]);

const validator = ref({});
const resetForm = () => {
   messageError.value = "";
   form.value = {
      nameTh: "",
      parent: "",
   };
   validator.value = {
      parent: {
         showMessage: false,
         message: "validation.selectRequired",
      },
      nameTh: {
         showMessage: false,
         message: "validation.incomplete",
      },
   };
};

const removeAutoFocus = ref(null);

watch(
   () => props.isOpen,
   (newData) => {
      if (newData == true) {
         resetForm();
         if (props.id) {
            getDataById();
         }
      }
   }
);

const getDataById = async () => {
   const res = await fetchLeaveType(props.id);
   if (res.code == 20000) {
      form.value = res.responseObject.leaveType;
   }
};

const isOpenConfirm = ref(false);
const setDialogConfirm = (status) => {
   isOpenConfirm.value = status;
};

const submitForm = () => {
   const fail = validatorForm(form.value, validator.value);
   if (fail.length == 0) {
      setDialogConfirm(true);
   }
};

watch(
   () => form.value.parent,
   (newData) => {
      clearRequireOnChange({ value: newData, key: "parent" });
   }
);

const clearRequireOnChange = (options) => {
   if (validator.value[options.key]) {
      let isShow = null;
      if (options.value) {
         isShow = false;
      }
      validator.value[options.key].showMessage = isShow;
   }
};

const messageError = ref("");
const fnSave = async () => {
   messageError.value = "";
   if (props.id) {
      fnUpdate();
   } else {
      fnCreate();
   }
};

const fnCreate = async () => {
   props.setLoadingPage(true);
   const res = await createLeaveType(form.value);
   if (res.code == 20000) {
      props.getListTable();
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      setDialogConfirm(false);
      props.setDialog(false);
   } else {
      messageError.value = res.message;
      setDialogConfirm(false);
   }
   props.setLoadingPage(false);
};

const fnUpdate = async () => {
   props.setLoadingPage(true);
   form.value.id = props.id;
   const res = await updateLeaveType(form.value);
   if (res.code == 20000) {
      props.getListTable();
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      setDialogConfirm(false);
      props.setDialog(false);
   } else {
      messageError.value = res.message;
      setDialogConfirm(false);
   }
   props.setLoadingPage(false);
};
</script>
