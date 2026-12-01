import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { Trans, useLingui } from "@lingui/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { getChildLists } from "../../utils/lists";
import { PATHS, listHref } from "../../paths";
import "./Lists.css";

// Formulaire de création d'une liste (racine si parentId est null, sinon sous-liste)
function NewListForm({ parentId = null, onDone, autoFocus = false }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const list = await actions.addList(trimmedName, parentId);
    setName("");
    onDone?.();
    // On ouvre la nouvelle liste pour pouvoir y ajouter des tâches tout de suite
    if (list) navigate(listHref(list.id));
  };

  const placeholder = parentId
    ? i18n._("lists.newSublist")
    : i18n._("lists.new");

  return (
    <form
      className="new-list-form"
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === "Escape" && onDone?.()}
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus={autoFocus}
      />
      <button type="submit">
        <Trans id="lists.create">Créer</Trans>
      </button>
    </form>
  );
}

function RenameListForm({ list, onDone }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const [name, setName] = useState(list.name);

  const save = () => {
    const trimmedName = name.trim();
    if (trimmedName && trimmedName !== list.name) {
      actions.renameList(list.id, trimmedName);
    }
    onDone();
  };

  return (
    <form
      className="rename-list-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onDone()}
        onBlur={save}
        aria-label={i18n._("lists.rename", { name: list.name })}
        autoFocus
      />
    </form>
  );
}

function ListTreeItem({ list }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const [mode, setMode] = useState(null); // null | "rename" | "addChild"
  const stats = selectors.getStats(list.id);

  const handleDelete = () => {
    if (window.confirm(i18n._("lists.deleteConfirm", { name: list.name }))) {
      // Si la liste affichée disparaît, la page des tâches revient à "Toutes les tâches"
      actions.deleteList(list.id);
    }
  };

  return (
    <li>
      <div className="list-row">
        {mode === "rename" ? (
          <RenameListForm list={list} onDone={() => setMode(null)} />
        ) : (
          <NavLink to={listHref(list.id)} className="list-link">
            <span className="list-name">{list.name}</span>
            <span
              className="list-count"
              title={i18n._("lists.remaining", { count: stats.active })}
            >
              {stats.active}
            </span>
          </NavLink>
        )}

        <div className="list-row-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setMode(mode === "addChild" ? null : "addChild")}
            aria-label={i18n._("lists.addSublist", { name: list.name })}
            title={i18n._("lists.addSublist", { name: list.name })}
          >
            <Plus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => setMode("rename")}
            aria-label={i18n._("lists.rename", { name: list.name })}
            title={i18n._("lists.rename", { name: list.name })}
          >
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={handleDelete}
            aria-label={i18n._("lists.delete", { name: list.name })}
            title={i18n._("lists.delete", { name: list.name })}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {mode === "addChild" && (
        <NewListForm
          parentId={list.id}
          onDone={() => setMode(null)}
          autoFocus
        />
      )}

      <ListTree parentId={list.id} />
    </li>
  );
}

function ListTree({ parentId }) {
  const { state } = useTodoContext();
  const children = getChildLists(state.lists, parentId);
  if (children.length === 0) return null;
  return (
    <ul className="list-tree">
      {children.map((list) => (
        <ListTreeItem key={list.id} list={list} />
      ))}
    </ul>
  );
}

// Colonne de gauche : toutes les listes, en arbre
export default function ListSidebar() {
  return (
    <aside className="list-sidebar" aria-labelledby="list-sidebar-title">
      <h2 id="list-sidebar-title">
        <Trans id="lists.title">Mes listes</Trans>
      </h2>
      <NavLink end to={PATHS.TODOS.href} className="list-link list-link-all">
        <Trans id="lists.allTasks">Toutes les tâches</Trans>
      </NavLink>
      <ListTree parentId={null} />
      <NewListForm />
    </aside>
  );
}
