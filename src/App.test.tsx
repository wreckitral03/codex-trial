import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { HABITS_STORAGE_KEY } from "./lib/habits";

describe("Tiny Habit Tracker", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates a habit and renders it immediately", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("Habit name"), "Read");
    await user.click(screen.getByRole("button", { name: "Add habit" }));

    expect(screen.getByText("Read")).toBeInTheDocument();
    expect(screen.getByText("0 day streak")).toBeInTheDocument();
  });

  it("persists habits after reload", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText("Habit name"), "Stretch");
    await user.click(screen.getByRole("button", { name: "Add habit" }));
    unmount();

    render(<App />);
    expect(screen.getByText("Stretch")).toBeInTheDocument();
  });

  it("marks and unmarks today complete", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("Habit name"), "Walk");
    await user.click(screen.getByRole("button", { name: "Add habit" }));
    await user.click(screen.getByRole("button", { name: "Mark Walk complete for today" }));

    expect(screen.getByRole("button", { name: "Unmark Walk for today" })).toBeInTheDocument();
    expect(screen.getByText("1 day streak")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Unmark Walk for today" }));
    expect(screen.getByRole("button", { name: "Mark Walk complete for today" })).toBeInTheDocument();
    expect(screen.getByText("0 day streak")).toBeInTheDocument();
  });

  it("deletes a habit from the UI and storage", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("Habit name"), "Journal");
    await user.click(screen.getByRole("button", { name: "Add habit" }));
    await user.click(screen.getByRole("button", { name: "Delete Journal" }));

    expect(screen.queryByText("Journal")).not.toBeInTheDocument();
    expect(localStorage.getItem("tiny-habit-tracker:habits")).toBe("[]");
  });

  it("refreshes today state when the app stays open past midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 4, 13, 23, 59, 30));
    localStorage.setItem(
      HABITS_STORAGE_KEY,
      JSON.stringify([
        {
          id: "habit-1",
          name: "Sleep",
          createdAt: "2026-05-13T16:59:30.000Z",
          completedDates: ["2026-05-14"]
        }
      ])
    );

    render(<App />);
    expect(screen.getByRole("button", { name: "Mark Sleep complete for today" })).toBeInTheDocument();

    vi.setSystemTime(new Date(2026, 4, 14, 0, 0, 30));
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByRole("button", { name: "Unmark Sleep for today" })).toBeInTheDocument();
    expect(screen.getByText("1 day streak")).toBeInTheDocument();

    vi.useRealTimers();
  });
});
