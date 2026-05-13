import { describe, expect, it } from "vitest";
import {
  addHabit,
  deleteHabit,
  getStreak,
  getTodayKey,
  toggleHabitForDate
} from "./habits";

describe("habit model", () => {
  it("creates a habit with a trimmed name and no completions", () => {
    const habits = addHabit([], "  Drink water  ", "2026-05-13T08:00:00.000Z");

    expect(habits).toEqual([
      {
        id: "habit-2026-05-13T08:00:00.000Z",
        name: "Drink water",
        createdAt: "2026-05-13T08:00:00.000Z",
        completedDates: []
      }
    ]);
  });

  it("does not create a habit from a blank name", () => {
    expect(addHabit([], "   ", "2026-05-13T08:00:00.000Z")).toEqual([]);
  });

  it("creates unique ids when habits are added in the same millisecond", () => {
    const first = addHabit([], "Read", "2026-05-13T08:00:00.000Z");
    const second = addHabit(first, "Walk", "2026-05-13T08:00:00.000Z");

    expect(second.map((habit) => habit.id)).toEqual([
      "habit-2026-05-13T08:00:00.000Z",
      "habit-2026-05-13T08:00:00.000Z-2"
    ]);
  });

  it("toggles completion for a date without duplicating the date", () => {
    const [habit] = addHabit([], "Read", "2026-05-13T08:00:00.000Z");

    const completed = toggleHabitForDate([habit], habit.id, "2026-05-13");
    expect(completed[0].completedDates).toEqual(["2026-05-13"]);

    const uncompleted = toggleHabitForDate(completed, habit.id, "2026-05-13");
    expect(uncompleted[0].completedDates).toEqual([]);
  });

  it("deletes a habit by id", () => {
    const habits = [
      ...addHabit([], "Read", "2026-05-13T08:00:00.000Z"),
      ...addHabit([], "Walk", "2026-05-13T09:00:00.000Z")
    ];

    const remaining = deleteHabit(habits, "habit-2026-05-13T08:00:00.000Z");
    expect(remaining).toHaveLength(1);
    expect(remaining[0].name).toBe("Walk");
  });

  it("calculates a consecutive streak ending today", () => {
    expect(getStreak(["2026-05-10", "2026-05-11", "2026-05-12", "2026-05-13"], "2026-05-13")).toBe(4);
  });

  it("stops the streak at the first missing day", () => {
    expect(getStreak(["2026-05-10", "2026-05-11", "2026-05-13"], "2026-05-13")).toBe(1);
  });

  it("uses the local calendar day for today keys", () => {
    expect(getTodayKey(new Date(2026, 4, 13, 23, 30))).toBe("2026-05-13");
  });
});
