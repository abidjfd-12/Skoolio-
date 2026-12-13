import type {RecordBase} from "@/shared/demo-types";
export interface InventoryItem extends RecordBase {sku:string;name:string;category:string;unit:string;reorderLevel:number;status:"active"|"archived"}
export interface InventoryMovement extends RecordBase {itemId:string;kind:"stock_in"|"issue"|"return"|"adjustment";quantity:number;reference:string;note:string}
export interface AssetRecord extends RecordBase {assetTag:string;name:string;category:string;assignedTo?:string;purchaseDate:string;purchasePaisa:number;condition:"good"|"repair"|"retired";status:"active"|"retired"}
