import type {RecordBase} from "@/shared/demo-types";
export type AnnouncementAudience="all"|"staff"|"students"|"parents";
export interface SchoolAnnouncement extends RecordBase {title:string;body:string;audience:AnnouncementAudience;status:"draft"|"published";publishedAt?:string}
