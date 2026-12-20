export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
type Table<Row, Insert = Partial<Row>, Update = Partial<Insert>> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };
type Timestamp = string;
export interface Database {
  public: {
    Tables: {
      profiles: Table<{id:string;full_name:string;avatar_path:string|null;created_at:Timestamp;updated_at:Timestamp},{id:string;full_name?:string;avatar_path?:string|null}>;
      schools: Table<{id:string;name:string;slug:string;status:Database["public"]["Enums"]["school_status"];logo_path:string|null;address:string|null;phone:string|null;email:string|null;created_at:Timestamp;updated_at:Timestamp;created_by:string},{name:string;slug:string;created_by:string;email?:string|null;phone?:string|null;address?:string|null}>;
      school_settings: Table<{school_id:string;country:string;currency:string;locale:string;language:string;timezone:string;date_format:string;time_format:string;week_start:string;grading_rules:Json;fee_rules:Json;attendance_rules:Json;created_at:Timestamp;updated_at:Timestamp;created_by:string},{school_id:string;created_by:string;country?:string;currency?:string;locale?:string;language?:string;timezone?:string;date_format?:string;time_format?:string;week_start?:string;grading_rules?:Json;fee_rules?:Json;attendance_rules?:Json}>;
      branches: Table<{id:string;school_id:string;name:string;is_default:boolean;created_at:Timestamp;updated_at:Timestamp;created_by:string},{school_id:string;name:string;created_by:string;is_default?:boolean}>;
      platform_admins: Table<{user_id:string;active:boolean;created_at:Timestamp;created_by:string|null},{user_id:string;active?:boolean;created_by?:string|null}>;
      roles: Table<{id:string;school_id:string|null;role_key:string;name:string;description:string;is_system:boolean;active:boolean;created_at:Timestamp;updated_at:Timestamp;created_by:string|null},{role_key:string;name:string;is_system:boolean;school_id?:string|null;description?:string;active?:boolean;created_by?:string|null}>;
      permissions: Table<{key:string;module:string;action:string;description:string;created_at:Timestamp},{key:string;module:string;action:string;description?:string}>;
      role_permissions: Table<{role_id:string;permission_key:string;created_at:Timestamp},{role_id:string;permission_key:string}>;
      memberships: Table<{id:string;user_id:string;school_id:string;role_id:string;branch_id:string|null;status:Database["public"]["Enums"]["membership_status"];created_at:Timestamp;updated_at:Timestamp;created_by:string|null},{user_id:string;school_id:string;role_id:string;branch_id?:string|null;status?:Database["public"]["Enums"]["membership_status"];created_by?:string|null}>;
      invitations: Table<{id:string;school_id:string;email:string;role_id:string;branch_id:string|null;token_hash:string;status:Database["public"]["Enums"]["invitation_status"];expires_at:Timestamp;accepted_at:Timestamp|null;created_at:Timestamp;updated_at:Timestamp;created_by:string},{school_id:string;email:string;role_id:string;token_hash:string;expires_at:Timestamp;created_by:string;branch_id?:string|null}>;
      support_access_grants: Table<{id:string;school_id:string;platform_admin_id:string;approved_by:string;reason:string;modules:string[];read_only:boolean;expires_at:Timestamp;revoked_at:Timestamp|null;created_at:Timestamp;updated_at:Timestamp;created_by:string},{school_id:string;platform_admin_id:string;approved_by:string;reason:string;modules:string[];expires_at:Timestamp;created_by:string}>;
      audit_logs: Table<{id:string;school_id:string|null;actor_id:string|null;action:string;entity_type:string;entity_id:string|null;change_diff:Json;created_at:Timestamp},{school_id?:string|null;actor_id?:string|null;action:string;entity_type:string;entity_id?:string|null;change_diff?:Json}>;
    };
    Views: Record<string, never>;
    Functions: {
      register_school: { Args: {p_name:string;p_slug:string;p_email?:string|null;p_phone?:string|null;p_address?:string|null}; Returns:string };
      list_pending_schools: { Args: Record<string, never>; Returns: {id:string;name:string;slug:string;email:string|null;created_at:Timestamp}[] };
      approve_school: { Args: {p_school_id:string}; Returns:undefined };
      reject_school: { Args: {p_school_id:string;p_reason:string}; Returns:undefined };
      get_my_school_status: { Args: {p_school_id:string}; Returns:Database["public"]["Enums"]["school_status"] };
      get_my_memberships: { Args: Record<string, never>; Returns: {school_id:string;school_name:string;school_status:Database["public"]["Enums"]["school_status"];role_key:string;membership_status:Database["public"]["Enums"]["membership_status"]}[] };
      is_platform_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: { school_status:"pending"|"active"|"suspended"|"rejected"; membership_status:"invited"|"active"|"suspended"|"revoked"; invitation_status:"pending"|"accepted"|"expired"|"revoked" };
    CompositeTypes: Record<string, never>;
  };
}
