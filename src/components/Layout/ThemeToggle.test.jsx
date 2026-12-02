import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp } from "../../test/renderApp";

const root = document.documentElement;

describe("Mode sombre", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => delete root.dataset.theme);

  it("bascule entre clair et sombre, et retient le choix", async () => {
    const user = userEvent.setup();
    renderApp("/home");
    const toggle = await screen.findByRole("button", { name: "Mode sombre" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem("todolist.theme")).toBe("dark");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(root.dataset.theme).toBe("light");
    expect(localStorage.getItem("todolist.theme")).toBe("light");
  });

  it("reprend le thème posé au chargement de la page", async () => {
    root.dataset.theme = "dark";
    renderApp("/home");
    expect(
      await screen.findByRole("button", { name: "Mode sombre" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
