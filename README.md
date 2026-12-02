# Ma Todo List

[![CI](https://github.com/mouhssine572/projet_react_todolist/actions/workflows/ci.yml/badge.svg)](https://github.com/mouhssine572/projet_react_todolist/actions/workflows/ci.yml)

Application de gestion de tâches en **React**, bilingue français / anglais, utilisable entièrement au clavier.

Ce projet a commencé comme un projet de cours (FISA, semestre 6). Je le fais évoluer vers une application complète : synchronisation entre appareils, puis application mobile (voir la [feuille de route](#feuille-de-route)).

> **Démo en ligne : https://mouhssine572.github.io/projet_react_todolist/**

## Fonctionnalités

L'application est organisée en cinq pages :

- **Accueil** : le temps restant dans la journée, la semaine, le mois et l'année (en % et en heures ou en jours), le résumé des tâches du jour (total, réalisées, restantes ; un clic ouvre le planning du jour) et un calendrier qui marque les jours chargés
- **Tâches** : créer une tâche avec une échéance, une priorité (haute, moyenne, basse) et une liste ; toutes les tâches, regroupées par liste ; recherche par mots-clés (nom de la tâche ou de sa liste, sans se soucier des accents) ; filtres (toutes, actives, terminées, sans date) et tri (date d'ajout, priorité, échéance)
- **Planning** : toutes les périodes en colonnes. Aujourd'hui et demain en quatre quarts de six heures (Q1 à Q4), le week-end et la semaine par jour, le mois en quatre semaines, le semestre et l'année par mois ; la couleur d'une carte indique sa priorité et une tâche mère affiche l'avancement de ses sous-tâches (2/3) ; un bouton + général et un par colonne créent une tâche avec la date déjà remplie ; on glisse une tâche d'un jour ou d'un quart à l'autre, à la souris, au doigt ou au clavier ; filtres par liste, par priorité, sur les tâches phares et sur leurs sous-tâches
- **Listes** : organiser ses listes en arbre, avec des sous-listes sur plusieurs niveaux (créer, renommer, supprimer) ; chaque liste a sa page avec ses sous-listes et ses tâches
- **Archives** : les tâches archivées (une par une, ou toutes les tâches terminées d'un coup) sortent des listes et des statistiques ; on peut les restaurer ou les supprimer définitivement

Et aussi :

- **Sous-tâches** sur plusieurs niveaux : découper une grande tâche en étapes, chacune avec sa date et sa priorité ; le nom de la tâche mère s'affiche en gris sous chaque sous-tâche (hors planning), et l'avancement (« 1/4 sous-tâches ») sous la tâche mère ; supprimer ou archiver une tâche emporte ses sous-tâches
- **Tâches répétitives** (chaque jour, du lundi au vendredi, chaque semaine, mois ou année, avec une fin facultative) : une seule tâche à la fois, la suivante arrive quand on coche ; le suivi compte les fois faites et manquées, et dit si la dernière a été ratée ; une option garde la tâche (un loyer, par exemple) jusqu'à ce qu'elle soit faite
- **Fenêtre d'une tâche** : un clic sur une tâche, sur n'importe quelle page, ouvre toutes ses informations (statut, échéance, moment de la journée, répétition, priorité, liste, tâche mère, sous-tâches, date de création) ; c'est là qu'on les modifie
- **Tâches phares et retards** : une étoile distingue les tâches les plus importantes, un ⚠️ celles dont l'échéance est passée
- **Mode sombre** : suit le réglage de l'appareil, ou le choix fait avec le bouton en haut de page
- **Données d'exemple** : un bouton sur l'accueil remplit l'application avec des listes et des tâches réalistes, datées par rapport au jour courant, pour en faire le tour ; un second bouton les retire sans toucher aux vraies tâches
- **Sauvegarde automatique** dans le navigateur : tâches et listes sont conservées après un rechargement ; si un enregistrement échoue, un message l'indique sur toutes les pages
- **Annuler une suppression** : un message le propose pendant quelques secondes
- **Interface bilingue** français / anglais : la langue choisie est mémorisée, sinon celle du navigateur est utilisée
- **Accessibilité** : barre de navigation pilotable aux flèches du clavier (modèle ARIA _menubar_), libellés ARIA, états `aria-pressed`
- **Navigation** entre pages avec React Router, et page d'erreur 404

## Technologies

| Domaine    | Outils                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| Interface  | React 19, React Router 7, lucide-react (icônes), dnd-kit (glisser-déposer) |
| Traduction | Lingui 6 (catalogues `.po`)                                                |
| Build      | Vite 8                                                                     |
| Tests      | Vitest, Testing Library, jsdom                                             |
| Qualité    | ESLint (règles React Hooks, CSS, JSON), Prettier                           |

## Architecture

```
src/
├── components/
│   ├── Home/          # Accueil : temps restant, résumé du jour, calendrier
│   ├── TodoList/      # Page Tâches, fenêtre d'une tâche, champs partagés
│   ├── Planning/      # Page Planning (du jour à l'année)
│   ├── Lists/         # Page Listes (arbre) et page d'une liste
│   ├── Archives/      # Page Archives
│   ├── Layout/        # Navbar, Footer, LangSelector
│   └── ErrorPages/    # Page 404
├── contexts/          # TodoContext (contexte + hook) et TodoProvider (logique)
├── reducers/          # todoReducer : toutes les transitions d'état
├── services/          # todoStorage : accès aux données (tâches et listes)
├── utils/             # Dates, arbres des listes et des sous-tâches, priorités, filtres
├── locales/           # Traductions fr / en (.po)
├── theme.js           # Thème clair ou sombre
├── i18n.js            # Chargement et choix de la langue
└── paths.js           # Routes de l'application
```

Quelques choix techniques :

- **Un seul état, géré par un reducer.** `TodoProvider` combine `useReducer` et un Context React. Les composants appellent des `actions` (`addTodo`, `toggleTodo`…) et lisent l'état via des `selectors` (`getTodos`, `getStats`) : ils ne savent pas comment les données sont stockées.
- **Mises à jour optimistes.** L'interface change immédiatement, puis la modification est enregistrée. En cas d'échec, l'erreur est affichée et la liste est rechargée depuis le stockage.
- **Stockage isolé et remplaçable.** `services/todoStorage.js` expose une API asynchrone (`fetchTodos`, `createTodo`, `updateTodo`, `deleteTodo`). Elle utilise aujourd'hui le `localStorage`. Un backend pourra la remplacer sans toucher aux composants.
- **Traductions dans des fichiers `.po`.** Lingui extrait les textes du code (`yarn extract`), et le plugin Vite compile les catalogues au chargement.

## Lancer le projet

Prérequis : **Node.js 20.19+ ou 22.12+** et **Yarn 1**.

```bash
git clone https://github.com/mouhssine572/projet_react_todolist.git
cd projet_react_todolist
yarn install
yarn dev
```

L'application est alors disponible sur http://localhost:5173.

### Scripts

| Commande         | Rôle                                                    |
| ---------------- | ------------------------------------------------------- |
| `yarn dev`       | Serveur de développement                                |
| `yarn build`     | Build de production dans `dist/`                        |
| `yarn preview`   | Sert le build de production en local                    |
| `yarn test`      | Lance les tests une fois (`yarn test:watch` en continu) |
| `yarn lint`      | Analyse le code avec ESLint                             |
| `yarn format`    | Formate le code avec Prettier                           |
| `yarn check-all` | Lint + mise en forme + tests (à lancer avant un commit) |
| `yarn extract`   | Met à jour les catalogues de traduction `.po`           |

### Intégration continue et déploiement

À chaque push et pull request, GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) lance le lint, la vérification de mise en forme, les tests et le build. Sur `main`, si tout passe, le site est déployé automatiquement sur GitHub Pages.

### Ajouter un texte traduit

1. Dans le code, utiliser `<Trans id="ma.cle">Texte français</Trans>` ou `i18n._("ma.cle")`.
2. Lancer `yarn extract`.
3. Renseigner la traduction (`msgstr`) dans `src/locales/fr/messages.po` et `src/locales/en/messages.po`.

## Feuille de route

- [x] Remise en état du projet, correction des bugs, tests automatisés
- [x] Démo en ligne et intégration continue (GitHub Actions)
- [x] Pages Accueil, Tâches, Planning, Listes et Archives ; échéances, priorités, sous-listes, sous-tâches
- [x] Menu mobile (barre de navigation en bas de l'écran)
- [ ] Backend avec comptes utilisateurs et synchronisation entre appareils
- [ ] Application installable (PWA) sur téléphone et ordinateur
- [ ] Application iPhone

## Auteur

**Mouhssine Bairoune** — [GitHub](https://github.com/mouhssine572)
