import React, { useState, useRef, useEffect } from "react";
import { ArchiveX, ChevronDown, ListCheck, Home } from "lucide-react";
//import { msg } from "@lingui/macro";
import "./Navbar.css";
import { useLingui } from "@lingui/react";
import { NavLink } from "react-router";
import { PATHS } from "../../Paths";

function RegularMenuItem({ item, handleKeyDown }) {
  return (
    <NavLink
      data-item-id={item.id}
      to={item.href}
      className="navbar-link"
      role="menuitem"
      onKeyDown={(e) => handleKeyDown(e, item.id, false)}
    >
      <item.icon className="navbar-icon" />
      {item.label}
    </NavLink>
  );
}

function DropdownMenuItem({
  handleSubmenuKeyDown,
  handleKeyDown,
  activeDropdown,
  setActiveDropdown,
  item,
}) {
  return (
    <>
      <button
        data-item-id={item.id}
        className="navbar-button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={activeDropdown === item.id}
        onKeyDown={(e) => handleKeyDown(e, item.id, true)}
        onClick={() =>
          setActiveDropdown(activeDropdown === item.id ? null : item.id)
        }
        onMouseEnter={() => setActiveDropdown(item.id)}
      >
        <item.icon className="navbar-icon" />
        {item.label}
        <ChevronDown
          className={`navbar-chevron ${activeDropdown === item.id ? "navbar-chevron--rotated" : ""}`}
        />
      </button>

      {activeDropdown === item.id && (
        <DropDownMenu
          handleSubmenuKeyDown={handleSubmenuKeyDown}
          setActiveDropdown={setActiveDropdown}
          item={item}
        />
      )}
    </>
  );
}

function DropDownMenu({ handleSubmenuKeyDown, setActiveDropdown, item }) {
  return (
    <div
      data-submenu={item.id}
      className="navbar-dropdown"
      role="menu"
      aria-orientation="vertical"
      aria-labelledby={`menu-button-${item.id}`}
      onMouseLeave={() => setActiveDropdown(null)}
    >
      <div className="navbar-dropdown-content">
        {item.children.map((child, index) => (
          <NavLink
            key={child.id}
            data-submenu-index={index}
            to={child.href}
            className="navbar-dropdown-item"
            role="menuitem"
            onKeyDown={(e) =>
              handleSubmenuKeyDown(e, item.id, item.children, index)
            }
          >
            {child.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const menubarRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const { _ } = useLingui();

  // Configuration des éléments de navigation

  const navItems = [
    {
      ...PATHS.HOME,
      icon: Home,
      label: _({ id: "Navbar.home", message: "Accueil" }),
    },
    {
      ...PATHS.TODOS,
      icon: ListCheck,
      label: _({ id: "Navbar.todos", message: "Tâches" }),
      children: [
        {
          ...PATHS.TODOS,
          label: _({ id: "Navbar.todos.list", message: "Tâches" }),
        },
        {
          ...PATHS.ARCHIVES,
          label: _({ id: "Navbar.archives", message: "Tâches archivées" }),
        },
      ],
    },
  ];
  // ⚠️ À COMPLÉTER : Navigation clavier principale
  const handleKeyDown = (event, itemId, hasChildren = false) => {
    // TODO: Implémentez la logique de navigation clavier
    // Gérer : ArrowRight, ArrowLeft, ArrowDown, Enter, Space, Escape
    console.log("TODO: Implémenter handleKeyDown", {
      event,
      itemId,
      hasChildren,
    });
  };

  // ⚠️ À COMPLÉTER : Navigation clavier dans les sous-menus
  const handleSubmenuKeyDown = (event, parentId, children, currentIndex) => {
    // TODO: Implémentez la logique de navigation dans les sous-menus
    // Gérer : ArrowDown, ArrowUp, ArrowLeft, Escape, Tab
    console.log("TODO: Implémenter handleSubmenuKeyDown", {
      event,
      parentId,
      children,
      currentIndex,
    });
  };

  // Fermeture des menus au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menubarRef.current && !menubarRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target) &&
        !event.target.closest('[aria-label="Toggle menu"]')
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-container">
        <div
          ref={menubarRef}
          className="navbar-menubar"
          role="menubar"
          aria-label="Main menu"
        >
          {navItems.map((item) => (
            <div key={item.id} className="navbar-item">
              {item.children ? (
                <DropdownMenuItem
                  handleKeyDown={handleKeyDown}
                  handleSubmenuKeyDown={handleSubmenuKeyDown}
                  item={item}
                  activeDropdown={activeDropdown}
                  setActiveDropdown={setActiveDropdown}
                />
              ) : (
                <RegularMenuItem item={item} handleKeyDown={handleKeyDown} />
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}

