export interface LeaveForm {
   leaveTypeId: number;
   leaveRangeType: string;
   remark: string;
   dateLeaveStart: string;
   dateLeaveEnd: string;
   timeLeaveStart: string;
   timeLeaveEnd: string;
   files: any[];
}

export interface LeaveUpdateForm extends LeaveForm {
   id: number;
   filesDelete: any[];
}
