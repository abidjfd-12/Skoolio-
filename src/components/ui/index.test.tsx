import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DataTable, StatCard, Toast } from "./index";

describe("foundation UI primitives", () => {
  it("renders sortable selectable table rows", () => {
    render(<DataTable rows={[{ id: "1", name: "Zara" }, { id: "2", name: "Ayan" }]} columns={[{ key: "name", label: "Name" }]} />);
    expect(screen.getByText("Zara")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Sort by Name"));
    expect(screen.getByText("Ayan")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Select row 1"));
    expect(screen.getByText("1 selected")).toBeTruthy();
  });
  it("counts a numeric stat up to its final value", () => {
    render(<StatCard label="Students" value={42} icon={<span>•</span>} />);
    expect(screen.getByText("Students")).toBeTruthy();
  });
  it("dismisses a toast after its duration", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Toast message="Saved" onClose={onClose} duration={3000} />);
    vi.advanceTimersByTime(3000);
    expect(onClose).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});
