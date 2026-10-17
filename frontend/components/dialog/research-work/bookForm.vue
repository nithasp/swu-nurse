<template>
   <UModal
      :modelValue="isOpen"
      :ui="{
         container: 'items-center',
         width: 'min-w-[95%] tablet:min-w-[950px]',
         rounded: 'rounded-3xl',
      }"
      :initialFocus="removeAutoFocus"
   >
      <div class="p-6">
         <p class="text-primary-500 text-xl first-letter:uppercase">{{ $t(actionMode == "edit" ? "common.formTitle.edit" : actionMode == "create" ? "common.formTitle.create" : "common.formTitle.view", { name: $t("researchWork.books.formName") }) }}</p>
         <div class="h-[1px] bg-primary-500 mt-2 mb-8"></div>
         <form v-if="!loadingForm" class="grid grid-cols-1 tablet:grid-cols-none justify-center gap-y-3 tablet:gap-2">
            <div class="grid items-center tablet:items-start tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("researchWork.form.bookPublishDate") }}<span class="text-red-500"> *</span> :</p>
               <div class="tablet:w-[310px]">
                  <Datepicker
                     inputId="datePublish"
                     v-model="form.datePublish"
                     :placeholder="$t('common.datePlaceholder')"
                     inputHeight="h-[38px]"
                     class="w-full tablet:w-auto"
                     :requireInput="{ showMessage: validator.datePublish?.showMessage, message: validator.datePublish?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ $t("year.budget") }} :</p>
               <Input class="flex flex-col tablet:w-[310px]" heightClass="h-[38px]" disabled :value="budgetYear" />
            </div>
            <div class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ $t("year.education") }} :</p>
               <Input class="flex flex-col tablet:w-[310px]" heightClass="h-[38px]" disabled :value="educationYear" />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("researchWork.form.bookAuthorInfo") }}<span class="text-red-500"> *</span> :</p>
               <div class="flex gap-2 flex-wrap">
                  <Select
                     class="w-full tablet:w-[190px]"
                     v-model="form.author.personnelType"
                     :options="personnelInExternalList"
                     attributeValue="id"
                     attributeOption="typeTh"
                     :placeholder="$t('researchWork.form.personnelSource')"
                     :requireInput="{ showMessage: validator.personnelType?.showMessage, message: validator.personnelType?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.author.prefix"
                     :options="prefixList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :requireInput="{ showMessage: validator.prefix?.showMessage, message: validator.prefix?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <Select
                     v-if="showLeaderNameMaster"
                     class="w-full tablet:w-[200px]"
                     v-model="form.author.userId"
                     :options="membersOfLeaderList"
                     attributeValue="id"
                     attributeOption="name"
                     :placeholder="$t('common.selectPlaceholder')"
                     :searchablePlaceholder="$t('researchWork.form.searchLeader')"
                     :requireInput="{ showMessage: validator.userId?.showMessage, message: validator.userId?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <Input
                     v-else
                     v-model="form.author.authorName"
                     :placeholder="$t('researchWork.form.name')"
                     class="w-full tablet:w-[200px]"
                     heightClass="h-[38px]"
                     @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'authorName' })"
                     :requireInput="{ showMessage: validator.authorName?.showMessage, message: validator.authorName?.message }"
                     :disabled="actionMode == 'view'"
                  />
               </div>
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("researchWork.form.bookCoAuthorInfo") }} :</p>
               <div class="flex gap-2 flex-wrap">
                  <Select
                     class="w-full tablet:w-[190px]"
                     v-model="form.memberTemp.personnelType"
                     :options="personnelInExternalList"
                     attributeValue="id"
                     attributeOption="typeTh"
                     :placeholder="$t('researchWork.form.personnelSource')"
                     :requireInput="{ showMessage: validatorMember.personnelType?.showMessage, message: validatorMember.personnelType?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.memberTemp.positionId"
                     :options="prefixList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :requireInput="{ showMessage: validatorMember.positionId?.showMessage, message: validatorMember.positionId?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <!-- <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.memberTemp.positionId"
                     :options="positionList"
                     attributeValue="id"
                     attributeOption="name"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :requireInput="{ showMessage: validatorMember.positionId?.showMessage, message: validatorMember.positionId?.message }"
                     :disabled="actionMode == 'view'"
                  /> -->
                  <div :class="[actionMode == 'view' ? 'grid-cols-1' : 'grid-cols-[1fr_30px]', 'grid tablet:grid-cols-[200px_30px] gap-x-2 w-full tablet:w-auto']">
                     <Select
                        v-if="showMemberNameMaster"
                        class="w-full tablet:w-[200px]"
                        v-model="form.memberTemp.userId"
                        :options="membersList"
                        attributeValue="id"
                        attributeOption="name"
                        :placeholder="$t('common.selectPlaceholder')"
                        :searchablePlaceholder="$t('researchWork.form.searchMember')"
                        :requireInput="{ showMessage: validatorMember.userId?.showMessage, message: validatorMember.userId?.message }"
                        :disabled="actionMode == 'view'"
                     />
                     <Input
                        v-else
                        :placeholder="$t('researchWork.form.name')"
                        class="w-full tablet:w-[200px]"
                        heightClass="h-[38px]"
                        v-model="form.memberTemp.name"
                        :requireInput="{ showMessage: validatorMember.name?.showMessage, message: validatorMember.name?.message }"
                     />
                     <ButtonAddIcon v-if="actionMode != 'view'" class="mt-1" @click="btnAddMember" />
                  </div>
               </div>
            </div>
            <div v-for="(member, index) in form.members" :key="`${index}_member`" class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ formatCurrency(index + 1) }} :</p>
               <div class="flex gap-2 flex-wrap">
                  <Input class="flex flex-col w-full tablet:w-[140px]" heightClass="h-[38px]" disabled :value="getNamePersonnelInExternal(member.personnelType)" />
                  <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.members[index].positionId"
                     :options="prefixList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :disabled="actionMode == 'view'"
                  />
                  <!-- <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.members[index].positionId"
                     :options="positionList"
                     attributeValue="id"
                     attributeOption="name"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :disabled="actionMode == 'view'"
                  /> -->
                  <div
                     :class="[
                        actionMode == 'view' ? 'grid-cols-1' : 'grid-cols-[1fr_30px]',
                        'grid tablet:grid-cols-[250px_30px] gap-x-2 items-center w-full tablet:w-auto',
                     ]"
                  >
                     <Input class="flex flex-col w-full tablet:w-[250px]" heightClass="h-[38px]" disabled :value="member.name" />
                     <ButtonMinusIcon v-if="actionMode != 'view'" @click="setDialogDeleteMember(true, index)" />
                  </div>
               </div>
            </div>
            <div class="grid tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-2">{{ $t("researchWork.columns.bookTitle") }} <span class="text-red-500" v-if="actionMode != 'view'"> *</span> :</p>
               <Input
                  :placeholder="$t('researchWork.columns.bookTitle')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.name"
                  heightClass="h-[38px]"
                  :requireInput="{ showMessage: validator.name?.showMessage, message: validator.name?.message }"
                  :disabled="actionMode == 'view'"
                  @change="(event) => clearRequireOnChange(validator, { value: event.target.value, key: 'name' })"
               />
            </div>
            <div class="grid tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-2">{{ $t("researchWork.form.publication") }} :</p>
               <Textarea v-model="form.publisher" :placeholder="$t('common.details')" rows="3" class="tablet:w-[310px]" :disabled="actionMode == 'view'" />
            </div>
            <div class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ $t("researchWork.form.bookImpactFactor") }} :</p>
               <Select
                  class="w-full tablet:w-[310px]"
                  v-model="form.impactFactorId"
                  :options="textBookImpactFactorList"
                  attributeValue="id"
                  attributeOption="nameTh"
                  :placeholder="$t('common.selectPlaceholder')"
                  :searchablePlaceholder="$t('researchWork.form.searchImpactFactor')"
                  :disabled="actionMode == 'view'"
               />
            </div>
            <div class="grid items-center tablet:items-start tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right mt-0 tablet:mt-2">{{ $t("researchWork.form.expertInfo") }} :</p>
               <div class="flex gap-2 flex-wrap">
                  <Select
                     class="w-full tablet:w-[190px]"
                     v-model="form.expertTemp.personnelType"
                     :options="personnelInExternalList"
                     attributeValue="id"
                     attributeOption="typeTh"
                     :placeholder="$t('researchWork.form.personnelSource')"
                     :requireInput="{ showMessage: validatorExpert.personnelType?.showMessage, message: validatorExpert.personnelType?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.expertTemp.positionId"
                     :options="prefixList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :requireInput="{ showMessage: validatorExpert.positionId?.showMessage, message: validatorExpert.positionId?.message }"
                     :disabled="actionMode == 'view'"
                  />
                  <!-- <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.expertTemp.positionId"
                     :options="positionList"
                     attributeValue="id"
                     attributeOption="name"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :requireInput="{ showMessage: validatorExpert.positionId?.showMessage, message: validatorExpert.positionId?.message }"
                     :disabled="actionMode == 'view'"
                  /> -->
                  <div :class="[actionMode == 'view' ? 'grid-cols-1' : 'grid-cols-[1fr_30px]', 'grid tablet:grid-cols-[200px_30px] gap-x-2 w-full tablet:w-auto']">
                     <Select
                        v-if="showExpertNameMaster"
                        class="w-full tablet:w-[200px]"
                        v-model="form.expertTemp.userId"
                        :options="expertsList"
                        attributeValue="id"
                        attributeOption="name"
                        :placeholder="$t('common.selectPlaceholder')"
                        :searchablePlaceholder="$t('researchWork.form.searchMember')"
                        :requireInput="{ showMessage: validatorExpert.userId?.showMessage, message: validatorExpert.userId?.message }"
                        :disabled="actionMode == 'view'"
                     />
                     <Input
                        v-else
                        :placeholder="$t('researchWork.form.name')"
                        class="w-full tablet:w-[200px]"
                        heightClass="h-[38px]"
                        v-model="form.expertTemp.name"
                        :requireInput="{ showMessage: validatorExpert.name?.showMessage, message: validatorExpert.name?.message }"
                     />
                     <ButtonAddIcon v-if="actionMode != 'view'" class="mt-1" @click="btnAddExpert" />
                  </div>
               </div>
            </div>
            <div v-for="(expert, index) in form.experts" :key="`${index}_expert`" class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ formatCurrency(index + 1) }} :</p>
               <div class="flex gap-2 flex-wrap">
                  <Input class="flex flex-col w-full tablet:w-[140px]" heightClass="h-[38px]" disabled :value="getNamePersonnelInExternal(expert.personnelType)" />
                  <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.experts[index].positionId"
                     :options="prefixList"
                     attributeValue="id"
                     attributeOption="nameTh"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :disabled="actionMode == 'view'"
                  />
                  <!-- <Select
                     class="w-full tablet:w-[140px]"
                     v-model="form.experts[index].positionId"
                     :options="positionList"
                     attributeValue="id"
                     attributeOption="name"
                     :placeholder="$t('common.prefix')"
                     :searchablePlaceholder="$t('common.searchPrefix')"
                     :disabled="actionMode == 'view'"
                  /> -->
                  <div
                     :class="[
                        actionMode == 'view' ? 'grid-cols-1' : 'grid-cols-[1fr_30px]',
                        'grid tablet:grid-cols-[250px_30px] gap-x-2 items-center w-full tablet:w-auto',
                     ]"
                  >
                     <Input class="flex flex-col w-full tablet:w-[250px]" heightClass="h-[38px]" disabled :value="expert.name" />
                     <ButtonMinusIcon v-if="actionMode != 'view'" @click="setDialogDeleteExpert(true, index)" />
                  </div>
               </div>
            </div>
            <div class="grid items-center tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right">{{ $t("researchWork.form.fundingSource") }} :</p>
               <Input
                  :placeholder="$t('researchWork.form.fundingSource')"
                  class="flex flex-col tablet:w-[310px]"
                  v-model="form.funding"
                  heightClass="h-[38px]"
                  :disabled="actionMode == 'view'"
               />
            </div>
            <div v-if="actionMode != 'view' && form.files.length < 3" class="grid tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <p class="text-sm tablet:text-right tablet:mt-2.5">{{ $t("researchWork.form.bookFile") }} :</p>
               <div>
                  <ButtonChooseFile :action="selectFile" />
                  <input type="file" accept=".xlsx, .docx, .pdf" id="input_file" multiple class="hidden" @change="changeFile" />
               </div>
            </div>
            <div class="grid tablet:grid-cols-[240px_1fr] gap-x-3 gap-y-1">
               <div>
                  <p v-if="actionMode == 'view' || form.files.length == 3" class="text-sm tablet:text-right tablet:mt-2">{{ $t("researchWork.form.bookFile") }} :</p>
               </div>
               <div class="flex flex-wrap gap-2">
                  <div
                     v-for="(file, index) in form.files"
                     :key="file.fileId"
                     :class="[
                        actionMode == 'view' ? 'grid-cols-1' : 'grid-cols-[1fr_25px]',
                        'w-full tablet:w-[310px] rounded-lg bg-gray-200 px-3 py-1 h-[38px] grid justify-between items-center gap-x-2',
                     ]"
                  >
                     <p class="line-clamp-1 text-sm text-primary-500 cursor-pointer" @click="openNewTab(file.link || file.url)">{{ file.filename }}</p>
                     <UIcon v-if="actionMode != 'view'" name="i-heroicons-x-mark" class="w-5 h-5 cursor-pointer" @click="setDialogDeleteFile(true, index)" />
                  </div>
               </div>
            </div>

            <BadgeError v-if="messageError" :action="() => (messageError = '')" :message="messageError" />

            <div class="mt-8 flex flex-wrap gap-2 justify-center">
               <ButtonEdit type="button" v-if="actionMode == 'view'" @click="btnOpenForm('edit')" />
               <ButtonSave type="button" v-else @click="submitForm" />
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
      :isOpen="isOpenDeleteMember"
      :setDialog="setDialogDeleteMember"
      :title="$t('common.deleteRecord')"
      :desc="$t('common.confirmDelete')"
      icon="danger"
      :btnAction="fnDeleteMember"
   />
   <DialogConfirm
      :isOpen="isOpenDeleteExpert"
      :setDialog="setDialogDeleteExpert"
      :title="$t('common.deleteRecord')"
      :desc="$t('common.confirmDelete')"
      icon="danger"
      :btnAction="fnDeleteExpert"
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
import ButtonEdit from "~/components/button/edit";
import ButtonCancel from "~/components/button/cancel";
import BadgeError from "~/components/badge/error";
import DialogConfirm from "~/components/dialog/confirm";
import Textarea from "~/components/form/textarea";
import Datepicker from "~/components/form/datepicker";
import Select from "~/components/form/select";
import ButtonAddIcon from "~/components/button/addIcon";
import ButtonMinusIcon from "~/components/button/minusIcon";
import ButtonChooseFile from "~/components/button/chooseFile";
import SkeletonForm from "~/components/ui/skeleton/form";

import useBooksAPI from "~/service/api/researches/books";
const { fetchBooks, addBooks, updateBooks } = useBooksAPI;

import useMasterDataAPI from "~/service/api/masterDataList";
import prefix from "~/service/api/masterData/prefix";
const { fetchPersonnelInExternalList, fetchPrefixList, fetchPositionList, fetchMembersList, fetchTextbookImpactFactorList } = useMasterDataAPI;
const { t } = useI18n();

const props = defineProps({
   isOpen: Boolean,
   setDialog: Function,
   actionMode: String,
   id: Number,
   setLoadingPage: Function,
   getListTable: Function,
   btnOpenForm: Function,
   getRecordYearList: Function,
   getTextbookOwnerList: Function,
});

const form = ref({
   datePublish: "",
   author: {},
   memberTemp: {
      userId: "",
      positionId: "",
      personnelType: "",
      name: "",
   },
   members: [],
   name: "",
   files: [],
   filesDelete: [],
   publisher: "",
   impactFactorId: "",
   expertTemp: {
      userId: "",
      positionId: "",
      personnelType: "",
      name: "",
   },
   experts: [],
   funding: "",
});

const validator = ref({});
const validatorMember = ref({});
const validatorExpert = ref({});

const resetForm = () => {
   messageError.value = "";
   form.value = {
      datePublish: "",
      author: {},
      memberTemp: {
         userId: "",
         positionId: "",
         personnelType: "",
         name: "",
      },
      members: [],
      name: "",
      files: [],
      filesDelete: [],
      publisher: "",
      impactFactorId: "",
      expertTemp: {
         userId: "",
         positionId: "",
         personnelType: "",
         name: "",
      },
      experts: [],
      funding: "",
   };
   validator.value = {
      datePublish: {
         showMessage: false,
         message: "validation.incomplete",
      },
      prefix: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "author",
      },
      personnelType: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "author",
      },
      name: {
         showMessage: false,
         message: "validation.incomplete",
      },
   };
   validatorMember.value = {
      personnelType: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "memberTemp",
      },
      positionId: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "memberTemp",
      },
   };
   validatorExpert.value = {
      personnelType: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "expertTemp",
      },
      positionId: {
         showMessage: false,
         message: "validation.selectRequired",
         type: "object",
         parentKey: "expertTemp",
      },
   };
};

const removeAutoFocus = ref(null);
const loadingForm = ref(false);

watch(
   () => props.isOpen,
   (newData) => {
      if (newData == true) {
         //master data
         getPersonnelInExternalList();
         getPrefixList();
         getPositionList();
         getMembersOfLeaderList();
         getMembersList();
         getExpertsList();
         getTextbookImpactFactorList();

         resetForm();

         if (props.id) {
            getDataById();
         }
      }
   }
);

const personnelInExternalList = ref([]);
const getPersonnelInExternalList = async () => {
   const res = await fetchPersonnelInExternalList();
   if (res.code == 20000) {
      personnelInExternalList.value = res.responseObject.personnelList;
   }
};

const prefixList = ref([]);
const getPrefixList = async () => {
   const res = await fetchPrefixList();
   if (res.code == 20000) {
      prefixList.value = res.responseObject.prefixList;
   }
};

const positionList = ref([]);
const getPositionList = async () => {
   const res = await fetchPositionList();
   if (res.code == 20000) {
      positionList.value = res.responseObject.positionList;
   }
};

const membersOfLeaderList = ref([]);
const membersOfLeaderFilters = ref({ remove: [] });
const getMembersOfLeaderList = async () => {
   const res = await fetchMembersList(membersOfLeaderFilters.value);
   if (res.code == 20000) {
      membersOfLeaderList.value = res.responseObject.memberList;
   }
};

const membersList = ref([]);
const membersFilters = ref({ remove: [] });
const getMembersList = async (authorUserId) => {
   let removeId = [...membersFilters.value.remove, ...expertsFilters.value.remove];
   if (authorUserId) {
      removeId.push(authorUserId);
   }
   const res = await fetchMembersList({ remove: removeId });
   if (res.code == 20000) {
      membersList.value = res.responseObject.memberList;
   }
};

const expertsList = ref([]);
const expertsFilters = ref({ remove: [] });
const getExpertsList = async (authorUserId) => {
   let removeId = [...expertsFilters.value.remove, ...membersFilters.value.remove];
   if (authorUserId) {
      removeId.push(authorUserId);
   }
   const res = await fetchMembersList({ remove: removeId });
   if (res.code == 20000) {
      expertsList.value = res.responseObject.memberList;
   }
};

const textBookImpactFactorList = ref([]);
const getTextbookImpactFactorList = async () => {
   const res = await fetchTextbookImpactFactorList();
   if (res.code == 20000) {
      textBookImpactFactorList.value = res.responseObject.textBookImpactFactorList;
   }
};

const getDataById = async () => {
   loadingForm.value = true;
   const res = await fetchBooks(props.id);
   loadingForm.value = false;
   if (res.code == 20000) {
      const { datePublish, author, members, name, files, experts, publisher, impactFactor, funding } = res.responseObject.textbook;
      form.value.datePublish = datePublish;
      form.value.author = {
         userId: author.user?.id,
         prefix: author.prefix?.id,
         personnelType: author.personnelType?.id,
         authorName: author.user?.name,
      };
      form.value.name = name;
      form.value.files = files || [];
      form.value.filesDelete = [];
      form.value.publisher = publisher;
      form.value.impactFactorId = impactFactor.id;
      form.value.funding = funding;

      for (const member of members) {
         form.value.members.push({
            userId: member.user.id,
            positionId: member.position.id,
            personnelType: member.personnelType.id,
            name: getNameMembers(member.user.id, member.user.name),
         });
      }

      for (const expert of experts) {
         form.value.experts.push({
            userId: expert.user.id,
            positionId: expert.position.id,
            personnelType: expert.personnelType.id,
            name: getNameMembers(expert.user.id, expert.user.name),
         });
      }

      showLeaderNameMaster.value = checkExternal(author.personnelType?.id);
   }
};

const btnAddMember = () => {
   setTimeout(async () => {
      if (showMemberNameMaster.value) {
         delete validatorMember.value.name;
         validatorMember.value = {
            ...validatorMember.value,
            userId: {
               showMessage: false,
               message: "validation.selectRequired",
               type: "object",
               parentKey: "memberTemp",
            },
         };
      } else {
         delete validatorMember.value.userId;
         validatorMember.value = {
            ...validatorMember.value,
            name: {
               showMessage: false,
               message: "validation.incomplete",
               type: "object",
               parentKey: "memberTemp",
            },
         };
      }

      const fail = validatorForm(form.value, validatorMember.value);
      if (fail.length == 0) {
         form.value.memberTemp.name = await getNameMembers(form.value.memberTemp?.userId, form.value.memberTemp?.name);
         form.value.members.push(form.value.memberTemp);
         form.value.memberTemp = {
            userId: "",
            positionId: "",
            personnelType: "",
            name: "",
         };
         setTimeout(() => {
            const removeId = form.value.members.map((item) => item.userId);
            membersFilters.value.remove = removeId;
            getMembersList(form.value.author.userId);
            getExpertsList(form.value.author.userId);
            membersOfLeaderFilters.value.remove = removeId;
            getMembersOfLeaderList();
         }, 300);
      }
   }, 100);
};

const btnAddExpert = () => {
   setTimeout(async () => {
      if (showExpertNameMaster.value) {
         delete validatorExpert.value.name;
         validatorExpert.value = {
            ...validatorExpert.value,
            userId: {
               showMessage: false,
               message: "validation.selectRequired",
               type: "object",
               parentKey: "expertTemp",
            },
         };
      } else {
         delete validatorExpert.value.userId;
         validatorExpert.value = {
            ...validatorExpert.value,
            name: {
               showMessage: false,
               message: "validation.incomplete",
               type: "object",
               parentKey: "expertTemp",
            },
         };
      }

      const fail = validatorForm(form.value, validatorExpert.value);
      if (fail.length == 0) {
         form.value.expertTemp.name = await getNameMembers(form.value.expertTemp?.userId, form.value.expertTemp?.name);
         form.value.experts.push(form.value.expertTemp);
         form.value.expertTemp = {
            userId: "",
            positionId: "",
            personnelType: "",
            name: "",
         };
         setTimeout(() => {
            const removeId = form.value.experts.map((item) => item.userId);
            expertsFilters.value.remove = removeId;
            getExpertsList(form.value.author.userId);
            getMembersList(form.value.author.userId);
            membersOfLeaderFilters.value.remove = removeId;
            getMembersOfLeaderList();
         }, 300);
      }
   }, 100);
};

const isOpenConfirm = ref(false);
const setDialogConfirm = (status) => {
   isOpenConfirm.value = status;
};

const isOpenDeleteMember = ref(false);
let indexMember = null;
const setDialogDeleteMember = (status, index) => {
   isOpenDeleteMember.value = status;
   if (index > -1) {
      indexMember = index;
   }
};

const isOpenDeleteExpert = ref(false);
let indexExpert = null;
const setDialogDeleteExpert = (status, index) => {
   isOpenDeleteExpert.value = status;
   if (index > -1) {
      indexExpert = index;
   }
};

const isOpenDeleteFile = ref(false);
let indexFile = null;
const setDialogDeleteFile = (status, index) => {
   isOpenDeleteFile.value = status;
   if (index > -1) {
      indexFile = index;
   }
};

const submitForm = () => {
   setTimeout(() => {
      if (showLeaderNameMaster.value) {
         delete validator.value.authorName;
         validator.value = {
            ...validator.value,
            userId: {
               showMessage: false,
               message: "validation.selectRequired",
               type: "object",
               parentKey: "author",
            },
         };
      } else {
         delete validator.value.userId;
         validator.value = {
            ...validator.value,
            authorName: {
               showMessage: false,
               message: "validation.incomplete",
               type: "object",
               parentKey: "author",
            },
         };
      }
      const fail = validatorForm(form.value, validator.value);
      if (fail.length == 0) {
         setDialogConfirm(true);
         messageError.value = "";
      } else {
         messageError.value = t("validation.fillAll");
      }
   }, 100);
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
   const res = await addBooks(form.value);
   if (res.code == 20000) {
      props.getListTable();
      props.getRecordYearList();
      props.getTextbookOwnerList();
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
   const res = await updateBooks(form.value);
   if (res.code == 20000) {
      props.getListTable();
      props.getRecordYearList();
      props.getTextbookOwnerList();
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

const selectFile = () => {
   document.getElementById("input_file").click();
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
            document.getElementById("input_file").value = "";
         }
      }

      if (alertMaxFile) {
         const toast = useToast();
         toast.add({ title: t("message.maxThreeFiles"), color: "red" });
      }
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

const fnDeleteMember = () => {
   if (indexMember > -1) {
      form.value.members.splice(indexMember, 1);
      setDialogDeleteMember(false);

      setTimeout(() => {
         const removeId = form.value.members.map((item) => item.userId);
         membersFilters.value.remove = removeId;
         getMembersList(form.value.author.userId);
         getExpertsList(form.value.author.userId);
         membersOfLeaderFilters.value.remove = removeId;
         getMembersOfLeaderList();
      }, 300);
   }
};

const fnDeleteExpert = () => {
   if (indexExpert > -1) {
      form.value.experts.splice(indexExpert, 1);
      setDialogDeleteExpert(false);

      setTimeout(() => {
         const removeId = form.value.experts.map((item) => item.userId);
         expertsFilters.value.remove = removeId;
         getExpertsList(form.value.author.userId);
         getMembersList(form.value.author.userId);
         membersOfLeaderFilters.value.remove = removeId;
         getMembersOfLeaderList();
      }, 300);
   }
};

const getNamePersonnelInExternal = (id) => {
   let result = "";
   const found = personnelInExternalList.value.find((fields) => fields.id == id);
   if (found) {
      result = found.typeTh;
   }
   return result;
};

const getNameMembers = (id, name) => {
   let result = "";
   if (name) {
      result = name;
   } else {
      const found = membersList.value.find((fields) => fields.id == id);
      if (found) {
         result = found.name;
      }
   }
   return result;
};

const budgetYear = ref("");
const educationYear = ref("");
watch(
   () => form.value.datePublish,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "datePublish" });
      budgetYear.value = calBudgetYear(newData);
      educationYear.value = calEducationYear(newData);
   }
);

const showLeaderNameMaster = ref(true);
watch(
   () => form.value.author.personnelType,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "personnelType" });
      showLeaderNameMaster.value = checkExternal(newData);
   }
);

watch(
   () => form.value.author.prefix,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "prefix" });
   }
);

watch(
   () => form.value.author.userId,
   (newData) => {
      clearRequireOnChange(validator.value, { value: newData, key: "userId" });
      if (newData == form.value.memberTemp.userId) {
         form.value.memberTemp.userId = "";
      }
      getMembersList(newData);
      getExpertsList(newData);
   }
);

watch(
   () => form.value.memberTemp.userId,
   (newData) => {
      clearRequireOnChange(validatorMember.value, { value: newData, key: "userId" });
   }
);

watch(
   () => form.value.memberTemp.positionId,
   (newData) => {
      clearRequireOnChange(validatorMember.value, { value: newData, key: "positionId" });
   }
);

watch(
   () => form.value.memberTemp.name,
   (newData) => {
      clearRequireOnChange(validatorMember.value, { value: newData, key: "name" });
   }
);

const showMemberNameMaster = ref(true);
watch(
   () => form.value.memberTemp.personnelType,
   (newData) => {
      clearRequireOnChange(validatorMember.value, { value: newData, key: "personnelType" });
      showMemberNameMaster.value = checkExternal(newData);
   }
);

const showExpertNameMaster = ref(true);
watch(
   () => form.value.expertTemp.personnelType,
   (newData) => {
      clearRequireOnChange(validatorExpert.value, { value: newData, key: "personnelType" });
      showExpertNameMaster.value = checkExternal(newData);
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

const checkExternal = (id) => {
   let result = true;
   const found = personnelInExternalList.value.find((key) => key.id === id);
   if (found && found.code == "external") {
      result = false;
   }
   return result;
};
</script>
