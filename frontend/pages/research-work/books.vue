<template>
   <div class="p-1.5">
      <div class="flex justify-between items-center mb-5 flex-wrap gap-y-3">
         <div class="bg-white rounded-xl px-4 py-2 flex items-center gap-x-2">
            <img :src="BookIcon" alt="Icon" />
            <h1 class="text-xl">{{ $t("researchWork.form.bookFile") }}</h1>
         </div>
         <div class="flex items-center gap-3">
            <ButtonImport :items="dropdownItems" />
            <ButtonAdd @click="btnOpenForm('create')" />
            <input id="input_file_books_import" type="file" class="hidden" ref="input_file_books_import"
               @change="handleChangeFile" accept=".xlsx" />
         </div>
      </div>
      <div class="bg-white rounded-lg p-4">
         <form class="flex items-end justify-between flex-wrap gap-y-3" @submit="reloadTable">
            <div class="flex items-center gap-3 flex-wrap">
               <div class="w-full sm:w-[280px]">
                  <p class="text-sm mb-1.5 text-gray-400">{{ $t("common.search") }}</p>
                  <Input v-model="filters.keyword" :placeholder="$t('common.search')" class="flex flex-col w-full"
                     heightClass="h-[38px]" />
               </div>
               <div class="w-full sm:w-[164px]">
                  <p class="text-sm mb-1.5 text-gray-400">{{ $t("year.calendar") }}</p>
                  <SelectMulti :options="recordYearList" v-model="filters.recordYear" optionAttribute="name"
                     :searchablePlaceholder="$t('researchWork.searchCalendarYear')" :labelDefalut="$t('common.all')" />
               </div>
               <div class="w-full sm:w-[220px]">
                  <p class="text-sm mb-1.5 text-gray-400">{{ $t("researchWork.bookAuthor") }}</p>
                  <SelectMulti :options="ownerList" v-model="filters.textbookOwner" optionAttribute="name"
                     :searchablePlaceholder="$t('researchWork.searchBookAuthor')" :labelDefalut="$t('common.all')" />
               </div>
            </div>
            <div class="flex gap-3">
               <ButtonSearch type="submit" />
               <ButtonClear @click="btnClear" />
            </div>
         </form>
      </div>
      <div class="bg-white rounded-lg p-4 mt-4">
         <div class="flex justify-between items-center mb-4 flex-wrap gap-3">
            <div class="flex gap-3 items-center">
               <SelectShowList :setShowList="setShowList" />
               <p class="text-gray-400 text-sm">{{ $t("common.itemCount", { count: formatCurrency(total) }) }}</p>
            </div>
            <div class="flex items-center gap-3">
               <ButtonExport @click="clickExport()" />
            </div>
         </div>
         <UTable class="w-full" :ui="{
            wrapper: 'rounded-t-lg',
            thead: 'bg-primary-50',
            th: {
               padding: 'py-3',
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
            { key: 'order', label: $t('common.order'), class: 'min-w-[65px] text-center' },
            { key: 'recordYear', label: $t('year.calendar'), class: 'min-w-[65px]' },
            { key: 'leader', label: $t('researchWork.bookAuthor'), class: 'min-w-[200px]' },
            { key: 'member', label: $t('researchWork.columns.bookCoAuthors'), class: 'min-w-[250px]' },
            { key: 'name', label: $t('researchWork.columns.bookTitle'), class: 'min-w-[200px]' },
            { key: 'actions', label: $t('common.actions'), class: 'min-w-[40px]' },
         ]" :loading="isLoading" :loading-state="{ icon: 'i-heroicons-arrow-path-20-solid', label: $t('common.loading') }"
            :empty-state="{ icon: 'i-heroicons-circle-stack-20-solid', label: $t('common.noData') }"
            :progress="{ color: 'primary', animation: 'carousel' }" :rows="tableData">
            <template #order-data="{ row }">
               <p class="text-center">{{ formatCurrency(row.order) }}</p>
            </template>
            <template #leader-data="{ row }">
               <p class="max-w-[200px] text-wrap line-clamp-2">{{ row.leader }}</p>
            </template>
            <template #member-data="{ row }">
               <div v-if="row.member" class="max-w-[300px] flex gap-x-2 flex-wrap">
                  <p v-for="(val, index) in row.member" :key="`member_${index}`">
                     <span>{{ val.member }}</span>
                     <span v-if="row.member.length > 1 && index != row.member.length - 1">,</span>
                  </p>
               </div>
               <p v-else class="max-w-[200px] text-wrap line-clamp-2 leading-[1.8]">-</p>
            </template>
            <template #name-data="{ row }">
               <p class="max-w-[300px] text-wrap line-clamp-2">{{ row.name }}</p>
            </template>
            <template #actions-data="{ row }">
               <MenuDropdown :menus="genMenuTable(row)" />
            </template>
         </UTable>
      </div>
      <Pagination v-if="!isLoading && tableData.length > 0" class="mt-6" :total="total"
         :currentPage="filters.currentPage" :changePage="changePage" :limit="filters.max" />
   </div>
   <DialogBookForm :isOpen="isOpen" :setDialog="setDialog" :actionMode="actionMode" :id="booksId"
      :setLoadingPage="setLoadingPage" :getListTable="getListTable" :btnOpenForm="btnOpenForm"
      :getRecordYearList="getRecordYearList" :getTextbookOwnerList="getTextbookOwnerList" />
   <DialogConfirm :isOpen="isOpenConfirm" :setDialog="setDialogConfirm" :title="$t('common.deleteRecord')"
      :desc="$t('common.confirmDelete')" icon="danger"
      :btnAction="fnDelete" />
   <Loading v-if="isLoading" />
</template>
<script setup>
import BookIcon from "~/assets/icons/book.svg";
import ButtonAdd from "~/components/button/add";
import ButtonSearch from "~/components/button/search";
import ButtonClear from "~/components/button/clear";
import SelectShowList from "~/components/form/selectShowList";
import Input from "~/components/form/input";
import DialogBookForm from "~/components/dialog/research-work/bookForm";
import DialogConfirm from "~/components/dialog/confirm";
import Pagination from "~/components/pagination";
import MenuDropdown from "~/components/form/menu";
import Loading from "~/components/loading";
import ButtonImport from "~/components/button/import";
import ButtonExport from "~/components/button/export";
import SelectMulti from "~/components/form/selectMulti";

import useBooksAPI from "~/service/api/researches/books";
const { fetchBooksList, deleteBooks } = useBooksAPI;
import useMasterDataAPI from "~/service/api/masterDataList";
const { fetchTextbookOwnerList, fetchTextbookYearList } = useMasterDataAPI;
const { t } = useI18n();

const filters = ref({
   keyword: "",
   recordYear: [],
   textbookOwner: [],
   max: 10,
   offset: 0,
   currentPage: 1,
});

const tableData = ref([]);
const isLoading = ref(true);
const total = ref(null);
onMounted(() => {
   getListTable();
   //master data
   getRecordYearList();
   getTextbookOwnerList();
});

watch(
   () => [filters.value.recordYear, filters.value.textbookOwner],
   ([newRecordYear, newTextbookOwner], [prevRecordYear, prevTextbookOwner]) => {
      clearPage();
   }
);

const recordYearList = ref([]);
const getRecordYearList = async () => {
   const res = await fetchTextbookYearList();
   if (res.code == 20000) {
      recordYearList.value = res.responseObject.recordYearList;
   }
};

const ownerList = ref([]);
const getTextbookOwnerList = async () => {
   const res = await fetchTextbookOwnerList();
   if (res.code == 20000) {
      ownerList.value = res.responseObject.ownerList;
   }
};

const reloadTable = (e) => {
   e.preventDefault();
   clearPage();
};

const clearPage = () => {
   filters.value.currentPage = 1;
   filters.value.offset = 0;
   getListTable();
};

const getListTable = async () => {
   const res = await fetchBooksList(filters.value);
   if (res.code == 20000) {
      tableData.value = [];
      for (let i = 0; i < res.responseObject.textbook.length; i++) {
         const data = res.responseObject.textbook[i];
         data.order = filters.value.offset + (i + 1);
         tableData.value.push(data);
      }
      total.value = res.responseObject.total;
   }
   isLoading.value = false;
};

const setShowList = (listTotal) => {
   if (filters.value.max != listTotal) {
      filters.value.max = listTotal;
      clearPage();
   }
};

const btnClear = () => {
   filters.value = {
      keyword: "",
      recordYear: [],
      textbookOwner: [],
      max: 10,
      offset: 0,
      currentPage: 1,
   };
   getListTable();
};

const isOpen = ref(false);
const setDialog = (status) => {
   isOpen.value = status;
};

const isOpenConfirm = ref(false);
const setDialogConfirm = (status) => {
   isOpenConfirm.value = status;
};

const actionMode = ref("");
const btnOpenForm = (mode) => {
   if (mode == "create") {
      booksId.value = null;
   }
   actionMode.value = mode;
   setDialog(true);
};

const booksId = ref(null);
const genMenuTable = (row) => {
   const result = [
      [
         {
            label: t("common.view"),
            icon: "i-heroicons-eye",
            click: () => {
               booksId.value = row.id;
               btnOpenForm("view");
            },
         },
         {
            label: t("common.edit"),
            icon: "i-heroicons-pencil-square",
            click: () => {
               booksId.value = row.id;
               btnOpenForm("edit");
            },
         },
      ],
      [
         {
            label: t("common.delete"),
            icon: "i-heroicons-trash",
            click: () => {
               booksId.value = row.id;
               setDialogConfirm(true);
            },
         },
      ],
   ];
   return result;
};

const fnDelete = async () => {
   isLoading.value = true;
   const res = await deleteBooks(booksId.value);
   if (res.code == 20000) {
      setDialogConfirm(false);
      const toast = useToast();
      toast.add({ title: res.message, color: "green" });
      await getListTable();
      getRecordYearList();
      getTextbookOwnerList();
   }
   isLoading.value = false;
};

const changePage = (pageNum) => {
   filters.value.currentPage = pageNum;
   filters.value.offset = filters.value.max * (pageNum - 1);
   getListTable();
};

const setLoadingPage = (status) => {
   isLoading.value = status;
};

const dropdownItems = computed(() => [
   [
      {
         id: "download",
         label: t("common.downloadTemplate"),
         click: async () => {
            exportFile("/textbook/template", `${t("researchWork.books.exportName")}-template`);
         },
      },
      {
         id: "import",
         label: t("common.importFile"),
         click: () => {
            input_file_books_import.value.value = null;
            input_file_books_import.value.click();
         },
      },
   ],
]);

//Import By Saral
const input_file_books_import = ref(null);
const clickExport = () => {
   const { keyword, offset, max, recordYear, textbookOwner } = filters.value;
   let url = `/textbook/export?offset=${offset}&max=${max}`;

   if (keyword) {
      url += `&keyword=${keyword}`;
   }
   if (recordYear.length) {
      const names = recordYear.map((item) => item.name);
      url += `&recordYear=${names}`;
   }
   if (textbookOwner.length) {
      const ids = textbookOwner.map((item) => item.id);
      url += `&textbookOwner=${ids}`;
   }

   exportFile(url, `${t("researchWork.books.exportName")}-${dateFormExport()}`);
};

const handleChangeFile = async (e) => {
   isLoading.value = true;
   const res = await changeFile(e, "/textbook/import");
   if (res?.code === 20000) {
      btnClear();
   }
   isLoading.value = false;
};
</script>
