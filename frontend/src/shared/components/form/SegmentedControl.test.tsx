// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

describe("SegmentedControl", () => {
  afterEach(cleanup);

  it("marca la opción elegida y avisa cuál se eligió", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Estado"
        value="Todos"
        onChange={onChange}
        options={[
          { value: "Todos", label: "Todos", count: 15 },
          { value: "Inactivos", label: "Inactivos", count: 2 },
        ]}
      />,
    );

    expect(screen.getByRole("group", { name: "Estado" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Todos (15)" }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Inactivos (2)" }));
    expect(onChange).toHaveBeenCalledWith("Inactivos");
  });
});
