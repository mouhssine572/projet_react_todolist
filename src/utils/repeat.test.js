import { describe, it, expect } from "vitest";
import { applyTodoChanges } from "./todoChanges";
import {
  canSkip,
  catchUp,
  catchUpAll,
  completeTodo,
  getRepeatStats,
  nextDate,
  reopenTodo,
  skipOccurrence,
  withRepeatRule,
} from "./repeat";

// Décembre 2026 : le 2, le 9, le 16… sont des mercredis
const series = (freq, dueDate, extra = {}) => ({
  id: "salsa",
  text: "Cours de salsa",
  completed: false,
  history: [],
  ...withRepeatRule({ dueDate, repeat: { freq, until: extra.until } }),
  ...extra,
});
const find = (todos, id) => todos.find((todo) => todo.id === id);
const ids = () => {
  let n = 0;
  return () => `copie-${++n}`;
};
const complete = (todos, today, id = "salsa") =>
  applyTodoChanges(todos, completeTodo(find(todos, id), todos, today, ids()));
const reopen = (todos, today, id = "copie-1") =>
  applyTodoChanges(todos, reopenTodo(find(todos, id), todos, today));

describe("dates d'une répétition", () => {
  const dates = (freq, start, count) => {
    const result = [start];
    while (result.length < count) {
      result.push(nextDate({ freq, anchor: start }, result.at(-1)));
    }
    return result;
  };

  it("chaque jour, du lundi au vendredi, chaque semaine", () => {
    expect(dates("daily", "2026-12-31", 2)).toEqual([
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(dates("weekdays", "2026-12-03", 3)).toEqual([
      "2026-12-03",
      "2026-12-04",
      "2026-12-07",
    ]);
    expect(dates("weekly", "2026-12-02", 2)).toEqual([
      "2026-12-02",
      "2026-12-09",
    ]);
  });

  it("le 31 tombe en fin de mois plus court, puis revient au 31", () => {
    expect(dates("monthly", "2027-01-31", 4)).toEqual([
      "2027-01-31",
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
    ]);
  });

  it("le 29 février revient les années bissextiles", () => {
    expect(dates("yearly", "2028-02-29", 5)).toEqual([
      "2028-02-29",
      "2029-02-28",
      "2030-02-28",
      "2031-02-28",
      "2032-02-29",
    ]);
  });
});

describe("cocher et décocher", () => {
  it("laisse une copie faite et avance à la date suivante", () => {
    const todos = complete([series("weekly", "2026-12-02")], "2026-12-02");
    expect(todos).toHaveLength(2);
    expect(find(todos, "copie-1")).toMatchObject({
      completed: true,
      dueDate: "2026-12-02",
      repeat: null,
      repeatOf: "salsa",
    });
    expect(find(todos, "salsa")).toMatchObject({
      completed: false,
      dueDate: "2026-12-09",
      history: [{ date: "2026-12-02", done: true }],
    });
  });

  it("décocher la copie remet tout comme avant", () => {
    const before = [
      series("weekly", "2026-12-02"),
      {
        id: "a",
        archived: false,
        parentId: "salsa",
        completed: true,
        dueDate: "2026-12-01",
      },
      {
        id: "b",
        archived: false,
        parentId: "a",
        completed: false,
        dueDate: null,
      },
      {
        id: "c",
        archived: false,
        parentId: "b",
        completed: true,
        dueDate: "2026-12-02",
      },
    ];
    const after = complete(before, "2026-12-02");

    // Sous-tâches recopiées si elles sont faites ; les originales recommencent
    expect(find(after, "a")).toMatchObject({
      completed: false,
      dueDate: "2026-12-08",
    });
    expect(find(after, "copie-2")).toMatchObject({
      completed: true,
      parentId: "copie-1",
    });
    expect(find(after, "copie-3")).toMatchObject({
      completed: true,
      parentId: "copie-2",
    });
    expect(after).toHaveLength(7);

    const restored = reopen(after, "2026-12-02");
    expect(restored).toEqual(before);
  });

  it("décocher une fois plus ancienne la note comme manquée", () => {
    const todos = complete([series("weekly", "2026-12-02")], "2026-12-02");
    const later = reopen(todos, "2026-12-09");
    expect(later).toHaveLength(1);
    expect(later[0]).toMatchObject({
      dueDate: "2026-12-09",
      history: [{ date: "2026-12-02", done: false }],
    });
  });

  it("s'arrête à la date de fin", () => {
    const last = series("weekly", "2026-12-09", { until: "2026-12-15" });
    const todos = complete([last], "2026-12-09");
    expect(todos).toHaveLength(1);
    expect(todos[0]).toMatchObject({
      completed: true,
      history: [{ date: "2026-12-09", done: true }],
    });
    expect(reopen(todos, "2026-12-09", "salsa")[0]).toMatchObject({
      completed: false,
      history: [],
    });
  });

  it("laisse une tâche ordinaire telle quelle", () => {
    const todo = { id: "x", completed: false };
    expect(complete([todo], "2026-12-02", "x")).toEqual([
      { id: "x", completed: true },
    ]);
  });
});

describe("dates manquées", () => {
  const caughtUp = (todo, today) =>
    applyTodoChanges([todo], { update: catchUpAll([todo], today) })[0];

  it("reste en retard jusqu'à la date suivante", () => {
    const todo = series("weekly", "2026-12-02");
    expect(catchUp(todo, [todo], "2026-12-08")).toEqual([]);
    expect(getRepeatStats(todo, "2026-12-08").last).toEqual({
      date: "2026-12-02",
      status: "late",
    });
  });

  it("trois cours ratés : un seul en retard, les autres notés manqués", () => {
    const todo = caughtUp(series("weekly", "2026-12-02"), "2026-12-18");
    expect(todo.dueDate).toBe("2026-12-16");
    expect(todo.history).toEqual([
      { date: "2026-12-02", done: false },
      { date: "2026-12-09", done: false },
    ]);

    // Cocher celui en retard crée la prochaine date à venir
    const todos = complete([todo], "2026-12-18");
    const next = find(todos, "salsa");
    expect(next.dueDate).toBe("2026-12-23");
    expect(getRepeatStats(next, "2026-12-18")).toMatchObject({
      done: 1,
      missed: 2,
      last: { date: "2026-12-16", status: "done" },
    });
  });

  it("note la fois en cours comme manquée à la demande", () => {
    const todo = series("weekly", "2026-12-02");
    expect(canSkip(todo, "2026-12-01")).toBe(false);
    expect(canSkip(todo, "2026-12-02")).toBe(true);
    const [skipped] = applyTodoChanges(
      [todo],
      skipOccurrence(todo, [todo], "2026-12-03"),
    );
    expect(skipped.dueDate).toBe("2026-12-09");
    expect(getRepeatStats(skipped, "2026-12-03")).toMatchObject({
      done: 0,
      missed: 1,
      last: { date: "2026-12-02", status: "missed" },
    });
  });

  it("une tâche archivée est en pause", () => {
    const todo = series("weekly", "2026-12-02", { archived: true });
    expect(catchUp(todo, [todo], "2026-12-18")).toEqual([]);
  });
});

describe("garder jusqu'à ce que ce soit fait", () => {
  const rent = {
    ...series("monthly", "2026-10-05"),
    ...withRepeatRule({
      dueDate: "2026-10-05",
      repeat: { freq: "monthly", keep: true },
    }),
  };

  it("ne saute aucune date : on les coche une par une", () => {
    expect(catchUp(rent, [rent], "2026-12-02")).toEqual([]);
    const once = complete([rent], "2026-12-02");
    expect(find(once, "salsa")).toMatchObject({
      dueDate: "2026-11-05",
      history: [{ date: "2026-10-05", done: true }],
    });
    // Décocher revient en arrière, même si la date suivante est passée
    expect(reopen(once, "2026-12-02")).toEqual([rent]);

    const twice = complete(once, "2026-12-02");
    expect(find(twice, "salsa").dueDate).toBe("2026-12-05");
  });

  it("peut quand même être notée manquée à la demande", () => {
    const [skipped] = applyTodoChanges(
      [rent],
      skipOccurrence(rent, [rent], "2026-12-02"),
    );
    expect(skipped.dueDate).toBe("2026-11-05");
    expect(skipped.history).toEqual([{ date: "2026-10-05", done: false }]);
  });
});

describe("modifier la date", () => {
  it("glissée à un autre jour : le rythme ne change pas", () => {
    const friday = { ...series("weekly", "2026-12-02"), dueDate: "2026-12-04" };
    expect(find(complete([friday], "2026-12-04"), "salsa").dueDate).toBe(
      "2026-12-09",
    );
    // Avancée à la veille : pas de doublon le mercredi
    const tuesday = {
      ...series("weekly", "2026-12-02"),
      dueDate: "2026-12-01",
    };
    expect(find(complete([tuesday], "2026-12-01"), "salsa").dueDate).toBe(
      "2026-12-09",
    );
  });

  it("modifiée dans la fenêtre : vaut pour toutes les fois suivantes", () => {
    const todo = series("weekly", "2026-12-02");
    const repeat = { freq: "weekly", until: null };
    const moved = withRepeatRule({ dueDate: "2026-12-03", repeat }, todo);
    expect(moved.repeat.anchor).toBe("2026-12-03");
    // Changer seulement la date de fin garde le rythme
    const ended = withRepeatRule(
      { repeat: { freq: "weekly", until: "2027-06-30" } },
      todo,
    );
    expect(ended.repeat).toMatchObject({
      anchor: "2026-12-02",
      until: "2027-06-30",
    });
  });
});
