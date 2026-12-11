import { useMemo } from "react";
import type { DemoRole, PermissionKey } from "@/shared/demo-types";
import { ROLE_PERMISSIONS } from "@/shared/permissions";
export function usePermissions(role:DemoRole){const granted=useMemo(()=>new Set(ROLE_PERMISSIONS[role]),[role]);return {permissions:granted,hasPermission:(permission:PermissionKey)=>granted.has(permission)};}
