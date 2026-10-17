<template>
   <div class="bg-primary-500 rounded-t-lg h-[38px] px-4 flex items-center justify-between">
      <h2 class="text-white text-xl">{{ $t("personalWork.tabs.training") }}</h2>
      <ButtonAddWhite v-if="modePersonnel == 'edit'" @click="btnOpenForm('create')" />
   </div>
   <div class="bg-white px-[26px] py-8">
      <UTable
         :ui="{
            wrapper: 'rounded-t-lg',
            thead: 'bg-primary-50',
            th: {
               padding: 'py-2.5',
               size: 'text-xs [&_span]:font-sarabun-bold',
            },
            tbody: 'border-none divide-none odd:[&_tr]:bg-white even:[&_tr]:bg-gray-50',
            td: {
               padding: 'py-2.5',
               color: 'text-black',
            },
            default: {
               sortButton: {
                  class: '[&:nth-child(2)]:[&_span]:text-primary-500 px-0 hover:bg-transparent',
               },
            },
         }"
         :sortButton="{
            size: 'xs',
         }"
         :columns="[
            { key: 'educationYear', label: $t('year.education'), class: 'min-w-[100px]' },
            { key: 'dateTrainingStart', label: $t('personalWork.columns.trainingDate'), class: 'min-w-[190px]' },
            { key: 'subject', label: $t('personalWork.columns.groupTrainingTopic'), class: 'min-w-[160px]' },
            { key: 'course', label: $t('personalWork.columns.trainingCourse'), class: 'min-w-[180px]' },
            { key: 'institution', label: $t('personalWork.columns.institute'), class: 'min-w-[160px]' },
            { key: 'dateCreated', label: $t('personalWork.columns.createdAt'), class: 'min-w-[120px]' },
            { key: 'actions', label: $t('common.actions'), class: 'w-10' },
         ]"
         :loading="isLoading"
         :loading-state="{ icon: 'i-heroicons-arrow-path-20-solid', label: $t('common.loading') }"
         :empty-state="{ icon: 'i-heroicons-circle-stack-20-solid', label: $t('common.noData') }"
         :progress="{ color: 'primary', animation: 'carousel' }"
         :rows="tableData"
      >
         <template #dateTrainingStart-data="{ row }">
            <div class="flex gap-x-1">
               <p>{{ genTextDate({ date: row.dateTrainingStart, format: "DD/MM/YYYY", isBuddhistYear: false }) || "-" }}</p>
               <p>-</p>
               <p>{{ genTextDate({ date: row.dateTrainingEnd, format: "DD/MM/YYYY", isBuddhistYear: false }) || "-" }}</p>
            </div>
         </template>
         <template #dateCreated-data="{ row }">
            <p>{{ genTextDate({ date: row.dateCreated, format: "DD/MM/YYYY", isBuddhistYear: false }) || "-" }}</p>
         </template>
         <template #actions-data="{ row }">
            <MenuDropdown :menus="genMenuTable(row)" />
         </template>
      </UTable>
   </div>
   <DialogTrainingForm
      :isOpen="isOpen"
      :setDialog="setDialog"
      :actionMode="actionMode"
      :personnelId="personnelId"
      :id="trainingId"
      :setLoadingPage="setLoadingPage"
      :getListTable="getListTable"
   />
   <DialogConfirm
      :isOpen="isOpenDelete"
      :setDialog="setDialogDelete"
      :title="$t('common.deleteRecord')"
      :desc="$t('common.confirmDelete')"
      icon="danger"
      :btnAction="fnDelete"
   />
   <Loading v-if="isLoading" />
</template>

<script setup>
import DialogTrainingForm from "~/components/dialog/personal-work/trainingForm";
import ButtonAddWhite from "~/components/button/addWhite";
import MenuDropdown from "~/components/form/menu";
import DialogConfirm from "~/components/dialog/confirm";
import Loading from "~/components/loading";
import usePersonnelTrainingAPI from "~/service/api/personnel/training";
const { fetchPersonnelTrainingList, deletePersonnelTraining } = usePersonnelTrainingAPI;
const { t } = useI18n();

const props = defineProps({
   modePersonnel: String,
   personnelId: String,
});

const tableData = ref([]);
const isLoading = ref(true);
onMounted(() => {
   getListTable();
});

const filters = ref({
   max: -1,
   offset: 0,
});

const getListTable = async () => {
   const res = await fetchPersonnelTrainingList(props.personnelId, filters.value);
   if (res.code == 20000) {
      tableData.value = res.responseObject.trainings;
   }
   isLoading.value = false;
};

const isOpen = ref(false);
const setDialog = (status) => {
   isOpen.value = status;
};

const setLoadingPage = (status) => {
   isLoading.value = status;
};

const actionMode = ref("");
const btnOpenForm = (mode) => {
   if (mode == "create") {
      trainingId.value = null;
   }
   actionMode.value = mode;
   setDialog(true);
};

const trainingId = ref(null);
const genMenuTable = (row) => {
   let result = null;
   if (props.modePersonnel == "edit") {
      result = [
         [
            {
               label: t("common.edit"),
               icon: "i-heroicons-pencil-square",
               click: () => {
                  trainingId.value = row.id;
                  btnOpenForm("edit");
               },
            },
         ],
         [
            {
               label: t("common.delete"),
               icon: "i-heroicons-trash",
               click: () => {
                  trainingId.value = row.id;
                  setDialogDelete(true);
               },
            },
         ],
      ];
   } else {
      result = [
         [
            {
               label: t("common.view"),
               icon: "i-heroicons-eye",
               click: () => {
                  trainingId.value = row.id;
                  btnOpenForm("view");
               },
            },
         ],
      ];
   }
   return result;
};

const isOpenDelete = ref(false);
const setDialogDelete = (status) => {
   isOpenDelete.value = status;
};

const fnDelete = async () => {
   isLoading.value = true;
   setDialogDelete(false);
   const res = await deletePersonnelTraining(props.personnelId, trainingId.value);
   if (res.code == 20000) {
      setDialog(false);
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      await getListTable();
   }
   isLoading.value = false;
};
</script>
