<template>
   <div class="grid grid-cols-[260px_1fr] w-[1080px] sm:w-full overflow-x-auto">
      <div class="pe-6 ps-2 overflow-auto h-[calc(100vh-130px)]">
         <div class="pb-2" v-for="list in lists" :key="list.title">
            <p v-if="list.isLabel" :class="`${list.class} text-sm text-gray-500 pb-2`">{{ $t(list.title) }}</p>
            <div
               v-else
               :class="[
                  page == list.path ? '[&_p]:text-primary-500 [&_path]:fill-primary-500' : '',
                  'cursor-pointer [&_p]:hover:text-primary-500 [&_path]:hover:fill-primary-500',
               ]"
               @click="
                  navigateTo({
                     path: `/master`,
                     query: {
                        page: list.path,
                     },
                  })
               "
            >
               <div class="flex items-center justify-between">
                  <p>{{ $t(list.title) }}</p>
                  <svg width="6" height="9" viewBox="0 0 6 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                     <path
                        d="M1.20629 8.97392L0.265625 8.03125L3.79162 4.50258L0.265625 0.973916L1.20896 0.03125L4.73228 3.55992C4.98224 3.80995 5.12267 4.14903 5.12267 4.50258C5.12267 4.85614 4.98224 5.19521 4.73228 5.44525L1.20629 8.97392Z"
                        fill="#374957"
                     />
                  </svg>
               </div>
               <UDivider class="mt-2" />
            </div>
         </div>
      </div>
      <div class="overflow-auto h-[calc(100vh-130px)]">
         <Prefix v-if="page == 'prefix'" />
         <PersonnelType v-else-if="page == 'personnelType'" />
         <PersonnelStatus v-else-if="page == 'personnelStatus'" />
         <Agency v-else-if="page == 'agency'" />
         <Position v-else-if="page == 'position'" />
         <AcademicPosition v-else-if="page == 'academicPosition'" />
         <ContractType v-else-if="page == 'contractType'" />
         <LeaveType v-else-if="page == 'leaveType'" />
         <TrainingType v-else-if="page == 'trainingType'" />
         <EducationLevel v-else-if="page == 'educationLevel'" />
         <EducationCert v-else-if="page == 'educationCert'" />
         <EducationBranch v-else-if="page == 'educationBranch'" />
         <EducationInstitution v-else-if="page == 'educationInstitution'" />
         <ReportTopic v-else-if="page == 'reportTopic'" />
         <ImpactFactor v-else-if="page == 'impactFactor'" />
         <TextbookImpactFactor v-else-if="page == 'textbookImpactFactor'" />
         <InventionType v-else-if="page == 'inventionType'" />
         <WorkBranch v-else-if="page == 'workBranch'" />
         <div v-else class="flex items-center justify-center h-full">
            <div class="text-center">
               <p class="text-gray-500">{{ $t("master.selectMenu") }}</p>
            </div>
         </div>
      </div>
   </div>
</template>
<script setup>
import Prefix from "~/components/masterdata/prefix";
import PersonnelType from "~/components/masterdata/personnelType";
import PersonnelStatus from "~/components/masterdata/personnelStatus";
import Agency from "~/components/masterdata/agency";
import Position from "~/components/masterdata/position";
import AcademicPosition from "~/components/masterdata/academicPosition";
import ContractType from "~/components/masterdata/contractType";
import LeaveType from "~/components/masterdata/leaveType";
import TrainingType from "~/components/masterdata/trainingType";
import EducationLevel from "~/components/masterdata/educationLevel";
import EducationCert from "~/components/masterdata/educationCert";
import EducationBranch from "~/components/masterdata/educationBranch";
import EducationInstitution from "~/components/masterdata/educationInstitution";
import ReportTopic from "~/components/masterdata/reportTopic";
import ImpactFactor from "~/components/masterdata/impactFactor";
import TextbookImpactFactor from "~/components/masterdata/textbookImpactFactor";
import InventionType from "~/components/masterdata/inventionType";
import WorkBranch from "~/components/masterdata/workBranch";

const lists = ref([
   { isLabel: true, title: "master.sections.personnel" },
   { title: "master.prefix.label", path: "prefix" },
   { title: "master.personnelType.heading", path: "personnelType" },
   { title: "master.personnelStatus.label", path: "personnelStatus" },
   { title: "master.workBranch.label", path: "workBranch" },
   { title: "master.agency.label", path: "agency" },
   { title: "master.position.label", path: "position" },
   { title: "master.academicPosition.label", path: "academicPosition" },
   { title: "master.contractType.label", path: "contractType" },
   { title: "master.leaveType.label", path: "leaveType" },
   { title: "master.trainingType.label", path: "trainingType" },
   { isLabel: true, title: "master.sections.education", class: "mt-4" },
   { title: "master.educationLevel.label", path: "educationLevel" },
   { title: "master.educationCert.label", path: "educationCert" },
   { title: "master.educationBranch.label", path: "educationBranch" },
   { title: "master.educationInstitution.label", path: "educationInstitution" },
   { title: "master.reportTopic.label", path: "reportTopic" },
   { title: "master.impactFactor.label", path: "impactFactor" },
   { title: "master.textbookImpactFactor.label", path: "textbookImpactFactor" },
   { title: "master.inventionType.label", path: "inventionType" },
]);

const route = useRoute();
const page = ref("");

onMounted(() => {
   page.value = route.query?.page;
});

watch(
   () => route.query,
   (newValue) => {
      page.value = newValue?.page;
   }
);
</script>
