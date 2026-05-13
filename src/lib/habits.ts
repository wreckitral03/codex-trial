export type Habit = {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[];
};

export const HABITS_STORAGE_KEY = "tiny-habit-tracker:habits";

export function addHabit(habits: Habit[], rawName: string, timestamp = new Date().toISOString()): Habit[] {
  const name = rawName.trim();

  if (!name) {
    return habits;
  }

  return [
    ...habits,
    {
      id: createHabitId(habits, timestamp),
      name,
      createdAt: timestamp,
      completedDates: []
    }
  ];
}

function createHabitId(habits: Habit[], timestamp: string): string {
  const baseId = `habit-${timestamp}`;

  if (!habits.some((habit) => habit.id === baseId)) {
    return baseId;
  }

  let suffix = 2;
  let candidate = `${baseId}-${suffix}`;

  while (habits.some((habit) => habit.id === candidate)) {
    suffix += 1;
    candidate = `${baseId}-${suffix}`;
  }

  return candidate;
}

export function deleteHabit(habits: Habit[], habitId: string): Habit[] {
  return habits.filter((habit) => habit.id !== habitId);
}

export function toggleHabitForDate(habits: Habit[], habitId: string, dateKey: string): Habit[] {
  return habits.map((habit) => {
    if (habit.id !== habitId) {
      return habit;
    }

    const alreadyCompleted = habit.completedDates.includes(dateKey);
    const completedDates = alreadyCompleted
      ? habit.completedDates.filter((completedDate) => completedDate !== dateKey)
      : [...habit.completedDates, dateKey].sort();

    return {
      ...habit,
      completedDates
    };
  });
}

export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getStreak(completedDates: string[], todayKey = getTodayKey()): number {
  const completed = new Set(completedDates);
  let streak = 0;
  let cursor = parseDateKey(todayKey);

  while (completed.has(formatDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function loadHabits(storage: Storage = localStorage): Habit[] {
  const stored = storage.getItem(HABITS_STORAGE_KEY);

  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isHabit);
  } catch {
    return [];
  }
}

export function saveHabits(habits: Habit[], storage: Storage = localStorage): void {
  storage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
}

function isHabit(value: unknown): value is Habit {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Habit;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.createdAt === "string" &&
    Array.isArray(candidate.completedDates) &&
    candidate.completedDates.every((date) => typeof date === "string")
  );
}

function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDateKey(date: Date): string {
  return getTodayKey(date);
}
