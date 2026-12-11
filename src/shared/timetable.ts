export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";
export interface TimetableSlotLike {
  id?: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  classId: string;
  sectionId: string;
  teacherId: string;
  roomId?: string;
}
export type TimetableConflictKind = "teacher" | "class" | "room";
export interface TimetableConflict {
  kind: TimetableConflictKind;
  severity: "block" | "warning";
  slotId: string;
  conflictingSlotId: string;
  message: string;
}
const toMinutes = (time: string): number | null => {
  const match = /^(\\d{2}):(\\d{2})$/.exec(time);
  if (!match) return null;
  const hours = Number(match[1]), minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
};
export function slotsOverlap(a: Pick<TimetableSlotLike,"startTime"|"endTime">, b: Pick<TimetableSlotLike,"startTime"|"endTime">): boolean {
  const aStart = toMinutes(a.startTime), aEnd = toMinutes(a.endTime);
  const bStart = toMinutes(b.startTime), bEnd = toMinutes(b.endTime);
  if (aStart === null || aEnd === null || bStart === null || bEnd === null || aEnd <= aStart || bEnd <= bStart) return false;
  return aStart < bEnd && bStart < aEnd;
}
export function getTimetableConflicts(candidate: TimetableSlotLike, existing: TimetableSlotLike[]): TimetableConflict[] {
  const conflicts: TimetableConflict[] = [];
  if (!slotsOverlap(candidate, candidate)) return conflicts;
  for (const slot of existing) {
    if (candidate.id && candidate.id === slot.id) continue;
    if (candidate.day !== slot.day || !slotsOverlap(candidate, slot)) continue;
    const slotId = candidate.id ?? "candidate", conflictingSlotId = slot.id ?? "existing";
    if (candidate.teacherId && candidate.teacherId === slot.teacherId) conflicts.push({kind:"teacher",severity:"block",slotId,conflictingSlotId,message:"This teacher is already scheduled during this time."});
    if (candidate.classId === slot.classId && candidate.sectionId === slot.sectionId) conflicts.push({kind:"class",severity:"block",slotId,conflictingSlotId,message:"This class and section already have a lesson during this time."});
    if (candidate.roomId && candidate.roomId === slot.roomId) conflicts.push({kind:"room",severity:"warning",slotId,conflictingSlotId,message:"This room is already assigned during this time."});
  }
  return conflicts;
}
export function hasHardTimetableConflict(conflicts: TimetableConflict[]): boolean {
  return conflicts.some(conflict => conflict.severity === "block");
}
