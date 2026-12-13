import type {RecordBase} from "@/shared/demo-types";
export type SchoolEventType="holiday"|"sports"|"annual_day"|"deadline"|"ptm"|"other";
export type EventAudience="all"|"staff"|"students"|"parents";
export interface SchoolEvent extends RecordBase{title:string;description:string;eventType:SchoolEventType;startDate:string;endDate:string;startTime?:string;endTime?:string;location?:string;audience:EventAudience;status:"scheduled"|"cancelled";createdBy:string}

export interface PtmBooking extends RecordBase {eventId:string;studentId:string;parentUserId:string;status:"pending"|"confirmed"|"cancelled";decidedBy?:string}
