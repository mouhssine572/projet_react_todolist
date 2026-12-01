import React, { useState, useRef, useEffect } from "react";
import { ArchiveX, ChevronDown, ListCheck, Home } from "lucide-react";
import "./Navbar.css";
import { Trans } from "@lingui/react";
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
      <Trans id={item.labelId} />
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
        <Trans id={item.labelId} />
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
            <Trans id={child.labelId} />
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

  const navItems = [
    {
      ...PATHS.HOME,
      icon: Home,
      labelId: "Navbar.home",
    },
    {
      ...PATHS.TODOS,
      icon: ListCheck,
      labelId: "Navbar.todos",
      children: [
        {
          ...PATHS.TODOS,
          labelId: "Navbar.todos.list",
        },
        {
          ...PATHS.ARCHIVES,
          labelId: "Navbar.archives",
        },
      ],
    },
  ];

  const handleKeyDown = (event, itemId, hasChildren = false) => {
    const items = navItems;
    const currentIndex = items.findIndex((item) => item.id === itemId);

    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        // Navigation vers l’élément suivant

        const nextIndex =
          currentIndex < navItems.length - 1 ? currentIndex + 1 : 0;
        const nextItem = menubarRef.current?.querySelector(
          `[data-item-id="${navItems[nextIndex].id}"]`,
        );
        nextItem?.focus();

        break;
      }

      case "ArrowLeft": {
        event.preventDefault();
        // Navigation vers l’élément précédent

        const nextIndex =
          currentIndex > 0 ? currentIndex - 1 : navItems.length - 1;
        const nextItem = menubarRef.current?.querySelector(
          `[data-item-id="${navItems[nextIndex].id}"]`,
        );
        nextItem?.focus();

        break;
      }

      case "ArrowDown": {
        event.preventDefault();

        if (hasChildren) {
          setActiveDropdown(itemId);

          setTimeout(() => {
            const firstChild = document.querySelector(
              `[data-submenu="${itemId}"] [data-submenu-index="0"]`,
            );
            firstChild?.focus();
          }, 0);
        }
        break;
      }

      case "Enter": {
        if (hasChildren) {
          event.preventDefault();
          if (activeDropdown === itemId) {
            setActiveDropdown(null);
          } else {
            setActiveDropdown(itemId);
          }
        }

        break;
      }

      case " ": {
        event.preventDefault();

        if (hasChildren) {
          if (activeDropdown === itemId) {
            setActiveDropdown(null);
          } else {
            setActiveDropdown(itemId);
          }
        }
        break;
      }

      case "Escape": {
        event.preventDefault();
        // Fermer tous les dropdowns
        setActiveDropdown(null);
        break;
      }
    }
  };

  const handleSubmenuKeyDown = (event, parentId, children, currentIndex) => {
    const items = navItems;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        // Navigation vers l’élément suivant

        const nextIndex =
          currentIndex < children.length - 1 ? currentIndex + 1 : 0;
        const nextItem = document.querySelector(
          `[data-submenu="${parentId}"] [data-submenu-index="${nextIndex}"]`,
        );
        nextItem?.focus();

        break;
      }

      case "ArrowUp": {
        event.preventDefault();
        // Navigation vers l’élément précédent

        const nextIndex =
          currentIndex > 0 ? currentIndex - 1 : children.length - 1;
        const nextItem = document.querySelector(
          `[data-submenu="${parentId}"] [data-submenu-index="${nextIndex}"]`,
        );
        nextItem?.focus();

        break;
      }

      case "ArrowLeft": {
        event.preventDefault();

        // Fermer tous les dropdowns
        setActiveDropdown(null);

        parentId &&
          menubarRef.current
            ?.querySelector(`[data-item-id="${parentId}"]`)
            ?.focus();

        break;
      }

      case "Escape": {
        event.preventDefault();

        setActiveDropdown(null);

        parentId &&
          menubarRef.current
            ?.querySelector(`[data-item-id="${parentId}"]`)
            ?.focus();
        break;
      }

      case " ": {
        setActiveDropdown(null);

        break;
      }
    }
  };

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
