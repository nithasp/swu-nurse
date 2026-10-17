<template>
   <UModal
      :modelValue="isOpen"
      :ui="{
         container: 'items-center',
         width: 'min-w-[95%] md:min-w-[950px]',
         rounded: 'rounded-3xl',
      }"
      :initialFocus="removeAutoFocus"
   >
      <div class="p-6">
         <p class="text-primary-500 text-xl first-letter:uppercase">{{ $t(actionMode == "edit" ? "common.formTitle.edit" : actionMode == "create" ? "common.formTitle.create" : "common.formTitle.view", { name: $t("personalWork.training.formName") }) }}</p>
         <div class="h-[1px] bg-primary-500 mt-2 mb-8"></div>
         <form v-if="!loadingForm" class="grid grid-cols-1 tablet:grid-cols-none justify-center gap-y-3 tablet:gap-2">
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("year.education") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[310px]">
                  <Select
                     v-model="form.educationYearId"
                     :required="true"
                     :options="educationYearList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :requireInput="{ showMessage: validator.educationYearId?.showMessage, message: validator.educationYearId?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.columns.trainingDate") }}<span class="text-red-500"> *</span> :</p>
               <div class="flex items-center tablet:items-start tablet:w-[310px] flex-col tablet:flex-row gap-y-2">
                  <Datepicker
                     inputId="dateTrainingStart"
                     v-model="form.dateTrainingStart"
                     :placeholder="$t('common.datePlaceholder')"
                     inputHeight="h-[38px]"
                     class="w-full tablet:w-auto"
                     :requireInput="{ showMessage: validator.dateTrainingStart?.showMessage, message: validator.dateTrainingStart?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <span class="px-1.5 hidden tablet:block mt-0 tablet:mt-2">-</span>
                  <Datepicker
                     inputId="dateTrainingEnd"
                     v-model="form.dateTrainingEnd"
                     :placeholder="$t('common.datePlaceholder')"
                     inputHeight="h-[38px]"
                     class="w-full tablet:w-auto"
                     :requireInput="{ showMessage: validator.dateTrainingEnd?.showMessage, message: validator.dateTrainingEnd?.message }"
                     :minDate="form.dateTrainingStart"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.hours") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('personalWork.training.hours')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.duration"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.duration?.showMessage, message: validator.duration?.message }"
                  :disabled="actionMode == 'view'"
                  @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'duration' })"
               />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.columns.trainingCourse") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('personalWork.columns.trainingCourse')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.course"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.course?.showMessage, message: validator.course?.message }"
                  :disabled="actionMode == 'view'"
                  @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'course' })"
               />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.expenses") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[310px]">
                  <Select
                     v-model="form.trainingPaymentTypeId"
                     :options="trainingPaymentTypeList"
                     attributeValue="id"
                     attributeOption="name"
                     :requireInput="{ showMessage: validator.trainingPaymentTypeId?.showMessage, message: validator.trainingPaymentTypeId?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div v-if="form.trainingPaymentTypeId === 1" class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.amount") }} :</p>
               <div class="tablet:w-[310px]">
                  <Input
                     v-model="form.trainingPayment"
                     :placeholder="$t('personalWork.training.amount')"
                     class="flex flex-col tablet:w-[310px]"
                     heightClass="h-[38px]"
                     type="number"
                     @paste.prevent
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div v-if="actionMode != 'view' && form.files.length < 3" class="grid tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right tablet:mt-2.5">{{ $t("personalWork.attachFiles") }} :</p>
               <div>
                  <ButtonChooseFile :action="selectFile" />
                  <input type="file" accept=".xlsx, .docx, .pdf" id="input_file_training" multiple class="hidden" @change="changeFile" />
               </div>
            </div>
            <div class="grid tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <div>
                  <p v-if="actionMode == 'view' || form.files.length == 3" class="text-sm tablet:text-right tablet:mt-2">{{ $t("personalWork.attachFiles") }} :</p>
               </div>
               <div class="space-y-2">
                  <div
                     v-for="(file, index) in form.files"
                     :key="file.fileId"
                     class="w-full tablet:w-[310px] rounded-lg bg-gray-200 px-3 py-1 h-[38px] grid justify-between items-center grid-cols-[1fr_25px] gap-x-2"
                  >
                     <p class="line-clamp-1 text-sm text-primary-500 cursor-pointer" @click="openNewTab(file.link || file.url)">{{ file.filename }}</p>
                     <UIcon v-if="actionMode != 'view'" name="i-heroicons-x-mark" class="w-5 h-5 cursor-pointer" @click="setDialogDeleteFile(true, index)" />
                  </div>
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("year.budget") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[310px]">
                  <Select
                     v-model="form.budgetYearId"
                     :options="budgetYearListList"
                     attributeValue="id"
                     attributeOption="name"
                     :requireInput="{ showMessage: validator.budgetYearId?.showMessage, message: validator.budgetYearId?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.groupTopic") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('personalWork.training.groupTopic')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.subject"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.subject?.showMessage, message: validator.subject?.message }"
                  :disabled="actionMode == 'view'"
                  @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'subject' })"
               />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.type") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[310px]">
                  <Select
                     v-model="form.trainingTypeId"
                     :options="trainingTypeList"
                     attributeValue="id"
                     attributeOption="name"
                     :requireInput="{ showMessage: validator.trainingTypeId?.showMessage, message: validator.trainingTypeId?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.columns.institute") }}<span class="text-red-500"> *</span> :</p>
               <Input
                  :placeholder="$t('personalWork.columns.institute')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.institution"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.institution?.showMessage, message: validator.institution?.message }"
                  :disabled="actionMode == 'view'"
                  @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'institution' })"
               />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.venue") }} :</p>
               <Input :placeholder="$t('personalWork.training.venue')" class="flex flex-col tablet:w-[310px]" v-model="form.location" heightClass="h-[38px]" :disabled="actionMode == 'view'" />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[180px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("personalWork.training.speaker") }} :</p>
               <Input :placeholder="$t('personalWork.training.speaker')" class="flex flex-col tablet:w-[310px]" v-model="form.lecturer" heightClass="h-[38px]" :disabled="actionMode == 'view'" />
            </div>
            <div class="my-2">
               <p class="text-sm mb-3">{{ $t("personalWork.training.alignment") }}<span class="text-red-500"> *</span> :</p>
               <div
                  class="grid grid-cols-1 sm:grid-cols-[repeat(2,150px)] md:grid-cols-[repeat(3,150px)] tablet:grid-cols-[repeat(4,150px)] gap-x-3 gap-y-3 tablet:gap-y-3.5"
               >
                  <Checkbox :label="$t('personalWork.training.vision')" v-model="form.matchGuideline.vision" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.nursing')" v-model="form.matchGuideline.nurse" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.teaching')" v-model="form.matchGuideline.teaching" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.research')" v-model="form.matchGuideline.research" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.academicService')" v-model="form.matchGuideline.academic" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.routine')" v-model="form.matchGuideline.profession" :disabled="actionMode == 'view'" />
                  <Checkbox :label="$t('personalWork.training.administration')" v-model="form.matchGuideline.management" :disabled="actionMode == 'view'" />
                  <div class="grid grid-cols-[75px_200px]">
                     <Checkbox :label="$t('personalWork.training.other')" v-model="form.matchGuideline.other" :disabled="actionMode == 'view'" @change="form.matchGuideline.otherRemark = ''" />
                     <Input
                        v-if="form.matchGuideline.other"
                        :placeholder="$t('personalWork.training.other')"
                        v-model="form.matchGuideline.otherRemark"
                        heightClass="h-[38px]"
                        :disabled="actionMode == 'view'"
                        :requireInput="{ showMessage: validatorCheckbox.otherRemark?.showMessage, message: validatorCheckbox.otherRemark?.message }"
                     />
                  </div>
               </div>
            </div>
            <div class="flex items-center mt-0.5 mb-2" v-if="validatorCheckbox.matchGuideline?.showMessage">
               <label class="text-error-500 text-sm">{{ validatorCheckbox.matchGuideline?.message && $t(validatorCheckbox.matchGuideline.message) }}</label>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">{{ $t("personalWork.training.objective") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.objective"
                     rows="3"
                     :requireInput="{ showMessage: validator.objective?.showMessage, message: validator.objective?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'objective' })"
                  />
               </div>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">{{ $t("personalWork.training.topics") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.detail"
                     rows="3"
                     :requireInput="{ showMessage: validator.detail?.showMessage, message: validator.detail?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'detail' })"
                  />
               </div>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">{{ $t("personalWork.training.summary") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.summary"
                     rows="3"
                     :requireInput="{ showMessage: validator.summary?.showMessage, message: validator.summary?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'summary' })"
                  />
               </div>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">{{ $t("personalWork.training.application") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.apply"
                     rows="3"
                     :requireInput="{ showMessage: validator.apply?.showMessage, message: validator.apply?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'apply' })"
                  />
               </div>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">
                  {{ $t("personalWork.training.evaluation") }}<span class="text-red-500"> *</span> :
               </p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.evaluation"
                     rows="3"
                     :requireInput="{ showMessage: validator.evaluation?.showMessage, message: validator.evaluation?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'evaluation' })"
                  />
               </div>
            </div>
            <div>
               <p class="text-sm mb-1 tablet:mb-3">
                  {{ $t("personalWork.training.improvement") }}<span class="text-red-500"> *</span> :
               </p>
               <div class="tablet:w-[550px]">
                  <Textarea
                     v-model="form.suggestion"
                     rows="3"
                     :requireInput="{ showMessage: validator.suggestion?.showMessage, message: validator.suggestion?.message }"
                     :disabled="actionMode == 'view'"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'suggestion' })"
                  />
               </div>
            </div>
            <BadgeError class="mt-6" v-if="messageError" :action="() => (messageError = '')" :message="messageError" />
            <div :class="[messageError ? 'mt-2' : 'mt-8', 'flex flex-wrap gap-2 justify-center']">
               <ButtonSave v-if="actionMode != 'view'" @click="submitForm" />
               <ButtonCancel @click="setDialog(false)" ref="removeAutoFocus" />
            </div>
         </form>
         <SkeletonForm v-else :count="12" />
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
   <DialogConfirm
      :isOpen="isOpenDeleteFile"
      :setDialog="setDialogDeleteFile"
      :title="$t('common.deleteFile')"
      :desc="$t('common.confirmDeleteFile')"
      icon="danger"
      :btnAction="fnDeleteFile"
   />
</template>
<script setup>
import Input from "~/components/form/input";
import ButtonSave from "~/components/button/save";
import ButtonChooseFile from "~/components/button/chooseFile";
import ButtonCancel from "~/components/button/cancel";
import Select from "~/components/form/select";
import Datepicker from "~/components/form/datepicker";
import Textarea from "~/components/form/textarea";
import Checkbox from "~/components/form/checkbox";
import BadgeError from "~/components/badge/error";
import DialogConfirm from "~/components/dialog/confirm";
import SkeletonForm from "~/components/ui/skeleton/form";
import usePersonnelTrainingAPI from "~/service/api/personnel/training";
const { fetchPersonnelTraining, addPersonnelTraining, updatePersonnelTraining } = usePersonnelTrainingAPI;
import useMasterDataAPI from "~/service/api/masterDataList";
const { fetchEducationYearList, fetchTrainingPaymentTypeList, fetchBudgetYearList, fetchTrainingTypeList } = useMasterDataAPI;
const { t } = useI18n();

const props = defineProps({
   isOpen: Boolean,
   setDialog: Function,
   actionMode: String,
   personnelId: String,
   id: Number,
   setLoadingPage: Function,
   getListTable: Function,
});

const removeAutoFocus = ref(null);
const loadingForm = ref(false);

const form = ref({
   matchGuideline: {},
   files: [],
});
const validator = ref({});
const validatorCheckbox = ref({});
const resetForm = () => {
   messageError.value = "";
   form.value = {
      educationYearId: "",
      dateTrainingStart: "",
      dateTrainingEnd: "",
      duration: "",
      course: "",
      trainingPaymentTypeId: "",
      files: [],
      filesDelete: [],
      budgetYearId: "",
      subject: "",
      trainingTypeId: "",
      institution: "",
      location: "",
      lecturer: "",
      matchGuideline: {
         vision: false,
         nurse: false,
         teaching: false,
         research: false,
         academic: false,
         profession: false,
         management: false,
         other: false,
         otherRemark: "",
      },
      objective: "",
      detail: "",
      summary: "",
      apply: "",
      evaluation: "",
      suggestion: "",
      trainingPayment: ""
   };
   validator.value = {
      educationYearId: {
         showMessage: false,
         message: "validation.selectRequired",
      },
      dateTrainingStart: {
         showMessage: false,
         message: "validation.incomplete",
      },
      dateTrainingEnd: {
         showMessage: false,
         message: "validation.incomplete",
      },
      duration: {
         showMessage: false,
         message: "validation.incomplete",
      },
      course: {
         showMessage: false,
         message: "validation.incomplete",
      },
      trainingPaymentTypeId: {
         showMessage: false,
         message: "validation.selectRequired",
      },
      budgetYearId: {
         showMessage: false,
         message: "validation.selectRequired",
      },
      subject: {
         showMessage: false,
         message: "validation.incomplete",
      },
      trainingTypeId: {
         showMessage: false,
         message: "validation.selectRequired",
      },
      institution: {
         showMessage: false,
         message: "validation.incomplete",
      },
      objective: {
         showMessage: false,
         message: "validation.incomplete",
      },
      detail: {
         showMessage: false,
         message: "validation.incomplete",
      },
      summary: {
         showMessage: false,
         message: "validation.incomplete",
      },
      apply: {
         showMessage: false,
         message: "validation.incomplete",
      },
      evaluation: {
         showMessage: false,
         message: "validation.incomplete",
      },
      suggestion: {
         showMessage: false,
         message: "validation.incomplete",
      },
   };
   validatorCheckbox.value = {
      matchGuideline: {
         type: "checkbox",
         childKey: ["vision", "nurse", "teaching", "research", "academic", "profession", "management", "other"],
         message: "validation.selectAtLeastOne",
         showMessage: false,
      },
   };
};

watch(
   () => props.isOpen,
   (newData) => {
      if (newData == true) {
         //master data
         getEducationYearList();
         getTrainingPaymentTypeList();
         getBudgetYearList();
         getTrainingTypeList();

         resetForm();

         if (props.id) {
            getDataById();
         }
      }
   }
);

let isMounted = true;
const getDataById = async () => {
   loadingForm.value = true;
   const res = await fetchPersonnelTraining(props.personnelId, props.id);
   loadingForm.value = false;
   if (res.code == 20000) {
      form.value = {
         ...res.responseObject,
         trainingPayment: res.responseObject.trainingPayment || ""
      };
      form.value.files = res.responseObject.files || [];
      form.value.filesDelete = [];
      isMounted = false;
   }
};

const educationYearList = ref([]);
const getEducationYearList = async () => {
   const res = await fetchEducationYearList();
   if (res.code == 20000) {
      educationYearList.value = res.responseObject.educationYearList;
   }
};

const trainingPaymentTypeList = ref([]);
const getTrainingPaymentTypeList = async () => {
   const res = await fetchTrainingPaymentTypeList();
   if (res.code == 20000) {
      trainingPaymentTypeList.value = res.responseObject.trainingPaymentTypeList;
   }
};

const budgetYearListList = ref([]);
const getBudgetYearList = async () => {
   const res = await fetchBudgetYearList();
   if (res.code == 20000) {
      budgetYearListList.value = res.responseObject.budgetYearList;
   }
};

const trainingTypeList = ref([]);
const getTrainingTypeList = async () => {
   const res = await fetchTrainingTypeList();
   if (res.code == 20000) {
      trainingTypeList.value = res.responseObject.trainingTypeList;
   }
};

const selectFile = () => {
   document.getElementById("input_file_training").click();
};

const changeFile = async (e) => {
   if (e.target.files.length) {
      props.setLoadingPage(true);

      let alertMaxFile = false;
      for (let i = 0; i < e.target.files.length; i++) {
         if (form.value.files.length == 3) {
            props.setLoadingPage(false);
            alertMaxFile = true;
            break;
         }

         const res = await uploadFile(e.target.files[i]);
         if (res) {
            form.value.files.push({ fileId: res.fileId, add: true, delete: false, filename: res.fileName, link: res.url });
         }
         if (e.target.files.length - 1 == i) {
            props.setLoadingPage(false);
            document.getElementById("input_file_training").value = "";
         }
      }

      if (alertMaxFile) {
         const toast = useToast();
         toast.add({ title: t("message.maxThreeFiles"), color: "red" });
      }
   }
};

const messageError = ref("");
const submitForm = async () => {
   setTimeout(() => {
      const fail = validatorForm(form.value, validator.value);
      const failCheckbox = validatorFormCheckbox(form.value, validatorCheckbox.value);
      if (fail.length == 0 && failCheckbox.length == 0) {
         setDialogConfirm(true);
         messageError.value = "";
      } else {
         messageError.value = t("validation.fillAll");
      }
   }, 100);
};

const validatorFormCheckbox = (form, validator) => {
   const fail = [];
   for (const key in validator) {
      if (validator[key].type == "checkbox") {
         const isChecked = [];
         for (const checkboxKey of validator[key].childKey) {
            if (form[key][checkboxKey]) {
               isChecked.push(checkboxKey);
            }
         }
         if (isChecked.length) {
            const found = isChecked.find((val) => val == "other");
            if (found) {
               validator.otherRemark = {
                  showMessage: false,
                  message: "validation.incomplete",
               };
               if (!form[key].otherRemark) {
                  validator.otherRemark.showMessage = true;
                  fail.push(key);
               }
            }
            validator[key].showMessage = false;
         } else {
            fail.push(key);
            validator[key].showMessage = true;
         }
      }
   }
   return fail;
};

const isOpenConfirm = ref(false);
const setDialogConfirm = (status) => {
   isOpenConfirm.value = status;
};

const isOpenDeleteFile = ref(false);
let indexFile = null;
const setDialogDeleteFile = (status, index) => {
   isOpenDeleteFile.value = status;
   if (index > -1) {
      indexFile = index;
   }
};

const fnDeleteFile = () => {
   if (indexFile > -1) {
      const dataFile = form.value.files[indexFile];
      form.value.filesDelete.push({ ...dataFile });
      form.value.files.splice(indexFile, 1);
   }
   setDialogDeleteFile(false);
};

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
   const res = await addPersonnelTraining(props.personnelId, form.value);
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
   const res = await updatePersonnelTraining(props.personnelId, form.value);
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

watch(
   () => form.value.educationYearId,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "educationYearId" });
   }
);

watch(
   () => form.value.dateTrainingStart,
   (newData) => {
      if (checkFormatDD_MM_YYYY(newData) && checkFormatDD_MM_YYYY(form.value.dateTrainingEnd)) {
         if (newData && form.value.dateTrainingEnd) {
            const start = new Date(genTextDate({ date: newData, oldFormat: "DD/MM/YYYY", isBuddhistYear: true }));
            const end = new Date(genTextDate({ date: form.value.dateTrainingEnd, oldFormat: "DD/MM/YYYY", isBuddhistYear: true }));
            if (start.getTime() > end.getTime()) {
               form.value.dateTrainingEnd = newData;
            }
         }
      }
      clearRequireOnChange(validator.value, { value: newData, key: "dateTrainingStart" });
   }
);

watch(
   () => form.value.dateTrainingEnd,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "dateTrainingEnd" });
   }
);

watch(
   () => form.value.budgetYearId,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "budgetYearId" });
   }
);

watch(
   () => form.value.trainingTypeId,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "trainingTypeId" });
   }
);

watch(
   () => form.value.trainingPaymentTypeId,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "trainingPaymentTypeId" });
   }
);

const clearRequireOnChange = (validator, options) => {
   if (validator[options.key]) {
      let isShow = null;
      if (options.value) {
         isShow = false;
      }
      validator[options.key].showMessage = isShow;
   }
};

watch(
   () => form.value.matchGuideline.otherRemark,
   (newData) => {
      clearRequireOnChange(validatorCheckbox.value, { value: newData, key: "otherRemark" });
   }
);
</script>
