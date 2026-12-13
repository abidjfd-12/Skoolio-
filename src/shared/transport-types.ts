import type {RecordBase} from "@/shared/demo-types";
export interface TransportVehicle extends RecordBase {registration:string;label:string;capacity:number;status:"active"|"maintenance"|"retired"}
export interface TransportRoute extends RecordBase {name:string;vehicleId:string;stops:string[];feePaisa:number;status:"active"|"inactive"}
export interface TransportAssignment extends RecordBase {studentId:string;routeId:string;stop:string;status:"active"|"inactive"}
