import { useMemo } from "react";
import { dashboardStats, attendanceWeek, feeBreakdown, enrolmentTrend, recentActivity, students, roleOptions, roleDashboards } from "@/mocks/portal";
export function usePortalMocks(){return useMemo(()=>({dashboardStats,attendanceWeek,feeBreakdown,enrolmentTrend,recentActivity,students,roleOptions,roleDashboards,isDemo:true as const}),[]);}
