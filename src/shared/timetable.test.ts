import { describe, expect, it } from "vitest";
import { getTimetableConflicts, hasHardTimetableConflict, slotsOverlap, type TimetableSlotLike } from "./timetable";
const slot = (overrides: Partial<TimetableSlotLike> = {}): TimetableSlotLike => ({id:"candidate",day:"monday",startTime:"09:00",endTime:"09:40",classId:"class-1",sectionId:"section-a",teacherId:"teacher-1",roomId:"room-1",...overrides});
describe("timetable conflict rules", () => {
  it("detects overlapping intervals but allows adjacent periods", () => {
    expect(slotsOverlap(slot(),slot({startTime:"09:30",endTime:"10:00"}))).toBe(true);
    expect(slotsOverlap(slot(),slot({startTime:"09:40",endTime:"10:00"}))).toBe(false);
  });
  it("hard-blocks teacher double booking", () => {
    const conflicts=getTimetableConflicts(slot({id:"new",teacherId:"teacher-1",classId:"class-2"}),[slot({id:"old"})]);
    expect(conflicts.some(x=>x.kind==="teacher"&&x.severity==="block")).toBe(true);
    expect(hasHardTimetableConflict(conflicts)).toBe(true);
  });
  it("hard-blocks a class-section double slot", () => {
    const conflicts=getTimetableConflicts(slot({id:"new",teacherId:"teacher-2"}),[slot({id:"old"})]);
    expect(conflicts.some(x=>x.kind==="class"&&x.severity==="block")).toBe(true);
  });
  it("warns but does not block when a room is double booked", () => {
    const conflicts=getTimetableConflicts(slot({id:"new",teacherId:"teacher-2",classId:"class-2",roomId:"room-1"}),[slot({id:"old"})]);
    expect(conflicts).toEqual([expect.objectContaining({kind:"room",severity:"warning"})]);
    expect(hasHardTimetableConflict(conflicts)).toBe(false);
  });
  it("ignores another day and the slot being edited", () => {
    expect(getTimetableConflicts(slot({id:"same"}),[slot({id:"same"}),slot({id:"other",day:"tuesday"})])).toEqual([]);
  });
  it("rejects malformed or zero-length time ranges from overlap matching", () => {
    expect(slotsOverlap(slot({startTime:"25:00"}),slot())).toBe(false);
    expect(slotsOverlap(slot({startTime:"09:00",endTime:"09:00"}),slot())).toBe(false);
  });
});
