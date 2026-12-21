import { db } from "@/demo/db";
import { getDataMode } from "@/lib/data-mode";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import { repositoryFor } from "./repository-factory";

export type SchoolStatus = Database["public"]["Enums"]["school_status"];
export type SchoolMembership = {
  school_id: string;
  school_name: string;
  school_status: SchoolStatus;
  role_key: string;
  membership_status: Database["public"]["Enums"]["membership_status"];
};
export type PendingSchool = {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  created_at: string;
};
export type RegisterSchoolInput = {
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
};

export interface PlatformRepository {
  registerSchool(input: RegisterSchoolInput): Promise<string>;
  getMyMemberships(demoUserId?: string): Promise<SchoolMembership[]>;
  isPlatformAdmin(): Promise<boolean>;
  getMySchoolStatus(schoolId: string, demoUserId?: string): Promise<SchoolStatus | null>;
  listPendingSchools(): Promise<PendingSchool[]>;
  approveSchool(schoolId: string): Promise<void>;
  rejectSchool(schoolId: string, reason: string): Promise<void>;
}

const demoRepository: PlatformRepository = {
  async registerSchool() {
    throw new Error("School registration is available in Supabase mode; demo mode uses seeded schools.");
  },
  async getMyMemberships(demoUserId) {
    if (!demoUserId) return [];
    const memberships = await db.memberships.where("userId").equals(demoUserId).toArray();
    return Promise.all(memberships.map(async membership => {
      const school = await db.schools.get(membership.schoolId);
      return {
        school_id: membership.schoolId,
        school_name: school?.name ?? "Demo school",
        school_status: "active" as const,
        role_key: membership.role,
        membership_status: membership.status === "active" ? "active" as const : "suspended" as const,
      };
    }));
  },
  async isPlatformAdmin() { return false; },
  async getMySchoolStatus(schoolId, demoUserId) {
    const memberships = await db.memberships.where("[schoolId+userId]").equals([schoolId, demoUserId ?? ""]).toArray();
    return memberships.some(membership => membership.status === "active") ? "active" : null;
  },
  async listPendingSchools() { return []; },
  async approveSchool() { throw new Error("School approval is available only to platform admins in Supabase mode."); },
  async rejectSchool() { throw new Error("School rejection is available only to platform admins in Supabase mode."); },
};

const supabaseRepository: PlatformRepository = {
  async registerSchool(input) {
    const { data, error } = await getSupabaseClient().rpc("register_school", {
      p_name: input.name, p_slug: input.slug, p_email: input.email ?? null,
      p_phone: input.phone ?? null, p_address: input.address ?? null,
    });
    if (error) throw error;
    return data;
  },
  async getMyMemberships() {
    const { data, error } = await getSupabaseClient().rpc("get_my_memberships");
    if (error) throw error;
    return data ?? [];
  },
  async isPlatformAdmin() {
    const { data, error } = await getSupabaseClient().rpc("is_platform_admin");
    if (error) throw error;
    return data === true;
  },
  async getMySchoolStatus(schoolId) {
    const { data, error } = await getSupabaseClient().rpc("get_my_school_status", { p_school_id: schoolId });
    if (error) throw error;
    return data;
  },
  async listPendingSchools() {
    const { data, error } = await getSupabaseClient().rpc("list_pending_schools");
    if (error) throw error;
    return data ?? [];
  },
  async approveSchool(schoolId) {
    const { error } = await getSupabaseClient().rpc("approve_school", { p_school_id: schoolId });
    if (error) throw error;
  },
  async rejectSchool(schoolId, reason) {
    const { error } = await getSupabaseClient().rpc("reject_school", { p_school_id: schoolId, p_reason: reason });
    if (error) throw error;
  },
};

export function getPlatformRepository(): PlatformRepository {
  return repositoryFor({ demo: demoRepository, supabase: supabaseRepository }, getDataMode());
}
