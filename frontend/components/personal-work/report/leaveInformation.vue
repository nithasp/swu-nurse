<template>
   <div class="bg-primary-500 rounded-t-lg h-[38px] px-4 flex items-center justify-between">
      <h2 class="text-white text-xl">{{ $t("personalWork.tabs.leave") }}</h2>
      <ButtonAddWhite v-if="modePersonnel == 'edit'" @click="btnOpenForm('create')" />
   </div>
   <div class="bg-white px-[26px] py-8">
      <UTable :ui="{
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
      }" :sortButton="{
         size: 'xs',
      }" :columns="[
            { key: 'leaveType', label: $t('personalWork.columns.leaveType'), class: 'min-w-[150px]' },
            { key: 'dateLeaveStart', label: $t('personalWork.columns.leaveDate'), class: 'min-w-[190px]' },
            { key: 'remark', label: $t('personalWork.columns.remarks'), class: 'min-w-[150px]' },
            { key: 'dateCreated', label: $t('personalWork.columns.createdAt'), class: 'min-w-[120px]' },
            { key: 'actions', label: $t('common.actions'), class: 'w-10' },
         ]" :loading="isLoading" :loading-state="{ icon: 'i-heroicons-arrow-path-20-solid', label: $t('common.loading') }"
         :empty-state="{ icon: 'i-heroicons-circle-stack-20-solid', label: $t('common.noData') }"
         :progress="{ color: 'primary', animation: 'carousel' }" :rows="tableData">
         <template #dateLeaveStart-data="{ row }">
            <div class="flex gap-x-1">
               <p>{{ genTextDate({
                  date: row.dateLeaveStart,
                  format: `${row.leaveRangeType === 1 ? 'DD/MM/YYYY' : 'DD/MM/YYYY HH:mm'}`,
                  isBuddhistYear: false
               }) || "-" }}
               </p>
               <p>-</p>
               <p>{{ genTextDate({
                  date: row.dateLeaveEnd, format: `${row.leaveRangeType === 1 ? 'DD/MM/YYYY' :
                     'DD/MM/YYYY HH:mm'}`, isBuddhistYear: false
               }) || "-"
                  }}</p>
            </div>
         </template>
         <template #remark-data="{ row }">
            <p>{{ row.remark || "-" }}</p>
         </template>
         <template #dateCreated-data="{ row }">
            <p>{{ genTextDate({ date: row.dateCreated, format: "DD/MM/YYYY", isBuddhistYear: false }) || "-" }}</p>
         </template>
         <template #actions-data="{ row }">
            <MenuDropdown :menus="genMenuTable(row)" />
         </template>
      </UTable>
   </div>
   <DialogLeaveForm :isOpen="isOpen" :setDialog="setDialog" :actionMode="actionMode" :id="leaveId"
      :setLoadingPage="setLoadingPage" :getListTable="getListTable" :personnelId="personnelId" />
   <DialogConfirm :isOpen="isOpenDelete" :setDialog="setDialogDelete" :title="$t('common.deleteRecord')"
      :desc="$t('common.confirmDelete')" icon="danger"
      :btnAction="fnDelete" />
   <Loading v-if="isLoading" />
</template>

<script setup>
import DialogLeaveForm from "~/components/dialog/personal-work/leaveForm";
import ButtonAddWhite from "~/components/button/addWhite";
import MenuDropdown from "~/components/form/menu";
import Loading from "~/components/loading";
import DialogConfirm from "~/components/dialog/confirm";
import usePersonnelLeaveAPI from "~/service/api/personnel/leave";
const { fetchPersonnelLeaveList, deletePersonnelLeave } = usePersonnelLeaveAPI;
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
   const res = await fetchPersonnelLeaveList(props.personnelId, filters.value);
   if (res.code == 20000) {
      tableData.value = res.responseObject.leaves;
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
      leaveId.value = null;
   }
   actionMode.value = mode;
   setDialog(true);
};

const leaveId = ref(null);
const genMenuTable = (row) => {
   let result = null;
   if (props.modePersonnel == "edit") {
      result = [
         [
            {
               label: t("common.edit"),
               icon: "i-heroicons-pencil-square",
               click: () => {
                  leaveId.value = row.id;
                  btnOpenForm("edit");
               },
            },
         ],
         [
            {
               label: t("common.delete"),
               icon: "i-heroicons-trash",
               click: () => {
                  leaveId.value = row.id;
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
                  leaveId.value = row.id;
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
   const res = await deletePersonnelLeave(props.personnelId, leaveId.value);
   if (res.code == 20000) {
      setDialog(false);
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      await getListTable();
   }
   isLoading.value = false;
};
</script>
