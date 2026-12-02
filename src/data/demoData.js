// Données d'exemple pour découvrir l'application.
//
// Les dates sont calculées à partir du jour courant, pour que chaque vue
// ait toujours quelque chose à montrer : tâches du jour, en retard, demain,
// chaque jour de la semaine, le week-end et le reste du mois.
// Tout est marqué `demo: true` pour pouvoir être retiré sans toucher
// aux tâches de l'utilisateur.

import {
  addDays,
  fromDateKey,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
} from "../utils/date";

// Listes : [id, parent, nom fr, nom en]
const LISTS = [
  ["work", null, "Travail", "Work"],
  ["portfolio", "work", "Projet portfolio", "Portfolio project"],
  ["meetings", "work", "Réunions", "Meetings"],
  ["home", null, "Maison", "Home"],
  ["groceries", "home", "Courses", "Groceries"],
  ["studies", null, "Études", "Studies"],
  ["sport", null, "Sport", "Sport"],
];

// Tâches : quand, liste, priorité, textes, et états particuliers.
// parent : clé (key) de la tâche mère, pour une sous-tâche.
// when : décalage en jours depuis aujourd'hui, ou un jour nommé de la semaine
const TODOS = [
  // Aujourd'hui
  {
    when: 0,
    list: "portfolio",
    priority: "high",
    quarter: 2,
    fr: "Préparer la démo du projet",
    en: "Prepare the project demo",
  },
  {
    when: 0,
    list: "work",
    priority: "medium",
    quarter: 2,
    fr: "Répondre aux mails en attente",
    en: "Reply to pending emails",
    completed: true,
  },
  {
    when: 0,
    list: "groceries",
    priority: "low",
    quarter: 3,
    fr: "Acheter du pain et du lait",
    en: "Buy bread and milk",
  },
  {
    when: 0,
    list: "sport",
    priority: "medium",
    quarter: 4,
    fr: "Course à pied (30 min)",
    en: "Go for a run (30 min)",
  },

  // En retard (non terminées, échéance passée)
  {
    when: -2,
    list: "studies",
    priority: "high",
    fr: "Envoyer le rapport de stage",
    en: "Send the internship report",
  },
  {
    when: -1,
    list: "home",
    priority: "high",
    fr: "Payer la facture d'électricité",
    en: "Pay the electricity bill",
  },

  // Demain
  {
    when: 1,
    list: "meetings",
    priority: "medium",
    quarter: 2,
    fr: "Réunion d'équipe à 10 h",
    en: "Team meeting at 10 am",
  },
  {
    when: 1,
    list: "studies",
    priority: "medium",
    quarter: 3,
    fr: "Réviser le chapitre 4",
    en: "Review chapter 4",
  },
  {
    when: 1,
    list: null,
    priority: null,
    fr: "Appeler le dentiste",
    en: "Call the dentist",
  },

  // Un exemple par jour de la semaine de travail
  {
    when: "monday",
    list: "meetings",
    priority: "medium",
    fr: "Point hebdo avec la manager",
    en: "Weekly check-in with the manager",
  },
  {
    when: "tuesday",
    list: "groceries",
    priority: "low",
    fr: "Commander les courses en ligne",
    en: "Order groceries online",
  },
  {
    when: "wednesday",
    list: "portfolio",
    priority: "high",
    fr: "Écrire les tests de la page Planning",
    en: "Write tests for the Planning page",
  },
  {
    when: "thursday",
    list: "studies",
    priority: "low",
    fr: "Rendre l'exercice de maths",
    en: "Hand in the maths exercise",
  },
  {
    when: "friday",
    list: "portfolio",
    priority: "low",
    fr: "Mettre à jour le README",
    en: "Update the README",
  },

  // Week-end
  {
    when: "saturday",
    list: "home",
    priority: "medium",
    fr: "Grand ménage",
    en: "Big house cleaning",
  },
  {
    when: "saturday",
    list: "groceries",
    priority: "low",
    fr: "Marché du samedi matin",
    en: "Saturday morning market",
  },
  {
    when: "sunday",
    list: "sport",
    priority: "low",
    fr: "Sortie vélo",
    en: "Bike ride",
  },

  // Plus tard (ce mois-ci ou le suivant, visible dans le calendrier)
  {
    when: 9,
    list: "studies",
    priority: "high",
    milestone: true,
    fr: "Rendre le projet de fin de semestre",
    en: "Submit the end-of-term project",
  },
  {
    when: 12,
    list: "home",
    priority: "high",
    repeat: "monthly",
    keep: true, // reste à payer tant qu'il n'est pas coché
    fr: "Payer le loyer",
    en: "Pay the rent",
  },
  {
    when: 20,
    list: "meetings",
    priority: "medium",
    fr: "Entretien annuel",
    en: "Annual review",
  },

  // Répétitive, avec ses dernières fois : faite (true) ou manquée (false)
  {
    when: "nextWednesday",
    repeat: "weekly",
    past: [true, true, false, true, true, false],
    quarter: 4,
    list: "sport",
    priority: "medium",
    fr: "Cours de salsa",
    en: "Salsa class",
  },

  // Une grande tâche et ses sous-tâches, sur deux niveaux
  {
    key: "birthday",
    when: 15,
    list: "home",
    priority: "high",
    milestone: true,
    fr: "Préparer l'anniversaire de ma sœur",
    en: "Prepare my sister's birthday",
  },
  {
    parent: "birthday",
    when: "saturday",
    list: "home",
    priority: "medium",
    fr: "Acheter le cadeau",
    en: "Buy the present",
  },
  {
    key: "party",
    parent: "birthday",
    when: 10,
    list: "home",
    priority: "medium",
    fr: "Organiser la fête",
    en: "Organise the party",
  },
  {
    parent: "party",
    when: "friday",
    list: "home",
    priority: "high",
    fr: "Envoyer les invitations",
    en: "Send the invitations",
  },
  {
    parent: "party",
    when: "sunday",
    list: "groceries",
    priority: "low",
    fr: "Commander le gâteau",
    en: "Order the cake",
  },

  // Sans date
  {
    when: null,
    list: "studies",
    priority: "low",
    fr: "Lire « Clean Code »",
    en: 'Read "Clean Code"',
  },
  {
    when: null,
    list: "portfolio",
    priority: null,
    fr: "Idées pour l'application mobile",
    en: "Ideas for the mobile app",
  },
  {
    when: null,
    list: null,
    priority: "medium",
    fr: "Prendre rendez-vous chez le coiffeur",
    en: "Book a haircut",
  },

  // Déjà faites, et archivées
  {
    when: -5,
    list: "portfolio",
    priority: "medium",
    fr: "Installer Node.js et Yarn",
    en: "Install Node.js and Yarn",
    completed: true,
  },
  {
    when: -12,
    list: "sport",
    priority: "low",
    fr: "S'inscrire à la salle de sport",
    en: "Sign up for the gym",
    completed: true,
    archived: true,
  },
  {
    when: -20,
    list: null,
    priority: null,
    fr: "Ancienne idée abandonnée",
    en: "Old abandoned idea",
    archived: true,
  },
];

const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];

function resolveDate(when, now) {
  if (when === null) return null;
  if (typeof when === "number") return toDateKey(addDays(now, when));
  if (when === "nextWednesday") {
    return toDateKey(addDays(now, (3 - now.getDay() + 7) % 7)); // ou aujourd'hui
  }
  if (when === "saturday") return getWeekendKeys(now)[0];
  if (when === "sunday") return getWeekendKeys(now)[1];
  return getWorkWeekKeys(now)[WEEK_DAYS.indexOf(when)];
}

// Construit les listes et tâches d'exemple, dans la langue donnée ("fr" ou "en")
export function buildDemoData(locale = "fr", now = new Date()) {
  const lang = locale === "en" ? "en" : "fr";
  const today = toDateKey(now);
  const createdAt = (i) =>
    new Date(now.getTime() - (1000 - i) * 1000).toISOString();

  const lists = LISTS.map(([id, parentId, fr, en], i) => ({
    id: `demo-${id}`,
    name: lang === "en" ? en : fr,
    parentId: parentId ? `demo-${parentId}` : null,
    createdAt: createdAt(i),
    demo: true,
  }));

  const todos = TODOS.map((todo, i) => {
    const dueDate = resolveDate(todo.when, now);
    return {
      id: `demo-todo-${todo.key ?? i + 1}`,
      text: todo[lang],
      // Les jours de la semaine déjà passés sont considérés comme faits,
      // sauf les tâches volontairement en retard (décalage négatif)
      completed:
        todo.completed ?? (typeof todo.when === "string" && dueDate < today),
      archived: todo.archived ?? false,
      dueDate,
      priority: todo.priority,
      listId: todo.list ? `demo-${todo.list}` : null,
      parentId: todo.parent ? `demo-todo-${todo.parent}` : null,
      milestone: todo.milestone ?? false,
      quarter: todo.quarter ?? null,
      ...(todo.repeat && {
        repeat: {
          freq: todo.repeat,
          until: null,
          keep: todo.keep ?? false,
          anchor: dueDate,
          occurrence: dueDate,
        },
        history: (todo.past ?? []).map((done, index) => ({
          date: toDateKey(
            addDays(fromDateKey(dueDate), -7 * (todo.past.length - index)),
          ),
          done,
        })),
      }),
      createdAt: createdAt(LISTS.length + i),
      demo: true,
    };
  });

  return { lists, todos };
}
