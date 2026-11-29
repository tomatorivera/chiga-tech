import { describe, expect, it } from "vitest";
import { motivoValido } from "./motivo";

describe("motivoValido", () => {
  it.each([
    ["vacío", "", false],
    ["de solo espacios", "   ", false],
    ["de 500 caracteres", "a".repeat(500), true],
    ["de 500 caracteres entre espacios", ` ${"a".repeat(500)} `, true],
    ["de 501 caracteres", "a".repeat(501), false],
  ])("un motivo %s es %s", (_caso, motivo, esperado) => {
    expect(motivoValido(motivo)).toBe(esperado);
  });
});
