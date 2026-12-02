<p align="center">
  <a href="https://mouhssine572.github.io/projet_react_todolist/">
    <img src="docs/images/banniere.png" alt="Ma Todo List : planifier sa journée, sa semaine et son année, sans se compliquer la vie" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/mouhssine572/projet_react_todolist/actions/workflows/ci.yml"><img src="https://github.com/mouhssine572/projet_react_todolist/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/React-19-3b43d6" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-3b43d6" alt="Vite 8" />
  <img src="https://img.shields.io/badge/langues-fr%20%7C%20en-3b43d6" alt="Français et anglais" />
</p>

<h3 align="center">
  <a href="https://mouhssine572.github.io/projet_react_todolist/">Essayer la démo</a>
</h3>

Une application de gestion de tâches en **React**, pensée autour du planning : on voit ce qu'il y a à faire aujourd'hui, cette semaine ou cette année, et on réorganise en glissant les cases. Elle fonctionne sur ordinateur et sur téléphone, en clair et en sombre, en français et en anglais.

🎓 Projet réalisé en semestre 6 à l'**ENSICAEN**, filière informatique, puis enrichi.

> Dans la démo, cliquez sur **Charger des exemples** pour la remplir de tâches réalistes. Rien à installer, aucun compte : les données restent dans votre navigateur.

_**In English:** a planner-style to-do app built with React 19. Drag and drop, recurring tasks with tracking, nested subtasks, dark mode, French and English UI, keyboard support, automated tests and continuous deployment. Started as a third-year project at ENSICAEN (French engineering school), computer science. [Live demo](https://mouhssine572.github.io/projet_react_todolist/)._

## Aperçu

### Le planning

Sept vues en colonnes, d'aujourd'hui à l'année entière. La couleur indique la priorité, et on déplace une tâche à la souris, au doigt ou au clavier.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/planning-sombre.png" />
  <img src="docs/images/planning-clair.png" alt="Planning de la semaine : une colonne par jour, des cases colorées selon la priorité" />
</picture>

### Les tâches répétitives et leur suivi

La fois suivante arrive quand on coche la tâche. L'application compte les fois faites et manquées, et dit si la dernière a été ratée.

<img src="docs/images/repetition.png" alt="Fenêtre d'un cours hebdomadaire : faite 4 fois, manquée 2 fois, dernière fois manquée" />

### Les grandes tâches, découpées en étapes

<img src="docs/images/sous-taches.png" alt="Liste Maison : la tâche « Préparer l'anniversaire de ma sœur » et ses sous-tâches sur deux niveaux" />

### Sur téléphone

<img src="docs/images/telephone.png" alt="Accueil, planning et création d'une tâche sur téléphone, en clair et en sombre" />

<details>
<summary><strong>La page d'accueil</strong></summary>
<br />
<img src="docs/images/accueil.png" alt="Accueil : temps restant dans la journée, la semaine, le mois et l'année, résumé du jour et calendrier" />
</details>

## Fonctionnalités

- **Planning** par quarts de journée, jours, semaines ou mois, avec glisser-déposer et filtres combinables (liste, priorité, tâches phares et leurs sous-tâches)
- **Tâches répétitives** : du quotidien à l'annuel, date de fin facultative, historique, et option pour garder une tâche en retard jusqu'à ce qu'elle soit faite
- **Sous-tâches et sous-listes** sur autant de niveaux que nécessaire, avec l'avancement affiché sur la tâche mère
- **Priorités, tâches phares et retards** visibles d'un coup d'œil
- **Recherche** par mots-clés, sans se soucier des accents ni des majuscules
- **Archives** pour ranger sans supprimer, et **annulation** après une suppression
- **Mode sombre** et **interface bilingue**, selon les réglages de l'appareil ou au choix
- **Accessibilité** : navigation et glisser-déposer au clavier, annonces pour les lecteurs d'écran, animations réduites si l'appareil le demande

## Choix techniques

| Domaine    | Outils                                                |
| ---------- | ----------------------------------------------------- |
| Interface  | React 19, React Router 7, dnd-kit, CSS sans framework |
| Traduction | Lingui 6 (catalogues `.po`)                           |
| Tests      | Vitest, Testing Library                               |
| Qualité    | ESLint (React Hooks, CSS, JSON), Prettier             |
| Livraison  | Vite 8, GitHub Actions, GitHub Pages                  |

- **Un seul état, géré par un reducer.** Les composants appellent des `actions` et lisent des `selectors` : ils ne savent pas comment les données sont stockées.
- **Mises à jour optimistes.** L'écran change tout de suite, puis la modification est enregistrée. En cas d'échec, un message s'affiche et l'état enregistré est rechargé.
- **Stockage isolé.** [`todoStorage.js`](src/services/todoStorage.js) est le seul fichier qui connaît le `localStorage`. Son API est déjà asynchrone : un serveur peut le remplacer sans toucher aux composants.
- **Logique métier en fonctions pures.** Les règles de répétition ([`repeat.js`](src/utils/repeat.js)) ne modifient rien : elles renvoient une liste de changements, appliquée d'un bloc à l'écran et au stockage. Les cas délicats (31 du mois, 29 février, retour en arrière) se testent sans interface.
- **Des tests à deux niveaux.** Plus de 130 tests : les règles de calcul d'un côté, l'interface de l'autre. Ceux de l'interface cliquent, tapent et glissent comme une personne, en retrouvant les éléments par leur rôle et leur libellé.

<details>
<summary><strong>Organisation du code</strong></summary>

```
src/
├── components/
│   ├── Home/          # Accueil : temps restant, résumé du jour, calendrier
│   ├── TodoList/      # Page Tâches, fenêtres de création et de modification
│   ├── Planning/      # Page Planning (du jour à l'année)
│   ├── Lists/         # Page Listes (arbre) et page d'une liste
│   ├── Archives/      # Page Archives
│   ├── Layout/        # Navigation, langue, thème, messages
│   └── ErrorPages/    # Page 404
├── contexts/          # TodoProvider : actions et selectors
├── reducers/          # todoReducer : toutes les transitions d'état
├── services/          # todoStorage : accès aux données
├── utils/             # Dates, répétitions, arbres, filtres, recherche
├── locales/           # Traductions fr / en (.po)
├── theme.js           # Thème clair ou sombre
├── i18n.js            # Chargement et choix de la langue
└── paths.js           # Routes de l'application
```

</details>

## Lancer le projet

Prérequis : **Node.js 20.19+ ou 22.12+** et **Yarn 1**.

```bash
git clone https://github.com/mouhssine572/projet_react_todolist.git
cd projet_react_todolist
yarn install
yarn dev
```

L'application est alors disponible sur http://localhost:5173.

| Commande         | Rôle                                                    |
| ---------------- | ------------------------------------------------------- |
| `yarn dev`       | Serveur de développement                                |
| `yarn build`     | Build de production dans `dist/`                        |
| `yarn test`      | Lance les tests une fois (`yarn test:watch` en continu) |
| `yarn check-all` | Lint + mise en forme + tests (à lancer avant un commit) |
| `yarn extract`   | Met à jour les catalogues de traduction `.po`           |

À chaque push, [GitHub Actions](.github/workflows/ci.yml) lance le lint, les tests et le build. Sur `main`, si tout passe, la démo est mise à jour.

## Auteur

**Mouhssine Bairoune** · [GitHub](https://github.com/mouhssine572)

Projet réalisé en semestre 6 à l'**ENSICAEN**, filière informatique (FISA), puis développé en application complète.
