import { FormEvent, useEffect, useState } from "react";
import {
  Habit,
  addHabit,
  deleteHabit,
  getStreak,
  getTodayKey,
  loadHabits,
  saveHabits,
  toggleHabitForDate
} from "./lib/habits";
import "./styles.css";

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [habitName, setHabitName] = useState("");
  const [todayKey, setTodayKey] = useState(() => getTodayKey());

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTodayKey(getTodayKey());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextHabits = addHabit(habits, habitName);

    if (nextHabits !== habits) {
      setHabits(nextHabits);
      setHabitName("");
    }
  }

  return (
    <main className="app-shell">
      <section className="hero" aria-labelledby="app-title">
        <p className="eyebrow">Local-first habit tracking</p>
        <h1 id="app-title">Tiny Habit Tracker</h1>
        <p className="intro">Keep a small promise today, then let the streak do quiet accountability.</p>
      </section>

      <form className="habit-form" onSubmit={handleSubmit}>
        <label htmlFor="habit-name">Habit name</label>
        <div className="input-row">
          <input
            id="habit-name"
            value={habitName}
            onChange={(event) => setHabitName(event.target.value)}
            placeholder="Read for 10 minutes"
          />
          <button type="submit">Add habit</button>
        </div>
      </form>

      <section className="habit-list" aria-label="Habits">
        {habits.length === 0 ? (
          <p className="empty-state">Add one habit to start tracking today.</p>
        ) : (
          habits.map((habit) => {
            const completedToday = habit.completedDates.includes(todayKey);
            const streak = getStreak(habit.completedDates, todayKey);

            return (
              <article className="habit-item" key={habit.id}>
                <div>
                  <h2>{habit.name}</h2>
                  <p>{streak === 1 ? "1 day streak" : `${streak} day streak`}</p>
                </div>
                <div className="habit-actions">
                  <button
                    className={completedToday ? "secondary" : "primary"}
                    type="button"
                    onClick={() => setHabits(toggleHabitForDate(habits, habit.id, todayKey))}
                  >
                    {completedToday ? `Unmark ${habit.name} for today` : `Mark ${habit.name} complete for today`}
                  </button>
                  <button className="danger" type="button" onClick={() => setHabits(deleteHabit(habits, habit.id))}>
                    Delete {habit.name}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
