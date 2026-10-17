<template>
   <div class="bg-primary-500 rounded-t-lg h-[38px] px-4 flex items-center justify-between">
      <h2 class="text-white text-xl">{{ $t("personalWork.tabs.address") }}</h2>
      <ButtonAddWhite v-if="mode === 'edit'" @click="btnOpenForm('create')" />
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
            { key: 'addressType', label: $t('personalWork.columns.addressType'), class: 'min-w-[120px]' },
            { key: 'address', label: $t('personalWork.tabs.address'), class: 'min-w-[120px]' },
            { key: 'enabled', label: $t('personalWork.columns.status'), class: 'min-w-[120px] text-center' },
            { key: 'dateCreated', label: $t('personalWork.columns.createdAt'), class: 'min-w-[120px]' },
            { key: 'actions', label: 'Action', class: 'min-w-10' },
         ]"
         :loading="isLoading"
         :loading-state="{
            icon: 'i-heroicons-arrow-path-20-solid',
            label: $t('common.loading'),
         }"
         :empty-state="{
            icon: 'i-heroicons-circle-stack-20-solid',
            label: $t('common.noData'),
         }"
         :progress="{ color: 'primary', animation: 'carousel' }"
         :rows="personnels"
      >
         <template #actions-data="{ row }">
            <MenuDropdown :menus="genMenuTable(row)" />
         </template>
         <template #dateCreated-data="{ row }">
            <p>{{ genTextDate({ date: row.dateCreated, format: "DD/MM/YYYY", isBuddhistYear: false }) || "-" }}</p>
         </template>
         <template #enabled-data="{ row }">
            <p class="text-center">{{ row.enabled ? $t("common.active") : $t("common.inactive") }}</p>
         </template>
      </UTable>
   </div>
   <DialogConfirm
      :isOpen="isDialogConfirmOpen"
      :setDialog="setDialogConfirm"
      :title="$t('common.deleteFile')"
      :desc="$t('common.confirmDeleteFile')"
      icon="danger"
      :btnAction="handleDeletePersonnelAddress"
   />
   <DialogAddressForm
      :isOpen="isDialogAddressFormOpen"
      :setDialog="setDialogAddressForm"
      :personnelId="personnelId"
      :addressId="addressId"
      :openDialogMode="openDialogMode"
   />
</template>

<script setup>
import DialogConfirm from "~/components/dialog/confirm";
import DialogAddressForm from "~/components/dialog/personal-work/addressForm";
import ButtonAddWhite from "~/components/button/addWhite";
import MenuDropdown from "~/components/form/menu";

import usePersonnelAddressAPI from "~/service/api/personnelAddress";
const { fetchPersonnelAddressList, deletePersonnelAddress } = usePersonnelAddressAPI;

const toast = useToast();
const { t } = useI18n();
const props = defineProps({
   personnelId: String,
   mode: String,
});
const personnels = ref([]);
const total = ref(0);
const openDialogMode = ref(null);
const isLoading = ref(true);
const filters = ref({
   max: -1,
   offset: 0,
   currentPage: 1,
});

onMounted(() => {
   getListTable();
});

const personnelId = ref(props.personnelId);
const addressId = ref(null);
const genMenuTable = (row) => {
   let result = [];
   if (props.mode === "view") {
      result = [
         [
            {
               label: t("common.view"),
               icon: "i-heroicons-eye",
               click: () => {
                  addressId.value = row.id;
                  btnOpenForm("view");
               },
            },
         ],
      ];
   } else if (props.mode === "edit") {
      result = [
         [
            {
               label: t("common.edit"),
               icon: "i-heroicons-pencil-square",
               click: () => {
                  addressId.value = row.id;
                  btnOpenForm("edit");
               },
            },
         ],
         [
            {
               label: t("common.delete"),
               icon: "i-heroicons-trash",
               click: () => {
                  addressId.value = row.id;
                  setDialogConfirm(true);
               },
            },
         ],
      ];
   }
   return result;
};

const getListTable = async () => {
   isLoading.value = true;
   const res = await fetchPersonnelAddressList(props.personnelId, filters.value);
   if (res?.code === 20000) {
      personnels.value = res.responseObject.addressList;
      total.value = res.responseObject.total;
   }
   isLoading.value = false;
};

const changePage = (pageNum) => {
   filters.value.currentPage = pageNum;
   filters.value.offset = filters.value.max * (pageNum - 1);
   getListTable();
};

const isDialogAddressFormOpen = ref(false);
const setDialogAddressForm = (status, type) => {
   isDialogAddressFormOpen.value = status;
   if (type === "toEditMode") {
      openDialogMode.value = "edit";
      setDialogAddressForm(true);
   }
   if (type === "refresh") {
      getListTable();
   }
};
const isDialogConfirmOpen = ref(false);
const setDialogConfirm = (status, type) => {
   isDialogConfirmOpen.value = status;
};

const btnOpenForm = (mode) => {
   openDialogMode.value = mode;
   setDialogAddressForm(true);
};

const handleDeletePersonnelAddress = async () => {
   isLoading.value = true;
   const res = await deletePersonnelAddress(props.personnelId, addressId.value);
   if (res?.code === 20000) {
      toast.add({ title: res?.message, color: "green" });
      getListTable();
      setDialogConfirm(false);
   } else {
      toast.add({ title: res?.message, color: "red" });
   }
   isLoading.value = false;
};
</script>
