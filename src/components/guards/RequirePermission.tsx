import type { ReactNode } from "react";
import type { DemoRole, PermissionKey } from "@/shared/demo-types";
import { hasPermission } from "@/shared/permissions";
export function RequirePermission({role,permission,children}:{role:DemoRole;permission:PermissionKey;children:ReactNode}){if(!hasPermission(role,permission))return <section className="demo-forbidden" role="alert"><strong>403 · Access denied</strong><p>Your current demo role does not have permission to view this section.</p></section>;return <>{children}</>;}
