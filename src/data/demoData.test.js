import { describe, it, expect } from "vitest";
import { buildDemoData } from "./demoData";
import {
  addDays,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
} from "../utils/date";

// Un mercredi : la semaine a des jours passés et des jours à venir
const now = new Date(2026, 11, 2, 10, 0);
const today = toDateKey(now);
const { lists, todos } = buildDemoData("fr", now);
const visible = todos.filter((todo) => !todo.archived);
const dueOn = (key) => visible.filter((todo) => todo.dueDate === key);

describe("données d'exemple", () => {
  it("sont cohérentes : ids uniques, listes et parents existants", () => {
    const listIds = new Set(lists.map((l) => l.id));
    const ids = [...lists, ...todos].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const list of lists) {
      if (list.parentId) expect(listIds.has(list.parentId)).toBe(true);
    }
    for (const todo of todos) {
      if (todo.listId) expect(listIds.has(todo.listId)).toBe(true);
    }
    expect([...lists, ...todos].every((item) => item.demo)).toBe(true);
  });

  it("contiennent des sous-listes", () => {
    expect(lists.some((list) => list.parentId)).toBe(true);
  });

  it("contiennent des sous-tâches sur deux niveaux", () => {
    const parentOf = (todo) => todos.find((t) => t.id === todo.parentId);
    const subtasks = todos.filter((todo) => todo.parentId);
    expect(subtasks.every(parentOf)).toBe(true);
    expect(subtasks.some((todo) => parentOf(todo).parentId)).toBe(true);
  });

  it("remplissent chaque vue du planning", () => {
    expect(dueOn(today).length).toBeGreaterThan(0);
    expect(dueOn(toDateKey(addDays(now, 1))).length).toBeGreaterThan(0);
    for (const key of [...getWorkWeekKeys(now), ...getWeekendKeys(now)]) {
      expect(dueOn(key).length).toBeGreaterThan(0);
    }
    const overdue = visible.filter(
      (t) => !t.completed && t.dueDate && t.dueDate < today,
    );
    expect(overdue.length).toBeGreaterThan(0);
  });

  it("montrent tous les cas : priorités, sans date, sans liste, faites, archivées", () => {
    for (const priority of ["high", "medium", "low", null]) {
      expect(todos.some((t) => t.priority === priority)).toBe(true);
    }
    expect(todos.some((t) => t.dueDate === null)).toBe(true);
    expect(todos.some((t) => t.listId === null)).toBe(true);
    expect(visible.some((t) => t.completed)).toBe(true);
    expect(todos.some((t) => t.archived)).toBe(true);
  });

  it("existent en anglais", () => {
    const english = buildDemoData("en", now);
    expect(english.lists[0].name).toBe("Work");
    expect(english.todos[0].text).toBe("Prepare the project demo");
  });
});
