import type {RecordBase,PermissionModule} from "@/shared/demo-types";
export type SubscriptionPlanId="starter"|"growth"|"pro";
export interface SchoolSubscription extends RecordBase {planId:SubscriptionPlanId;status:"active"|"suspended";modules:PermissionModule[];pricePaisa:number;renewalDate:string}
export interface SupportAccessRequest extends RecordBase {requestedBy:string;purpose:string;requestedMinutes:number;status:"pending"|"approved"|"declined"|"expired";approvedBy?:string;approvedAt?:string;expiresAt?:string}
export interface SupportGrant extends RecordBase {requestId:string;platformAdminId:string;approvedBy:string;purpose:string;grantedAt:string;expiresAt:string;mode:"read_only";revokedAt?:string}
