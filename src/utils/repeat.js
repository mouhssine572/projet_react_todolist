// Tâches répétitives.
//
// Une seule tâche représente toute la série ; elle porte la prochaine date à
// faire et l'historique des précédentes :
//   repeat  : { freq, until, keep, anchor, occurrence }, ou null
//     until      : dernier jour possible ("AAAA-MM-JJ"), ou null
//     keep       : true pour garder une date passée jusqu'à ce qu'elle soit faite
//     anchor     : date qui donne le rythme (jour de la semaine, du mois, de l'année)
//     occurrence : date prévue par le rythme ; dueDate peut en différer si la
//                  tâche a été glissée à un autre jour, pour cette fois seulement
//   history : [{ date, done, todoId }], de la plus ancienne à la plus récente
//
// Cocher la tâche laisse à sa date une copie terminée (repeatOf : id de la
// série) et avance la série à la date suivante. Si la date suivante arrive sans
// que la tâche ait été cochée, la précédente est notée manquée : il n'y a donc
// jamais plus d'une fois en retard. Avec keep (ex. un loyer), rien n'est sauté :
// la tâche reste à sa date, et la cocher passe à la suivante, même déjà passée.
//
// Les fonctions ne modifient rien : elles renvoient les changements à appliquer,
// { create, update: [{ id, fields }], remove } (voir applyTodoChanges).

import { addDays, fromDateKey, toDateKey } from "./date";
import { getDescendantIds } from "./lists";

export const REPEAT_FREQS = [
  "daily",
  "weekdays",
  "weekly",
  "monthly",
  "yearly",
];

const DAY = 24 * 60 * 60 * 1000;

// Arrondi : un changement d'heure rend certains jours plus courts ou plus longs
const daysBetween = (from, to) =>
  Math.round((fromDateKey(to) - fromDateKey(from)) / DAY);

const shiftDate = (dateKey, days) =>
  dateKey && toDateKey(addDays(fromDateKey(dateKey), days));

const latest = (a, b) => (a > b ? a : b);

// Le 31 d'un mois de 30 jours devient le 30
function clampedDate(year, month, day) {
  const lastDay = new Date(year, month + 1, 0).getDate();
  return toDateKey(new Date(year, month, Math.min(day, lastDay)));
}

// Première date du rythme strictement après dateKey
export function nextDate({ freq, anchor }, dateKey) {
  const from = fromDateKey(dateKey);
  const rule = fromDateKey(anchor);
  const year = from.getFullYear();
  const month = from.getMonth();

  switch (freq) {
    case "weekdays": {
      const daysToAdd = { 5: 3, 6: 2 }[from.getDay()] ?? 1;
      return shiftDate(dateKey, daysToAdd);
    }
    case "weekly":
      return shiftDate(dateKey, (rule.getDay() - from.getDay() + 7) % 7 || 7);
    case "monthly": {
      const sameMonth = clampedDate(year, month, rule.getDate());
      return sameMonth > dateKey
        ? sameMonth
        : clampedDate(year, month + 1, rule.getDate());
    }
    case "yearly": {
      const sameYear = clampedDate(year, rule.getMonth(), rule.getDate());
      return sameYear > dateKey
        ? sameYear
        : clampedDate(year + 1, rule.getMonth(), rule.getDate());
    }
    default:
      return shiftDate(dateKey, 1);
  }
}

// Date suivante de la série, ou null si elle est finie
export function nextOccurrence({ repeat, dueDate }) {
  const next = nextDate(repeat, latest(repeat.occurrence, dueDate));
  return repeat.until && next > repeat.until ? null : next;
}

// Complète la répétition choisie dans un formulaire ({ freq, until, keep }).
// Changer le rythme ou la date vaut pour toutes les fois suivantes.
export function withRepeatRule(fields, todo = {}) {
  if (!("repeat" in fields)) return fields;
  const dueDate = "dueDate" in fields ? fields.dueDate : todo.dueDate;
  if (!fields.repeat || !dueDate) return { ...fields, repeat: null };

  const { freq, until = null, keep = false } = fields.repeat;
  const isSameRule = todo.repeat?.freq === freq && todo.dueDate === dueDate;
  const { anchor, occurrence } = isSameRule
    ? todo.repeat
    : { anchor: dueDate, occurrence: dueDate };
  return { ...fields, repeat: { freq, until, keep, anchor, occurrence } };
}

// Sous-tâches qui recommencent avec la série. Celles qui se répètent elles-mêmes
// ont leur propre rythme.
function getSeriesSubtasks(todo, todos) {
  const pool = todos.filter((t) => !t.repeat && !t.repeatOf);
  const ids = getDescendantIds(pool, todo.id);
  return pool.filter((t) => t.id !== todo.id && ids.includes(t.id));
}

const atDate = (todo, date, entry) => ({
  ...todo,
  dueDate: date,
  repeat: { ...todo.repeat, occurrence: date },
  history: entry ? [...(todo.history ?? []), entry] : todo.history,
});

// Avance tant qu'une date plus récente est arrivée
function rollForward(todo, today, { recordMissed = true } = {}) {
  if (todo.repeat.keep) return todo;
  let current = todo;
  while (current.dueDate < today) {
    const next = nextOccurrence(current);
    if (!next || next > today) break;
    const missed = { date: current.dueDate, done: false };
    current = atDate(current, next, recordMissed ? missed : null);
  }
  return current;
}

// Passe la série de l'état `todo` à l'état `moved` : les sous-tâches sont
// décochées et leurs dates décalées d'autant
function moveUpdates(todo, moved, todos) {
  const days = daysBetween(todo.dueDate, moved.dueDate);
  return [
    {
      id: todo.id,
      fields: {
        dueDate: moved.dueDate,
        repeat: moved.repeat,
        history: moved.history ?? [],
      },
    },
    ...getSeriesSubtasks(todo, todos).map((sub) => ({
      id: sub.id,
      fields: {
        completed: false,
        archived: false,
        dueDate: shiftDate(sub.dueDate, days),
      },
    })),
  ];
}

// Dates passées sans avoir été cochées. Une tâche archivée est en pause.
export function catchUp(todo, todos, today, options) {
  if (!todo.repeat || todo.completed || todo.archived) return [];
  const moved = rollForward(todo, today, options);
  return moved === todo ? [] : moveUpdates(todo, moved, todos);
}

export function catchUpAll(todos, today) {
  return todos.flatMap((todo) => catchUp(todo, todos, today));
}

// Copie terminée laissée à la date faite, avec ses sous-tâches terminées
function createDoneCopy(todo, todos, newId) {
  const done = getSeriesSubtasks(todo, todos).filter((sub) => sub.completed);
  const newIds = new Map([todo, ...done].map((t) => [t.id, newId()]));

  // Mère la plus proche qui est copiée elle aussi
  const copiedParent = (sub) => {
    let parentId = sub.parentId;
    while (!newIds.has(parentId)) {
      parentId = todos.find((t) => t.id === parentId).parentId;
    }
    return newIds.get(parentId);
  };

  return [
    {
      ...todo,
      id: newIds.get(todo.id),
      completed: true,
      repeat: null,
      history: [],
      repeatOf: todo.id,
      occurrence: todo.repeat.occurrence,
    },
    ...done.map((sub) => ({
      ...sub,
      id: newIds.get(sub.id),
      parentId: copiedParent(sub),
      copyOf: sub.id,
    })),
  ];
}

export function completeTodo(
  todo,
  todos,
  today,
  newId = () => crypto.randomUUID(),
) {
  if (!todo.repeat) {
    return { update: [{ id: todo.id, fields: { completed: true } }] };
  }

  const next = nextOccurrence(todo);
  if (!next) {
    // Dernière fois de la série : la tâche elle-même est terminée
    const entry = { date: todo.dueDate, done: true };
    const history = [...(todo.history ?? []), entry];
    return { update: [{ id: todo.id, fields: { completed: true, history } }] };
  }

  const create = createDoneCopy(todo, todos, newId);
  const entry = { date: todo.dueDate, done: true, todoId: create[0].id };
  const moved = rollForward(atDate(todo, next, entry), today);
  return { create, update: moveUpdates(todo, moved, todos) };
}

// Noter la fois en cours comme manquée, sans attendre la suivante
export function canSkip(todo, today) {
  return Boolean(
    todo.repeat &&
    !todo.completed &&
    !todo.archived &&
    todo.dueDate <= today &&
    nextOccurrence(todo),
  );
}

export function skipOccurrence(todo, todos, today) {
  const entry = { date: todo.dueDate, done: false };
  const moved = rollForward(atDate(todo, nextOccurrence(todo), entry), today);
  return { update: moveUpdates(todo, moved, todos) };
}

// Décocher une tâche
export function reopenTodo(todo, todos, today) {
  const reopened = { completed: false };

  // Dernière fois d'une série finie
  if (todo.repeat) {
    const history = (todo.history ?? []).slice(0, -1);
    return { update: [{ id: todo.id, fields: { ...reopened, history } }] };
  }

  const series = todos.find((t) => t.id === todo.repeatOf);
  const history = series?.history ?? [];
  const index = history.findIndex((entry) => entry.todoId === todo.id);
  if (index === -1) {
    return { update: [{ id: todo.id, fields: reopened }] };
  }

  const remove = getDescendantIds(todos, todo.id);
  const isLast = index === history.length - 1;
  const canGoBack =
    isLast &&
    series.repeat &&
    !series.completed &&
    (series.repeat.keep ||
      nextDate(series.repeat, latest(todo.occurrence, todo.dueDate)) > today);

  if (!canGoBack) {
    // D'autres dates sont passées depuis : celle-ci devient manquée
    const changed = history.map((entry, i) =>
      i === index ? { date: entry.date, done: false } : entry,
    );
    return {
      remove,
      update: [{ id: series.id, fields: { history: changed } }],
    };
  }

  // La série revient à cette date, sous-tâches comprises
  const moved = {
    ...atDate(series, todo.dueDate, null),
    history: history.slice(0, -1),
  };
  moved.repeat.occurrence = todo.occurrence;
  const doneIds = todos
    .filter((t) => remove.includes(t.id))
    .map((t) => t.copyOf);
  return {
    remove,
    update: moveUpdates(series, moved, todos).map(({ id, fields }) =>
      doneIds.includes(id)
        ? { id, fields: { ...fields, completed: true } }
        : { id, fields },
    ),
  };
}

// Bilan d'une série : nombre de fois faites et manquées, et la dernière fois
// ({ date, status : "done" | "missed" | "late" }, ou null s'il n'y en a pas).
// "late" : la date est passée, mais on peut encore la cocher.
export function getRepeatStats(todo, today) {
  const history = todo.history ?? [];
  const done = history.filter((entry) => entry.done).length;
  const lastEntry = history.at(-1);
  const isLate = todo.repeat && !todo.completed && todo.dueDate < today;

  let last = null;
  if (isLate) {
    last = { date: todo.dueDate, status: "late" };
  } else if (lastEntry) {
    last = {
      date: lastEntry.date,
      status: lastEntry.done ? "done" : "missed",
    };
  }
  return { history, done, missed: history.length - done, last };
}
