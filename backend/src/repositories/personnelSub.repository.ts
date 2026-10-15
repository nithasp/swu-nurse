import { col, SubResourceRepository } from './subResource.repository';

export const addressRepository = new SubResourceRepository('personnel_addresses', [
  col('enabled', 'bool'),
  col('addressTypeId', 'id'),
  col('houseNo', 'text'),
  col('moo', 'text'),
  col('floor', 'text'),
  col('soi', 'text'),
  col('room', 'text'),
  col('street', 'text'),
  col('subDistrictId', 'id'),
  col('districtId', 'id'),
  col('provinceId', 'id'),
  col('zipcode', 'text'),
  col('building', 'text'),
  col('village', 'text'),
  col('fax', 'text'),
  col('tel', 'text'),
]);

export const currencyRepository = new SubResourceRepository(
  'personnel_currencies',
  [
    col('currencyId', 'id'),
    col('currencyNumber', 'text'),
    col('budgetTypeId', 'id'),
    col('positionId', 'id'),
    col('workBranchId', 'id'),
    col('agencyId', 'id'),
    col('salary', 'number'),
    col('experienceCompensation', 'number'),
    col('specialCompensation', 'number'),
    col('currencyType', 'text'),
    col('divisionId', 'id'),
    col('academicPositionId', 'id'),
    col('placementDate', 'timestamp'),
    col('currentLevel', 'text'),
    col('maxLevel', 'text'),
  ],
  'user_id',
  'placement_date DESC NULLS LAST, id DESC',
);

export const educationRepository = new SubResourceRepository('personnel_educations', [
  col('educationYearId', 'id'),
  col('educationLevelId', 'id'),
  col('educationInstitutionId', 'id'),
  col('educationCertificationId', 'id'),
  col('educationalBranchId', 'id'),
  col('dateStartEducation', 'timestamp'),
  col('course', 'text'),
  col('yearFinishEducationId', 'id'),
  col('dateFinishEducation', 'timestamp'),
  col('govCertify', 'bool'),
  col('evaluate', 'bool'),
  col('remark', 'text'),
  col('countryId', 'id'),
  col('avgGrade', 'number'),
]);

export const educationAdditionalRepository = new SubResourceRepository('personnel_education_additionals', [
  col('educationYearId', 'id'),
  col('contractNumber', 'text'),
  col('educationLevelId', 'id'),
  col('course', 'text'),
  col('dateLeaveEducationStart', 'timestamp'),
  col('dateLeaveEducationEnd', 'timestamp'),
  col('implementation', 'text'),
  col('leaveTypeId', 'id'),
  col('educationCertificationId', 'id'),
  col('educationInstitutionId', 'id'),
]);

export const educationAdditionalProgressRepository = new SubResourceRepository(
  'personnel_education_additional_progress',
  [
    col('educationAdditionalId', 'id'),
    col('educationYearLevel', 'int'),
    col('dateReported', 'timestamp'),
    col('reportTopicId', 'id'),
    col('detail', 'text'),
  ],
);

export const contractRepository = new SubResourceRepository('personnel_contracts', [
  col('contractNo', 'text'),
  col('dateContract', 'timestamp'),
  col('dateHired', 'timestamp'),
  col('dateContractExpired', 'timestamp'),
  col('dateContractCancel', 'timestamp'),
  col('detail', 'text'),
  col('contractTypeId', 'id'),
  col('cancelContract', 'bool'),
]);

export const leaveRepository = new SubResourceRepository(
  'personnel_leaves',
  [
    col('leaveTypeId', 'id'),
    col('leaveRangeType', 'int'),
    col('remark', 'text'),
    col('dateLeaveStart', 'timestamp'),
    col('dateLeaveEnd', 'timestamp'),
  ],
  'user_id',
  'date_leave_start DESC NULLS LAST, id DESC',
);

export const trainingRepository = new SubResourceRepository(
  'personnel_trainings',
  [
    col('educationYearId', 'id'),
    col('dateTrainingStart', 'timestamp'),
    col('dateTrainingEnd', 'timestamp'),
    col('duration', 'text'),
    col('course', 'text'),
    col('trainingPaymentTypeId', 'int'),
    col('budgetYearId', 'id'),
    col('subject', 'text'),
    col('trainingTypeId', 'id'),
    col('institution', 'text'),
    col('location', 'text'),
    col('lecturer', 'text'),
    col('matchGuideline', 'json'),
    col('objective', 'text'),
    col('detail', 'text'),
    col('summary', 'text'),
    col('apply', 'text'),
    col('evaluation', 'text'),
    col('suggestion', 'text'),
    col('trainingPayment', 'number'),
  ],
  'user_id',
  'date_training_start DESC NULLS LAST, id DESC',
);
